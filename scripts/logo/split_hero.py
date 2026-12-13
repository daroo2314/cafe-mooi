"""cafe-mooi_cat2_en.png(공식 원본 래스터)를 모션용 레이어로 '잘라서' 나눈다.
픽셀을 다시 그리거나 보정하지 않고, 원본 픽셀을 그대로 분리·크롭한다(형태 변형 없음).
사용: python split_hero.py <cat2_en.png> <출력폴더>
"""
import sys, json
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert("RGBA")
a = np.array(im)
op = a[..., 3] > 20
lab, n = ndi.label(op, structure=np.ones((3, 3)))
# 알파가 아주 옅은(1~20) 안티앨리어싱 가장자리 픽셀은 가장 가까운 덩어리에 붙여 원본과 동일하게 재합성되게 한다
_, (iy, ix) = ndi.distance_transform_edt(lab == 0, return_indices=True)
lab = np.where(a[..., 3] > 0, lab[iy, ix], 0)
op = lab > 0

def comp_of(x, y): return lab[y, x]
# 컴포넌트 식별(원본 기준 좌표): 지붕+가지 / 고양이몸 / 꼬리 / 글자·띠
roof_branch = lab[358, 95] or lab[355, 100]
cat = comp_of(260, 470)
tail = comp_of(185, 500)
assert roof_branch and cat and tail, (roof_branch, cat, tail)
ids = set(range(1, n + 1))
text_ids = [i for i in ids if i not in (roof_branch, cat, tail) and ndi.sum(op, lab, i) > 30]

R, G, B, A = [a[..., k].astype(int) for k in range(4)]
def layer(mask):
    o = np.zeros_like(a); o[mask] = a[mask]; return o

crop = (80, 230, 820, 670)  # 공통 크롭 박스(x0,y0,x1,y1)
APEX_X = 418

rb = lab == roof_branch
fruit = rb & ((R - B) > 14) & (A > 0)            # 갈색 열매 픽셀
fruit_lab, fn = ndi.label(fruit, structure=np.ones((3, 3)))
fr_sizes = ndi.sum(fruit, fruit_lab, range(1, fn + 1))
big = [i + 1 for i, s in enumerate(fr_sizes) if s > 150]
big.sort(key=lambda i: ndi.center_of_mass(fruit_lab == i)[1])  # 왼→오
assert len(big) == 2, big
fruitL = fruit_lab == big[0]; fruitR = fruit_lab == big[1]
fruit_all = fruitL | fruitR
xx = np.arange(a.shape[1])[None, :].repeat(a.shape[0], 0)
roof = rb & ~fruit_all & (xx <= APEX_X)
branch = rb & ~fruit_all & (xx > APEX_X)

# 눈(파란/청록) 픽셀: 고양이 컴포넌트 안에서만
cm = lab == cat
eye = cm & (B > 110) & (B - R > 40)
eye_d = ndi.binary_dilation(eye, iterations=2) & cm
ys, xs = np.where(eye_d)
print("eye bbox", xs.min(), xs.max(), ys.min(), ys.max(), eye.sum())
# 눈꺼풀 레이어: 눈 부분을 같은 털색으로 덮는 패치(원본 털 색 샘플)
fur = a[ys.min()-3:ys.max()+4, xs.min()-3:xs.max()+4]
fur_px = fur[(fur[..., 3] > 200) & (fur[..., 2] < 40)][:, :3]
fur_col = np.median(fur_px, axis=0).astype(np.uint8)
lid = np.zeros_like(a); lid[eye_d] = [*fur_col, 255]

layers = {
    "roof": roof, "branch": branch, "fruit-left": fruitL, "fruit-right": fruitR,
    "cat": cm, "tail": lab == tail,
    "wordmark": np.isin(lab, text_ids),
}
meta = {"viewBox": [0, 0, crop[2] - crop[0], crop[3] - crop[1]], "crop": crop, "apex": [APEX_X, 240]}
for k, m in layers.items():
    Image.fromarray(layer(m)).crop(crop).save(f"{out}/{k}.png", optimize=True)
Image.fromarray(lid).crop(crop).save(f"{out}/eyelid.png", optimize=True)
# 피벗 후보 좌표(원본 좌표 → 크롭 좌표)
def com(m):
    y, x = ndi.center_of_mass(m); ys_, xs_ = np.where(m); return [int(x) - crop[0], int(ys_.min()) - crop[1]]
meta["fruitLeftTop"] = com(fruitL); meta["fruitRightTop"] = com(fruitR)
tm = lab == tail; ty, tx = np.where(tm)
meta["tailPivot"] = [int(tx[ty > ty.max() - 6].mean()) - crop[0], int(ty.max()) - crop[1]]
meta["eye"] = [int(xs.min()) - crop[0], int(ys.min()) - crop[1], int(xs.max() - xs.min() + 1), int(ys.max() - ys.min() + 1)]
json.dump(meta, open(f"{out}/layers.json", "w"), indent=1)
print(meta)
# 합성 검증: 레이어를 원위치에 합치면 원본과 같아야 한다
comp = Image.new("RGBA", im.size)
for k in layers: comp = Image.alpha_composite(comp, Image.fromarray(layer(layers[k])))
diff = np.abs(np.array(comp).astype(int) - a.astype(int)).max()
print("재합성 최대 차이(0이면 원본과 동일):", diff)
