/** 펜화 선 데이터. k: o 외곽선 / h 가는 해칭 / d 진한 해칭 / fill 배경 채움 / eye 파란 눈 / lid 눈꺼풀 / paper 원두 가운데 홈 / grain 가루. g: 움직이는 부분 이름 */
export type SketchStroke = { d: string; k: string; g?: string };
export type SketchData = { w: number; h: number; s: SketchStroke[] };
