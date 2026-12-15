import { SketchDraw } from "./SketchDraw";
import { SketchArt } from "./SketchArt";
import { Grinder } from "./art.generated";
import { GrinderHand } from "./GrinderHand";

/**
 * ② 핸드밀 원두 그라인더 펜화(나무 상자·금속 보울·원두 자루·커피잔·흩어진 원두·올리브 잔가지).
 * 화면에 들어와 선이 그려진 뒤 1초 쉬고, 손이 나타난 다음 손잡이와 함께 돈다(CSS).
 * JS 가 없거나 prefers-reduced-motion 이면 손이 손잡이를 잡은 정지 그림.
 */
export function GrinderSketch() {
  return (
    <SketchDraw as="figure" className="grinder">
      <SketchArt data={Grinder} label="펜으로 그린, 손으로 돌리는 핸드밀 원두 그라인더와 원두 자루, 김이 오르는 커피잔 일러스트">
        <GrinderHand />
      </SketchArt>
    </SketchDraw>
  );
}
