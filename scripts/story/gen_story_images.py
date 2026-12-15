"""
/story 이미지 3종(장이사님 2026-12-15 지시)을 웹용 투명 WebP 로 만든다. 원본 JPG 는 source-art/story/ 에 그대로 보존(수정 없음).
실행: python scripts/story/gen_story_images.py   (Pillow, numpy, opencv-python 필요)
- story-logo.webp      : 공식 로고 '로고' 섹션용(여백만 자르고 바깥 흰 배경만 투명). 글자 속 흰색은 그대로.
- window-mooi*.webp    : 아치 창가 무이(바깥 흰 종이만 투명). 꼬리·김·나뭇잎 가지는 레이어로 분리(원화 = 레이어 + 메운 배경).
- mooi-cat-logo.webp   : 무이 캐릭터 로고(여백만 자르고 바깥 흰 배경만 투명).
늘리기·필터 없음. 비율은 원본 그대로.
"""
import json, os
import cv2, numpy as np
from PIL import Image

ROOT = os.path.join(os.path.dirname(__file__), "..", "..")
SRC = os.path.join(ROOT, "source-art", "story")
OUT = os.path.join(ROOT, "public", "images", "story")
os.makedirs(OUT, exist_ok=True)
geo = {}

def load(name):
    return cv2.cvtColor(np.array(Image.open(os.path.join(SRC, name)).convert("RGB")), cv2.COLOR_RGB2BGR)

def outer_alpha(img, hard=246, soft_lo=226):
    """가장자리와 이어진 흰 영역만 투명(안쪽 흰 글자·구멍은 유지). 경계는 부드럽게."""
    mn = img.min(axis=2)
    white = (mn >= hard).astype(np.uint8)
    n, lab = cv2.connectedComponents(white, connectivity=4)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    outer = np.isin(lab, list(edge)).astype(np.uint8)
    # 바깥 흰색에서 2px 안쪽까지는 밝기에 따라 부드럽게
    near = cv2.dilate(outer, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))) > 0
    soft = np.clip((hard - mn) / float(hard - soft_lo), 0, 1)
    a = np.ones(mn.shape, np.float32)
    a[near] = soft[near]
    a[outer > 0] = 0
    return a

def trim(img, a, pad):
    ys, xs = np.where(a > 0.02)
    x0, x1, y0, y1 = max(xs.min() - pad, 0), min(xs.max() + pad + 1, a.shape[1]), max(ys.min() - pad, 0), min(ys.max() + pad + 1, a.shape[0])
    return img[y0:y1, x0:x1], a[y0:y1, x0:x1]

def save_rgba(img, a, name, width, q=90):
    rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
    im = Image.fromarray(np.dstack([rgb, (a * 255).round().astype(np.uint8)]), "RGBA")
    h = round(im.height * width / im.width)
    im = im.resize((width, h), Image.LANCZOS)
    im.save(os.path.join(OUT, name + ".webp"), "WEBP", quality=q, alpha_quality=95, method=6)
    geo[name] = {"w": im.width, "h": im.height}

# ---- ① 로고, ③ 무이 캐릭터 로고 ----
for src, name, width in [("logo-korean-vertical.jpg", "story-logo", 752), ("mooi-cat-logo.jpg", "mooi-cat-logo", 1000)]:
    img = load(src); a = outer_alpha(img)
    img, a = trim(img, a, 6)
    save_rgba(img, a, name, min(width, img.shape[1]))

# ---- ② 아치 창가 무이 ----
img = load("arch-window-mooi.jpg"); H, W = img.shape[:2]
A = outer_alpha(img, hard=248, soft_lo=228)
gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY).astype(np.float32)
hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
def blur(m, s): return cv2.GaussianBlur(m, (0, 0), s)
def poly_mask(pts):
    m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.array(pts, np.int32)], 255); return m
def dil(m, r): return cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2*r+1, 2*r+1)))
def ero(m, r): return cv2.erode(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2*r+1, 2*r+1)))

# 꼬리
tpoly = poly_mask([(300, 735), (452, 735), (452, 862), (441, 905), (433, 1045), (300, 1045)])
dark = ((gray < 150) & (tpoly > 0)).astype(np.uint8) * 255
dark = cv2.morphologyEx(dark, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))
cnts, _ = cv2.findContours(dark, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
filled = np.zeros_like(dark)
for c in cnts:
    if cv2.contourArea(c) > 400: cv2.drawContours(filled, [c], -1, 255, -1)
soft = np.clip((200 - gray) / 60, 0, 1)
t_alpha = np.maximum(soft * (tpoly > 0), blur(ero(filled, 2).astype(np.float32) / 255, 1.0))
t_alpha *= blur(tpoly.astype(np.float32) / 255, 2.5)
t_alpha = np.clip(t_alpha, 0, 1)
t_inp = dil((t_alpha > 0.02).astype(np.uint8) * 255, 5) & tpoly
base = cv2.inpaint(img, t_inp, 9, cv2.INPAINT_TELEA)

# 나뭇잎 가지
LX0, LY0, LX1, LY1 = 640, 0, W, 385
box = np.zeros((H, W), np.uint8); box[LY0:LY1, LX0:LX1] = 255
h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
green = ((h >= 20) & (h <= 75) & (s > 45) & (box > 0)).astype(np.uint8) * 255
green = cv2.morphologyEx(green, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))
cnts, _ = cv2.findContours(green, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
leaf = np.zeros_like(green)
for c in cnts:
    if cv2.contourArea(c) > 120: cv2.drawContours(leaf, [c], -1, 255, -1)
leaf = dil(leaf, 4)
stem = np.zeros((H, W), np.uint8)
for pl in json.loads(os.environ.get("STEM", "[[[1170,0],[1130,22],[1060,70],[1000,105],[950,132],[900,168],[830,200]],[[1065,75],[1050,110],[1040,150]],[[900,168],[893,215],[880,270]]]")):
    cv2.polylines(stem, [np.array(pl, np.int32)], False, 255, 13)
nonwhite = ((gray < 238) | (s > 28)).astype(np.uint8) * 255
stem &= nonwhite
l_bin = (leaf | stem) & box
l_alpha = np.clip(blur(l_bin.astype(np.float32) / 255, 1.2) * 1.15, 0, 1)
base = cv2.inpaint(base, dil(l_bin, 2), 5, cv2.INPAINT_TELEA)

# 김
SX0, SY0, SX1, SY1 = 765, 675, 860, 930
med = cv2.medianBlur(gray.astype(np.uint8), 61).astype(np.float32)
sa = np.clip((gray - med - 4) / 18, 0, 1)
yy = np.arange(H, dtype=np.float32)[:, None] * np.ones((1, W), np.float32)
xx = np.ones((H, 1), np.float32) * np.arange(W, dtype=np.float32)[None, :]
sbox = np.zeros((H, W), np.float32); sbox[SY0:SY1, SX0:SX1] = 1
sbox *= np.clip((xx - SX0) / 12, 0, 1) * np.clip((SX1 - xx) / 12, 0, 1) * np.clip((yy - SY0) / 40, 0, 1) * np.clip((SY1 - yy) / 40, 0, 1)
s_alpha = blur(sa, 1.0) * sbox

OW = 1000; S = OW / W
def save_base():
    rgb = cv2.cvtColor(base, cv2.COLOR_BGR2RGB)
    im = Image.fromarray(np.dstack([rgb, (A * 255).round().astype(np.uint8)]), "RGBA").resize((OW, round(H * S)), Image.LANCZOS)
    im.save(os.path.join(OUT, "window-mooi.webp"), "WEBP", quality=84, alpha_quality=95, method=6)
    geo["window-mooi"] = {"w": im.width, "h": im.height}

def save_layer(name, alpha, color_fn, bbox, pivot):
    x0, y0, x1, y1 = bbox
    a = alpha[y0:y1, x0:x1]
    rgb = color_fn(x0, y0, x1, y1, a)
    im = Image.fromarray(np.dstack([rgb, (a * 255).round().astype(np.uint8)]), "RGBA")
    im = im.resize((max(1, round((x1-x0)*S)), max(1, round((y1-y0)*S))), Image.LANCZOS)
    im.save(os.path.join(OUT, name + ".webp"), "WEBP", quality=88, alpha_quality=92, method=6)
    geo[name] = {"left": round(x0/W*100, 3), "top": round(y0/H*100, 3), "width": round((x1-x0)/W*100, 3), "height": round((y1-y0)/H*100, 3),
                 "origin": f"{round((pivot[0]-x0)/(x1-x0)*100,1)}% {round((pivot[1]-y0)/(y1-y0)*100,1)}%"}

def unmatte(x0, y0, x1, y1, a):
    I = img[y0:y1, x0:x1].astype(np.float32); B = base[y0:y1, x0:x1].astype(np.float32)
    Aa = np.maximum(a, 1e-3)[..., None]
    F = np.clip((I - (1 - a)[..., None] * B) / Aa, 0, 255)
    return cv2.cvtColor(F.round().astype(np.uint8), cv2.COLOR_BGR2RGB)
def white(x0, y0, x1, y1, a): return np.full((y1-y0, x1-x0, 3), 255, np.uint8)

save_base()
save_layer("window-mooi-tail", t_alpha, unmatte, (300, 735, 455, 1048), (434, 1025))
save_layer("window-mooi-leaves", l_alpha, unmatte, (LX0, LY0, W, LY1), (1190, 0))
save_layer("window-mooi-steam", s_alpha, white, (SX0, SY0, SX1, SY1), (812, 925))
print(json.dumps(geo, ensure_ascii=False, indent=1))
if os.environ.get("STORY_DEBUG"):
    d = os.environ["STORY_DEBUG"]
    Image.fromarray(cv2.cvtColor(base, cv2.COLOR_BGR2RGB)).save(d + "/base.png")
    vis = np.zeros((H, W, 3), np.uint8); vis[..., 0] = (t_alpha*255); vis[..., 1] = (l_alpha*255); vis[..., 2] = (s_alpha*255)
    Image.fromarray(vis).save(d + "/masks.png")
