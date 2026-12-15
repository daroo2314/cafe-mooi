import { asset } from "@/lib/asset";

/**
 * 손잡이 꼭지를 잡는 손(장이사님 확정 참고 펜화에서 선만 분리한 public/images/sketch-hand.png).
 * 선 PNG 를 mask 로 써서 색은 --ink 를 따른다(다크 모드 대응). 뒤의 선은 paper 색 실루엣으로 가린다.
 * 좌표는 원본을 오려 키운 이미지 픽셀 → transform 으로 viewBox 의 꼭지(349, 62)에 맞춘다.
 * 손은 뒤집지 않고 꼭지를 따라 평행이동만 한다(globals.css 의 @keyframes hand 가 crank 와 같은 주기·위상).
 */
const SILHOUETTE =
  "M900 232 L760 244 L600 262 L440 261 L310 247 L275 262 L215 330 L100 420 L68 470 L68 630 L100 670 L175 718 L212 740 L240 728 L260 720 L288 712 L285 680 L215 648 L190 642 L215 590 L214 532 L312 476 L395 456 L490 505 L512 452 L516 490 L440 580 L372 660 L366 700 L378 738 L402 748 L440 735 L540 640 L600 606 L700 572 L800 500 L830 462 L900 426 Z";

export function GrinderHand() {
  return (
    <g className="g-hand">
      <g className="g-hand-in">
        {/* 꼭지 기둥: 회전 중 손잡이가 옆을 향해 납작해져도 손과 손잡이가 끊겨 보이지 않게 손과 함께 움직인다 */}
        <path className="k-fill" d="M346 63 H352 V90 H346 Z" />
        <path className="k-o" d="M346 63 V90 M352 63 V90" />
        <g transform="translate(308.44 -22.5) scale(0.13)">
          <mask id="hand-ink" maskUnits="userSpaceOnUse" x="0" y="100" width="1060" height="740">
            <image href={asset("/images/sketch-hand.png")} x="0" y="100" width="1060" height="740" />
          </mask>
          <path className="k-fill" d={SILHOUETTE} />
          <rect x="0" y="100" width="1060" height="740" fill="var(--ink)" mask="url(#hand-ink)" />
        </g>
      </g>
    </g>
  );
}
