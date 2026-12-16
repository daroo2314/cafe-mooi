"use client";

import { useEffect, useRef } from "react";
import { asset } from "@/lib/asset";
import { replayOnView } from "@/lib/replayOnView";

/**
 * 와이드 컷 프레임 위로 '무이'가 곡선 테두리를 따라 걸어와 앉는다(5컷, 화면에 들어올 때마다, 페이드 없음).
 * 걷기 ①②③④ 순환(앞·뒷다리 교차 4컷) → ④ 앉기 시작 → ⑤ 앉은 컷 유지. 컷 교체는 visibility 만 쓴다.
 * 기본값은 ⑤라서 JS 없음·동작 줄이기에서는 처음부터 앉아 있다(⑤ 크기·위치는 globals.css 의 .mooi-*)
 */
type Pt = [number, number];
// w,h: 이미지 px(모든 컷이 같은 배율) · back,front: 바닥에 닿는 뒷발·앞발 좌표
const CUTS: Record<"w1" | "w2" | "w3" | "w4" | "s4" | "sit", { w: number; h: number; back: Pt; front: Pt }> = {
  w1: { w: 478, h: 370, back: [182.8, 343.0], front: [368.3, 362.0] },
  w2: { w: 424, h: 370, back: [156.0, 357.0], front: [279.7, 361.0] },
  w3: { w: 448, h: 368, back: [181.9, 353.0], front: [275.5, 358.0] },
  w4: { w: 408, h: 372, back: [162.0, 362.0], front: [339.4, 364.0] },
  s4: { w: 338, h: 317, back: [43.2, 316.7], front: [230.3, 315.4] },
  sit: { w: 222, h: 333, back: [43.6, 333.0], front: [156.2, 319.5] },
};
const WALK = ["w1", "w2", "w3", "w4"] as const;
// WALK_MS 는 STEP_MS×4(=1바퀴)의 배수: 12걸음 = 3바퀴, 마지막이 w4 로 끝나 s4 로 이어진다
const WALK_MS = 2340, STEP_MS = 195, SIT_DOWN_MS = 320;

/** .f-wide 사진 외곽(PhotoShapes 의 shape-cushion-a) 왼쪽 위 곡선. 모양을 바꾸면 여기도 맞춘다 */
const CURVE: Pt[] = [[0.012, 0.64], [0, 0.3], [0.12, 0.025], [0.48, 0.015]];
const MAX_SLOPE = Math.tan((30 * Math.PI) / 180);

/** 프레임 px 크기에서 x → 테두리 y. 너무 가파른 왼쪽 끝(화면 밖 포함)은 접선으로 이어 간다 */
function ground(W: number, H: number) {
  const pts = Array.from({ length: 201 }, (_, i): Pt => {
    const t = i / 200, u = 1 - t;
    const k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
    return [W * CURVE.reduce((s, p, j) => s + p[0] * k[j], 0), H * CURVE.reduce((s, p, j) => s + p[1] * k[j], 0)];
  });
  const from = pts.findIndex((p, i) => i > 0 && p[0] > pts[i - 1][0] && (pts[i - 1][1] - p[1]) / (p[0] - pts[i - 1][0]) <= MAX_SLOPE);
  const [x0, y0] = pts[from];
  return (x: number) => {
    if (x <= x0) return y0 + (x0 - x) * MAX_SLOPE;
    const i = pts.findIndex((p, j) => j > from && p[0] >= x);
    if (i < 0) return pts[pts.length - 1][1];
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i];
    return ay + ((x - ax) / (bx - ax)) * (by - ay);
  };
}

export function MooiRun() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const frame = el.parentElement?.querySelector<HTMLElement>(".photo-frame");
    const imgs = Array.from(el.querySelectorAll("img"));
    const img = (n: string) => el.querySelector<HTMLImageElement>(`.mooi-${n}`)!;
    if (!frame) return;
    let raf = 0, run = 0;
    el.dataset.frame = "none";
    // 마운트 시점에 6장 디코딩을 미리 시작해 두고, 진입 때는 이 약속을 기다린다
    const ready = Promise.all(imgs.map((i) => i.decode().catch(() => {})));

    const play = () => {
      const W = frame.offsetWidth, H = frame.offsetHeight, y = ground(W, H);
      const sit = img("sit").parentElement!;
      const catW = sit.offsetWidth, s = catW / CUTS.sit.w;
      // ④·걸음 끝의 앞발 x = ⑤의 앞발 x
      const end = sit.offsetLeft + CUTS.sit.front[0] * s;
      const start = -frame.getBoundingClientRect().left - 8;

      // 앞발을 x 에 두고, 뒷발도 테두리에 닿도록 기울여 놓는다
      const place = (name: keyof typeof CUTS, x: number) => {
        const c = CUTS[name];
        const dx = (c.front[0] - c.back[0]) * s, dy = (c.front[1] - c.back[1]) * s;
        const d = Math.hypot(dx, dy), fy = y(x);
        let lo = x - d, hi = x;
        for (let i = 0; i < 20; i++) {
          const m = (lo + hi) / 2;
          if (Math.hypot(x - m, fy - y(m)) > d) lo = m;
          else hi = m;
        }
        const angle = Math.atan2(fy - y(lo), x - lo) - Math.atan2(dy, dx);
        const node = img(name);
        node.style.width = `${c.w * s}px`;
        node.style.transformOrigin = "0 0";
        node.style.transform = `translate(${lo}px, ${y(lo) + 1}px) rotate(${angle}rad) translate(${-c.back[0] * s}px, ${-c.back[1] * s}px)`;
      };

      let t0 = 0;
      const tick = (now: number) => {
        t0 ||= now;
        const t = now - t0;
        if (t < WALK_MS) {
          const cut = WALK[Math.floor(t / STEP_MS) % WALK.length];
          place(cut, start + (end - start) * (t / WALK_MS));
          el.dataset.frame = cut;
        } else if (t < WALK_MS + SIT_DOWN_MS) {
          place("s4", end);
          el.dataset.frame = "s4";
        } else {
          el.dataset.frame = "sit";
          return;
        }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };

    // 진행 중인 걸음·디코딩 대기를 모두 버리고 빈 컷으로
    const reset = () => {
      run++;
      cancelAnimationFrame(raf);
      el.dataset.frame = "none";
    };
    const off = replayOnView(el, {
      enterMargin: "0px 0px -5% 0px",
      // 고양이는 무대(.mooi-stage) 위로 솟아 있으므로 그만큼 더 벗어나야 초기화
      exitTarget: el.parentElement!,
      exitMargin: "160px 0px",
      onEnter: () => {
        const id = ++run;
        // 미리 디코딩 중이어도 최대 0.4초 안에는 시작한다(빈 컷 노출 최소화)
        Promise.race([ready, new Promise((r) => setTimeout(r, 400))]).then(() => id === run && play());
      },
      onExit: reset,
    });
    return () => {
      off();
      reset();
      delete el.dataset.frame;
    };
  }, []);

  return (
    <div ref={ref} className="mooi-perch" aria-hidden="true">
      <div className="mooi-cat">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="mooi-sit" src={asset("/images/mooi/mooi-sit.webp")} width={CUTS.sit.w} height={CUTS.sit.h} alt="" />
      </div>
      {(["w1", "w2", "w3", "w4", "s4"] as const).map((n) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={n} className={`mooi-move mooi-${n}`} src={asset(`/images/mooi/mooi-${n}.webp`)} width={CUTS[n].w} height={CUTS[n].h} alt="" />
      ))}
    </div>
  );
}
