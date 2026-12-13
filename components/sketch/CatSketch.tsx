import { SketchDraw } from "./SketchDraw";
import { SketchArt } from "./SketchArt";
import { Cat } from "./art.generated";

/**
 * ③ 카페 아치형 창가에 앉아 커피잔을 바라보는 파란 눈 고양이 펜화.
 * 섹션 스토리용으로 새로 그린 일러스트이며, 공식 로고(cafe-mooi_logo, cafe-mooi_cat2_en)와 별개 컴포넌트다.
 * 로고 레이어(public/brand/hero)를 쓰지 않는다. 눈 깜빡임 · 꼬리 살랑임 · 커피 김만 움직인다.
 */
export function CatSketch() {
  return (
    <SketchDraw as="figure" className="cat-sketch">
      <SketchArt data={Cat} label="아치형 창가 테이블에 앉아 커피잔을 바라보는 파란 눈 고양이 펜화 일러스트" />
    </SketchDraw>
  );
}
