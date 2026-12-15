import { SketchDraw } from "./SketchDraw";
import { SketchArt } from "./SketchArt";
import { Divider } from "./art.generated";
import { KettleHand } from "./KettleHand";

/** 섹션 사이 사선 구분선: 긴 펜선 위로 드립 주전자가 물을 붓고 원두가 흩날린다(장식). 잠시 뒤 손이 손잡이를 잡고 살짝 기울여 따른다. */
export function SketchDivider() {
  return (
    <SketchDraw className="sketch-divider" exitMargin="90px 0px">
      <SketchArt data={Divider}>
        <KettleHand />
      </SketchArt>
    </SketchDraw>
  );
}
