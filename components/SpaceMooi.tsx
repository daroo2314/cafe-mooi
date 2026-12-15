"use client";

import { useEffect, useRef, useState } from "react";
import { asset } from "@/lib/asset";
import { replayOnView } from "@/lib/replayOnView";

/**
 * Space 섹션 오른쪽 아래, 경사선 위에 앉아 조감도 사진을 올려다보는 무이(장식).
 * 4컷을 겹쳐 두고 CSS opacity 만 쓴다(키프레임은 globals.css 의 sm-a-*(첫 사이클 1회)·sm-b-*(반복)). 반전 없음.
 * 섹션이 40% 보이면 data-motion="on"(재생), 완전히 벗어나면 꺼서 1컷으로 초기화 → 다시 들어오면 처음부터(replayOnView). JS 없음·동작 줄이기에서는 1컷(정면) 정지.
 */
const CUTS = ["1-front", "2-left", "3-up45", "4-up65"];

export function SpaceMooi() {
  const ref = useRef<HTMLDivElement>(null);
  const [motion, setMotion] = useState<"static" | "on">("static");

  useEffect(() => {
    const el = ref.current;
    const section = el?.closest("section");
    if (!el || !section || !("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    return replayOnView(section, { threshold: 0.4, onEnter: () => setMotion("on"), onExit: () => setMotion("static") });
  }, []);

  return (
    <div ref={ref} className="space-mooi" data-motion={motion} aria-hidden="true">
      {CUTS.map((c, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={c} className={`sm-${i + 1}`} src={asset(`/images/mooi/space-mooi-${c}.webp`)} width={420} height={432} alt="" decoding="async" />
      ))}
    </div>
  );
}
