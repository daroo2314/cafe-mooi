"use client";
import { useEffect, useRef, useState } from "react";

/**
 * 펜화(잉크 라인) 일러스트를 스크롤 진입 시 한 번 "그려지게" 하는 감싸개.
 * - JS 가 없거나 prefers-reduced-motion: reduce 이면 처음부터 완성된 그림 그대로 보인다(숨기지 않음).
 * - 그 외에는 마운트 직후 선을 감춰 두었다가(data-sketch="armed"), 화면에 들어오면 한 번 그린다(data-sketch="drawn").
 * 선 그리기는 각 path 의 pathLength="1" + stroke-dashoffset 전환(CSS)으로만 한다. 라이브러리·영상 없음.
 */
export function SketchDraw({ children, className, as: Tag = "div" }: { children: React.ReactNode; className?: string; as?: "div" | "figure" | "ul" }) {
  const ref = useRef<HTMLElement>(null);
  const [state, setState] = useState<"static" | "armed" | "drawn">("static");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    setState("armed");
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setState("drawn");
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const cls = ["sketch", className].filter(Boolean).join(" ");
  return (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    <Tag ref={ref as any} className={cls} data-sketch={state}>
      {children}
    </Tag>
  );
}
