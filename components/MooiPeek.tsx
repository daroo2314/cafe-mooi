"use client";

import { useEffect, useRef, useState } from "react";
import { asset } from "@/lib/asset";

/** 첫 등장 고정 대기(ms). 장이사님 지시(2026-12-18): 첫 등장은 1초 정도, 이후는 랜덤 간격. */
const FIRST_DELAY_MS = 1000;

/**
 * 무이 등장 모듈. 부모(position: relative)의 윗 테두리 뒤에서 무이가 가끔·무작위로 고개를 내밀었다 숨는다(장식).
 * 공지 보드 외에 다른 카드·보드에도 그대로 쓸 수 있고, 추후 '무이 찾기 이벤트'는 onPeek 으로 클릭·발견 처리를 이어 붙인다.
 * - 화면에 보이고 탭이 활성일 때만 등장, 간격(minGap~maxGap)과 좌/우 모서리는 매번 무작위.
 * - 2026-12-18 장이사님 지시: 등장이 조금 더 잦도록 간격 9~24초 → 5~14초, 첫 대기 2.5~6초 → 1.2~3초로 줄임.
 * - 2026-12-18 장이사님 지시: 첫 등장 대기는 1초 고정(보드가 화면에 들어와 보이는 순간부터 1초), 두 번째 등장부터 minGap~maxGap 랜덤.
 *   (공지 보드는 메인 페이지 아래쪽에 있어 페이지 로드 시점 기준으로 재면 1초를 놓치므로, 처음 보이게 된 순간부터 1초로 잰다.)
 * - prefers-reduced-motion 이면 움직이지 않고 한쪽 모서리에 가만히 걸터앉아 있다(data-static).
 */
export function MooiPeek({
  minGap = 5000,
  maxGap = 14000,
  hold = 3400,
  onPeek,
}: {
  minGap?: number;
  maxGap?: number;
  hold?: number;
  onPeek?: (side: "l" | "r") => void;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [side, setSide] = useState<"l" | "r">("r");
  const [show, setShow] = useState(false);
  const [still, setStill] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      setStill(true);
      return;
    }
    let visible = false;
    let firstShown = false;
    let timer = 0;
    let hideTimer = 0;
    const rand = (a: number, b: number) => a + Math.random() * (b - a);

    const peek = () => {
      if (!visible || document.hidden) return false;
      const s = Math.random() < 0.5 ? "l" : "r";
      setSide(s);
      setShow(true);
      onPeek?.(s);
      hideTimer = window.setTimeout(() => setShow(false), hold);
      return true;
    };

    // 두 번째 등장부터: minGap~maxGap 랜덤 간격으로 반복
    const scheduleNext = () => {
      timer = window.setTimeout(() => {
        if (firstShown) peek();
        scheduleNext();
      }, rand(minGap, maxGap));
    };

    // 첫 등장: 보드가 화면에 들어와 보이고 탭이 활성인 순간부터 1초 뒤 한 번만
    const scheduleFirst = () => {
      if (firstShown) return;
      clearTimeout(timer);
      if (!visible || document.hidden) return;
      timer = window.setTimeout(() => {
        if (!visible || document.hidden) return;
        firstShown = true;
        peek();
        scheduleNext();
      }, FIRST_DELAY_MS);
    };

    const io = new IntersectionObserver((es) => {
      const was = visible;
      visible = es[0].isIntersecting;
      if (visible && !was) scheduleFirst();
      else if (!visible && !firstShown) clearTimeout(timer);
    }, { threshold: 0.3 });
    io.observe(el.parentElement ?? el);

    const onVisibility = () => {
      if (document.hidden && !firstShown) clearTimeout(timer);
      else scheduleFirst();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      clearTimeout(timer);
      clearTimeout(hideTimer);
    };
  }, [minGap, maxGap, hold, onPeek]);

  return (
    <span ref={ref} className="mooi-peek" data-side={side} data-show={show || still ? "on" : "off"} data-static={still ? "on" : undefined} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={asset("/images/mooi/mooi-sit.webp")} width={222} height={333} alt="" decoding="async" loading="lazy" />
    </span>
  );
}
