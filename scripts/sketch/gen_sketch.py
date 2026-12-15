"""
펜화(잉크 스케치) 일러스트 생성기 — 개발 시 1회 실행용.

    python -I scripts/sketch/gen_sketch.py

손으로 그린 듯 살짝 흔들리는 외곽선과 촘촘한 해칭(평행선·교차선)을 계산해서
components/sketch/art.generated.ts 에 선 데이터로 써 넣는다. 화면은 이 데이터를 인라인 SVG 로 그린다.
결과는 무작위 씨앗(seed)을 고정해 매번 같다. 공식 로고와는 무관한 새 장식 일러스트다.

선 종류(k): "o" 외곽선 / "h" 해칭(가는 선) / "d" 진한 해칭
그룹(g): 움직이는 부분 이름(crank·grounds·steam·tail·lid·eye·beans 등). 없으면 정지 부분.
"""
import json, math, os, random

R = random.Random(20261213)


def fmt(v):
    return f"{v:.1f}".rstrip("0").rstrip(".")


def path_d(pts, closed=False):
    s = "M" + " L".join(f"{fmt(x)} {fmt(y)}" for x, y in pts)
    return s + (" Z" if closed else "")


def wobble(pts, amp=0.6, step=6.0):
    """점 사이를 잘게 나누고 손 떨림처럼 살짝 흔든다(부드러운 노이즈)."""
    out = []
    phase = R.random() * 10
    t = 0.0
    for i in range(len(pts) - 1):
        (x0, y0), (x1, y1) = pts[i], pts[i + 1]
        L = math.hypot(x1 - x0, y1 - y0)
        n = max(1, int(L / step))
        nx, ny = (-(y1 - y0) / L, (x1 - x0) / L) if L else (0, 0)
        for j in range(n):
            u = j / n
            t += 1
            off = amp * (math.sin(t * 0.7 + phase) * 0.6 + (R.random() - 0.5) * 0.8)
            out.append((x0 + (x1 - x0) * u + nx * off, y0 + (y1 - y0) * u + ny * off))
    out.append(pts[-1])
    return out


def bez(p0, p1, p2, p3, n=24):
    pts = []
    for i in range(n + 1):
        t = i / n
        a = (1 - t) ** 3; b = 3 * (1 - t) ** 2 * t; c = 3 * (1 - t) * t * t; d = t ** 3
        pts.append((a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]))
    return pts


def ell(cx, cy, rx, ry, a0=0, a1=360, n=None, rot=0):
    n = n or max(12, int((abs(a1 - a0) / 360) * (rx + ry) * 0.9))
    cr, sr = math.cos(math.radians(rot)), math.sin(math.radians(rot))
    pts = []
    for i in range(n + 1):
        a = math.radians(a0 + (a1 - a0) * i / n)
        x, y = rx * math.cos(a), ry * math.sin(a)
        pts.append((cx + x * cr - y * sr, cy + x * sr + y * cr))
    return pts


def chain(*parts):
    out = []
    for p in parts:
        out += p if not out else p[1:] if out[-1] == p[0] else p
    return out


def hatch(poly, angle, spacing, jitter=0.5, trim=0.12, skip=0.0, wob=0.35):
    """다각형 안을 평행선으로 채운다(손으로 그은 듯 끝을 조금씩 짧게, 가끔 건너뜀)."""
    a = math.radians(angle)
    ca, sa = math.cos(a), math.sin(a)
    # 해칭 방향(u)과 수직(v) 좌표로 돌려서 v 마다 수평 스캔
    rot = [(x * ca + y * sa, -x * sa + y * ca) for x, y in poly]
    vs = [p[1] for p in rot]
    lines = []
    v = min(vs) + spacing * (0.3 + R.random() * 0.4)
    while v < max(vs):
        xs = []
        n = len(rot)
        for i in range(n):
            (x0, y0), (x1, y1) = rot[i], rot[(i + 1) % n]
            if (y0 <= v < y1) or (y1 <= v < y0):
                xs.append(x0 + (v - y0) * (x1 - x0) / (y1 - y0))
        xs.sort()
        for i in range(0, len(xs) - 1, 2):
            u0, u1 = xs[i], xs[i + 1]
            L = u1 - u0
            if L < 2 or R.random() < skip:
                continue
            u0 += L * trim * R.random(); u1 -= L * trim * R.random()
            vv = v + (R.random() - 0.5) * jitter
            p0 = (u0 * ca - vv * sa, u0 * sa + vv * ca)
            p1 = (u1 * ca - (vv + (R.random() - .5) * jitter) * sa, u1 * sa + (vv + (R.random() - .5) * jitter) * ca)
            lines.append(wobble([p0, p1], amp=wob, step=14) if L > 18 else [p0, p1])
        v += spacing * (0.8 + R.random() * 0.4)
    return lines


class Art:
    def __init__(self, name, w, h):
        self.name, self.W, self.H, self.strokes = name, w, h, []

    def o(self, pts, g=None, closed=False, amp=0.6, twice=False):
        self.strokes.append({"d": path_d(wobble(pts, amp), closed), "k": "o", **({"g": g} if g else {})})
        if twice:  # 펜을 두 번 지나간 듯한 겹선
            q = [(x + R.uniform(-.7, .7), y + R.uniform(-.7, .7)) for x, y in pts]
            self.strokes.append({"d": path_d(wobble(q, amp * 1.2)), "k": "h", **({"g": g} if g else {})})

    def h(self, poly, angle, spacing, g=None, dark=False, **kw):
        # 12/14 선 굵기 통일: 선이 굵어진 만큼 해칭 간격을 넓힌다(h 1.3배·최소 2.6, d 1.15배)
        spacing = spacing * 1.15 if dark else max(2.6, spacing * 1.3)
        for ln in hatch(poly, angle, spacing, **kw):
            self.strokes.append({"d": path_d(ln), "k": "d" if dark else "h", **({"g": g} if g else {})})

    def raw(self, d, k="o", g=None):
        self.strokes.append({"d": d, "k": k, **({"g": g} if g else {})})

    def bean(self, cx, cy, s=7, rot=0, g=None):
        body = ell(cx, cy, s, s * 0.68, rot=rot, n=18)
        self.o(body, g=g, closed=True, amp=0.25)
        self.h(body, rot + 75, 1.5, g=g, dark=True, trim=0.05, wob=0.1)
        r = math.radians(rot)
        crease = [(cx - s * .8 * math.cos(r) + s * .12 * math.sin(r), cy - s * .8 * math.sin(r)),
                  (cx, cy + s * .15), (cx + s * .8 * math.cos(r), cy + s * .8 * math.sin(r) - s * .1)]
        self.strokes.append({"d": path_d(crease), "k": "paper", **({"g": g} if g else {})})

    def data(self):
        return {"w": self.W, "h": self.H, "s": self.strokes}


# ───────────────────────── ② 핸드밀 그라인더 장면 ─────────────────────────
def grinder():
    A = Art("grinder", 540, 400)
    # 바닥 스크리블
    for y, x0, x1 in [(352, 20, 210), (358, 60, 300), (364, 150, 520), (347, 300, 500)]:
        A.o([(x0, y), (x1, y + R.uniform(-3, 3))], amp=0.8)
        A.h([(x0, y - 4), (x1, y - 4), (x1, y + 4), (x0, y + 4)], -8, 9, skip=.5)
    # 올리브 가지(브랜드 포인트) — 바닥에 놓인 잔가지
    stem = bez((40, 344), (70, 330), (100, 336), (132, 322), 20)
    A.o(stem, amp=.3)
    for t, side in [(4, 1), (8, -1), (12, 1), (16, -1), (19, 1)]:
        x, y = stem[t]
        tip = (x + 10 + R.uniform(0, 6), y - 14 * side)
        leaf = chain(bez((x, y), (x + 2, y - 8 * side), (tip[0] - 6, tip[1]), tip, 8), bez(tip, (tip[0] - 2, tip[1] + 6 * side), (x + 8, y), (x, y), 8))
        A.o(leaf, closed=True, amp=.2)
        A.h(leaf, 60 * side, 2.2, trim=.1, wob=.1)

    # 상자 몸통(정면·옆면·윗면)
    front = [(120, 196), (268, 192), (272, 336), (116, 340)]
    side = [(268, 192), (300, 172), (304, 312), (272, 336)]
    top = [(120, 196), (268, 192), (300, 172), (154, 176)]
    for p in (front, side, top):
        A.o(p, closed=True, twice=True)
    # 나뭇결: 정면은 가로 결, 옆면은 촘촘한 세로 결(어둡게), 윗면은 옅게
    A.h(front, -1.2, 5.2, trim=.3, skip=.15, wob=.6)
    A.h(side, 82, 2.4, dark=True, trim=.06)
    A.h(side, 30, 5, trim=.1)
    A.h(top, 8, 6, trim=.35, skip=.3)
    # 옹이 몇 개
    for cx, cy in [(160, 230), (232, 318)]:
        A.o(ell(cx, cy, 7, 3, n=14), closed=True, amp=.2)
        A.o(ell(cx, cy, 13, 5.5, 200, 520, n=20), amp=.3)
    # 서랍
    drawer = [(146, 272), (246, 270), (247, 312), (145, 314)]
    A.o(drawer, closed=True, twice=True)
    A.h([(146, 272), (246, 270), (246, 276), (146, 278)], 0, 2, dark=True)
    A.o(ell(196, 294, 6, 6, n=16), closed=True, amp=.2)
    A.h(ell(196, 294, 6, 6, n=16), 45, 1.6, dark=True)
    # 금속 보울(촘촘하고 어두운 세로 해칭)
    rim = ell(210, 176, 74, 14, n=60)
    dome = chain(ell(210, 176, 74, 50, 180, 360, n=60))
    A.o(rim, closed=True, amp=.3)
    A.o(dome, amp=.4, twice=True)
    A.h(dome + [dome[0]], 90, 2.0, dark=True, trim=.04)
    A.h(dome + [dome[0]], 70, 3.6, trim=.06)
    # 축과 너트
    A.o([(206, 126), (206, 108)], amp=.2); A.o([(214, 126), (214, 108)], amp=.2)
    A.o([(200, 108), (220, 108), (220, 100), (200, 100)], closed=True, amp=.2)
    A.h([(200, 108), (220, 108), (220, 100), (200, 100)], 90, 1.6, dark=True)
    # 손잡이(회전)
    arm1 = bez((210, 104), (250, 92), (300, 82), (350, 86), 24)
    arm2 = bez((210, 112), (252, 100), (300, 92), (348, 96), 24)
    A.o(arm1, g="crank", amp=.3); A.o(arm2, g="crank", amp=.3)
    A.h(arm1 + arm2[::-1], 70, 2.2, g="crank", dark=True)
    A.o([(346, 90), (346, 66)], g="crank", amp=.2); A.o([(352, 90), (352, 66)], g="crank", amp=.2)
    cap = chain(ell(349, 62, 16, 11, 180, 360, n=24), [(365, 62), (333, 62)])
    A.o(cap, g="crank", closed=True, amp=.3)
    A.h(cap, 100, 2.8, g="crank")
    A.o(ell(210, 104, 6, 6, n=14), closed=True, amp=.2)
    # 떨어지는 가루
    for i, (x, y) in enumerate([(258, 318), (262, 326), (255, 334), (260, 342), (264, 336)]):
        A.raw(f"M{x} {y} l0.8 0.6", "grain", "grounds")

    # 원두 자루(교차 해칭)
    sack = [(x + 60, y) for x, y in chain(bez((300, 262), (330, 226), (380, 214), (418, 226), 16), bez((418, 226), (448, 256), (458, 300), (440, 336), 16),
                 bez((440, 336), (400, 352), (346, 350), (316, 336), 16), bez((316, 336), (300, 310), (292, 286), (300, 262), 12))]
    A.raw(path_d(sack, True), "fill")
    A.o(sack, closed=True, twice=True)
    A.h(sack, 40, 3.2, trim=.05)
    A.h(sack, -40, 3.2, trim=.05)
    A.h(sack, 88, 7, trim=.1, skip=.3)
    mouth = ell(430, 238, 46, 14, rot=-8, n=40)
    A.o(mouth, closed=True, amp=.3)
    for i in range(8):
        a = R.uniform(0, 2 * math.pi); r = R.uniform(0, .8)
        A.bean(430 + 34 * r * math.cos(a), 238 + 8 * r * math.sin(a), s=4.2, rot=R.uniform(0, 180))

    # 커피잔
    cx, cy = 352, 318
    # 잔 실루엣을 종이색으로 먼저 채워 뒤의 자루 선을 가린다
    sil = chain(ell(cx, cy, 52, 15, 180, 360, n=30), [(cx + 52, cy)], bez((cx + 52, cy), (cx + 90, cy), (cx + 90, cy + 44), (cx + 40, cy + 46), 10),
                ell(cx, cy + 52, 66, 13, 0, 180, n=30), [(cx - 52, cy)])
    A.raw(path_d(sil, True), "fill")
    A.o(ell(cx, cy, 52, 15, n=60), closed=True, twice=True)
    surface = ell(cx, cy + 2, 44, 11, n=50)
    A.o(surface, closed=True, amp=.2)
    A.h(surface, 8, 1.4, dark=True, trim=.02)
    body = chain(ell(cx, cy, 52, 15, 0, 180, n=30)[::-1], [(cx - 52, cy), (cx - 40, cy + 46)], ell(cx, cy + 46, 40, 10, 180, 0, n=30)[::-1] if False else ell(cx, cy + 46, 40, 10, 180, 360, n=30)[::-1], [(cx + 40, cy + 46), (cx + 52, cy)])
    A.o([(cx - 52, cy), (cx - 40, cy + 46)], amp=.3); A.o([(cx + 52, cy), (cx + 40, cy + 46)], amp=.3)
    A.o(ell(cx, cy + 46, 40, 10, 0, 180, n=30), amp=.3, twice=True)
    # 잔 몸통 무늬(세로 잎 모양 띠)
    for i in range(-4, 5):
        x = cx + i * 10
        A.o([(x, cy + 20), (x - 1.5, cy + 36)], amp=.1)
    A.o(ell(cx, cy + 16, 50, 12, 10, 170, n=40), amp=.2)
    A.o(ell(cx, cy + 40, 44, 11, 10, 170, n=40), amp=.2)
    A.h([(cx - 52, cy + 2), (cx + 52, cy + 2), (cx + 40, cy + 46), (cx - 40, cy + 46)], 75, 5, trim=.2, skip=.4)
    # 손잡이
    A.o(chain(bez((cx + 50, cy + 8), (cx + 82, cy + 2), (cx + 84, cy + 40), (cx + 42, cy + 40), 20)), amp=.3, twice=True)
    # 받침
    A.o(ell(cx, cy + 52, 66, 13, 0, 180, n=40), amp=.3, twice=True)
    # 김
    for i, x in enumerate([cx - 18, cx, cx + 18]):
        A.o(bez((x, cy - 12), (x - 10, cy - 30), (x + 10, cy - 44), (x, cy - 64), 18), g="steam", amp=.2)
    # 흩어진 원두
    for x, y, r in [(92, 330, 20), (104, 316, 140), (290, 350, 60), (300, 338, 160), (500, 352, 30), (82, 350, 100), (276, 362, 10), (470, 360, 120)]:
        A.bean(x, y, s=6.5, rot=r)
    return A


# ───────────────────── 사선 구분선 + 드립 주전자 + 날리는 원두 ─────────────────────
def divider():
    A = Art("divider", 1200, 240)
    # 섹션을 가르는 긴 사선(두 번 그은 펜선)
    A.o([(0, 214), (1200, 120)], amp=1.0, twice=True)
    # 주전자(기울여 따르는 모양) — 오른쪽 위
    ox, oy = 940, 34
    def T(x, y, ang=-18):
        a = math.radians(ang); return (ox + x * math.cos(a) - y * math.sin(a), oy + x * math.sin(a) + y * math.cos(a))
    body = [T(*p) for p in chain(bez((0, 40), (-6, 10), (20, 0), (60, 0), 12), bez((60, 0), (100, 0), (118, 12), (112, 44), 12),
                                 bez((112, 44), (108, 70), (90, 78), (56, 78), 12), bez((56, 78), (20, 78), (4, 66), (0, 40), 12))]
    A.o(body, closed=True, twice=True, g="kettle")
    A.h(body, 64, 2.4, trim=.06, g="kettle")
    # (검수 S3: 교차 방향 해칭 한 줄 뺌 — 한 방향만 남김)
    lid = [T(*p) for p in ell(58, 0, 30, 7, 180, 360, n=20)]
    A.o(lid, amp=.2, g="kettle")
    A.o([T(*p) for p in ell(58, -9, 5, 4, n=12)], closed=True, amp=.1, g="kettle")
    handle = [T(*p) for p in bez((108, 10), (150, 0), (150, 70), (106, 60), 18)]
    A.o(handle, amp=.3, twice=True, g="kettle")
    spout = [T(*p) for p in bez((4, 52), (-30, 58), (-50, 30), (-86, 18), 18)]
    spout2 = [T(*p) for p in bez((6, 62), (-34, 68), (-56, 38), (-88, 26), 18)]
    A.o(spout, amp=.2, g="kettle"); A.o(spout2, amp=.2, g="kettle")
    A.h(spout + spout2[::-1], 30, 2.2, dark=True, g="kettle")
    tip = T(-87, 22)
    # 물줄기(움직임) → 사선 위 드리퍼로
    A.o(bez(tip, (tip[0] - 6, tip[1] + 20), (tip[0] - 4, tip[1] + 50), (tip[0] - 2, 128), 16), g="stream", amp=.15)
    # 드리퍼 + 서버 (사선 위에 놓임)
    dx, dy = tip[0] - 2, 140
    drip = [(dx - 26, dy - 10), (dx + 26, dy - 10), (dx + 12, dy + 10), (dx - 12, dy + 10)]
    A.o(drip, closed=True, twice=True)
    A.h(drip, 80, 2.6, trim=.05)
    server = chain(bez((dx - 14, dy + 12), (dx - 30, dy + 22), (dx - 26, dy + 40), (dx - 20, dy + 44), 10), [(dx + 20, dy + 44)],
                   bez((dx + 20, dy + 44), (dx + 26, dy + 40), (dx + 30, dy + 22), (dx + 14, dy + 12), 10))
    A.o(server, amp=.3, twice=True)
    A.h([(dx - 24, dy + 30), (dx + 24, dy + 30), (dx + 20, dy + 44), (dx - 20, dy + 44)], 10, 1.6, dark=True)
    # 날리는 원두
    for i, (x, y, r) in enumerate([(700, 60, 30), (740, 30, 110), (770, 84, 70), (812, 46, 150), (660, 98, 10), (846, 92, 40)]):
        A.bean(x, y, s=7, rot=r, g=f"bean{i % 3}")
    return A


# ───────────────────── 테이블과 의자(섹션 경계에 걸침) ─────────────────────
def table():
    A = Art("table", 640, 300)
    # 둥근 테이블
    top = ell(320, 130, 120, 30, n=80)
    A.o(top, closed=True, twice=True)
    A.h(top, 4, 3.4, trim=.1)
    A.o(ell(320, 136, 120, 30, 0, 180, n=60), amp=.3)
    A.h(chain(ell(320, 130, 120, 30, 0, 180, n=40), ell(320, 136, 120, 30, 180, 0, n=40)), 90, 1.6, dark=True)
    # 다리(받침대)
    for dx in (-6, 6):
        A.o([(320 + dx, 166), (320 + dx * .8, 268)], amp=.3)
    A.h([(314, 166), (326, 166), (325, 268), (315, 268)], 90, 1.8, dark=True)
    A.o(ell(320, 272, 46, 9, n=40), closed=True, twice=True)
    A.h(ell(320, 272, 46, 9, n=40), 0, 1.8, dark=True)
    # 잔과 받침
    A.o(ell(306, 120, 22, 6, n=30), closed=True, amp=.2)
    cup = chain([(292, 106), (320, 106)], bez((320, 106), (320, 118), (312, 120), (306, 120), 6), bez((306, 120), (300, 120), (292, 118), (292, 106), 6))
    A.o(cup, closed=True, amp=.2)
    A.h(cup, 80, 1.8, trim=.05)
    A.o(ell(306, 106, 14, 3.5, n=20), closed=True, amp=.1)
    A.h(ell(306, 106, 14, 3.5, n=20), 0, 1.1, g="cupin", dark=True)  # 모바일에서는 숨김(CSS)
    A.o(bez((320, 108), (330, 106), (330, 116), (318, 116), 8), amp=.1)
    for x in (300, 312):
        A.o(bez((x, 100), (x - 6, 90), (x + 6, 82), (x, 70), 12), g="steam", amp=.15)

    def chair(cx, flip):
        f = -1 if flip else 1
        seat = ell(cx, 178, 58, 15, n=60)
        A.o(seat, closed=True, twice=True)
        A.h(seat, 90, 2.8, dark=True, trim=.04)  # 12/14 검수 S2: 좌판 해칭 간격 ×1.4
        A.h(seat, 20 * f, 4.2, trim=.08)
        A.o(ell(cx, 184, 58, 15, 0, 180, n=40), amp=.3)
        # 등받이(곡선 살)
        back_top = bez((cx - 56 * f, 176), (cx - 60 * f, 90), (cx + 10 * f, 70), (cx + 52 * f, 112), 30)
        A.o(back_top, twice=True, amp=.4)
        for k in range(6):
            t = 0.15 + k * 0.14
            bx, by = back_top[int(t * 30)]
            A.o([(bx, by), (bx + 4 * f, 172)], amp=.25)
        for lx, ly in [(cx - 44, 190), (cx + 44, 190), (cx - 22, 196), (cx + 22, 196)]:
            A.o([(lx, ly), (lx + (lx - cx) * .12, 286)], amp=.3)
        A.o(ell(cx, 238, 44, 9, 0, 180, n=30), amp=.3)

    chair(150, False)
    chair(490, True)
    # 바닥 스크리블
    for y, x0, x1 in [(288, 40, 270), (292, 360, 610), (282, 120, 520)]:
        A.o([(x0, y), (x1, y + R.uniform(-3, 3))], amp=.8)
    return A


# ───────────────────── ③ 창가의 고양이 ─────────────────────
def cat():
    A = Art("cat", 360, 400)
    # 아치창 프레임(나무 결 해칭)
    outer = chain([(56, 330)], ell(180, 150, 124, 120, 180, 360, n=60), [(304, 330)])
    inner = chain([(72, 330)], ell(180, 152, 108, 104, 180, 360, n=60), [(288, 330)])
    A.o(outer, twice=True); A.o(inner, twice=True)
    A.h(outer + inner[::-1], 90, 2.2, trim=.03)
    # 창살
    A.o([(180, 48), (180, 330)], amp=.4, twice=True)
    A.o([(72, 196), (288, 196)], amp=.4, twice=True)
    # 유리 빛(사선 몇 줄)
    for x0 in (210, 226, 242):
        A.o([(x0, 120), (x0 + 30, 90)], amp=.3)
    # 창밖 올리브 가지
    stem = bez((290, 70), (260, 86), (236, 104), (206, 136), 20)
    A.o(stem, amp=.3)
    for t, s in [(3, 1), (6, -1), (9, 1), (12, -1), (15, 1), (18, -1)]:
        x, y = stem[t]
        tip = (x - 14, y - 12 * s)
        leaf = chain(bez((x, y), (x - 4, y - 8 * s), (tip[0] + 4, tip[1]), tip, 8), bez(tip, (tip[0] + 2, tip[1] + 6 * s), (x - 8, y), (x, y), 8))
        A.o(leaf, closed=True, amp=.2)
        A.h(leaf, 40, 2, trim=.1)
    # 창턱 테이블
    sill = [(26, 330), (334, 330), (330, 346), (30, 346)]
    A.o(sill, closed=True, twice=True)
    A.h(sill, 2, 2.6, trim=.15)
    A.h(sill, 90, 3.2, dark=True, trim=.02)
    # 꼬리(살랑임)
    tail = chain(bez((150, 326), (192, 330), (222, 316), (226, 292), 18), bez((226, 292), (228, 278), (214, 270), (204, 278), 10))
    tail2 = chain(bez((150, 318), (186, 322), (212, 308), (214, 290), 18), bez((214, 290), (216, 282), (208, 280), (204, 278), 8))
    A.o(tail, g="tail", amp=.3); A.o(tail2, g="tail", amp=.3)
    A.h(tail + tail2[::-1], 60, 2.4, g="tail", trim=.05)
    # 몸통 실루엣
    body = chain(bez((98, 328), (82, 290), (90, 236), (116, 214), 18), bez((116, 214), (106, 196), (108, 174), (118, 160), 10),
                 [(122, 134), (140, 154)], bez((140, 154), (150, 150), (162, 150), (172, 154), 6), [(190, 134), (192, 162)],
                 bez((192, 162), (202, 178), (200, 198), (188, 214), 10), bez((188, 214), (212, 238), (216, 290), (196, 328), 18))
    A.raw(path_d(body, True), "fill")
    A.o(body, twice=True, amp=.4)
    # 털 결: 몸 옆쪽만 촘촘히(가슴은 비움)
    left = [(98, 328), (88, 280), (100, 232), (122, 216), (124, 328)]
    right = [(196, 328), (214, 280), (200, 232), (186, 216), (170, 328)]
    A.h(left, 75, 2.4, trim=.08)
    A.h(right, 105, 2.4, trim=.08)
    A.h([(118, 162), (124, 140), (138, 156), (130, 178)], 70, 2, trim=.05)
    A.h([(190, 140), (192, 162), (184, 176), (176, 156)], 110, 2, trim=.05)
    # 가슴 털 몇 가닥
    for x, y in [(150, 226), (160, 232), (170, 226), (156, 248), (166, 252)]:
        A.o([(x, y), (x - 2, y + 10)], amp=.1)
    # 앞발
    A.o(bez((132, 328), (128, 300), (134, 276), (140, 262), 12), amp=.2)
    A.o(bez((172, 328), (176, 300), (170, 276), (164, 262), 12), amp=.2)
    for x in (126, 132, 170, 176):
        A.o([(x, 324), (x, 328)], amp=.05)
    # 귀 안쪽
    A.o([(126, 144), (134, 156)], amp=.1); A.o([(186, 144), (180, 158)], amp=.1)
    # 눈(파랑) + 눈꺼풀(깜빡임)
    for ex in (144, 170):
        A.raw(path_d(ell(ex, 178, 6.5, 5, n=18), True), "eye")
        A.raw(path_d([(ex - .8, 174.5), (ex - .8, 181.5)]), "o")
        A.raw(path_d(ell(ex, 178, 7.2, 5.6, 180, 360, n=12) + [(ex - 7.2, 178)], True), "lid", "lid")
    # 코·입·수염
    A.o([(153, 188), (157, 192), (161, 188), (153, 188)], closed=True, amp=.05)
    A.o(bez((157, 192), (157, 198), (150, 200), (148, 196), 8), amp=.05)
    A.o(bez((157, 192), (157, 198), (164, 200), (166, 196), 8), amp=.05)
    for y0, y1 in [(194, 190), (198, 200)]:
        A.o([(142, y0), (112, y1)], amp=.2); A.o([(172, y0), (202, y1)], amp=.2)
    # 커피잔
    cup = chain([(236, 290), (290, 290)], bez((290, 290), (290, 314), (280, 326), (264, 326), 10), bez((264, 326), (248, 326), (236, 314), (236, 290), 10))
    A.o(cup, closed=True, twice=True)
    A.h(cup, 78, 2.8, trim=.1)
    A.o(ell(263, 290, 27, 6, n=30), closed=True, amp=.2)
    A.h(ell(263, 291, 22, 4, n=24), 0, 1.2, dark=True)
    A.o(bez((290, 296), (306, 294), (306, 316), (286, 314), 12), amp=.2, twice=True)
    A.o(ell(263, 328, 40, 6, 0, 180, n=30), amp=.2)
    for x in (252, 272):
        A.o(bez((x, 280), (x - 8, 266), (x + 8, 252), (x, 236), 14), g="steam", amp=.15)
    return A


# ───────────────────── ① 소개 아이콘 4종 ─────────────────────
def icons():
    """장이사님 참고 이미지(12/15)를 따라 그린 가는 펜화. 좌표는 참고 이미지를 4배 키운 칸(640×480) 기준."""
    out = {}
    K = 0.16

    def icon(name, cx):
        A = Art("icon-" + name, 96, 80)
        P = lambda pts: [(48 + (x - cx) * K, 3 + y * K) for x, y in pts]

        def o(pts, closed=False, g=None):
            q = P(pts)
            A.o(q + q[:1] if closed else q, g=g, amp=.12)

        def h(pts, angle, spacing=2.2, k="h"):
            for ln in hatch(P(pts), angle, spacing, jitter=.2, trim=.05, wob=.08):
                A.strokes.append({"d": path_d(ln), "k": k})

        return A, o, h

    # 드립포트 · 물줄기 · 드리퍼 · 서버 · 바닥선
    A, o, h = icon("drip", 325)
    pot = chain(bez((92, 140), (96, 95), (118, 74), (160, 70), 10), [(258, 72)],
                bez((258, 72), (298, 78), (312, 100), (310, 140), 10), [(294, 303), (108, 303), (92, 140)])
    o(pot); h(pot, 70, 2.1)
    o(bez((149, 71), (156, 18), (240, 18), (251, 71), 14))
    o(bez((94, 138), (28, 138), (22, 250), (103, 252), 16))
    o(chain(bez((304, 212), (352, 200), (366, 165), (398, 140), 10), bez((398, 140), (428, 118), (440, 108), (450, 112), 6), [(466, 237)]), g="stream")
    cone = [(383, 239), (542, 239), (498, 303), (427, 303)]
    o(cone, True); h(cone, 89, 2.1)
    o(chain([(414, 318), (510, 318)], bez((510, 318), (536, 338), (548, 360), (545, 390), 8), bez((545, 390), (542, 415), (535, 422), (520, 423), 6),
            [(404, 423)], bez((404, 423), (386, 420), (380, 405), (380, 385), 6), bez((380, 385), (382, 352), (392, 332), (414, 318), 8)))
    h([(394, 388), (538, 386), (528, 408), (398, 409)], 0, 1.0, "d")
    o([(332, 445), (606, 445)])
    out["drip"] = A.data()

    # 삼각 토스트 두 조각 + 접시 곡선
    A, o, h = icon("sandwich", 320)
    t1 = [(92, 303), (272, 70), (354, 317)]
    o(t1, True); h(t1, 30, 2.1)
    t2 = [(262, 367), (432, 119), (562, 356)]
    o(t2, True); h(t2, -27, 2.1)
    o(chain(bez((300, 300), (360, 290), (400, 312), (455, 292), 12), bez((455, 292), (490, 280), (515, 308), (548, 303), 8)))
    h([(285, 334), (540, 332), (556, 352), (272, 362)], -4, 1.1, "d")
    o(bez((40, 369), (210, 455), (430, 455), (602, 369), 32))
    out["sandwich"] = A.data()

    # 줄무늬 어닝 · 아치창 두 개 · 출입문 · 지붕/바닥선
    A, o, h = icon("store", 317)
    o([(120, 43), (515, 43)])
    o([(70, 95), (566, 95)])
    o([(95, 434), (95, 97)]); o([(541, 97), (541, 434)])
    band = [(104, 100), (534, 100), (534, 146), (104, 146)]
    o([(104, 146), (534, 146)]); h(band, 90, 1.7, "d")
    scallops = []
    for i in range(6):
        x1 = 488 - i * 76 if i < 5 else 108
        x0 = 488 - (i - 1) * 76 if i else 488
        if i:
            scallops += bez((x0, 214), (x0 - 16, 240), (x1 + 16, 240), (x1, 214), 8)
    o(chain([(108, 148), (524, 148), (488, 214)], scallops, [(108, 148)]))
    h([(108, 150), (521, 150), (488, 214), (108, 214)], 70, 2.4)
    for x in (148, 394):
        arch = chain([(x, 420)], [(x, 290)], bez((x, 290), (x, 226), (x + 94, 226), (x + 94, 290), 14), [(x + 94, 420)])
        o(arch); h(arch, 48, 2.1); o([(x + 47, 243), (x + 47, 420)])
    door = [(278, 420), (278, 289), (357, 289), (357, 420)]
    o(door); h([(286, 302), (340, 302), (340, 420), (286, 420)], 90, 1.8, "d")
    o([(28, 435), (606, 435)])
    out["store"] = A.data()

    # 뚜껑 열린 도시락 + 젓가락
    A, o, h = icon("lunchbox", 317)
    lid = [(114, 199), (181, 40), (520, 40), (533, 199)]
    o(lid); h(lid, 82, 2.0)
    o([(77, 211), (578, 211), (548, 408), (101, 408)], True)
    h([(84, 215), (572, 215), (570, 232), (86, 232)], 0, 1.0, "d")
    h([(112, 232), (532, 232), (537, 249), (112, 249)], 0, 1.0, "d")
    o([(299, 250), (299, 392)]); o([(312, 317), (558, 317)])
    tri = [(128, 355), (192, 267), (261, 369)]
    o(tri, True); h(tri, 40, 1.8)
    for cx, cy, r in [(375, 276, 28), (468, 271, 24)]:
        c = ell(cx, cy, r, r, n=20)
        o(c, True); h(c, 45, 1.0, "d")
    o(bez((350, 370), (375, 335), (415, 335), (440, 370), 10)); o(bez((440, 370), (465, 335), (510, 335), (535, 368), 10))
    o([(50, 446), (390, 422)]); o([(63, 467), (401, 445)])
    out["lunchbox"] = A.data()
    return out


# ───────────────────── 히어로 스토리: 창가의 도도한 고양이 ─────────────────────
def hero():
    """카페 mooi 의 아치창 아래, 점무늬 고양이가 커피를 힐끗 보고는 고개를 치켜드는 장면.
    공식 로고를 다시 그린 것이 아니라 새로 그린 펜화 장면이다(로고 원본 파일은 쓰지 않는다)."""
    A = Art("hero", 640, 420)
    F = "frame"
    # 지붕선(펜선 두 번)과 벽
    A.o([(36, 156), (330, 62), (604, 146)], g=F, amp=.8, twice=True)
    A.o([(92, 140), (92, 336)], g=F, amp=.5); A.o([(572, 136), (572, 336)], g=F, amp=.5)
    A.h([(92, 140), (330, 66), (330, 120), (92, 196)], 18, 7, g=F, trim=.3, skip=.35)
    A.h([(330, 66), (572, 136), (572, 190), (330, 120)], -18, 7, g=F, trim=.3, skip=.35)
    # 아치창
    outer = chain([(214, 332)], ell(330, 220, 116, 112, 180, 360, n=60), [(446, 332)])
    inner = chain([(228, 332)], ell(330, 222, 102, 98, 180, 360, n=60), [(432, 332)])
    A.o(outer, g=F, twice=True); A.o(inner, g=F, twice=True)
    A.h(outer + inner[::-1], 90, 2.4, g=F, trim=.03)
    A.o([(330, 124), (330, 332)], g=F, amp=.4); A.o([(228, 240), (432, 240)], g=F, amp=.4)
    for x0 in (362, 378, 394):
        A.o([(x0, 190), (x0 + 26, 162)], g=F, amp=.3)
    # 벽돌 몇 장(옅게)
    for x, y in [(118, 220), (150, 250), (126, 290), (500, 210), (530, 260), (488, 300)]:
        b = [(x, y), (x + 26, y), (x + 26, y + 10), (x, y + 10)]
        A.o(b, g=F, closed=True, amp=.25); A.h(b, 0, 3, g=F, trim=.2)
    # 창턱
    sill = [(60, 332), (600, 332), (596, 348), (64, 348)]
    A.o(sill, g=F, closed=True, twice=True)
    A.h(sill, 2, 2.8, g=F, trim=.15); A.h(sill, 90, 3.4, g=F, dark=True, trim=.02)

    # 올리브 가지(지붕에서 늘어짐, 살랑임)
    stem = bez((350, 70), (400, 92), (450, 128), (520, 178), 24)
    A.o(stem, g="branch", amp=.3, twice=True)
    for t, sd in [(4, 1), (7, -1), (10, 1), (13, -1), (16, 1), (19, -1), (22, 1)]:
        x, y = stem[t]
        tip = (x + 18, y - 14 * sd + 8)
        leaf = chain(bez((x, y), (x + 4, y - 9 * sd), (tip[0] - 6, tip[1] - 2 * sd), tip, 8), bez(tip, (tip[0] - 4, tip[1] + 6 * sd), (x + 8, y + 2), (x, y), 8))
        A.o(leaf, g="branch", closed=True, amp=.2)
        A.h(leaf, 50 * sd, 1.8, g="branch", trim=.08)
    for fx, fy in [(446, 154), (462, 148)]:
        A.o([(fx - 6, fy - 22), (fx, fy - 8)], g="branch", amp=.1)
        fr = ell(fx, fy, 6, 9, n=18)
        A.o(fr, g="branch", closed=True, amp=.15); A.h(fr, 30, 1.3, g="branch", dark=True); A.h(fr, -40, 2.4, g="branch", dark=True)

    # 고양이 몸통(옆모습, 꼿꼿하게 앉음) — 창살이 비치지 않게 먼저 종이색으로 채움
    C = "catbody"
    body = chain(bez((206, 206), (178, 232), (162, 286), (176, 328), 22), [(254, 330)], [(252, 270)],
                 bez((252, 270), (256, 238), (250, 214), (238, 204), 14), [(206, 206)])
    A.raw(path_d(body, True), "fill", C)
    A.o(body, g=C, twice=True, amp=.4)
    A.h(body, 62, 2.1, g=C, dark=True, trim=.03)
    A.h(body, -28, 2.8, g=C, dark=True, trim=.03)
    A.o(bez((176, 312), (186, 284), (212, 278), (222, 306), 14), g=C, amp=.2)
    A.o([(236, 330), (238, 272)], g=C, amp=.2)
    for i in range(16):  # 점무늬(종이색 점)
        x, y = R.uniform(180, 246), R.uniform(222, 318)
        A.raw(path_d(ell(x, y, 2.2, 3.2, rot=R.uniform(-30, 30), n=10), True), "spot", C)
    # 꼬리: 앞발을 감싸고(정지) 끝만 까딱(tailtip)
    tail = bez((180, 326), (196, 346), (244, 348), (266, 334), 18)
    tail2 = bez((184, 320), (200, 338), (242, 340), (262, 328), 18)
    A.raw(path_d(tail + tail2[::-1], True), "fill", C)
    A.o(tail, g=C, amp=.2); A.o(tail2, g=C, amp=.2)
    A.h(tail + tail2[::-1], 70, 2, g=C, dark=True)
    tip = chain(bez((264, 331), (276, 324), (278, 310), (270, 304), 10))
    A.o(tip, g="tailtip", amp=.1, twice=True)

    # 머리(목 기준 회전: 커피를 힐끗 → 고개를 치켜듦)
    H = "head"
    head = chain(bez((204, 210), (198, 184), (206, 164), (222, 160), 12), [(218, 134), (236, 156)],
                 bez((236, 156), (240, 155), (244, 156), (248, 158), 4), [(256, 136), (258, 164)],
                 bez((258, 164), (270, 172), (274, 182), (266, 188), 10), bez((266, 188), (258, 198), (248, 204), (238, 208), 10), [(204, 210)])
    A.raw(path_d(head, True), "fill", H)
    A.o(head, g=H, twice=True, amp=.3)
    A.h(head, 62, 2.1, g=H, dark=True, trim=.03)
    A.h(head, -28, 2.8, g=H, dark=True, trim=.03)
    for x, y in [(214, 186), (226, 196), (210, 172)]:
        A.raw(path_d(ell(x, y, 2, 2.8, n=10), True), "spot", H)
    # 반쯤 감은 도도한 눈(파란 틈) + 깜빡임 눈꺼풀
    A.raw(path_d(ell(252, 176, 5.5, 2.2, rot=-12, n=14), True), "eye", H)
    A.o(bez((245, 174), (249, 170), (255, 170), (259, 172), 6), g=H, amp=.05)
    A.raw(path_d(ell(252, 175, 6.2, 3, rot=-12, n=14), True), "lid", "lid")
    # 코·입·수염(밝은 선)
    A.raw(path_d([(268, 180), (272, 183), (268, 185)]), "light", H)
    for y0, y1 in [(186, 182), (190, 192)]:
        A.raw(path_d(wobble([(266, y0), (298, y1)], .2)), "light", H)

    # 커피잔과 김
    cx, cy = 420, 300
    cup = chain([(cx - 26, cy)], [(cx + 26, cy)], bez((cx + 26, cy), (cx + 26, cy + 22), (cx + 14, cy + 32), (cx, cy + 32), 8), bez((cx, cy + 32), (cx - 14, cy + 32), (cx - 26, cy + 22), (cx - 26, cy), 8))
    A.raw(path_d(cup, True), "fill", "cup")
    A.o(cup, g="cup", closed=True, twice=True)
    A.h(cup, 80, 2.6, g="cup", trim=.1)
    A.o(ell(cx, cy, 26, 6, n=30), g="cup", closed=True, amp=.15)
    A.h(ell(cx, cy + 1, 21, 4, n=24), 0, 1.1, g="cup", dark=True)
    A.o(bez((cx + 25, cy + 6), (cx + 42, cy + 4), (cx + 42, cy + 24), (cx + 22, cy + 22), 12), g="cup", amp=.15, twice=True)
    A.o(ell(cx, cy + 33, 40, 6, 0, 180, n=30), g="cup", amp=.2)
    for x in (cx - 10, cx + 8):
        A.o(bez((x, cy - 10), (x - 8, cy - 26), (x + 8, cy - 40), (x, cy - 58), 14), g="steam", amp=.15)
    return A


def main():
    root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    data = {"grinder": grinder().data(), "divider": divider().data(), "table": table().data(), "cat": cat().data(), "hero": hero().data(), **icons()}
    dst = os.path.join(root, "components", "sketch", "art.generated.ts")
    with open(dst, "w", encoding="utf-8") as f:
        f.write("// 자동 생성 파일: scripts/sketch/gen_sketch.py 로 다시 만든다. 손으로 고치지 않는다.\n")
        f.write("import type { SketchData } from \"./types\";\n\n")
        for k, v in data.items():
            name = "".join(w.capitalize() for w in k.split("-"))
            f.write(f"export const {name}: SketchData = {json.dumps(v, ensure_ascii=False, separators=(',', ':'))};\n")
    sizes = {k: len(v["s"]) for k, v in data.items()}
    print("written", dst, sizes, os.path.getsize(dst), "bytes")


if __name__ == "__main__":
    main()
