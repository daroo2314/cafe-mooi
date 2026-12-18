"""MOOI THE BREW 레이어 분리: 4프레임(public/images/brew/brew-1~4.webp)에서
 고정 레이어(brew-base.webp) + 움직이는 부품(손잡이·주둥이·얼음) 스프라이트를 만든다.
 스프라이트는 밝기 키(어두운 펜선=불투명, 흰 바탕=투명)로 추출 -> public/images/brew/parts/*.webp"""
import cv2, numpy as np, json, os
from PIL import Image
ROOT = "D:/기타/my/mooi/cafe-mooi/"
D = ROOT + "public/images/brew/"
os.makedirs(D + "parts", exist_ok=True)
def load(i):
    im = Image.open(D + f"brew-{i}.webp").convert("RGBA"); bg = Image.new("RGBA", im.size, "white"); bg.alpha_composite(im)
    return np.asarray(bg.convert("RGB")).astype(np.float32), np.asarray(im)[..., 3]
F = {i: load(i) for i in range(1, 5)}
base_rgb, base_a = F[2]
# 컵 정의(760x507 좌표). cx: 컵 중심 x
CUPS = {
  "L": dict(cx=18,  handle=(0, 0, 0, 0), handleR=(50, 288, 84, 356), ice=(2, 312, 50, 374)),
  "M": dict(cx=183, handle=(105, 284, 140, 358), ice=(143, 306, 225, 376), spout=(226, 268, 244, 294), notch=(164, 276, 194, 296), bar=(172, 292, 193, 380)),
  "R": dict(cx=348, handle=(272, 284, 305, 354), ice=(309, 308, 391, 376), spout=(392, 268, 410, 294), notch=(334, 276, 363, 296), bar=(336, 306, 360, 378)),
}
def lum(rgb): return rgb.mean(2)
def sprite(frame, box, name, key_lo=120, key_hi=245, gamma=1.0, solid=False):
    x0, y0, x1, y1 = box
    rgb = F[frame][0][y0:y1, x0:x1]
    l = lum(rgb)
    a = np.clip((key_hi - l) / (key_hi - key_lo), 0, 1) ** gamma
    col = np.zeros_like(rgb) + 30            # 펜선 색(짙은 회색)
    if solid:                                 # 주둥이처럼 작은 유리 부품: 외곽선 안쪽을 채워 불투명 스프라이트로(고정 레이어와 어긋나도 깨끗이 덮음)
        dark = (l < 175).astype(np.uint8)
        dark = cv2.morphologyEx(dark, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
        pad = cv2.copyMakeBorder(dark, 1, 1, 1, 1, cv2.BORDER_CONSTANT, value=0)
        ff = pad.copy(); cv2.floodFill(ff, None, (0, 0), 2)
        filled = ((ff != 2)[1:-1, 1:-1]).astype(np.float32)
        a = np.maximum(a, cv2.GaussianBlur(filled, (0, 0), 0.7)); col = rgb
    out = np.dstack([col, a * 255]).astype(np.uint8)
    Image.fromarray(out, "RGBA").save(D + f"parts/{name}.png")
    Image.fromarray(out, "RGBA").save(D + f"parts/{name}.webp", lossless=True, method=6)
    os.remove(D + f"parts/{name}.png")
    return dict(x=x0, y=y0, w=x1 - x0, h=y1 - y0)
meta = {}
base = base_rgb.copy()
mask = np.zeros(base.shape[:2], np.uint8)
imask = np.zeros(base.shape[:2], np.uint8)
for k, c in CUPS.items():
    m = {}
    # 얼음: 2컷 기준. 고정 레이어에서는 지우고(흰색) 스프라이트로 분리
    ix0, iy0, ix1, iy1 = c["ice"]
    m["ice"] = sprite(2, c["ice"], f"ice-{k}", 110, 235)
    imask[iy0:iy1, ix0:ix1] = 255
    if "spout" in c:
        m["spout"] = sprite(1, c["spout"], f"spout-{k}", solid=True)       # 1컷: 주둥이가 오른쪽
        m["notch"] = sprite(2, c["notch"], f"notch-{k}")       # 2컷: 정면 주둥이
        nx0, ny0, nx1, ny1 = c["notch"]
        mask[ny0 + 2:ny1, nx0 + 1:nx1 - 1] = 255                 # 노치가 걸린 아랫부분만 지움(림선 위쪽 유지)
    if c["handle"][2]:
        m["handle"] = sprite(1, c["handle"], f"handle-{k}")    # 1컷: 손잡이가 왼쪽
    if "handleR" in c:
        m["handleR"] = sprite(3, c["handleR"], f"handleR-{k}")  # 3컷: 손잡이가 오른쪽(왼쪽 컵은 왼쪽이 화면 밖)
    if "bar" in c:
        m["bar"] = sprite(4, c["bar"], f"bar-{k}")             # 4컷: 정면 손잡이
    m["cx"] = c["cx"]
    meta[k] = m
b8 = np.clip(base, 0, 255).astype(np.uint8)
b8 = cv2.inpaint(b8, mask, 3, cv2.INPAINT_TELEA)
# 얼음 자리: 유리 안쪽을 주변(벽·유리 음영)에서 부드럽게 채운다
for k, c in CUPS.items():
    ix0, iy0, ix1, iy1 = c["ice"]
    ref = b8[iy0 - 7:iy0 - 1, ix0:ix1].astype(np.float32).mean(0)          # 얼음 바로 위 유리 음영을 세로로 이어 채움
    ref = np.maximum(ref, 205)
    for y in range(iy0, iy1):
        b8[y, ix0:ix1] = ref.astype(np.uint8)
b8 = cv2.GaussianBlur(b8, (0, 0), 0.01) if False else b8
rgba = np.dstack([b8, base_a])
Image.fromarray(rgba, "RGBA").save(D + "brew-base.webp", quality=90, method=6)
json.dump(meta, open(D + "parts/layers.json", "w"), indent=1)
print(json.dumps(meta))
