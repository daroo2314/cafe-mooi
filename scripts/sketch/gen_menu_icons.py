"""
/menu 카테고리 펜화 아이콘(48x48) 생성기 — 개발 시 1회 실행용.

    python -I scripts/sketch/gen_menu_icons.py

gen_sketch.py 와 같은 방식(흔들리는 외곽선 "o" + 가는 해칭 "h")으로 선 데이터를 계산해
components/menu/icons.generated.ts 에 쓴다. 씨앗은 고정이라 결과가 매번 같다.
"""
import json, math, os, random

R = random.Random(20261215)
f = lambda v: f"{v:.1f}".rstrip("0").rstrip(".")
d = lambda pts, closed=False: "M" + " L".join(f"{f(x)} {f(y)}" for x, y in pts) + (" Z" if closed else "")


def wob(pts, amp=0.35, step=3.0):
    out, ph = [], R.random() * 9
    for i in range(len(pts) - 1):
        (x0, y0), (x1, y1) = pts[i], pts[i + 1]
        L = math.hypot(x1 - x0, y1 - y0) or 1
        n = max(1, int(L / step))
        nx, ny = -(y1 - y0) / L, (x1 - x0) / L
        for j in range(n):
            u = j / n
            o = amp * (math.sin((i * 7 + j) * .9 + ph) * .6 + (R.random() - .5) * .8)
            out.append((x0 + (x1 - x0) * u + nx * o, y0 + (y1 - y0) * u + ny * o))
    out.append(pts[-1])
    return out


def ell(cx, cy, rx, ry, a0=0, a1=360, n=28):
    return [(cx + rx * math.cos(math.radians(a0 + (a1 - a0) * i / n)), cy + ry * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]


def hatch(poly, spacing=2.6, angle=-45, inset=.8):
    a = math.radians(angle); ca, sa = math.cos(a), math.sin(a)
    rot = [(x * ca + y * sa, -x * sa + y * ca) for x, y in poly]
    lo, hi = min(p[1] for p in rot), max(p[1] for p in rot)
    out, v = [], lo + spacing / 2
    while v < hi:
        xs = []
        for i in range(len(rot) - 1):
            (x0, y0), (x1, y1) = rot[i], rot[i + 1]
            if (y0 - v) * (y1 - v) < 0:
                xs.append(x0 + (x1 - x0) * (v - y0) / (y1 - y0))
        xs.sort()
        for k in range(0, len(xs) - 1, 2):
            u0, u1 = xs[k] + inset, xs[k + 1] - inset
            if u1 - u0 > 1.5:
                out.append([(u0 * ca - v * sa, u0 * sa + v * ca), (u1 * ca - v * sa, u1 * sa + v * ca)])
        v += spacing
    return out


def O(pts, closed=False): return {"k": "o", "d": d(wob(pts), closed)}
def H(polys): return [{"k": "h", "d": d(wob(p, .2, 4))} for p in polys]


icons = {}
# 드립 커피: 드리퍼(역사다리꼴) + 컵 + 물방울
dr = [(11, 9), (37, 9), (30, 22), (18, 22)]
cup = [(12, 28), (36, 28), (33, 43), (15, 43)]
icons["drip-coffee"] = [O(dr, True), O([(9, 9), (39, 9)]), O([(16, 22), (32, 22)]), O(cup, True),
    O(ell(38, 34, 5, 4.5, -90, 90, 12)), O(ell(24, 25.5, 0.8, 1.6, 0, 360, 8))] + H([[(13, 30), (35, 30), (32.5, 42), (15.5, 42)]][:0] + hatch(cup, 3.2, -45, 1.2))
# 샌드위치: 길쭉한 바게트 샌드위치(사선 칼집 + 삐져나온 속). 햄버거 모양 금지.
def rot(pts, deg, cx=24, cy=24):
    c, s_ = math.cos(math.radians(deg)), math.sin(math.radians(deg))
    return [(cx + (x - cx) * c - (y - cy) * s_, cy + (x - cx) * s_ + (y - cy) * c) for x, y in pts]
def capsule(x0, x1, y0, y1, n=10):
    r = (y1 - y0) / 2
    return ell(x1 - r, y0 + r, r, r, -90, 90, n) + ell(x0 + r, y0 + r, r, r, 90, 270, n)
topb = capsule(4, 44, 14, 25)
botb = capsule(6, 42, 30, 37)
fill = [(7, 26), (10, 29), (14, 26), (18, 29), (22, 26), (26, 29), (30, 26), (34, 29), (38, 26), (42, 29)]
slashes = [[(13 + i * 8, 16), (17 + i * 8, 23)] for i in range(4)]
icons["sandwich"] = [O(rot(topb, -14), True), O(rot(botb, -14), True), O(rot(fill, -14))] + [O(rot(sl, -14)) for sl in slashes] + H(hatch(rot(botb, -14), 2.6, 40, .8))

# 샐러드: 볼 + 잎
bowl = ell(24, 26, 18, 16, 0, 180, 24)
icons["salad"] = [O(bowl, True), O([(5, 26), (43, 26)]), O(ell(15, 19, 6, 4, 0, 360, 16)), O(ell(26, 16, 7, 5, 0, 360, 16)), O(ell(34, 20, 5, 3.5, 0, 360, 14)),
    O([(10, 20), (20, 18)]), O([(20, 16), (32, 15)])] + H(hatch(bowl, 3, -45, 1.2))
# 메인 요리: 접시 위 요리(면 소용돌이 + 고명) + 포크
pl = ell(21, 28, 17, 11, 0, 360, 32)
icons["main-dish"] = [O(pl, True), O(ell(21, 28, 11, 6.5, 0, 360, 24), True),
    O(ell(21, 26, 6, 3.2, 0, 360, 16)), O(ell(21, 25, 3, 1.6, 0, 360, 10)), O(ell(21, 22.5, 2, 2, 0, 360, 8)),
    O([(40, 12), (40, 22)]), O([(37.5, 12), (37.5, 21), (40, 24), (42.5, 21), (42.5, 12)]), O([(40, 24), (40, 40)])] + H(hatch(ell(21, 28, 11, 6.5, 0, 360, 24), 3, 35, 1.2)[:5])

# 수프: 그릇 + 김 + 숟가락
sb = ell(24, 25, 17, 16, 0, 180, 24)
icons["soup"] = [O(sb, True), O([(5, 25), (43, 25)]), O([(15, 43), (33, 43)]),
    O([(18, 20), (16, 16), (20, 12), (18, 8)]), O([(26, 20), (24, 16), (28, 12), (26, 7)]), O([(34, 20), (32, 17), (35, 13)])] + H(hatch(sb, 3, -45, 1.2))

lines = ["// 자동 생성 파일 — scripts/sketch/gen_menu_icons.py 로 만든 /menu 카테고리 펜화 아이콘(48x48) 선 데이터. 직접 고치지 않는다.",
         "export type MenuIconPath = { k: \"o\" | \"h\"; d: string };",
         "export const MENU_ICONS: Record<string, MenuIconPath[]> = " + json.dumps(icons, ensure_ascii=False) + ";", ""]
out = os.path.join(os.path.dirname(__file__), "..", "..", "components", "menu", "icons.generated.ts")
os.makedirs(os.path.dirname(out), exist_ok=True)
open(out, "w", encoding="utf-8", newline="\n").write("\n".join(lines))
print("wrote", os.path.normpath(out))
