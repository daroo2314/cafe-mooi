"use client";
import { useEffect, useRef, useState } from "react";
import { replayOnView } from "@/lib/replayOnView";

/**
 * 히어로 스토리 반복 재생 스위치. 동작은 CSS 애니메이션이고 여기서는 data-loop 만 바꾼다.
 * - data-loop 없음(JS 없음·동작 줄이기): 반복하지 않는다(4장면 정지는 CSS·noscript 가 맡는다).
 * - "reset": 완전히 화면 밖. 애니메이션을 걷어 내 다시 들어오면 첫 장면부터 시작한다.
 * - "on": 재생. "off": 탭 숨김 일시정지(돌아오면 멈춘 자리에서 이어진다).
 */
export function HeroLoop({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLElement>(null);
  const [loop, setLoop] = useState<"on" | "off" | "reset" | undefined>(undefined);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!("IntersectionObserver" in window)) return;
    let visible = false;
    const update = () => setLoop(reduce.matches ? undefined : !visible ? "reset" : document.hidden ? "off" : "on");
    const off = replayOnView(el, {
      threshold: 0.2,
      onEnter: () => {
        visible = true;
        update();
      },
      onExit: () => {
        visible = false;
        update();
      },
    });
    update();
    document.addEventListener("visibilitychange", update);
    reduce.addEventListener("change", update);
    return () => {
      off();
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
