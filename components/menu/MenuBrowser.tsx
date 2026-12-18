"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { MenuItem } from "@/lib/content";
import { asset } from "@/lib/asset";

type Cat = { id: string; name: string; order: number };
const ALL = "all";
const SHAPES = 3; // 썸네일 조약돌 실루엣 종류(globals.css .mi-th.sh-0~2). 항목 순서대로 순환
const SCROLL_GAP = 8; // 해시로 찾아간 메뉴 항목과 고정 탭 줄 사이 여유(px)
// SSR 에서는 useEffect 로 대신한다(useLayoutEffect 는 브라우저에서만)
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/* 해시 이동: html { scroll-behavior: smooth } 를 잠깐 꺼서 페이지 이동 직후 바로 자리를 잡는다 */
function jumpTo(top: number) {
  const root = document.documentElement;
  const prev = root.style.scrollBehavior;
  root.style.scrollBehavior = "auto";
  window.scrollTo(0, Math.max(0, Math.round(top)));
  root.style.scrollBehavior = prev;
}

/*
 * [백업] 이전 48px 펜화 아이콘판은 사용 중단: components/menu/icons.generated.ts 와 scripts/sketch/gen_menu_icons.py 는 그대로 보존.
 * 썸네일(사진) 등록: content/menu.json 항목에 "thumbnail": "menu/파일명.jpg" 를 넣고 사진을 public/images/menu/ 에 둔다(정사각 권장).
 * 값이 없으면(null·생략) 사진 자리 없이 글만 왼쪽부터 표시한다.
 */
function Row({ item, n }: { item: MenuItem; n: number }) {
  const [open, setOpen] = useState(false);
  const descId = `desc-${item.id}`;
  const th = item.thumbnail;
  const price = item.price === null ? null : `${item.price.toLocaleString("ko-KR")}원`;
  const inner = (
    <>
      {th && <span className={`mi-th sh-${n % SHAPES}`} aria-hidden="true">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={asset(`/images/${th}`)} alt="" loading="lazy" decoding="async" /></span>}
      <span className="mi-line">
        <span className="mi-name">{item.name}</span>
        {price !== null && (
          <>
            <span className="mi-dots" aria-hidden="true" />
            <span className="mi-price">{price}</span>
          </>
        )}
      </span>
    </>
  );
  if (!item.description) return <article id={item.id} className={`mi${th ? " has-th" : ""}`}><div className="mi-btn" style={{ cursor: "default" }}>{inner}</div></article>;
  return (
    <article id={item.id} className={`mi${th ? " has-th" : ""}`} data-open={open}>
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

type NavTarget = { kind: "item"; id: string; seq: number } | { kind: "category"; seq: number };

export function MenuBrowser({ categories, items }: { categories: Cat[]; items: MenuItem[] }) {
  const cats = [...categories].sort((a, b) => a.order - b.order).filter((c) => items.some((i) => i.categoryId === c.id));
  const [active, setActive] = useState<string>(cats[0]?.id ?? ALL);
  const listRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const tabsWrapRef = useRef<HTMLDivElement>(null);
  // 해시로 이동 요청된 목적지. active 가 바뀐 다음 렌더에서 실제 스크롤한다.
  const [nav, setNav] = useState<NavTarget | null>(null);

  // 해시 해석: #main-06(메뉴 항목 id) → 그 항목의 카테고리 탭을 켜고 항목으로 이동,
  // #salad 같은 카테고리 id·#all → 탭만 바꾸고 고정 탭 줄이 헤더 아래에 붙도록 이동.
  // (해시 대상이 없어 Next.js 가 스크롤을 건너뛰면 이전 페이지의 스크롤 값이 남아 맨 아래로 떨어졌다)
  const applyHashRef = useRef<() => void>(() => {});
  applyHashRef.current = () => {
    const h = decodeURIComponent(window.location.hash.slice(1));
    if (!h) return;
    if (h === ALL || cats.some((c) => c.id === h)) {
      setActive(h);
      setNav((p) => ({ kind: "category", seq: (p?.seq ?? 0) + 1 }));
      return;
    }
    const item = items.find((i) => i.id === h);
    if (item) {
      setActive(item.categoryId);
      setNav((p) => ({ kind: "item", id: item.id, seq: (p?.seq ?? 0) + 1 }));
    }
  };

  useIsoLayoutEffect(() => {
    applyHashRef.current();
    const onHash = () => applyHashRef.current();
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  // 선택된 탭이 가려져 있으면 보이는 곳으로 가로 스크롤
  useEffect(() => {
    const el = document.getElementById(`tab-${active}`);
    const bar = el?.parentElement;
    if (el && bar) bar.scrollTo({ left: el.offsetLeft - (bar.clientWidth - el.offsetWidth) / 2, behavior: "smooth" });
  }, [active]);

  // 고정 탭 줄이 사이트 헤더 바로 아래에 붙도록 헤더·탭 줄 높이를 CSS 변수로 전달
  useIsoLayoutEffect(() => {
    const set = () => {
      const h = document.querySelector<HTMLElement>(".site-header")?.offsetHeight;
      const t = tabsWrapRef.current?.offsetHeight;
      if (h) document.documentElement.style.setProperty("--hdr", `${h}px`);
      if (t) document.documentElement.style.setProperty("--tabs-h", `${t}px`);
    };
    set();
    window.addEventListener("resize", set);
    return () => window.removeEventListener("resize", set);
  }, []);

  // 해시 목적지로 스크롤: 항목은 고정 헤더+탭 줄 바로 아래에, 카테고리는 탭 줄이 헤더 아래에 딱 맞게.
  useIsoLayoutEffect(() => {
    if (!nav) return;
    const header = document.querySelector<HTMLElement>(".site-header")?.offsetHeight ?? 0;
    const tabsH = tabsWrapRef.current?.offsetHeight ?? 0;
    let docTop: number | null = null;
    if (nav.kind === "item") {
      const el = document.getElementById(nav.id);
      if (el) docTop = el.getBoundingClientRect().top + window.scrollY - (header + tabsH + SCROLL_GAP);
    }
    if (docTop === null && rootRef.current) {
      docTop = rootRef.current.getBoundingClientRect().top + window.scrollY - header;
    }
    if (docTop === null) return;
    jumpTo(Math.min(docTop, document.documentElement.scrollHeight - window.innerHeight));
  }, [nav]);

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
    <div className="menu-browser" ref={rootRef}>
      <div className="menu-tabs-wrap" ref={tabsWrapRef}>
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
