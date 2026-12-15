"""
스토리 상단 일러스트(원화 그대로)를 웹용 WebP 로 만들고, 움직일 부분(꼬리·김·나뭇잎 가지)을 투명 레이어로 분리한다.
원화는 source-art/story/window-cat-original.png 에 그대로 보존한다(수정 없음).
실행: python scripts/story/gen_window_cat.py   (Pillow, numpy, opencv-python 필요)
- 기본 이미지(window-cat.webp): 꼬리·가지 자리를 주변 배경으로 메워 둔 것. 분리 레이어가 움직일 때 원래 자리가 이중으로 비쳐 보이지 않게 한다.
- 레이어는 '원화 픽셀 = 레이어 + 메운 배경' 이 되도록 색을 분리해 두어서, 멈춰 있을 때는 원화와 같게 보인다.
"""
import json, os
import cv2, numpy as np
from PIL import Image

ROOT = os.path.join(os.path.dirname(__file__), "..", "..")
SRC = os.path.join(ROOT, "source-art", "story", "window-cat-original.png")
OUT = os.path.join(ROOT, "public", "images", "story")
os.makedirs(OUT, exist_ok=True)
img = cv2.cvtColor(np.array(Image.open(SRC).convert('RGB')), cv2.COLOR_RGB2BGR)  # BGR(한글 경로 대응)
H, W = img.shape[:2]
S = 1000 / W  # 웹용 가로 1000px
gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY).astype(np.float32)
hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)

def blur(m, s): return cv2.GaussianBlur(m, (0, 0), s)
def poly_mask(pts):
    m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.array(pts, np.int32)], 255); return m
def dil(m, r): return cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2*r+1, 2*r+1)))
def ero(m, r): return cv2.erode(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2*r+1, 2*r+1)))

geo = {}

# ---------- 꼬리 ----------
tp = [(x/3+290, y/3+720) for x, y in [(0,0),(450,0),(450,290),(385,380),(385,760),(420,800),(452,990),(452,1010),(0,1010)]]
tpoly = poly_mask(tp)
dark = ((gray < 175) & (tpoly > 0)).astype(np.uint8) * 255
dark = cv2.morphologyEx(dark, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
cnts, _ = cv2.findContours(dark, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
filled = np.zeros_like(dark)
for c in cnts:
    if cv2.contourArea(c) > 400: cv2.drawContours(filled, [c], -1, 255, -1)
soft = np.clip((208 - gray) / 60, 0, 1)
core = blur(ero(filled, 3).astype(np.float32) / 255, 1.2)
t_alpha = np.maximum(soft * (tpoly > 0), core)
t_alpha *= blur(tpoly.astype(np.float32) / 255, 2.5)   # 뿌리 쪽 잘린 선은 부드럽게
t_alpha = np.clip(t_alpha, 0, 1)
t_inp = dil((t_alpha > 0.02).astype(np.uint8) * 255, 5) & tpoly
base = cv2.inpaint(img, t_inp, 9, cv2.INPAINT_TELEA)

# ---------- 나뭇잎 가지 ----------
LX0, LY0, LX1, LY1 = 640, 0, W, 400
box = np.zeros((H, W), np.uint8); box[LY0:LY1, LX0:LX1] = 255
h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
green = ((h >= 24) & (h <= 70) & (s > 38) & (box > 0)).astype(np.uint8) * 255
green = cv2.morphologyEx(green, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))
cnts, _ = cv2.findContours(green, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
leaf = np.zeros_like(green)
for c in cnts:
    if cv2.contourArea(c) > 150: cv2.drawContours(leaf, [c], -1, 255, -1)
leaf = dil(leaf, 5)
stem_lines = [
    [(1160,0),(1145,8),(1065,75),(1015,100),(950,130),(900,162),(840,192),(790,197),(740,222)],
    [(1065,75),(1050,100),(1040,115),(1030,150),(1025,200),(1040,240)],
    [(900,162),(895,200),(885,245),(875,272)],
]
stem = np.zeros((H, W), np.uint8)
for pl in stem_lines: cv2.polylines(stem, [np.array(pl, np.int32)], False, 255, 13)
nonwhite = ((gray < 242) | (s > 30)).astype(np.uint8) * 255
stem &= nonwhite
stem = cv2.morphologyEx(stem, cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))
l_bin = (leaf | stem) & box
l_alpha = np.clip(blur(l_bin.astype(np.float32) / 255, 1.3) * 1.15, 0, 1)
l_inp = dil(l_bin, 3)
base = cv2.inpaint(base, l_inp, 6, cv2.INPAINT_TELEA)

# ---------- 김 ----------
SX0, SY0, SX1, SY1 = 752, 672, 878, 940
med = cv2.medianBlur(gray.astype(np.uint8), 61).astype(np.float32)
delta = gray - med
sa = np.clip((delta - 5) / 20, 0, 1)
yy = np.arange(H, dtype=np.float32)[:, None] * np.ones((1, W), np.float32)
fade = np.clip((yy - SY0) / 40, 0, 1) * np.clip((SY1 - yy) / 40, 0, 1)
sbox = np.zeros((H, W), np.float32); sbox[SY0:SY1, SX0:SX1] = 1
xx = np.ones((H, 1), np.float32) * np.arange(W, dtype=np.float32)[None, :]
sbox *= np.clip((xx - SX0) / 14, 0, 1) * np.clip((SX1 - xx) / 14, 0, 1)
s_alpha = blur(sa, 1.0) * fade * sbox

# ---------- 저장 ----------
def save_base():
    rgb = cv2.cvtColor(base, cv2.COLOR_BGR2RGB)
    im = Image.fromarray(rgb).resize((1000, round(H * S)), Image.LANCZOS)
    im.save(os.path.join(OUT, "window-cat.webp"), "WEBP", quality=82, method=6)
    geo["w"], geo["h"] = im.size

def save_layer(name, alpha, color_fn, bbox, pivot):
    x0, y0, x1, y1 = bbox
    a = alpha[y0:y1, x0:x1]
    rgb = color_fn(x0, y0, x1, y1, a)
    rgba = np.dstack([rgb, (a * 255).round().astype(np.uint8)])
    im = Image.fromarray(rgba, "RGBA")
    im = im.resize((max(1, round((x1-x0)*S)), max(1, round((y1-y0)*S))), Image.LANCZOS)
    im.save(os.path.join(OUT, name + ".webp"), "WEBP", quality=88, alpha_quality=92, method=6)
    geo[name] = {"left": round(x0/W*100, 3), "top": round(y0/H*100, 3), "width": round((x1-x0)/W*100, 3), "height": round((y1-y0)/H*100, 3),
                 "origin": f"{round((pivot[0]-x0)/(x1-x0)*100,1)}% {round((pivot[1]-y0)/(y1-y0)*100,1)}%"}

def unmatte(x0, y0, x1, y1, a):
    I = img[y0:y1, x0:x1].astype(np.float32); B = base[y0:y1, x0:x1].astype(np.float32)
    A = np.maximum(a, 1e-3)[..., None]
    F = np.clip((I - (1 - a)[..., None] * B) / A, 0, 255)
    return cv2.cvtColor(F.round().astype(np.uint8), cv2.COLOR_BGR2RGB)

def white(x0, y0, x1, y1, a): return np.full((y1-y0, x1-x0, 3), 255, np.uint8)

save_base()
save_layer("window-cat-tail", t_alpha, unmatte, (312, 738, 456, 1060), (438, 1030))
save_layer("window-cat-leaves", l_alpha, unmatte, (LX0, LY0, W, LY1), (1160, 0))
save_layer("window-cat-steam", s_alpha, white, (SX0, SY0, SX1, SY1), (815, 930))
print(json.dumps(geo, ensure_ascii=False, indent=1))
# 확인용(저장소 밖): 원화 대비 합성 차이
if os.environ.get("STORY_DEBUG"):
    Image.fromarray(cv2.cvtColor(base, cv2.COLOR_BGR2RGB)).save(os.environ["STORY_DEBUG"])
