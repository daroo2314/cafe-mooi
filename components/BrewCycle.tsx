"use client";

import { useEffect, useRef } from "react";
import { asset } from "@/lib/asset";
import { replayOnView } from "@/lib/replayOnView";
import { BREW_H, BREW_LAYERS as L, BREW_W } from "@/lib/brewLayers";

/**
 * Coffee Story: MOOI THE BREW. 본체·깔때기·유리컵 외곽(고정 레이어 1장) 위에서
 * 컵 손잡이·컵 주둥이·얼음만 분리한 부품 레이어가 시계방향으로 끊김 없이 한 바퀴(6.4초) 돈다.
 * 방위각 α(0=왼쪽, 90=뒤, 180=오른쪽, 270=앞)를 시간에 따라 연속으로 올리고,
 * 옆모습 스프라이트는 컵 중심을 기준으로 scaleX(cos α)(음수면 좌우 반전), 뒤쪽이면 고정 레이어 아래(가려짐), 앞쪽이면 위에 그린다.
 * 정면(옆모습이 선처럼 얇아지는 구간)은 4컷의 정면 부품으로 부드럽게 넘긴다.
 * 40% 이상 보이면 재생, 완전히 벗어나면 초기화 → 다시 들어오면 처음부터(replayOnView).
 * JS 없음·동작 줄이기: 1컷 자세(손잡이 왼쪽)로 정지.
 */
const PERIOD = 6400;
const pct = (v: number, t: number) => `${(v / t) * 100}%`;
type P = { x: number; y: number; w: number; h: number };
const box = (p: P, pivotX?: number) => ({
  left: pct(p.x, BREW_W), top: pct(p.y, BREW_H), width: pct(p.w, BREW_W), height: pct(p.h, BREW_H),
  ...(pivotX === undefined ? {} : { transformOrigin: `${((pivotX - p.x) / p.w) * 100}% 50%` }),
});
const src = (n: string) => asset(`/images/brew/parts/${n}.webp`);

export function BrewCycle() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const q = (k: string) => Array.from(el.querySelectorAll<HTMLElement>(`[data-p="${k}"]`));
    const side = q("side"), front = q("front"), ice = q("ice");
    let raf = 0;
    const reset = () => {
      cancelAnimationFrame(raf);
      [...side, ...front, ...ice].forEach((n) => { n.style.transform = ""; n.style.opacity = ""; n.style.zIndex = ""; });
    };
    const start = () => {
      reset();
      const t0 = performance.now();
      const tick = (now: number) => {
        const a = (((now - t0) % PERIOD) / PERIOD) * Math.PI * 2;
        const c = Math.cos(a), sn = Math.sin(a);
        // 얇아지는 구간(|cos|<.45)에서 옆모습은 흐려지고 정면 부품이 올라온다
        const edge = (v: number) => Math.min(1, Math.abs(v) / 0.45);
        side.forEach((n) => {
          const kind = n.dataset.kind!; // handleL(왼쪽이 원형) | handleR(오른쪽이 원형) | spout(오른쪽이 원형, 손잡이 반대편)
          const scale = kind === "handleR" ? -c : c;
          const isFront = kind === "spout" ? sn > 0 : sn < 0;
          n.style.transform = `scaleX(${scale})`;
          n.style.opacity = String(edge(c));
          n.style.zIndex = isFront ? "4" : "1";
        });
        front.forEach((n) => {
          const kind = n.dataset.kind!; // bar(손잡이 정면) | notch(주둥이 정면)
          const on = kind === "bar" ? sn < 0 : sn > 0;
          n.style.opacity = on ? String(1 - edge(c)) : "0";
        });
        ice.forEach((n) => { n.style.transform = `translateX(${(sn * 3).toFixed(2)}px) scaleX(${(1 + c * 0.035).toFixed(3)})`; });
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };
    const off = replayOnView(el, { threshold: 0.4, onEnter: start, onExit: reset });
    return () => { off?.(); reset(); };
  }, []);

  const cups = ["L", "M", "R"] as const;
  return (
    <figure ref={ref} className="brew" role="img" aria-label="MOOI 브루잉 머신 펜화. 세 개의 컵과 깔때기가 놓인 선반">
      {/* 고정 레이어 1장: 본체·깔때기·유리컵 외곽 */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="bw-base" src={asset("/images/brew/brew-base.webp")} width={BREW_W} height={BREW_H} alt="" decoding="async" />
      {cups.map((k) => {
        const m = L[k];
        return (
          <span key={k} className="bw-cup" aria-hidden="true">
            {/* eslint-disable @next/next/no-img-element */}
            {m.ice && <img data-p="ice" className="bw-part bw-ice" style={box(m.ice)} src={src(`ice-${k}`)} alt="" decoding="async" />}
            {m.handle && <img data-p="side" data-kind="handleL" className="bw-part" style={{ ...box(m.handle, m.cx) }} src={src(`handle-${k}`)} alt="" decoding="async" />}
            {m.handleR && <img data-p="side" data-kind="handleR" className="bw-part" style={{ ...box(m.handleR, m.cx) }} src={src(`handleR-${k}`)} alt="" decoding="async" />}
            {m.spout && <img data-p="side" data-kind="spout" className="bw-part" style={{ ...box(m.spout, m.cx) }} src={src(`spout-${k}`)} alt="" decoding="async" />}
            {m.bar && <img data-p="front" data-kind="bar" className="bw-part bw-front" style={box(m.bar)} src={src(`bar-${k}`)} alt="" decoding="async" />}
            {m.notch && <img data-p="front" data-kind="notch" className="bw-part bw-front" style={box(m.notch)} src={src(`notch-${k}`)} alt="" decoding="async" />}
            {/* eslint-enable @next/next/no-img-element */}
          </span>
        );
      })}
    </figure>
  );
}
