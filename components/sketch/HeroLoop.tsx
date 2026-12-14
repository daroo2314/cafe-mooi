"use client";
import { useEffect, useRef, useState } from "react";

/**
 * 히어로 스토리 반복 재생 스위치. 동작은 CSS 애니메이션이고 여기서는 data-loop 만 바꾼다.
 * - data-loop 없음(JS 없음·동작 줄이기): 반복하지 않는다(4장면 정지는 CSS·noscript 가 맡는다).
 * - "off": 일시정지(화면 밖·탭 숨김). "on": 재생. 다시 보이면 멈춘 자리에서 이어진다.
 */
export function HeroLoop({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLElement>(null);
  const [loop, setLoop] = useState<"on" | "off" | undefined>(undefined);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!("IntersectionObserver" in window)) return;
    let visible = false;
    const update = () => setLoop(reduce.matches ? undefined : visible && !document.hidden ? "on" : "off");
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[entries.length - 1].isIntersecting;
        update();
      },
      { threshold: 0.2 },
    );
    update();
    io.observe(el);
    document.addEventListener("visibilitychange", update);
    reduce.addEventListener("change", update);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", update);
      reduce.removeEventListener("change", update);
    };
  }, []);

  return (
    <figure ref={ref} className={className} data-loop={loop}>
      {children}
    </figure>
  );
}
