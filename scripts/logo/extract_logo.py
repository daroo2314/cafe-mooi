"""공식 로고 원본(cafe mooi_logo.ai, PDF 기반 벡터)에서 경로를 그대로 추출해 TSX 컴포넌트로 만든다.
좌표·곡선은 수정하지 않고, 색만 CSS 변수(라이트/다크 대응)로 치환한다.
사용: python extract_logo.py <원본.ai> <출력폴더>   (PyMuPDF 필요, 일회성 도구)
"""
import sys, pymupdf

src, outdir = sys.argv[1], sys.argv[2]
page = pymupdf.open(src)[0]
D = page.get_drawings()

def fmt(v): return ("%.3f" % v).rstrip("0").rstrip(".")
def pt(p): return f"{fmt(p.x)} {fmt(p.y)}"

def path_d(dr):
    out, cur = [], None
    for it in dr["items"]:
        op = it[0]
        if op == "l":
            a, b = it[1], it[2]
            if cur is None or abs(cur.x - a.x) > 1e-3 or abs(cur.y - a.y) > 1e-3:
                out.append("M" + pt(a))
            out.append("L" + pt(b)); cur = b
        elif op == "c":
            a, c1, c2, b = it[1:5]
            if cur is None or abs(cur.x - a.x) > 1e-3 or abs(cur.y - a.y) > 1e-3:
                out.append("M" + pt(a))
            out.append(f"C{pt(c1)} {pt(c2)} {pt(b)}"); cur = b
        elif op == "re":
            r = it[1]; out.append(f"M{fmt(r.x0)} {fmt(r.y0)}H{fmt(r.x1)}V{fmt(r.y1)}H{fmt(r.x0)}Z"); cur = None
        elif op == "qu":
            q = it[1]; out.append(f"M{pt(q.ul)}L{pt(q.ur)}L{pt(q.lr)}L{pt(q.ll)}Z"); cur = None
    if dr.get("closePath"): out.append("Z")
    return "".join(out)

def cls(fill):
    r, g, b = fill
    if r > .9 and g > .9 and b > .9: return "paper"
    if abs(r - .28) < .05 and abs(g - .19) < .05: return "fruit"
    return "ink"

def build(name, idx, label, pad=6):
    sel = [D[i] for i in idx]
    x0 = min(d["rect"].x0 for d in sel) - pad; y0 = min(d["rect"].y0 for d in sel) - pad
    x1 = max(d["rect"].x1 for d in sel) + pad; y1 = max(d["rect"].y1 for d in sel) + pad
    paths = []
    for i, d in zip(idx, sel):
        rule = ' fillRule="evenodd"' if d.get("even_odd") else ""
        paths.append(f'      <path className="logo-{cls(d["fill"])}" d="{path_d(d)}"{rule} />')
    body = "\n".join(paths)
    w, h = x1 - x0, y1 - y0
    tsx = f'''// 자동 생성 파일: scripts/logo/extract_logo.py (공식 원본 `cafe mooi_logo.ai`의 경로를 그대로 사용)
// 형태를 손으로 수정하지 마세요. 색은 globals.css의 --logo-* 변수로 바뀝니다.
import type {{ SVGProps }} from "react";

export function {name}({{ title, ...props }}: SVGProps<SVGSVGElement> & {{ title?: string }}) {{
  return (
    <svg
      viewBox="{fmt(x0)} {fmt(y0)} {fmt(w)} {fmt(h)}"
      role="img"
      aria-label={{title ?? "{label}"}}
      xmlns="http://www.w3.org/2000/svg"
      {{...props}}
    >
      <g>
{body}
      </g>
    </svg>
  );
}}
'''
    open(f"{outdir}/{name}.tsx", "w", encoding="utf-8").write(tsx)
    print(name, round(w), "x", round(h), len(idx), "paths")

# 0~26: 어닝형(가로) / 27~54: 후광패널형(검정 띠). 55~64는 시안 번호 라벨이라 제외.
build("LogoHorizontal", list(range(0, 27)), "카페 무이 Cafe 무이 Drip Coffee & Brunch")
build("LogoPanel", list(range(27, 55)), "카페 무이 Cafe 무이 Drip Coffee & Brunch")
