"""
「한눈에 보는 구성」 도시락 상자 속 펜화(바게트 샌드위치·과일·쿠키·음료) 생성기.

    python -I scripts/sketch/gen_compose.py

gen_sketch.py 의 선 도구(wobble·hatch)를 그대로 써서 components/sketch/compose.generated.ts 를 만든다.
좌표는 상자 viewBox(520×330) 기준. 선 종류(k): o/h/d 는 펜선, 그 밖(bread·leaf…)은 채움(색은 CSS).
"""
import json, math, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gen_sketch import Art, bez, chain, ell, hatch, path_d, wobble  # noqa: E402


def shape(A, pts, fill, amp=.35):
    """채움 + 같은 윤곽의 펜선."""
    d = path_d(wobble(pts, amp), True)
    A.strokes.append({"d": d, "k": fill})
    A.strokes.append({"d": d, "k": "o"})


def line(A, pts, k="d", amp=.25):
    A.strokes.append({"d": path_d(wobble(pts, amp)), "k": k})


def shade(A, poly, angle, gap, k="h"):
    for ln in hatch(poly, angle, gap, jitter=.3, trim=.1, wob=.1):
        A.strokes.append({"d": path_d(ln), "k": k})


def baguette():
    """가로로 긴 바게트 샌드위치. 원점 기준으로 그린 뒤 살짝 기울여 왼쪽 칸에 놓는다."""
    A = Art("baguette", 520, 330)
    # 아래 빵: 양 끝이 뾰족하게 좁아지고 바닥만 완만하게 둥글다
    bottom = chain(bez((-128, 6), (-90, 16), (60, 18), (129, 2), 30),
                   bez((129, 2), (132, 14), (108, 36), (70, 40), 14),
                   bez((70, 40), (20, 46), (-60, 45), (-92, 39), 24),
                   bez((-92, 39), (-116, 34), (-134, 18), (-128, 6), 14))
    shape(A, bottom, "bread")
    shade(A, [(-104, 30), (-40, 35), (60, 34), (104, 27), (72, 39), (-20, 43), (-88, 37)], -55, 5)
    # 겹쳐 접힌 햄
    for x0, w, dy in [(-112, 70, 1), (-60, 74, -1), (-4, 70, 2), (46, 68, -1)]:
        top = [(x0 + w * i / 16, 1 + dy + 2.5 * math.sin(i / 16 * math.pi * 3)) for i in range(17)]
        low = [(x0 + w * i / 16, 14 + dy + 4.5 * math.sin(i / 16 * math.pi * 2.6 + 1)) for i in range(16, -1, -1)]
        shape(A, top + low, "ham", .25)
        line(A, bez((x0 + 8, 10 + dy), (x0 + 22, 3 + dy), (x0 + 38, 14 + dy), (x0 + w - 10, 7 + dy), 14), "h")
    # 토마토 슬라이스(비스듬히 보이는 납작한 원반)
    for cx in (-78, -18, 45, 96):
        shape(A, ell(cx, -1, 22, 9.5, rot=-6, n=28), "tomato", .2)
        line(A, ell(cx, -1, 16, 5.6, rot=-6, n=22), "h", .15)
        for dx in (-7, 1, 9):
            line(A, ell(cx + dx, -1 - dx * .1, 2, 1.3, n=8), "h", .05)
    # 물결 양상추: 빵 밖으로 살짝 비어져 나온다
    xs = [-122 + i * 4 for i in range(62)]
    taper = lambda x: max(.25, 1 - (abs(x) / 135) ** 4)
    top = [(x, -10 - 2 * math.sin(x / 11)) for x in xs]
    low = [(x, -5 + (9 * abs(math.sin(x / 13)) + 3 * math.sin(x / 4.6)) * taper(x)) for x in reversed(xs)]
    shape(A, top + low, "leaf", .3)
    for x in range(-108, 120, 26):
        line(A, bez((x, -9), (x + 3, -5), (x + 2, -2), (x + 7, 2), 8), "h", .1)
    # 위 빵: 길고 낮은 돔, 끝은 뾰족
    upper = chain(bez((-130, 3), (-127, -18), (-98, -36), (-50, -40), 24),
                  bez((-50, -40), (10, -46), (70, -42), (102, -30), 26),
                  bez((102, -30), (122, -22), (134, -10), (131, -2), 12),
                  bez((131, -2), (80, -13), (-70, -10), (-130, 3), 34))
    shape(A, upper, "bread")
    # 사선 칼집 4개: 벌어진 속살 + 들린 껍질 선
    for cx, cy in [(-78, -25), (-30, -28), (20, -29), (69, -25)]:
        a, b = (cx - 17, cy + 9), (cx + 17, cy - 10)
        slit = chain(bez(a, (cx - 10, cy - 4), (cx + 5, cy - 12), b, 14),
                     bez(b, (cx + 8, cy - 1), (cx - 4, cy + 7), a, 14))
        shape(A, slit, "crumb", .15)
        line(A, bez((a[0] + 5, a[1]), (cx + 1, cy + 5), (cx + 11, cy - 1), (b[0] + 1, b[1] + 3), 12), "d", .15)
        shade(A, [(cx - 6, cy + 9), (cx + 22, cy - 7), (cx + 27, cy - 2), (cx + 2, cy + 13)], 62, 3.6)
    shade(A, [(-122, -4), (-60, -13), (-70, -9), (-112, -1)], 58, 3.4)
    shade(A, [(70, -13), (128, -5), (118, -17), (86, -20)], 58, 3.4)
    return A


def place(strokes, cx, cy, rot, s):
    """원점 기준 선을 회전·확대해 옮긴다(M/L/Z 경로만 사용)."""
    c, n = math.cos(math.radians(rot)), math.sin(math.radians(rot))
    out = []
    for st in strokes:
        d = st["d"]
        closed = d.endswith(" Z")
        pts = [tuple(map(float, p.split())) for p in d[1:len(d) - (2 if closed else 0)].split(" L")]
        q = [(cx + (x * c - y * n) * s, cy + (x * n + y * c) * s) for x, y in pts]
        out.append({"d": path_d(q, closed), "k": st["k"]})
    return out


def fruit():
    A = Art("fruit", 520, 330)
    # 오렌지 단면
    shape(A, ell(338, 88, 27, 27), "orange")
    line(A, ell(338, 88, 21, 21), "h", .15)
    for i in range(8):
        a = math.radians(i * 45 + 12)
        line(A, [(338, 88), (338 + 20 * math.cos(a), 88 + 20 * math.sin(a))], "h", .15)
    # 딸기
    berry = chain(bez((382, 92), (384, 76), (404, 76), (409, 86), 10), bez((409, 86), (416, 76), (436, 78), (435, 94), 10),
                  bez((435, 94), (433, 114), (418, 128), (409, 130), 10), bez((409, 130), (398, 127), (382, 110), (382, 92), 12))
    shape(A, berry, "tomato", .25)
    shape(A, [(409, 88), (397, 84), (391, 74), (404, 78), (408, 66), (413, 77), (429, 72), (421, 83), (409, 88)], "leaf", .15)
    for x, y in [(394, 98), (408, 104), (423, 97), (401, 115), (417, 113)]:
        line(A, [(x, y), (x + 1.2, y + 3.5)], "d", 0)
    # 청포도
    for x, y in [(462, 76), (479, 83), (466, 93), (482, 101), (469, 111)]:
        shape(A, ell(x, y, 10, 10.5), "leaf", .15)
        line(A, ell(x, y, 6.5, 6.8, 190, 255), "h", .05)
    shape(A, chain(bez((460, 68), (460, 58), (468, 53), (476, 53), 8), [(476, 57)], bez((476, 57), (470, 58), (465, 62), (466, 68), 8)), "chip", .1)
    return A


def cookie():
    A = Art("cookie", 520, 330)
    shape(A, ell(350, 236, 41, 39), "bread", .9)
    line(A, ell(350, 236, 34, 32, 20, 130), "h", .3)
    for x, y, r in [(336, 222, 6), (362, 219, 4.5), (366, 244, 6.5), (341, 251, 5), (351, 234, 3.5)]:
        chip = ell(x, y, r, r * .8, rot=25, n=10)
        shape(A, chip, "chip", .5)
    shade(A, [(318, 250), (336, 268), (356, 274), (340, 275), (322, 265)], -40, 4)
    return A


def drink():
    A = Art("drink", 520, 330)
    body = chain([(446, 196), (446, 206)], bez((446, 206), (434, 212), (431, 218), (431, 230), 10), [(431, 272)],
                 bez((431, 272), (431, 284), (437, 287), (445, 287), 8), [(465, 287)],
                 bez((465, 287), (474, 287), (479, 284), (479, 272), 8), [(479, 230)],
                 bez((479, 230), (479, 218), (476, 212), (464, 206), 10), [(464, 196)])
    shape(A, body, "juice", .25)
    shape(A, [(444, 184), (466, 184), (467, 196), (443, 196)], "chip", .2)
    for x in (449, 455, 461):
        line(A, [(x, 186), (x, 194)], "h", .05)
    shape(A, [(431, 236), (479, 234), (479, 264), (431, 266)], "label", .2)
    line(A, ell(455, 250, 8, 8), "d", .15)
    for i in range(6):
        a = math.radians(i * 60)
        line(A, [(455, 250), (455 + 7 * math.cos(a), 250 + 7 * math.sin(a))], "h", .05)
    line(A, [(437, 220), (437, 232)], "h", .1)
    line(A, [(437, 270), (438, 279)], "h", .1)
    return A


def main():
    root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    data = {
        "Baguette": {"w": 520, "h": 330, "s": place(baguette().strokes, 152, 168, -17, .95)},
        "Fruit": fruit().data(),
        "Cookie": cookie().data(),
        "Drink": drink().data(),
    }
    dst = os.path.join(root, "components", "sketch", "compose.generated.ts")
    with open(dst, "w", encoding="utf-8") as f:
        f.write("// 자동 생성 파일: scripts/sketch/gen_compose.py 로 다시 만든다. 손으로 고치지 않는다.\n")
        f.write('import type { SketchData } from "./types";\n\n')
        for k, v in data.items():
            f.write(f"export const {k}: SketchData = {json.dumps(v, ensure_ascii=False, separators=(',', ':'))};\n")
    print("written", dst, {k: len(v["s"]) for k, v in data.items()})


if __name__ == "__main__":
    main()
