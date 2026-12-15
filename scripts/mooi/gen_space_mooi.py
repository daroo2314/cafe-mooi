"""Space 섹션 '올려다보는 무이' 4컷(source-art/mooi/space-cut*.png, 887x887 흰 바탕) -> public/images/mooi/space-mooi-{1-front,2-left,3-up45,4-up65}.webp
- 바깥에서 이어진 흰 영역만 투명(진주 보존)
- 2컷을 기준으로 발끝 바닥선(y)·몸통 중심 x를 맞춰 공통 캔버스에 다시 얹는다(CSS translate 보정 없음)
- 네 장 모두 같은 캔버스 크기"""
import cv2, numpy as np
from PIL import Image
ROOT = "D:/기타/my/mooi/cafe-mooi/"
NAMES = [("cut1-front", "1-front"), ("cut2-left", "2-left"), ("cut3-up45", "3-up45"), ("cut4-up65", "4-up65")]
OUT_W = 420
def prep(path):
    a = np.asarray(Image.open(path).convert("RGB")).astype(np.float32)
    m = a.min(2)
    cand = (m >= 225).astype(np.uint8)
    k, lab = cv2.connectedComponents(cand, connectivity=4)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    outer = np.isin(lab, list(border)) & (cand == 1)
    near = cv2.dilate(outer.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
    alpha = np.full(m.shape, 255, np.float32)
    soft = np.clip((242 - m) / (242 - 120), 0, 1) * 255
    alpha[near] = soft[near]; alpha[outer] = 0
    dark = m < 90
    foot = np.where(dark.any(1))[0].max()
    alpha[(np.arange(m.shape[0])[:, None] > foot + 2) & near] = 0
    low = dark[600:foot + 1]
    cx = np.where(low)[1].mean()            # 몸통 중심 = 아랫부분(발·엉덩이) 어두운 픽셀의 평균 x
    return np.dstack([a, alpha]), foot, cx
cuts = [prep(ROOT + f"source-art/mooi/space-{n}.png") for n, _ in NAMES]
for (n, _), (_, f, c) in zip(NAMES, cuts): print(n, "foot", f, "cx", round(c, 1))
ref_f, ref_c = cuts[1][1], cuts[1][2]
shifts = [(int(round(ref_c - c)), int(ref_f - f)) for _, f, c in cuts]
print("shifts(dx,dy)", shifts)
# 공통 캔버스: 이동 후 불투명 영역의 합집합 + 여백
H = W = 887
boxes = []
for (rgba, f, c), (dx, dy) in zip(cuts, shifts):
    ys, xs = np.where(rgba[..., 3] > 8)
    boxes.append((xs.min() + dx, xs.max() + dx, ys.min() + dy, ys.max() + dy))
x0 = min(b[0] for b in boxes) - 6; x1 = max(b[1] for b in boxes) + 6
y0 = min(b[2] for b in boxes) - 6; y1 = ref_f + 3          # 바닥선 바로 아래까지(발끝이 캔버스 맨 아래)
cw, ch = x1 - x0, y1 - y0
sc = OUT_W / cw
print("canvas", cw, ch, "->", OUT_W, round(ch * sc), "bodycx(px of out)", round((ref_c - x0) * sc, 1))
for (rgba, f, c), (dx, dy), (_, tag) in zip(cuts, shifts, NAMES):
    canvas = np.zeros((ch, cw, 4), np.float32)
    # rgba(원본 좌표) -> 캔버스 좌표 (x+dx-x0, y+dy-y0)
    sx0, sy0 = x0 - dx, y0 - dy
    xa, ya = max(sx0, 0), max(sy0, 0); xb, yb = min(sx0 + cw, W), min(sy0 + ch, H)
    canvas[ya - sy0:yb - sy0, xa - sx0:xb - sx0] = rgba[ya:yb, xa:xb]
    img = Image.fromarray(canvas.clip(0, 255).astype(np.uint8), "RGBA").resize((OUT_W, round(ch * sc)), Image.LANCZOS)
    img.save(ROOT + f"public/images/mooi/space-mooi-{tag}.webp", quality=88, method=6)
