import { SketchDraw } from "./SketchDraw";
import { SketchArt } from "./SketchArt";
import { Table } from "./art.generated";

/** 둥근 테이블과 의자 두 개, 김이 오르는 잔 — 섹션 경계에 걸쳐 놓는 장식 펜화. */
export function TableSketch() {
  return (
    <SketchDraw className="table-sketch">
      <SketchArt data={Table} />
    </SketchDraw>
  );
}
