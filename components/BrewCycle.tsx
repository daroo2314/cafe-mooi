"use client";

import { useEffect, useRef, useState } from "react";
import { asset } from "@/lib/asset";
import { replayOnView } from "@/lib/replayOnView";

/**
 * Coffee Story: MOOI THE BREW 4컷 펜화. 본체·왼쪽 잘린 구도는 고정, 컵 손잡이·깔때기 주둥이·얼음이 컷마다 90도씩 시계방향.
 * 4컷을 같은 캔버스에 겹쳐 두고 CSS opacity 크로스 디졸브로 1→2→3→4→1 반복(6.4초 한 바퀴, 키프레임은 globals.css 의 brew-1~4).
 * 40% 이상 보이면 재생, 완전히 벗어나면 1컷으로 초기화 → 다시 들어오면 처음부터(replayOnView).
 * JS 없음·동작 줄이기에서는 1컷 정지.
 */
export function BrewCycle() {
  const ref = useRef<HTMLElement>(null);
  const [motion, setMotion] = useState<"static" | "on">("static");

  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    return replayOnView(el, { threshold: 0.4, onEnter: () => setMotion("on"), onExit: () => setMotion("static") });
  }, []);

  return (
    <figure ref={ref} className="brew" data-motion={motion} role="img" aria-label="MOOI 브루잉 머신 펜화. 세 개의 컵과 깔때기가 놓인 선반">
      {[1, 2, 3, 4].map((n) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={n} className={`bw-${n}`} src={asset(`/images/brew/brew-${n}.webp`)} width={760} height={507} alt="" decoding="async" />
      ))}
    </figure>
  );
}
