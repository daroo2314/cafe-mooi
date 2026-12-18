"use client";

import type { Notice, NoticeTag, Notices } from "@/lib/content/types";
import { nextSimpleId } from "./admin-lib";

type Props = {
  notices: Notices;
  onChange: (next: Notices) => void;
};

export function NoticesTab({ notices, onChange }: Props) {
  const items = notices.items;

  const update = (id: string, patch: Partial<Notice>) =>
    onChange({ ...notices, items: items.map((n) => (n.id === id ? { ...n, ...patch } : n)) });

  function add() {
    const id = nextSimpleId(items.map((n) => n.id), "notice-");
    const n: Notice = { id, tag: "안내", title: "", body: "", date: null, pinned: false, published: false };
    onChange({ ...notices, items: [...items, n] });
  }

  function move(id: string, dir: -1 | 1) {
    const i = items.findIndex((x) => x.id === id);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    onChange({ ...notices, items: next });
  }

  function remove(n: Notice) {
    if (!window.confirm(`"${n.title.trim() || n.id}" 공지를 삭제할까요?`)) return;
    onChange({ ...notices, items: items.filter((x) => x.id !== n.id) });
  }

  return (
    <div className="adm-stack">
      <section className="adm-card adm-row adm-row-between">
        <div>
          <h2 className="adm-section-title">공지사항</h2>
          <p className="adm-hint">
            &lsquo;게시&rsquo;를 켠 공지만 홈페이지 공지 영역에 보입니다. &lsquo;상단 고정&rsquo;은 게시된 공지 사이에서 맨 위에 두고, ▲▼로 노출 순서를 바꿀 수 있습니다(위쪽 공지가 먼저 보입니다).
          </p>
        </div>
        <button type="button" className="adm-primary" onClick={add}>＋ 공지 추가</button>
      </section>

      {items.length === 0 && <p className="adm-empty">등록된 공지가 없습니다. &lsquo;＋ 공지 추가&rsquo;로 새 공지를 만들어 보세요.</p>}

      <div className="adm-list">
        {items.map((n) => (
          <article className="adm-item-card" key={n.id}>
            <div className="adm-item-head">
              <div className="adm-row">
                <strong className="adm-item-title">{n.title.trim() || "(제목 없음)"}</strong>
                <span className="adm-id">{n.id}</span>
                {n.published ? (
                  <span className="adm-pill" data-kind="ok">게시 중</span>
                ) : (
                  <span className="adm-pill">숨김</span>
                )}
                {n.pinned && <span className="adm-pill" data-kind="info">상단 고정</span>}
              </div>
              <div className="adm-row">
                <button type="button" className="adm-ghost" onClick={() => move(n.id, -1)} disabled={items[0]?.id === n.id} aria-label="위로">▲ 위로</button>
                <button type="button" className="adm-ghost" onClick={() => move(n.id, 1)} disabled={items[items.length - 1]?.id === n.id} aria-label="아래로">▼ 아래로</button>
                <button type="button" className="adm-ghost adm-danger" onClick={() => remove(n)}>삭제</button>
              </div>
            </div>

            <div className="adm-grid2">
              <label className="adm-field">
                <span className="adm-label">제목</span>
                <input
                  className="adm-input"
                  value={n.title}
                  placeholder="공지 제목"
                  onChange={(e) => update(n.id, { title: e.target.value })}
                />
              </label>
              <label className="adm-field">
                <span className="adm-label">말머리</span>
                <select className="adm-input" value={n.tag ?? "안내"} onChange={(e) => update(n.id, { tag: e.target.value as NoticeTag })}>
                  <option value="오픈">오픈</option>
                  <option value="안내">안내</option>
                  <option value="이벤트">이벤트</option>
                </select>
              </label>
              <label className="adm-field">
                <span className="adm-label">날짜 (선택)</span>
                <input
                  className="adm-input"
                  type="date"
                  value={n.date ?? ""}
                  onChange={(e) => update(n.id, { date: e.target.value === "" ? null : e.target.value })}
                />
              </label>
            </div>

            <label className="adm-field">
              <span className="adm-label">본문</span>
              <textarea
                className="adm-textarea"
                rows={4}
                value={n.body}
                placeholder="공지 내용"
                onChange={(e) => update(n.id, { body: e.target.value })}
              />
            </label>

            <div className="adm-row">
              <label className="adm-toggle">
                <input type="checkbox" checked={n.published} onChange={(e) => update(n.id, { published: e.target.checked })} />
                게시
              </label>
              <label className="adm-toggle">
                <input type="checkbox" checked={n.pinned} onChange={(e) => update(n.id, { pinned: e.target.checked })} />
                상단 고정
              </label>
            </div>
          </article>
        ))}
      </div>

      {items.length > 0 && (
        <div className="adm-row">
          <button type="button" className="adm-ghost" onClick={add}>＋ 공지 추가</button>
        </div>
      )}
    </div>
  );
}
