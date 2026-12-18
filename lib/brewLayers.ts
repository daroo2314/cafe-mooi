// scripts/brew/gen_brew_layers.py 가 만든 부품 좌표(760x507 기준). 직접 고치지 말고 스크립트로 다시 생성.
export const BREW_W = 760;
export const BREW_H = 507;
export type Part = { x: number; y: number; w: number; h: number };
export type Cup = { cx: number; ice?: Part; handle?: Part; handleR?: Part; spout?: Part; notch?: Part; bar?: Part };
export const BREW_LAYERS: Record<"L" | "M" | "R", Cup> = {
 "L": {
  "ice": {
   "x": 2,
   "y": 312,
   "w": 48,
   "h": 62
  },
  "handleR": {
   "x": 50,
   "y": 288,
   "w": 34,
   "h": 68
  },
  "cx": 18
 },
 "M": {
  "ice": {
   "x": 143,
   "y": 306,
   "w": 82,
   "h": 70
  },
  "spout": {
   "x": 226,
   "y": 268,
   "w": 18,
   "h": 26
  },
  "notch": {
   "x": 164,
   "y": 276,
   "w": 30,
   "h": 20
  },
  "handle": {
   "x": 105,
   "y": 284,
   "w": 35,
   "h": 74
  },
  "bar": {
   "x": 172,
   "y": 292,
   "w": 21,
   "h": 88
  },
  "cx": 183
 },
 "R": {
  "ice": {
   "x": 309,
   "y": 308,
   "w": 82,
   "h": 68
  },
  "spout": {
   "x": 392,
   "y": 268,
   "w": 18,
   "h": 26
  },
  "notch": {
   "x": 334,
   "y": 276,
   "w": 29,
   "h": 20
  },
  "handle": {
   "x": 272,
   "y": 284,
   "w": 33,
   "h": 70
  },
  "bar": {
   "x": 336,
   "y": 306,
   "w": 24,
   "h": 72
  },
  "cx": 348
 }
};
