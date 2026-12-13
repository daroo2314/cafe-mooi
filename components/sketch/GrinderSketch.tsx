import { SketchDraw } from "./SketchDraw";
import { SketchArt } from "./SketchArt";
import { Grinder } from "./art.generated";

/**
 * ② 핸드밀 원두 그라인더 펜화(나무 상자·금속 보울·원두 자루·커피잔·흩어진 원두·올리브 잔가지).
 * 넓은 화면(≥ 900px)에서만 손잡이 회전·가루 떨어짐·김이 느리게 반복되고,
 * 좁은 화면과 prefers-reduced-motion 에서는 한 번 그려진 정적 일러스트로 남는다(CSS).
 */
export function GrinderSketch() {
  return (
    <SketchDraw as="figure" className="grinder">
      <SketchArt data={Grinder} label="펜으로 그린 핸드밀 원두 그라인더와 원두 자루, 김이 오르는 커피잔 일러스트" />
    </SketchDraw>
  );
}
