"""걷기 4컷 시트(source-art/mooi/walk-sheet-4cut.jpg, 흰 바탕) -> public/images/mooi/mooi-w1~w4.webp (투명)
- 컷 분리: 세로 빈 줄(거의 흰색)로 나누고, 이웃 조각은 담지 않는다
- 투명화: 가장자리에서 이어진 흰 영역만 플러드 필(진주 구슬 보존) + 안티앨리어싱 알파
- 출력 좌표(back/front: 바닥에 닿는 뒷발·앞발)는 MooiRun.tsx CUTS 에 붙여 넣는다"""
import sys, cv2, numpy as np
from PIL import Image
ROOT = "D:/기타/my/mooi/cafe-mooi/"
im = Image.open(ROOT + "source-art/mooi/walk-sheet-4cut.jpg").convert("RGB")
a = np.asarray(im).astype(np.float32)
mn = a.min(2)
BOUNDS = [(0, 482), (482, 906), (906, 1366), (1366, 1774)]   # 이웃 조각이 섞이지 않는 세로 빈 줄 위치(실측)
OUT = ROOT + "public/images/mooi/"
MARGIN = 6
res = {}
for n, (x0, x1) in enumerate(BOUNDS, 1):
    sub = a[:, x0:x1].copy()
    m = sub.min(2)
    ys, xs = np.where(m < 235)
    top, bot, lef, rig = max(ys.min() - MARGIN, 0), min(ys.max() + MARGIN, sub.shape[0]), max(xs.min() - MARGIN, 0), min(xs.max() + MARGIN, sub.shape[1])
    sub = sub[top:bot, lef:rig]; m = sub.min(2)
    # 바깥에서 이어진 흰 영역만(진주 구슬은 몸에 둘러싸여 있어 보존)
    cand = (m >= 225).astype(np.uint8)
    k, lab = cv2.connectedComponents(cand, connectivity=4)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    outer = np.isin(lab, list(border)) & (cand == 1)
    near = cv2.dilate(outer.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0   # 바깥 영역 가장자리 2px
    alpha = np.full(m.shape, 255, np.float32)
    soft = np.clip((242 - m) / (242 - 120), 0, 1) * 255
    alpha[near] = soft[near]
    alpha[outer] = 0
    dark = m < 90
    rows = np.where(dark.any(1))[0]; foot = rows.max()
    alpha[(np.arange(m.shape[0])[:, None] > foot + 2) & near] = 0     # 발 밑 바닥 그림자 선은 지운다
    # 바닥 접점: 몸 가로 중앙 기준 왼쪽(뒷발)·오른쪽(앞발)에서 가장 낮게 닿는 어두운 점
    dx = np.where(dark.any(0))[0]; mid = (dx.min() + dx.max()) / 2
    def contact(lo, hi):
        sel = dark[:, lo:hi]; r = np.where(sel.any(1))[0].max()
        band = np.where(sel[max(r - 3, 0):r + 1].any(0))[0] + lo
        return [round(float(band.mean()), 1), float(r + 1)]
    back, front = contact(0, int(mid)), contact(int(mid), m.shape[1])
    rgba = np.dstack([sub, alpha]).clip(0, 255).astype(np.uint8)
    Image.fromarray(rgba, "RGBA").save(OUT + f"mooi-w{n}.webp", lossless=False, quality=90, method=6)
    Image.fromarray(rgba, "RGBA").save(ROOT + f"source-art/mooi/_w{n}.png")
    res[n] = (rgba.shape[1], rgba.shape[0], back, front)
    print(f"w{n}: {{ w: {rgba.shape[1]}, h: {rgba.shape[0]}, back: {back}, front: {front} }}")
