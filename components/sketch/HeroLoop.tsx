"use client";
import { useEffect, useRef, useState } from "react";
import { replayOnView } from "@/lib/replayOnView";

/**
 * 히어로 스토리 반복 재생 스위치. 동작은 CSS 애니메이션이고 여기서는 data-loop 만 바꾼다.
 * - data-loop 없음(JS 없음·동작 줄이기): 반복하지 않는다(4장면 정지는 CSS·noscript 가 맡는다).
 * - "reset": 완전히 화면 밖. 애니메이션을 걷어 내 다시 들어오면 첫 장면부터 시작한다.
 * - "on": 재생. "off": 탭 숨김 일시정지(돌아오면 멈춘 자리에서 이어진다).
 * data-meaning 은 그림 아래 'mooi · 唯一無二'(.hs-word)와 '유일무이' 설명글(.hs-meaning)의 은은한 등장 스위치다.
 * 모바일 첫 화면에서는 그 글이 화면 아래에 있어, 스크롤로 화면에 들어올 때 재생되도록 따로 관찰한다.
 * - "reset": 화면 밖(숨김). "on": 보이는 중 → 마스크 그라디언트로 왼쪽에서 오른쪽으로 은은하게 + opacity 디졸브.
 */
export function HeroLoop({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLElement>(null);
  const [loop, setLoop] = useState<"on" | "off" | "reset" | undefined>(undefined);
  const [meaning, setMeaning] = useState<"on" | "reset" | undefined>(undefined);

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
    const meaningEl = el.querySelector(".hs-meaning");
    const offMeaning = meaningEl
      ? replayOnView(meaningEl, {
          threshold: 0.5,
          onEnter: () => setMeaning("on"),
          onExit: () => setMeaning("reset"),
        })
      : null;
    document.addEventListener("visibilitychange", update);
    reduce.addEventListener("change", update);
    return () => {
      off();
      offMeaning?.();
      document.removeEventListener("visibilitychange", update);
      reduce.removeEventListener("change", update);
    };
  }, []);

  return (
    <figure ref={ref} className={className} data-loop={loop} data-meaning={meaning}>
      {children}
    </figure>
  );
}
