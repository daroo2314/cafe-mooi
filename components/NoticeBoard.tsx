"use client";

import { useState } from "react";
import { MooiPeek } from "./MooiPeek";

export type BoardNotice = { id: string; tag: "오픈" | "안내" | "이벤트"; date: string | null; title: string; body: string };

const fmt = (d: string | null) => (d ? d.replaceAll("-", ".") : "");

/** 메인 공지 보드: 날짜 + 말머리 배지 + 눌러서 펼치는 목록. 공지가 없으면 빈 상태 문구. 모서리에 무이가 가끔 등장(MooiPeek). */
export function NoticeBoard({ items }: { items: BoardNotice[] }) {
  const [open, setOpen] = useState<string | null>(items[0]?.id ?? null);
  return (
    <div className="nb">
      <MooiPeek />
      <div className="nb-head"><span>NOTICE BOARD</span><span>{items.length}건</span></div>
      {items.length === 0 ? (
        <p className="nb-empty">아직 등록된 공지가 없습니다. 새 소식이 생기면 이곳에 올려드릴게요.</p>
      ) : (
        <ul className="nb-list">
          {items.map((n) => {
            const isOpen = open === n.id;
            return (
              <li key={n.id} className="nb-item" data-open={isOpen ? "1" : "0"}>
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
