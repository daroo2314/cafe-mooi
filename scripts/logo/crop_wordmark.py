"""공식 영문 로고 cafe-mooi_1_en.png 에서 `mooi` 워드마크 + 위아래 가로선 + `Drip Coffee & Brunch` 영역만 잘라 낸다.

- 픽셀을 바꾸지 않고 잘라내기(crop)만 한다. 지붕선·올리브 가지·열매 줄(692~1383행)은 포함하지 않는다.
- 결과: public/brand/hero/wordmark-en.png (1817×765, 검정 + 알파)
사용: python scripts/logo/crop_wordmark.py "<원본 경로>"
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

SRC = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("../01_원본자료_로고_인테리어/01_로고_시안/cafe-mooi_1_en.png")
OUT = Path(__file__).resolve().parents[2] / "public/brand/hero/wordmark-en.png"
BOX = (400, 1388, 2217, 2153)  # left, top, right, bottom (원본 2835×2835 기준)

im = Image.open(SRC)
a = np.array(im)
assert im.size == (2835, 2835), im.size
# 잘라 낸 위쪽 경계 바로 위에 가지·열매 픽셀이 없어야 한다(로고 다른 요소가 섞이지 않게)
assert not (a[1384:BOX[1], :, 3] > 0).any()
im.crop(BOX).save(OUT)
print("saved", OUT)
