"""COFFEE ORIGIN 4개국 펜화(장이사님 2026-12-15, 무이매니저 전달 시트)를 나라별 투명 WebP 4장으로 자른다.
원본 시트(12/16 최종 v4): source-art/origin/coffee-origin-sketch-v4.png (1774x887, 커밋 제외). 그림 속 나라 이름 레터링은 그대로 둔다.
실행: python scripts/origin/gen_origin_art.py   (Pillow, numpy, opencv-python)
- 바깥 흰 종이만 알파로 빼서 다크 모드에서도 흰 사각형이 생기지 않는다(선 색은 CSS 필터로 밝게).
"""
import os
import cv2, numpy as np
from PIL import Image

ROOT = os.path.join(os.path.dirname(__file__), "..", "..")
SRC = os.path.join(ROOT, "source-art", "origin", "coffee-origin-sketch-v4.png")
OUT = os.path.join(ROOT, "public", "images", "origin")
os.makedirs(OUT, exist_ok=True)
img = cv2.cvtColor(np.array(Image.open(SRC).convert("RGB")), cv2.COLOR_RGB2BGR)

def outer_alpha(im, hard=244, soft_lo=214):
    mn = im.min(axis=2)
    white = (mn >= hard).astype(np.uint8)
    n, lab = cv2.connectedComponents(white, connectivity=4)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    outer = np.isin(lab, list(edge)).astype(np.uint8)
    near = cv2.dilate(outer, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7))) > 0
    soft = np.clip((hard - mn) / float(hard - soft_lo), 0, 1)
    a = np.ones(mn.shape, np.float32); a[near] = soft[near]; a[outer > 0] = 0
    return a

# 나라별 대략 구역(시트 좌표, 이웃 그림과 겹치지 않게). 바깥 흰 종이를 뺀 뒤 내용물 경계로 다시 잘라 여백 14px.
BOXES = {"ethiopia": (30, 170, 480, 720), "kenya": (480, 170, 880, 740), "colombia": (900, 170, 1300, 740), "guatemala": (1320, 170, 1760, 720)}
for name, (x0, y0, x1, y1) in BOXES.items():
    c = img[y0:y1, x0:x1]; a = outer_alpha(c)
    ys, xs = np.where(a > 0.05)
    p = 14
    cy0, cy1, cx0, cx1 = max(ys.min() - p, 0), min(ys.max() + p + 1, a.shape[0]), max(xs.min() - p, 0), min(xs.max() + p + 1, a.shape[1])
    c, a = c[cy0:cy1, cx0:cx1], a[cy0:cy1, cx0:cx1]
    rgb = cv2.cvtColor(c, cv2.COLOR_BGR2RGB)
    im = Image.fromarray(np.dstack([rgb, (a * 255).round().astype(np.uint8)]), "RGBA")
    w = 640
    im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(os.path.join(OUT, f"{name}.webp"), "WEBP", quality=88, alpha_quality=95, method=6)
    print(name, im.size, "orig crop", (x0 + cx0, y0 + cy0, x0 + cx1, y0 + cy1))
