import { SketchDraw } from "./SketchDraw";
import { SketchArt } from "./SketchArt";
import { Hero } from "./art.generated";
import { getSite } from "@/lib/content";

/**
 * 홈 히어로 펜화 스토리(12/13 장이사님 요청: 로고 대신 페르소나만 가져간 펜 스케치 장면).
 * 지붕선과 아치창이 그려지고 → 올리브 가지가 늘어지고 → 점무늬 고양이가 창턱에 꼿꼿이 앉고 → 커피잔에 김이 오른다.
 * 이후 고양이가 커피를 힐끗 내려다봤다가 고개를 치켜들며 외면하는 도도한 동작이 느리게 반복된다.
 * 공식 로고 원본 파일은 쓰지 않는다(이전 로고 모션은 components/HeroMotion.tsx 에 그대로 보관).
 */
export function HeroSketch() {
  const site = getSite();
  return (
    <SketchDraw as="figure" className="hero-sketch">
      <SketchArt
        data={Hero}
        label="펜으로 그린 카페 mooi 아치창 아래 창턱에 앉은 점무늬 고양이와 김이 오르는 커피잔, 지붕에서 늘어진 올리브 가지"
      />
      {/* mooi 의 뜻: '유일무이'는 확정 정보(site.json), 아래 한 줄 카피는 샘플 문구(확정 전) */}
      <figcaption className="hero-meaning">
        <span className="hm-word">mooi <span className="hm-sep" aria-hidden="true">·</span> 唯一無二</span>
        <span className="hm-line">유.일.무.이 · 세상에 하나밖에 없는, 우리만의 자리</span>
        <span className="sr-only">무이는 {site.brand.meaning.value}을 뜻합니다.</span>
      </figcaption>
    </SketchDraw>
  );
}
