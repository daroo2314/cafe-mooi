"use client";
import { useEffect, useRef, useState } from "react";
import { replayOnView } from "@/lib/replayOnView";
import { asset } from "@/lib/asset";

/**
 * /story/ MOOI THE CAT: 진주 목걸이 무이 고개돌림 모션.
 * 베이스(옆모습 원화 — 손·몸·목걸이·펜던트는 그대로) 위에, 머리 영역만 다시 그린 컷들을 겹쳐 두고
 * CSS opacity 로 순서대로 교차한다: 살짝 고개를 듦 → 3/4 → 정면(파란 눈) → 깜빡임 → 정면 → 3/4 → 살짝 듦 → 옆모습.
 * 컷 이미지는 public/images/story/mooi-cat-turn-*.webp (499x499, 베이스와 같은 좌표·같은 어반 톤 #e8e3dc).
 * - JS 가 없거나 prefers-reduced-motion: reduce 이면 정지(베이스 원화 그대로, 바로 보임).
 * - 그 외에는 화면에 들어오면 1.4초 뒤 부드럽게 나타나며 8.4초 루프가 시작되고, 벗어나면 멈췄다가 다시 들어오면 처음부터(replayOnView).
 */
const DIR = "/images/story/";
const LAYERS = [
  { file: "mooi-cat-turn-1.webp", cls: "cn-head-1" }, // 살짝 고개를 듦(한쪽 파란 눈)
  { file: "mooi-cat-turn-2.webp", cls: "cn-head-2" }, // 3/4 정면
  { file: "mooi-cat-turn-3.webp", cls: "cn-head-3" }, // 정면 — 두 파란 눈
  { file: "mooi-cat-turn-3-blink.webp", cls: "cn-blink" }, // 정면 — 눈 감음
] as const;

export function CatHeadTurn({ alt }: { alt: string }) {
  const ref = useRef<HTMLElement>(null);
  const [motion, setMotion] = useState<"static" | "armed" | "on">("static");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    setMotion("armed");
    return replayOnView(el, { threshold: 0.25, onEnter: () => setMotion("on"), onExit: () => setMotion("armed") });
  }, []);

  return (
    <figure className="cat-necklace" ref={ref} data-motion={motion}>
      <div className="cn-stage">
        {/* eslint-disable @next/next/no-img-element */}
        <img
          className="cn-base"
          src={asset(`${DIR}mooi-cat-story-necklace-clear.png`)}
          alt={alt}
          width={499}
          height={499}
          loading="lazy"
          decoding="async"
        />
        {LAYERS.map((l) => (
          <img key={l.cls} className={`cn-head ${l.cls}`} src={asset(`${DIR}${l.file}`)} alt="" aria-hidden="true" width={499} height={499} decoding="async" />
        ))}
        {/* eslint-enable @next/next/no-img-element */}
      </div>
    </figure>
  );
}
