import Link from "next/link";
import { SketchDraw } from "./SketchDraw";
import { SketchArt } from "./SketchArt";
import { Drip, Sandwich, Store, Lunchbox } from "./art.generated";

/**
 * ① 소개 아이콘 4종 펜화: 드립 커피 · 브런치 샌드위치 · 평택 고덕 아치창 매장 · 단체 도시락.
 * 섹션에 들어오면 차례로 잉크 선으로 그려지고(--i 로 지연), 다 그려진 뒤 라벨이 살짝 떠오른다.
 * 새로 그린 장식 일러스트이며 공식 로고와는 무관하다(선 데이터: scripts/sketch/gen_sketch.py).
 */
const ITEMS = [
  { href: "/story/", label: "드립 커피", art: Drip },
  { href: "/menu/", label: "브런치", art: Sandwich },
  { href: "/visit/", label: "평택 고덕 매장", art: Store },
  { href: "/inquiry/", label: "단체 도시락", art: Lunchbox },
];

export function IconStrip() {
  return (
    <SketchDraw as="ul" className="icon-strip">
      {ITEMS.map(({ href, label, art }, i) => (
        <li key={href} style={{ "--i": i } as React.CSSProperties}>
          <Link href={href}>
            <SketchArt data={art} />
            <span className="icon-label">{label}</span>
          </Link>
        </li>
      ))}
    </SketchDraw>
  );
}
