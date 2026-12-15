"use client";
import { useEffect, useRef, useState } from "react";
import type { Compose } from "@/lib/content/types";
import { Baguette, Cookie, Drink, Fruit } from "@/components/sketch/compose.generated";
import type { SketchData } from "@/components/sketch/types";

/** 채움(빵·채소 등)은 pathLength 없이, 선은 gen_compose.py 의 k 그대로 */
function Art({ data, delay }: { data: SketchData; delay: number }) {
  return (
    <g className="box-item" style={{ transitionDelay: `${delay}s` }}>
      {data.s.map((s, i) => (
        <path key={i} d={s.d} className={s.k.length === 1 ? `k-${s.k}` : `tone-${s.k}`} />
      ))}
    </g>
  );
}

/** 도시락 상자: 화면에 들어오면 한 번만 뚜껑이 열리고 구성이 차례로 내려앉는다. JS 없음·모션 줄이기는 열린 상태. */
export function LunchBox({ box }: { box: Compose["box"] }) {
  const [state, setState] = useState<"static" | "armed" | "open">("static");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    setState("armed");
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setState("open");
          io.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const { labels } = box;
  return (
    <div className="compose-panel" ref={ref}>
      <h3>{box.title}</h3>
      <p className="muted">{box.sub}</p>
      <div className="sketch box-art" data-state={state}>
        <svg viewBox="0 0 520 330" role="img" aria-label={`도시락 상자 구성 예시: 바게트 ${labels.sandwich}, ${labels.fruit}, ${labels.cookie}, ${labels.drink}`}>
          <rect className="box-tray" x="10" y="20" width="500" height="300" rx="22" />
          <rect className="box-cell-a" x="17" y="27" width="267" height="286" rx="16" />
          <rect className="box-cell-b" x="296" y="27" width="207" height="137" rx="14" />
          <rect className="box-cell-c" x="296" y="176" width="207" height="137" rx="14" />
          <path className="k-o" d="M32 20.5Q260 18 488 20.5Q510 21 510.5 42Q512 170 509.5 298Q509 320 488 320Q260 322 32 319.5Q10 319 10 298Q8.5 170 10.5 42Q11 21 32 20.5Z" />
          <path className="k-d" d="M290 21Q288.5 170 290.5 319M290 170.5Q400 168.5 510 170" />
          <Art data={Baguette} delay={0.9} />
          <Art data={Fruit} delay={1.1} />
          <Art data={Cookie} delay={1.3} />
          <Art data={Drink} delay={1.5} />
          <g className="box-labels">
            <text x="150" y="298">{labels.sandwich}</text>
            <text x="400" y="156">{labels.fruit}</text>
            <text x="350" y="305">{labels.cookie}</text>
            <text x="455" y="309">{labels.drink}</text>
          </g>
          <g className="box-lid">
            <rect className="box-lid-face" x="0" y="10" width="520" height="320" rx="26" />
            <path className="k-o" d="M26 10H494Q520 10 520 36V304Q520 330 494 330H26Q0 330 0 304V36Q0 10 26 10Z" />
            <path className="k-d" d="M2 170Q260 165 518 170M14 24H506" />
            <rect className="box-lid-tag" x="190" y="138" width="140" height="62" rx="31" />
            <text x="260" y="183">{box.lid}</text>
          </g>
        </svg>
      </div>
    </div>
  );
}
