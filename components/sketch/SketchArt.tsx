import type { SketchData, SketchStroke } from "./types";

/**
 * art.generated.ts 의 펜화 선 데이터를 인라인 SVG 로 그린다.
 * 같은 g(움직이는 부분)의 선은 <g class="g-이름"> 으로 묶어 CSS 로만 움직인다.
 * 외곽선·해칭에는 pathLength=1 을 줘서 SketchDraw 가 "펜으로 그려지는" 전환을 걸 수 있게 한다.
 */
export function SketchPaths({ data }: { data: SketchData }) {
  const blocks: { g?: string; items: SketchStroke[] }[] = [];
  const byGroup = new Map<string, SketchStroke[]>();
  for (const s of data.s) {
    if (!s.g) {
      const last = blocks[blocks.length - 1];
      if (last && !last.g) last.items.push(s);
      else blocks.push({ items: [s] });
      continue;
    }
    if (!byGroup.has(s.g)) {
      const items: SketchStroke[] = [];
      byGroup.set(s.g, items);
      blocks.push({ g: s.g, items });
    }
    byGroup.get(s.g)!.push(s);
  }
  const draw = (s: SketchStroke, i: number) => {
    const drawable = s.k === "o" || s.k === "h" || s.k === "d";
    return <path key={i} d={s.d} className={`k-${s.k}`} {...(drawable ? { pathLength: 1 } : {})} />;
  };
  return (
    <>
      {blocks.map((b, bi) =>
        b.g ? (
          <g key={bi} className={`g-${b.g.replace(/\d+$/, "")} g-${b.g}`}>{b.items.map(draw)}</g>
        ) : (
          b.items.map((s, i) => draw(s, bi * 10000 + i))
        ),
      )}
    </>
  );
}

export function SketchArt({ data, label, className, children }: { data: SketchData; label?: string; className?: string; children?: React.ReactNode }) {
  return (
    <svg
      viewBox={`0 0 ${data.w} ${data.h}`}
      className={className}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    >
      <SketchPaths data={data} />
      {children}
    </svg>
  );
}
