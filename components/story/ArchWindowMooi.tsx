"use client";
import { useEffect, useRef, useState } from "react";
import { replayOnView } from "@/lib/replayOnView";
import { asset } from "@/lib/asset";

/**
 * 스토리 하단: 아치 창가의 검은 고양이 무이(수채 원화 그대로). 꼬리·커피 김·나뭇잎 가지는 투명 레이어로 분리해 움직이고,
 * 꼬리를 살랑인 뒤 2~4컷(바라봄 → 숙임 → 커피 향 음미)으로 크로스페이드했다가 3 → 2 → 1컷으로 돌아오는 루프를 돈다(타임라인은 story.css 의 am-cut-* 키프레임).
 * 1컷 전체는 고정 배경이고, 2~4컷은 1컷에 픽셀 정렬한 뒤 머리·상반신 영역만 페더 마스크로 잘라(scripts/story/gen_story_images.py) 그 위에 겹친다. 창틀·배경은 컷 사이에 움직이거나 번지지 않는다.
 * 레이어 위치 값은 scripts/story/gen_story_images.py 출력. 움직임은 CSS transform/opacity 만.
 * - JS 가 없거나 prefers-reduced-motion: reduce 이면 정지(원화 그대로, 바로 보임).
 * - 그 외에는 화면에 들어오면 1초 뒤 부드럽게 나타나고, 벗어나면 멈췄다가 다시 들어오면 처음부터(replayOnView).
 */
const DIR = "/images/story/";
type Box = { left: number; top: number; width: number; height: number; origin: string };
const TAIL: Box = { left: 25.021, top: 56.021, width: 14.345, height: 23.857, origin: "89.5% 91.1%" };
const LEAVES: Box = { left: 53.378, top: 0, width: 46.622, height: 29.345, origin: "98.4% 0%" };
const STEAM: Box = { left: 63.803, top: 51.448, width: 7.923, height: 19.436, origin: "49.5% 98%" };

/** 2~4컷: 창틀 안쪽 고양이 머리·상반신(+커피 김)만 부드러운 마스크로 잘라 둔 이미지. 세 장이 같은 영역이라 위치도 같다. */
const CUT: Box = { left: 34.028, top: 35.061, width: 42.369, height: 48.476, origin: "50% 50%" };
const pos = (b: Box): React.CSSProperties => ({ left: `${b.left}%`, top: `${b.top}%`, width: `${b.width}%`, height: `${b.height}%`, transformOrigin: b.origin });

export function ArchWindowMooi({ alt }: { alt: string }) {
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
    <figure className="arch-mooi" ref={ref} data-motion={motion}>
      <div className="am-stage">
        {/* eslint-disable @next/next/no-img-element */}
        <img className="am-base" src={asset(`${DIR}window-mooi.webp`)} alt={alt} width={1000} height={1094} decoding="async" />
        <img className="am-layer am-tail" src={asset(`${DIR}window-mooi-tail.webp`)} alt="" aria-hidden="true" style={pos(TAIL)} decoding="async" />
        <img className="am-layer am-leaves" src={asset(`${DIR}window-mooi-leaves.webp`)} alt="" aria-hidden="true" style={pos(LEAVES)} decoding="async" />
        <img className="am-layer am-steam am-steam-a" src={asset(`${DIR}window-mooi-steam.webp`)} alt="" aria-hidden="true" style={pos(STEAM)} decoding="async" />
        <img className="am-layer am-steam am-steam-b" src={asset(`${DIR}window-mooi-steam.webp`)} alt="" aria-hidden="true" style={pos(STEAM)} decoding="async" />
        {[2, 3, 4].map((n) => (
          <img key={n} className={`am-cut am-cut-${n}`} src={asset(`${DIR}window-mooi-${n}.webp`)} alt="" aria-hidden="true" style={pos(CUT)} decoding="async" />
        ))}
        {/* eslint-enable @next/next/no-img-element */}
      </div>
    </figure>
  );
}
