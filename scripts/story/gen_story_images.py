"""
/story 이미지 3종(장이사님 2026-12-15 지시)을 웹용 투명 WebP 로 만든다. 원본 JPG 는 source-art/story/ 에 그대로 보존(수정 없음).
실행: python scripts/story/gen_story_images.py   (Pillow, numpy, opencv-python 필요)
- story-logo.webp      : 공식 로고 '로고' 섹션용(여백만 자르고 바깥 흰 배경만 투명). 글자 속 흰색은 그대로.
- window-mooi*.webp    : 아치 창가 무이(바깥 흰 종이만 투명). 꼬리·김·나뭇잎 가지는 레이어로 분리(원화 = 레이어 + 메운 배경).
- mooi-cat-logo.webp   : 무이 캐릭터 로고(여백만 자르고 바깥 흰 배경만 투명, 아래 'Drip Coffee & Brunch' 검은 바는 제외).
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
    if name == "mooi-cat-logo":
        # 아래 'Drip Coffee & Brunch' 검은 바(장이사님 2026-12-18 지시)는 캐릭터·mooi 글자와 완전히 투명한 빈 줄로 떨어져 있다.
        # 빈 줄 위(그림 끝)에서 잘라 바를 제거하고, 다시 6px 여백을 붙인다.
        rows = (a > 0.02).any(axis=1)
        y = len(rows) - 1
        while y > 0 and not rows[y]: y -= 1
        while y > 0 and rows[y]: y -= 1
        if y > 0:
            while y > 0 and not rows[y]: y -= 1
            img, a = trim(img[:y + 1], a[:y + 1], 6)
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

# 꼬리: 몸통과 맞닿는 뿌리 경계선(CUT)에서 잘라, 꼬리 레이어는 경계선을 몸통 쪽으로 OVL px 더 겹쳐 자른다(흔들 때 틈 방지).
# 베이스는 꼬리 전체(뿌리까지)를 주변 유리 배경색으로 메꾼다. 몸통 픽셀은 건드리지 않는다.
OVL = 8
def tail_poly(shift):
    return poly_mask([(300, 735), (436, 735), (436, 790), (418, 830), (418, 960), (424, 976), (426 + shift, 986), (442 + shift, 1042), (442 + shift, 1052), (300, 1052)])
tpoly_cut = tail_poly(0)          # 베이스에서 지울 영역(정확한 경계)
tpoly = tail_poly(OVL)            # 꼬리 레이어가 가져갈 영역(몸통 쪽으로 겹침)
def dark_fill(poly):
    dark = ((gray < 150) & (poly > 0)).astype(np.uint8) * 255
    dark = cv2.morphologyEx(dark, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))
    cnts, _ = cv2.findContours(dark, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    f = np.zeros_like(dark)
    for c in cnts:
        if cv2.contourArea(c) > 400: cv2.drawContours(f, [c], -1, 255, -1)
    return f
filled = dark_fill(tpoly)
soft = np.clip((200 - gray) / 60, 0, 1)
t_alpha = np.maximum(soft * (tpoly > 0), blur(ero(filled, 2).astype(np.float32) / 255, 1.0))
t_alpha *= blur(tpoly.astype(np.float32) / 255, 1.2)
t_alpha = np.clip(t_alpha, 0, 1)
# 지울 영역: 꼬리 알파(+가장자리 번짐 6px)를 정확한 경계 안쪽에서만
erase = dil((np.maximum(soft * (tpoly_cut > 0), dark_fill(tpoly_cut) / 255.0) > 0.02).astype(np.uint8) * 255, 6) & tpoly_cut
# 배경색 추정: 꼬리·몸통·창틀·창턱을 뺀 유리 픽셀만으로 정규화 합성곱(어두운 몸통 색이 번지지 않게)
known = (gray > 168).astype(np.float32)
known[dil(((gray < 168) * 255).astype(np.uint8), 7) > 0] = 0
known[erase > 0] = 0
known[:, :300] = 0; known[1036:, :] = 0; known[:700, :] = 0; known[:, 560:] = 0
num = np.dstack([cv2.GaussianBlur(img[..., c].astype(np.float32) * known, (0, 0), 16) for c in range(3)])
den = np.maximum(cv2.GaussianBlur(known, (0, 0), 16), 1e-4)[..., None]
fillc = num / den
# 몸통·꼬리 같은 어두운 픽셀은 매끈한 배경색으로 바꿔 둔 사본에서 꼬리 자리를 인페인팅 → 몸통색이 번지지 않고 유리의 수채 얼룩결은 이어진다.
dark_all = dil(((gray < 168) * 255).astype(np.uint8), 3) > 0
tmp = img.copy(); tmp[dark_all] = fillc[dark_all].round().astype(np.uint8)
tmp_in = cv2.inpaint(tmp, erase, 14, cv2.INPAINT_TELEA)
lo = cv2.GaussianBlur(tmp_in.astype(np.float32), (0, 0), 5)
fillc2 = np.clip(fillc * 0.0 + lo + (tmp_in.astype(np.float32) - lo) * 1.0, 0, 255)
m = blur(erase.astype(np.float32) / 255, 1.3)[..., None]
base = np.clip(img.astype(np.float32) * (1 - m) + fillc2 * m, 0, 255).round().astype(np.uint8)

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
save_layer("window-mooi-tail", t_alpha, unmatte, (300, 735, 472, 1048), (454, 1020))  # 회전 중심은 몸통 털 안쪽 깊숙이
save_layer("window-mooi-leaves", l_alpha, unmatte, (LX0, LY0, W, LY1), (1190, 0))
save_layer("window-mooi-steam", s_alpha, white, (SX0, SY0, SX1, SY1), (812, 925))
# ---- ③ 4컷 시퀀스(무이 커피 향 음미): 1컷 캔버스(1199x1312)에 맞춰 정렬 후 바깥 흰 종이만 투명 처리 ----
# 2~4컷은 AI 로 다시 그린 이미지라 크기·위치가 조금씩 다르다. 창틀·벽돌 특징점(SIFT)으로 1컷에 대한 유사변환(크기+회전+이동)을 구해 맞춘다.
# (슬랙 지시의 수치 'x1.352, 위로 46px'는 부호가 반대여서 실측값을 썼다.)
def align_to_cut1(name):
    ref = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    mv = load(name)
    sift = cv2.SIFT_create(4000)
    ka, da = sift.detectAndCompute(ref, None)
    kb, db = sift.detectAndCompute(cv2.cvtColor(mv, cv2.COLOR_BGR2GRAY), None)
    ms = cv2.BFMatcher().knnMatch(db, da, k=2)
    good = [m for m, n2 in ms if m.distance < 0.7 * n2.distance]
    src = np.float32([kb[m.queryIdx].pt for m in good]); dst = np.float32([ka[m.trainIdx].pt for m in good])
    M, _ = cv2.estimateAffinePartial2D(src, dst, ransacReprojThreshold=2.0)
    return cv2.warpAffine(mv, M, (W, H), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_CONSTANT, borderValue=(255, 255, 255))
# 장이사님 지시(20:38): 1컷 전체가 고정 배경. 2~4컷은 '창틀 안쪽 고양이 머리·상반신 + 커피 김' 영역만 부드러운 마스크로 잘라 그 위에 겹친다
# (컷 사이 창틀·벽돌·유리 배경은 움직이거나 번지지 않고, 꼬리는 1컷 레이어가 맡는다).
gray1 = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
ZX0, ZY0, ZX1, ZY1 = 430, 470, 930, 1062          # 몸통·머리가 움직이는 범위(1컷 캔버스 기준). x<430 은 꼬리 쪽이라 제외
def cat_mask(imgs):
    # 1컷과 2·3·4컷 고양이 실루엣의 합집합. 컷이 쌓여 있어서(앞 컷이 아래에 깔림) 어느 컷의 머리·귀도 다음 컷 밖에 남지 않게 세 장이 같은 마스크를 쓴다.
    z = np.zeros((H, W), np.uint8)
    for g in [gray1] + [cv2.cvtColor(c, cv2.COLOR_BGR2GRAY) for c in imgs]:
        d = ((g < 112)).astype(np.uint8) * 255
        d[:ZY0] = 0; d[ZY1:] = 0; d[:, :ZX0] = 0; d[:, ZX1:] = 0
        d = cv2.morphologyEx(d, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3)))   # 가는 창살 제거(귀 끝은 살림)
        z |= d
    z = cv2.morphologyEx(z, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (45, 45)))  # 눈·진주 목걸이 같은 안쪽 밝은 곳 메움
    cnts, _ = cv2.findContours(z, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    f = np.zeros_like(z)
    for ct in cnts:
        if cv2.contourArea(ct) > 200: cv2.drawContours(f, [ct], -1, 255, -1)
    f = cv2.dilate(f, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (37, 37)))
    f[585:670, 455:795] = 255                      # 수염(1컷·각 컷 모두): 가는 선이라 따로 덮는다
    f[:, :ZX0 - 6] = 0
    # 커피 김(컵 윗부분 제외): 컷마다 김 모양이 달라서 같이 교체
    f[690:940, 745:900] = 255
    return np.clip(cv2.GaussianBlur(f.astype(np.float32) / 255, (0, 0), 6.0) * 1.0, 0, 1)
cuts = []
for src_name, name in [("story-cat-2-look.jpg", "window-mooi-2"), ("story-cat-3-lean.jpg", "window-mooi-3"), ("story-cat-4-sniff.jpg", "window-mooi-4")]:
    cuts.append((name, align_to_cut1(src_name)))
shared = cat_mask([c for _, c in cuts]); cuts = [(n, c, shared) for n, c in cuts]
ys, xs = np.where(np.max([m for _, _, m in cuts], axis=0) > 0.003)
x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1   # 세 컷 마스크의 합집합 영역만 잘라 가볍게(세 장 같은 위치·크기)
for name, c, a in cuts:
    rgb = cv2.cvtColor(c, cv2.COLOR_BGR2RGB)
    im = Image.fromarray(np.dstack([rgb, (a * 255).round().astype(np.uint8)])[y0:y1, x0:x1], "RGBA")
    im = im.resize((max(1, round(im.width * S)), max(1, round(im.height * S))), Image.LANCZOS)
    im.save(os.path.join(OUT, name + ".webp"), "WEBP", quality=82, alpha_quality=92, method=6)
    geo[name] = {"left": round(x0 / W * 100, 3), "top": round(y0 / H * 100, 3), "width": round((x1 - x0) / W * 100, 3), "height": round((y1 - y0) / H * 100, 3)}
print(json.dumps(geo, ensure_ascii=False, indent=1))
if os.environ.get("STORY_DEBUG"):
    d = os.environ["STORY_DEBUG"]
    Image.fromarray(cv2.cvtColor(base, cv2.COLOR_BGR2RGB)).save(d + "/base.png")
    vis = np.zeros((H, W, 3), np.uint8); vis[..., 0] = (t_alpha*255); vis[..., 1] = (l_alpha*255); vis[..., 2] = (s_alpha*255)
    Image.fromarray(vis).save(d + "/masks.png")
