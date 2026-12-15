"use client";
import { useEffect, useRef, useState } from "react";
import { replayOnView } from "@/lib/replayOnView";
import { asset } from "@/lib/asset";

/**
 * 스토리 상단 수채 일러스트(원화 그대로). 꼬리·커피 김·나뭇잎 가지는 투명 레이어로 분리해 아주 조금만 움직인다.
 * 레이어/기본 이미지는 scripts/story/gen_window_cat.py 가 만든다(위치 값은 그 스크립트 출력).
 * - JS 가 없거나 prefers-reduced-motion: reduce 이면 정지(원화와 같은 모습).
 * - 움직임은 CSS transform/opacity 만. 화면 밖으로 나가면 멈추고, 다시 들어오면 처음부터(replayOnView).
 */
const DIR = "/images/story/";
type Box = { left: number; top: number; width: number; height: number; origin: string };
const TAIL: Box = { left: 26.022, top: 56.25, width: 12.01, height: 24.543, origin: "87.5% 90.7%" };
const LEAVES: Box = { left: 53.378, top: 0, width: 46.622, height: 30.488, origin: "93% 0%" };
const STEAM: Box = { left: 62.719, top: 51.22, width: 10.509, height: 20.427, origin: "50% 96.3%" };

const pos = (b: Box): React.CSSProperties => ({ left: `${b.left}%`, top: `${b.top}%`, width: `${b.width}%`, height: `${b.height}%`, transformOrigin: b.origin });

export function WindowCat({ alt }: { alt: string }) {
  const ref = useRef<HTMLElement>(null);
  const [motion, setMotion] = useState<"off" | "on">("off");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    return replayOnView(el, { threshold: 0.2, onEnter: () => setMotion("on"), onExit: () => setMotion("off") });
  }, []);

  return (
    <figure className="window-cat" ref={ref} data-motion={motion}>
      <div className="wc-stage">
        {/* eslint-disable @next/next/no-img-element */}
        <img className="wc-base" src={asset(`${DIR}window-cat.webp`)} alt={alt} width={1000} height={1094} decoding="async" />
        <img className="wc-layer wc-tail" src={asset(`${DIR}window-cat-tail.webp`)} alt="" aria-hidden="true" style={pos(TAIL)} decoding="async" />
        <img className="wc-layer wc-leaves" src={asset(`${DIR}window-cat-leaves.webp`)} alt="" aria-hidden="true" style={pos(LEAVES)} decoding="async" />
        <img className="wc-layer wc-steam wc-steam-a" src={asset(`${DIR}window-cat-steam.webp`)} alt="" aria-hidden="true" style={pos(STEAM)} decoding="async" />
        <img className="wc-layer wc-steam wc-steam-b" src={asset(`${DIR}window-cat-steam.webp`)} alt="" aria-hidden="true" style={pos(STEAM)} decoding="async" />
        {/* eslint-enable @next/next/no-img-element */}
      </div>
    </figure>
  );
}
