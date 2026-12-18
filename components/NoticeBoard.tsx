"use client";

import { useState } from "react";
import { MooiPeek } from "./MooiPeek";

export type BoardNotice = { id: string; tag: "오픈" | "안내" | "이벤트"; date: string | null; title: string; body: string };

const fmt = (d: string | null) => (d ? d.replaceAll("-", ".") : "");

/** 손그림 먹선 구분선: 완벽히 곧지 않은 펜 선 + 시작 쪽 짧은 덧그리기 (장식, 스크린리더 숨김) */
function SketchRule() {
  return (
    <svg className="nb-rule" viewBox="0 0 600 6" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path
        d="M2 3.4 C 62 2.5, 118 4.1, 186 3.2 S 300 2.3, 368 3.1 S 486 3.9, 540 2.8 S 576 3.5, 598 3.1"
        vectorEffect="non-scaling-stroke"
      />
      <path className="nb-rule-echo" d="M6 3.35 C 40 2.9, 76 3.6, 114 3.2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** 스케치 프레임: 모서리 4조각 + 변 4조각을 따로 그려 크기가 바뀌어도 펜선 굵기와 곡률이 찌그러지지 않게 한다 */
function SketchFrame() {
  return (
    <div className="nb-frame" aria-hidden="true">
      <svg className="nb-c nb-c-tl" viewBox="0 0 34 34">
        <path d="M34 4.1 C 25 3.8, 18 3.4, 13.6 4.1 C 7.4 5.2, 4.3 8.4, 4.1 14.5 L 4 34" />
      </svg>
      <svg className="nb-c nb-c-tr" viewBox="0 0 34 34">
        <path d="M0 4.1 C 9 3.8, 16 3.4, 20.4 4.1 C 26.6 5.2, 29.7 8.4, 29.9 14.5 L 30 34" />
      </svg>
      <svg className="nb-c nb-c-bl" viewBox="0 0 34 34">
        <path d="M4 0 L 4.1 19.5 C 4.3 25.6, 7.4 28.8, 13.6 29.9 C 18 30.6, 25 30.2, 34 29.9" />
      </svg>
      <svg className="nb-c nb-c-br" viewBox="0 0 34 34">
        <path d="M30 0 L 29.9 19.5 C 29.7 25.6, 26.6 28.8, 20.4 29.9 C 16 30.6, 9 30.2, 0 29.9" />
      </svg>
      <svg className="nb-e nb-e-t" viewBox="0 0 400 8" preserveAspectRatio="none">
        <path
          d="M0 4 C 46 3.2, 88 4.6, 140 3.9 S 232 3.1, 292 4.2 S 360 4.7, 400 3.8"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <svg className="nb-e nb-e-b" viewBox="0 0 400 8" preserveAspectRatio="none">
        <path
          d="M0 4 C 54 4.7, 96 3.4, 150 4.1 S 250 4.8, 306 3.9 S 364 3.3, 400 4.1"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <svg className="nb-e nb-e-l" viewBox="0 0 8 400" preserveAspectRatio="none">
        <path
          d="M4 0 C 3.3 52, 4.7 98, 4 152 S 3.2 252, 4.2 312 S 4.6 364, 3.9 400"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <svg className="nb-e nb-e-r" viewBox="0 0 8 400" preserveAspectRatio="none">
        <path
          d="M4 0 C 4.7 46, 3.4 104, 4.1 158 S 4.8 256, 3.9 310 S 3.3 362, 4.1 400"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {/* 오른쪽 아래 모서리에 얹은 작은 커피 가지 펜화 */}
      <svg className="nb-sprig" viewBox="0 0 68 46">
        <path d="M3 43 C 15 39, 27 32, 38 22 C 44 16.5, 50 10.5, 57 5.5" />
        <path d="M27 28 C 18 27, 11 21, 9 12 C 19 12, 27 19, 27 28 Z" />
        <path className="nb-sprig-vein" d="M24.5 25.5 C 20 21, 15 16.5, 11.5 13.5" />
        <path d="M40 20 C 38 11, 43 4, 52.5 1.2 C 55.5 9, 51.5 17, 40 20 Z" />
        <path className="nb-sprig-vein" d="M41.5 17.5 C 44 12.5, 47.5 8, 50.5 4.5" />
        <path d="M57 26.4 C 60 26.5, 61.9 28.7, 61.7 31.4 C 61.5 34.2, 59.5 36, 56.9 35.8 C 54.2 35.6, 52.6 33.6, 52.8 31 C 53 28.4, 54.8 26.5, 57 26.4 Z" />
      </svg>
    </div>
  );
}

/** 메인 공지 보드(스케치톤): 밝은 종이 바탕 + 먹선 손그림 프레임 + 날짜·말머리 배지·눌러서 펼치는 목록. 공지가 없으면 빈 상태 문구. 모서리에 무이가 가끔 등장(MooiPeek). */
export function NoticeBoard({ items }: { items: BoardNotice[] }) {
  const [open, setOpen] = useState<string | null>(items[0]?.id ?? null);
  return (
    <div className="nb">
      <MooiPeek />
      <SketchFrame />
      <div className="nb-head"><span>NOTICE BOARD</span><span>{items.length}건</span></div>
      <SketchRule />
      {items.length === 0 ? (
        <p className="nb-empty">아직 등록된 공지가 없습니다. 새 소식이 생기면 이곳에 올려드릴게요.</p>
      ) : (
        <ul className="nb-list">
          {items.map((n, i) => {
            const isOpen = open === n.id;
            return (
              <li key={n.id} className="nb-item" data-open={isOpen ? "1" : "0"}>
                {i > 0 && <SketchRule />}
                <button type="button" className="nb-row" aria-expanded={isOpen} aria-controls={`nb-${n.id}`} onClick={() => setOpen(isOpen ? null : n.id)}>
                  <time className="nb-date" dateTime={n.date ?? undefined}>{fmt(n.date) || "—"}</time>
                  <span className="nb-tag" data-tag={n.tag}>{n.tag}</span>
                  <span className="nb-title">{n.title}</span>
                  <span className="nb-chev" aria-hidden="true" />
                </button>
                <div className="nb-body" id={`nb-${n.id}`} role="region" hidden={!isOpen}>
                  <p>{n.body}</p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
