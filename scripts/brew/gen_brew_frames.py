"""MOOI THE BREW 4컷(source-art/brew/mooi-brew-4cuts-sketch.png, 2x2, 흰 바탕) -> public/images/brew/brew-{1..4}.webp
- 좌상->우상->좌하->우하 순서로 4분할, 본체 상단(고정부) 위상상관으로 미세 어긋남 보정
- 바깥에서 이어진 흰 영역만 투명, 같은 캔버스 크기"""
import cv2, numpy as np
from PIL import Image
ROOT = "D:/기타/my/mooi/cafe-mooi/"
src = np.asarray(Image.open(ROOT + "source-art/brew/mooi-brew-4cuts-sketch.png").convert("RGB")).astype(np.float32)
H, W = src.shape[:2]; h, w = H // 2, W // 2
tiles = [src[0:h, 0:w], src[0:h, w:2*w], src[h:2*h, 0:w], src[h:2*h, w:2*w]]
ref = cv2.cvtColor(tiles[0].astype(np.uint8), cv2.COLOR_RGB2GRAY).astype(np.float32)
shifts = []
for t in tiles:
    g = cv2.cvtColor(t.astype(np.uint8), cv2.COLOR_RGB2GRAY).astype(np.float32)
    # 본체 윗면·정면 패널(y 0..130, x 0..430) 만 비교
    (dx, dy), r = cv2.phaseCorrelate(ref[0:130, 0:430], g[0:130, 0:430])
    shifts.append((dx, dy)); 
print("shifts", [(round(a, 2), round(b, 2)) for a, b in shifts])
OUT_W = 760
for i, (t, (dx, dy)) in enumerate(zip(tiles, shifts), 1):
    M = np.float32([[1, 0, -dx], [0, 1, -dy]])
    t2 = cv2.warpAffine(t, M, (w, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE) if max(abs(dx), abs(dy)) > 0.3 else t
    m = t2.min(2)
    cand = (m >= 225).astype(np.uint8)
    k, lab = cv2.connectedComponents(cand, connectivity=4)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    outer = np.isin(lab, list(border)) & (cand == 1)
    near = cv2.dilate(outer.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
    alpha = np.full(m.shape, 255, np.float32)
    soft = np.clip((242 - m) / (242 - 120), 0, 1) * 255
    alpha[near] = soft[near]; alpha[outer] = 0
    rgba = np.dstack([t2, alpha]).clip(0, 255).astype(np.uint8)
    im = Image.fromarray(rgba, "RGBA").resize((OUT_W, round(h * OUT_W / w)), Image.LANCZOS)
    im.save(ROOT + f"public/images/brew/brew-{i}.webp", quality=88, method=6)
    print(i, im.size)
