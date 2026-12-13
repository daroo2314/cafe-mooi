import { SketchDraw } from "./SketchDraw";
import { SketchArt } from "./SketchArt";
import { Divider } from "./art.generated";

/** 섹션 사이 사선 구분선: 긴 펜선 위로 드립 주전자가 물을 붓고 원두가 흩날린다(장식). */
export function SketchDivider() {
  return (
    <SketchDraw className="sketch-divider">
      <SketchArt data={Divider} />
    </SketchDraw>
  );
}
