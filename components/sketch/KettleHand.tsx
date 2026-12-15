import { asset } from "@/lib/asset";

/**
 * 주전자 손잡이를 쥔 손(장이사님 참고 펜화에서 손·짧은 손목만 분리한 public/images/sketch-kettle-hand.png).
 * GrinderHand 와 같은 방식: 선 PNG 를 mask 로 써서 색은 --ink(다크 모드 대응), 뒤의 손잡이는 paper 색 실루엣으로 가린다.
 * -bold 는 선을 굵힌 판으로 모바일에서만 쓴다(주전자 선 굵기에 맞춤, globals.css).
 * 좌표는 원본을 4배 키운 픽셀(1148×1000) → transform 으로 viewBox 의 손잡이에 맞춘다.
 * g-kettle 로 감싸 주전자와 같은 축·각도로 기운다.
 */
const SILHOUETTE =
  "M1010 45 L990 45 L880 95 L760 155 L640 208 L540 240 L430 255 L335 282 L285 308 L248 345 L200 390 L145 448 L125 490 L137 525 L150 540 L185 556 L215 566 L240 590 L268 606 L296 622 L312 640 L345 668 L395 674 L428 662 L448 684 L482 698 L522 688 L552 650 L567 602 L576 590 L610 576 L665 535 L715 470 L742 428 L800 394 L880 362 L1000 328 L1095 297 Z";

const INK = [
  { id: "kettle-hand-ink", cls: "kh-thin", src: "/images/sketch-kettle-hand.png" },
  { id: "kettle-hand-ink-bold", cls: "kh-bold", src: "/images/sketch-kettle-hand-bold.png" },
];

export function KettleHand() {
  return (
    <g className="g-kettle">
      <g className="g-hand-in">
        <g transform="translate(997.5 -75) scale(0.15)">
          <path className="k-fill" d={SILHOUETTE} />
          {INK.map((v) => (
            <g key={v.id} className={v.cls}>
              <mask id={v.id} maskUnits="userSpaceOnUse" x="0" y="0" width="1148" height="1000">
                <image href={asset(v.src)} x="0" y="0" width="1148" height="1000" />
              </mask>
              <rect x="0" y="0" width="1148" height="1000" fill="var(--ink)" mask={`url(#${v.id})`} />
            </g>
          ))}
        </g>
      </g>
    </g>
  );
}
