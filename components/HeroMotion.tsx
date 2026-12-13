/**
 * 홈 히어로 모션그래픽. 공식 `cafe-mooi_cat2_en` 원본 픽셀을 그대로 레이어로 나눈 PNG 를 쓴다
 * (scripts/logo/split_hero.py, 재합성 결과가 원본과 동일함을 확인). 형태는 손대지 않고 위치·회전·투명도만 움직인다.
 * 김·커피잔은 로고가 아닌 별도 장식 레이어다. prefers-reduced-motion 에서는 모든 움직임이 멈춘다.
 */
import { asset } from "@/lib/asset";

const L = (name: string) => asset(`/brand/hero/${name}.png`);

export function HeroMotion() {
  return (
    <div className="hero-art">
      <svg viewBox="0 0 740 440" role="img" aria-label="카페 mooi 로고: 지붕선과 올리브 가지, 갈색 열매, 파란 눈의 고양이와 Drip Coffee & Brunch">
        <image className="ha-roof" href={L("roof")} width="740" height="440" />
        <g className="ha-branch">
          <image href={L("branch")} width="740" height="440" />
          <image className="ha-fruit-l" href={L("fruit-left")} width="740" height="440" />
          <image className="ha-fruit-r" href={L("fruit-right")} width="740" height="440" />
        </g>
        <g className="ha-cat">
          <image className="ha-tail" href={L("tail")} width="740" height="440" />
          <image href={L("cat")} width="740" height="440" />
          <image className="ha-lid" href={L("eyelid")} width="740" height="440" />
        </g>
        <image className="ha-word" href={L("wordmark")} width="740" height="440" />

        {/* 장식: 따뜻한 커피잔과 김 (로고 아님) */}
        <g aria-hidden="true" transform="translate(620 318)">
          <g className="ha-steam">
            <path d="M24 -8 C16 -22 32 -30 24 -46" />
            <path d="M44 -8 C36 -22 52 -30 44 -46" />
            <path d="M64 -8 C56 -22 72 -30 64 -46" />
          </g>
          <path d="M6 6 H82 V50 C82 68 68 82 50 82 H38 C20 82 6 68 6 50 Z" fill="none" stroke="#2b2926" strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M82 20 H92 C104 20 104 52 90 52 H82" fill="none" stroke="#2b2926" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M-6 90 H96" stroke="#626a42" strokeWidth="3.5" strokeLinecap="round" />
        </g>
      </svg>
    </div>
  );
}
