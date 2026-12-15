"use client";

import { useEffect, useRef, useState } from "react";
import type { MenuItem } from "@/lib/content";
import { asset } from "@/lib/asset";

type Cat = { id: string; name: string; order: number };
const ALL = "all";
const SHAPES = 3; // 썸네일 조약돌 실루엣 종류(globals.css .mi-th.sh-0~2). 항목 순서대로 순환

/*
 * [백업] 이전 48px 펜화 아이콘판은 사용 중단: components/menu/icons.generated.ts 와 scripts/sketch/gen_menu_icons.py 는 그대로 보존.
 * 썸네일(사진) 등록: content/menu.json 항목에 "thumbnail": "menu/파일명.jpg" 를 넣고 사진을 public/images/menu/ 에 둔다(정사각 권장).
 * 값이 없으면(null·생략) 사진 자리 없이 글만 왼쪽부터 표시한다.
 */
function Row({ item, n }: { item: MenuItem; n: number }) {
  const [open, setOpen] = useState(false);
  const descId = `desc-${item.id}`;
  const th = item.thumbnail;
  const price = item.price === null ? "가격 확정 전" : `${item.price.toLocaleString("ko-KR")}원`;
  const inner = (
    <>
      {th && <span className={`mi-th sh-${n % SHAPES}`} aria-hidden="true">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={asset(`/images/${th}`)} alt="" loading="lazy" decoding="async" /></span>}
      <span className="mi-line">
        <span className="mi-name">{item.name}</span>
        <span className="mi-dots" aria-hidden="true" />
        <span className="mi-price">{price}</span>
      </span>
    </>
  );
  if (!item.description) return <article className={`mi${th ? " has-th" : ""}`}><div className="mi-btn" style={{ cursor: "default" }}>{inner}</div></article>;
  return (
    <article className={`mi${th ? " has-th" : ""}`} data-open={open}>
      <h3 className="mi-h">
        <button type="button" className="mi-btn" aria-expanded={open} aria-controls={descId} onClick={() => setOpen((v) => !v)}>
          {inner}
          <span className="mi-chev" aria-hidden="true">
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M5 8l5 5 5-5" /></svg>
          </span>
        </button>
      </h3>
      <div id={descId} className="mi-panel" role="region" aria-label={`${item.name} 설명`}>
        <div className="mi-panel-in"><p className="mi-desc">{item.description}</p></div>
      </div>
    </article>
  );
}

export function MenuBrowser({ categories, items }: { categories: Cat[]; items: MenuItem[] }) {
  const cats = [...categories].sort((a, b) => a.order - b.order).filter((c) => items.some((i) => i.categoryId === c.id));
  const [active, setActive] = useState<string>(cats[0]?.id ?? ALL);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const h = decodeURIComponent(window.location.hash.slice(1));
    if (h === ALL || cats.some((c) => c.id === h)) setActive(h);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 선택된 탭이 가려져 있으면 보이는 곳으로 가로 스크롤
  useEffect(() => {
    const el = document.getElementById(`tab-${active}`);
    const bar = el?.parentElement;
    if (el && bar) bar.scrollTo({ left: el.offsetLeft - (bar.clientWidth - el.offsetWidth) / 2, behavior: "smooth" });
  }, [active]);

  // 고정 탭 줄이 사이트 헤더 바로 아래에 붙도록 헤더 높이를 CSS 변수로 전달
  useEffect(() => {
    const set = () => {
      const h = document.querySelector<HTMLElement>(".site-header")?.offsetHeight;
      if (h) document.documentElement.style.setProperty("--hdr", `${h}px`);
    };
    set();
    window.addEventListener("resize", set);
    return () => window.removeEventListener("resize", set);
  }, []);

  const select = (id: string) => {
    setActive(id);
    history.replaceState(null, "", `#${id}`);
  };
  const tabs = [...cats.map((c) => ({ id: c.id, label: c.name, count: items.filter((i) => i.categoryId === c.id).length })), { id: ALL, label: "전체", count: items.length }];
  const onKey = (e: React.KeyboardEvent, idx: number) => {
    const n = e.key === "ArrowRight" ? idx + 1 : e.key === "ArrowLeft" ? idx - 1 : -1;
    if (n < 0) return;
    const t = tabs[(n + tabs.length) % tabs.length];
    select(t.id);
    (e.currentTarget.parentElement?.querySelectorAll<HTMLElement>('[role="tab"]')[(n + tabs.length) % tabs.length])?.focus();
    e.preventDefault();
  };
  const shown = active === ALL ? cats : cats.filter((c) => c.id === active);

  return (
    <div className="menu-browser">
      <div className="menu-tabs-wrap">
        <div className="menu-tabs" role="tablist" aria-label="메뉴 카테고리">
          {tabs.map((t, idx) => (
            <button key={t.id} type="button" role="tab" id={`tab-${t.id}`} aria-selected={active === t.id} aria-controls="menu-panel" tabIndex={active === t.id ? 0 : -1}
              className="menu-tab" onClick={() => select(t.id)} onKeyDown={(e) => onKey(e, idx)}>
              {t.label} <span className="menu-tab-n">{t.count}</span>
            </button>
          ))}
        </div>
      </div>
      <div id="menu-panel" role="tabpanel" aria-labelledby={`tab-${active}`} ref={listRef}>
        {shown.map((c) => (
          <section key={c.id} className="menu-group" aria-label={c.name}>
            {active === ALL && <h2 className="menu-group-title">{c.name}</h2>}
            <div className="mi-list">
              {items.filter((i) => i.categoryId === c.id).map((i, n) => <Row key={i.id} item={i} n={n} />)}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
