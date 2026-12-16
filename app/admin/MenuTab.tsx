"use client";

import { useMemo, useState } from "react";
import { asset } from "@/lib/asset";
import {
  hideItem,
  imageExtension,
  isImageFile,
  nextCategoryId,
  nextMenuId,
  setItemFields,
  showItem,
  type AdminMenu,
  type AdminMenuItem,
  type PendingImage,
} from "./admin-lib";

type Props = {
  menu: AdminMenu;
  onChange: (next: AdminMenu) => void;
  pending: Record<string, PendingImage>;
  onAddFile: (path: string, file: File) => Promise<{ width: number; height: number }>;
  onRemoveFile: (path: string) => void;
};

const ALL = "__all";

export function MenuTab({ menu, onChange, pending, onAddFile, onRemoveFile }: Props) {
  const [activeCat, setActiveCat] = useState<string>(menu.categories[0]?.id ?? ALL);
  const [newCatName, setNewCatName] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const categories = useMemo(() => [...menu.categories].sort((a, b) => a.order - b.order), [menu.categories]);
  const currentCat = activeCat !== ALL && categories.some((c) => c.id === activeCat) ? activeCat : ALL;
  const countOf = (catId: string) => menu.items.filter((i) => i.categoryId === catId).length;

  const setItems = (items: AdminMenuItem[]) => onChange({ ...menu, items });
  const updateItem = (id: string, fn: (it: AdminMenuItem) => AdminMenuItem) =>
    onChange({ ...menu, items: menu.items.map((it) => (it.id === id ? fn(it) : it)) });

  function renameCategory(id: string, name: string) {
    onChange({ ...menu, categories: menu.categories.map((c) => (c.id === id ? { ...c, name } : c)) });
  }

  function addCategory() {
    const name = newCatName.trim();
    if (!name) return;
    const id = nextCategoryId(menu.categories);
    const order = menu.categories.reduce((m, c) => Math.max(m, c.order), 0) + 1;
    onChange({ ...menu, categories: [...menu.categories, { id, name, order }] });
    setActiveCat(id);
    setNewCatName("");
  }

  function addItem() {
    if (currentCat === ALL) return;
    const id = nextMenuId(menu.items, currentCat);
    const item: AdminMenuItem = {
      id,
      categoryId: currentCat,
      name: null,
      description: null,
      price: null,
      imageId: null,
      thumbnail: null,
      confirmed: false,
    };
    setItems([...menu.items, item]);
  }

  function deleteItem(it: AdminMenuItem) {
    const label = it.draft ? it.draft.name : it.name;
    if (!window.confirm(`"${label?.trim() || it.id}" 메뉴를 삭제할까요?`)) return;
    if (it.thumbnail) {
      const p = `public/images/${it.thumbnail}`;
      if (pending[p]) onRemoveFile(p);
    }
    setItems(menu.items.filter((x) => x.id !== it.id));
  }

  function clearThumb(it: AdminMenuItem) {
    if (it.thumbnail) {
      const p = `public/images/${it.thumbnail}`;
      if (pending[p]) onRemoveFile(p);
    }
    updateItem(it.id, (cur) => setItemFields(cur, { thumbnail: null }));
  }

  async function uploadThumb(it: AdminMenuItem, file: File) {
    if (!isImageFile(file)) {
      setErr("이미지 파일만 업로드할 수 있습니다.");
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      setErr("사진은 20MB 이하로 올려 주세요.");
      return;
    }
    setErr(null);
    setBusyId(it.id);
    try {
      const ext = imageExtension(file);
      const repoPath = `public/images/menu/${it.categoryId}/${it.id}.${ext}`;
      const thumb = `menu/${it.categoryId}/${it.id}.${ext}`;
      const oldPath = it.thumbnail ? `public/images/${it.thumbnail}` : null;
      await onAddFile(repoPath, file);
      if (oldPath && oldPath !== repoPath && pending[oldPath]) onRemoveFile(oldPath);
      updateItem(it.id, (cur) => setItemFields(cur, { thumbnail: thumb }));
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    } finally {
      setBusyId(null);
    }
  }

  function renderCard(it: AdminMenuItem) {
    if (it.draft) {
      return (
        <article className="adm-item-card" data-hidden="true" key={it.id}>
          <div className="adm-item-head">
            <div className="adm-row">
              <strong className="adm-item-title">{it.draft.name?.trim() || "(이름 없음)"}</strong>
              <span className="adm-id">{it.id}</span>
              <span className="adm-pill" data-kind="warn">숨김</span>
            </div>
            <div className="adm-row">
              <button type="button" className="adm-ghost" onClick={() => updateItem(it.id, showItem)}>다시 공개</button>
              <button type="button" className="adm-ghost adm-danger" onClick={() => deleteItem(it)}>삭제</button>
            </div>
          </div>
          <p className="adm-hint">숨긴 메뉴는 사이트에 표시되지 않으며 이름·설명·가격은 draft 에 임시 보관되어 있습니다. &ldquo;다시 공개&rdquo;를 누르면 그대로 복원됩니다.</p>
        </article>
      );
    }

    const thumb = it.thumbnail;
    const repoPath = thumb ? `public/images/${thumb}` : null;
    const previewSrc = thumb ? (repoPath && pending[repoPath] ? pending[repoPath].previewUrl : asset(`/images/${thumb}`)) : null;
    const priceStr = it.price === null ? "" : String(it.price);

    return (
      <article className="adm-item-card" key={it.id}>
        <div className="adm-item-head">
          <div className="adm-row">
            <strong className="adm-item-title">{it.name?.trim() || "(이름 없음)"}</strong>
            <span className="adm-id">{it.id}</span>
            {it.price === null && <span className="adm-pill">가격 미정</span>}
            {pending[repoPath ?? ""] && <span className="adm-pill" data-kind="info">사진 업로드 대기</span>}
          </div>
          <div className="adm-row">
            <label className="adm-toggle">
              <input type="checkbox" checked onChange={(e) => updateItem(it.id, e.target.checked ? (cur) => cur : hideItem)} />
              공개
            </label>
            <button type="button" className="adm-ghost adm-danger" onClick={() => deleteItem(it)}>삭제</button>
          </div>
        </div>

        <div className="adm-grid2">
          <label className="adm-field">
            <span className="adm-label">이름</span>
            <input
              className="adm-input"
              value={it.name ?? ""}
              placeholder="메뉴 이름"
              onChange={(e) => updateItem(it.id, (cur) => setItemFields(cur, { name: e.target.value }))}
            />
          </label>
          <label className="adm-field">
            <span className="adm-label">가격 (비워 두면 미정)</span>
            <span className="adm-price">
              <input
                className="adm-input"
                inputMode="numeric"
                value={priceStr}
                placeholder="예: 12000"
                onChange={(e) => {
                  const digits = e.target.value.replace(/[^\d]/g, "");
                  const price = digits === "" ? null : Math.min(Number(digits), 99999999);
                  updateItem(it.id, (cur) => setItemFields(cur, { price }));
                }}
              />
              <span className="adm-unit">원</span>
            </span>
          </label>
        </div>

        <label className="adm-field">
          <span className="adm-label">설명</span>
          <textarea
            className="adm-textarea"
            rows={3}
            value={it.description ?? ""}
            placeholder="메뉴 설명"
            onChange={(e) => updateItem(it.id, (cur) => setItemFields(cur, { description: e.target.value }))}
          />
        </label>

        <div className="adm-field">
          <span className="adm-label">썸네일</span>
          <div className="adm-thumb-row">
            {previewSrc ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img className="adm-thumb" src={previewSrc} alt="" />
            ) : (
              <span className="adm-thumb adm-thumb-empty">없음</span>
            )}
            <div className="adm-thumb-fields">
              <input
                className="adm-input"
                value={it.thumbnail ?? ""}
                placeholder="menu/drip/drip-01.jpg"
                aria-label="썸네일 경로"
                onChange={(e) => {
                  const v = e.target.value.trim();
                  updateItem(it.id, (cur) => setItemFields(cur, { thumbnail: v === "" ? null : v }));
                }}
              />
              <div className="adm-row">
                <label className="adm-btn-file">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      e.target.value = "";
                      if (f) void uploadThumb(it, f);
                    }}
                  />
                  {busyId === it.id ? "올리는 중…" : "사진 업로드"}
                </label>
                {it.thumbnail && (
                  <button type="button" className="adm-ghost" onClick={() => clearThumb(it)}>썸네일 지우기</button>
                )}
              </div>
              <span className="adm-hint">
                경로는 public/images/ 아래 기준입니다. 업로드하면 public/images/menu/{it.categoryId}/{it.id}.확장자 로 함께 커밋됩니다.
              </span>
            </div>
          </div>
        </div>
      </article>
    );
  }

  const shownCats = currentCat === ALL ? categories : categories.filter((c) => c.id === currentCat);
  const activeCategory = currentCat === ALL ? null : menu.categories.find((c) => c.id === currentCat) ?? null;

  return (
    <div className="adm-stack">
      <section className="adm-card">
        <div className="adm-catbar" role="group" aria-label="메뉴 카테고리 필터">
          <button type="button" className="adm-pillbtn" aria-pressed={currentCat === ALL} onClick={() => setActiveCat(ALL)}>
            전체 <span className="adm-count">{menu.items.length}</span>
          </button>
          {categories.map((c) => (
            <button
              type="button"
              key={c.id}
              className="adm-pillbtn"
              aria-pressed={currentCat === c.id}
              onClick={() => setActiveCat(c.id)}
            >
              {c.name || "(이름 없음)"} <span className="adm-count">{countOf(c.id)}</span>
            </button>
          ))}
        </div>

        {activeCategory ? (
          <div className="adm-cat-edit">
            <label className="adm-field">
              <span className="adm-label">선택한 카테고리 이름 · id: {activeCategory.id}</span>
              <input
                className="adm-input"
                value={activeCategory.name}
                onChange={(e) => renameCategory(activeCategory.id, e.target.value)}
              />
            </label>
            <button type="button" className="adm-primary" onClick={addItem}>＋ 메뉴 추가</button>
          </div>
        ) : (
          <p className="adm-hint">카테고리를 고르면 이름을 바꾸거나 그 카테고리에 메뉴를 추가할 수 있습니다.</p>
        )}

        <div className="adm-addcat">
          <label className="adm-field">
            <span className="adm-label">새 카테고리 추가</span>
            <input
              className="adm-input"
              value={newCatName}
              placeholder="예: 디저트"
              onChange={(e) => setNewCatName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addCategory();
                }
              }}
            />
          </label>
          <button type="button" className="adm-ghost" onClick={addCategory} disabled={!newCatName.trim()}>
            ＋ 카테고리 추가
          </button>
        </div>
      </section>

      {err && <p className="adm-alert" data-kind="error" role="alert">{err}</p>}

      {shownCats.map((cat) => {
        const items = menu.items.filter((i) => i.categoryId === cat.id);
        return (
          <section key={cat.id} className="adm-cat-group" aria-label={cat.name}>
            {currentCat === ALL && (
              <h2 className="adm-section-title">
                {cat.name || "(이름 없음)"} <span className="adm-count">{items.length}</span>
              </h2>
            )}
            {items.length === 0 ? (
              <p className="adm-empty">
                {currentCat === ALL ? "이 카테고리에는 메뉴가 없습니다." : "이 카테고리에 메뉴가 없습니다. 위의 ‘＋ 메뉴 추가’로 새 메뉴를 넣어 보세요."}
              </p>
            ) : (
              <div className="adm-list">{items.map(renderCard)}</div>
            )}
          </section>
        );
      })}
      {shownCats.length === 0 && <p className="adm-empty">카테고리가 없습니다. 위에서 새 카테고리를 추가해 주세요.</p>}
    </div>
  );
}
