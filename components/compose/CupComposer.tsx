"use client";
import { useEffect, useRef, useState } from "react";
import type { Compose } from "@/lib/content/types";
import { replayOnView } from "@/lib/replayOnView";

/** 컵 단면(viewBox 380×290). 층은 아래에서 위로 바닥(y=246)부터 186×비율만큼 쌓는다. */
const CUP = "M40 60H180L168 232Q166 250 148 250H72Q54 250 52 232Z";

/** static: JS 없음·모션 줄이기(완성 상태) / armed: 층을 눌러 둔 상태 / drawn: 차오름 */
type State = "static" | "armed" | "drawn";

export function CupComposer({ cup }: { cup: Compose["cup"] }) {
  const [name, setName] = useState(cup.default);
  const [state, setState] = useState<State>("static");
  const ref = useRef<HTMLDivElement>(null);
  const raf = useRef(0);
  const motion = () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const stop = () => cancelAnimationFrame(raf.current);
  const play = () => {
    stop();
    raf.current = requestAnimationFrame(() => {
      raf.current = requestAnimationFrame(() => setState("drawn"));
    });
  };

  useEffect(() => {
    const el = ref.current;
    if (!el || !motion() || !("IntersectionObserver" in window)) return;
    setState("armed");
    const off = replayOnView(el, {
      threshold: 0.2,
      onEnter: play,
      onExit: () => {
        stop();
        setName(cup.default);
        setState("armed");
      },
    });
    return () => {
      off();
      stop();
    };
  }, []);

  const pick = (next: string) => {
    if (next === name) return;
    setName(next);
    if (!motion()) return;
    setState("armed");
    play();
  };

  const drink = cup.drinks.find((d) => d.name === name) ?? cup.drinks[0];
  let y = 246;
  const layers = drink.layers.map((l) => {
    const h = l.ratio * 186;
    y -= h;
    return { ...l, y, h };
  });

  return (
    <div className="compose-panel" ref={ref}>
      <h3>{cup.title}</h3>
      <p className="muted">{cup.sub}</p>
      <div className="pills" role="group" aria-label="음료 선택">
        {cup.drinks.map((d) => (
          <button key={d.name} type="button" aria-pressed={d.name === name} onClick={() => pick(d.name)}>
            {d.name}
          </button>
        ))}
      </div>
      <div className="sketch cup-art" data-state={state}>
        <svg viewBox="0 0 380 290" role="img" aria-label={`${drink.name} 층 구성(아래부터): ${drink.layers.map((l) => l.label).join(", ")}`}>
          <defs>
            <clipPath id="compose-cup">
              <path d={CUP} />
            </clipPath>
          </defs>
          <g clipPath="url(#compose-cup)">
            {layers.map((l, i) => (
              <g key={`${drink.name}-${l.label}`} className="cup-layer" style={{ transitionDelay: `${i * 0.18}s` }}>
                <rect className={`tone-${l.tone}`} x="30" y={l.y} width="170" height={l.h + (i === 0 ? 5 : 1)} />
                <path className="k-d" d={`M30 ${l.y + 1}q22 -2 43 0t43 0 43 0 43 0`} />
              </g>
            ))}
          </g>
          {/* 가는 펜선 컵: 본선 + 살짝 어긋난 겹선, 유리 반사 해칭 */}
          <path className="k-o" d={CUP} />
          <path className="k-h" d="M38.6 61.5L51 231Q52 251.5 73 251.6L147 251Q168 251 169.4 231L181.4 61" />
          <path className="k-h" d="M40 60Q110 66 180 60M50 72L55 130M56 74L59 112M164 200L162 226" />
          {drink.straw && <path className="k-o" d="M128 112L148 14M134 112L154 15M148 14L154 15" />}
          {layers.map((l) => (
            <g key={`${drink.name}-${l.label}-lb`} className="cup-label">
              <path className="k-h" d={`M176 ${l.y + l.h / 2}H212`} />
              <text x="218" y={l.y + l.h / 2 + 5}>
                {l.label}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}
