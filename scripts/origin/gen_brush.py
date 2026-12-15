"""COFFEE ORIGIN 뒤 수채 붓터치 마스크. 장이사님이 주신 질감 참고 이미지(260x260, 파란 획 + 회색 체크무늬 = 투명 표시)에서
체크무늬(채도 0)는 지우고 파란 획의 진하기만 알파로 쓴다. 색은 CSS(background-color)가 입힌다. 3배 키울 때 붓결이 뭉개지지 않게
획 방향의 마른 붓 줄무늬를 더해 준다.
실행: python scripts/origin/gen_brush.py   → public/images/origin/brush.webp (흰색 + 알파)
"""
import os
import numpy as np
from PIL import Image, ImageFilter

ROOT = os.path.join(os.path.dirname(__file__), "..", "..")
src = np.array(Image.open(os.path.join(ROOT, "source-art", "origin", "brush-texture-ref-260x260.jpg")).convert("RGB")).astype(np.float32)
a = np.clip((src[..., 2] - src[..., 0]) / 150.0, 0, 1) ** 0.85       # 파랑-빨강 차이 = 획의 진하기(회색 격자는 0)
a = np.where(a < .06, 0, a)
ys, xs = np.where(a > 0.04)
a = a[max(ys.min() - 4, 0):ys.max() + 5, max(xs.min() - 4, 0):xs.max() + 5]
K = 3.2
im = Image.fromarray((a * 255).astype(np.uint8)).resize((round(a.shape[1] * K), round(a.shape[0] * K)), Image.LANCZOS)
im = im.filter(ImageFilter.UnsharpMask(radius=3, percent=120, threshold=2))
A = np.array(im).astype(np.float32) / 255
# 마른 붓 줄무늬: 가로로 길게 번진 잡음을 획 기울기(약 -18°)만큼 돌려 곱한다
rng = np.random.default_rng(7)
import cv2
streak = cv2.GaussianBlur(rng.random((A.shape[0] * 2, A.shape[1] * 2)).astype(np.float32), (0, 0), sigmaX=16, sigmaY=0.8)
streak = Image.fromarray(((streak - streak.min()) / (streak.max() - streak.min()) * 255).astype(np.uint8)).rotate(-18, resample=Image.BICUBIC)
S = np.array(streak).astype(np.float32) / 255
h, w = A.shape; oy, ox = (S.shape[0] - h) // 2, (S.shape[1] - w) // 2
S = S[oy:oy + h, ox:ox + w]
S = (S - S.mean()) / (S.std() + 1e-6)
A = np.clip(A * (0.86 + 0.15 * S) , 0, 1)
A = np.clip((A - .05) / .9, 0, 1) ** 0.5   # 진하기를 끌어올려 붓결은 남기고 속은 채운다
out = np.dstack([np.full(A.shape, 255, np.uint8)] * 3 + [(A * 255).round().astype(np.uint8)])
Image.fromarray(out, "RGBA").save(os.path.join(ROOT, "public", "images", "origin", "brush.webp"), "WEBP", quality=85, alpha_quality=90, method=6)
print(out.shape)
