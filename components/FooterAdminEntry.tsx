"use client";

/**
 * 푸터 숨은 관리자 진입(장이사님 전용).
 *
 * - 푸터(.site-footer) 안을 3초 안에 5번 연속 클릭/탭하면 비밀번호 창이 열린다.
 * - 세는 이벤트는 document 의 click 하나뿐이다. 모바일 손가락 탭은 click 으로 정확히 한 번 도착하고,
 *   푸터에는 touch-action: manipulation 이 걸려 있어 지연 없이 한 번에 오며, 스크롤·확대 제스처에서는
 *   click 자체가 발생하지 않는다. (예전 pointerdown/pointerup/touchend/pointercancel 조합은
 *   손가락이 미세하게 흔들리기만 해도 pointercancel 이 먼저 와 탭이 통째로 씹혔다.)
 * - 링크·버튼(a, button)은 원래 동작이 우선이라 세지 않는다.
 * - 비밀번호 1111 → useRouter().push("/admin/") (next.config 의 basePath 가 자동 적용된다).
 * - 링크·버튼의 원래 동작은 건드리지 않는다(캡처 단계에서 세기만 하고 preventDefault 하지 않음).
 * - 일반 방문자에게 티가 나지 않도록 커서·밑줄·호버 등 시각적 힌트를 두지 않는다.
 *
 * Footer 자체는 서버 컴포넌트(content JSON 을 fs 로 읽는다)라서, 이 조각만 클라이언트로 둔다.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";

const TAPS_NEEDED = 5;
const TAP_WINDOW_MS = 3000;
const PASSWORD = "1111";
const LENGTH = 4;

export function FooterAdminEntry() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [digits, setDigits] = useState("");
  const [error, setError] = useState("");
  const [mounted, setMounted] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const tapsRef = useRef(0);
  const lastTapRef = useRef(0);
  const openRef = useRef(false);

  useEffect(() => setMounted(true), []);
  useEffect(() => {
    openRef.current = open;
  }, [open]);

  /* 푸터 5연속 탭/클릭 → 비밀번호 창 */
  useEffect(() => {
    /* tap === click. 푸터(touch-action: manipulation, user-select: none)에서 click 은 탭당 정확히 한 번,
       스크롤·확대 중에는 아예 발생하지 않는다. 그래서 복잡한 pointer/touch 리스너 없이 이것 하나로 센다. */
    function onClick(e: MouseEvent) {
      if (openRef.current) return;
      const el = e.target as Element | null;
      if (!el || typeof el.closest !== "function") return;
      if (!el.closest(".site-footer")) return;
      if (el.closest("a, button")) return;

      const now = Date.now();
      if (now - lastTapRef.current > TAP_WINDOW_MS) tapsRef.current = 0;
      lastTapRef.current = now;
      tapsRef.current += 1;

      if (tapsRef.current >= TAPS_NEEDED) {
        tapsRef.current = 0;
        lastTapRef.current = 0;
        setDigits("");
        setError("");
        setOpen(true);
      }
    }
    // 캡처 단계에서 세기만 한다 → 다른 클릭 동작은 그대로.
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  /* 열리면 입력칸 포커스 + 배경 스크롤 잠금 + ESC 닫기 */
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const t = window.setTimeout(() => inputRef.current?.focus(), 30);
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpen(false);
      }
    }
    document.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  const close = useCallback(() => {
    setOpen(false);
    setDigits("");
    setError("");
  }, []);

  const submit = useCallback(
    (value: string) => {
      if (value === PASSWORD) {
        setOpen(false);
        router.push("/admin/");
        return;
      }
      setError("비밀번호가 맞지 않습니다.");
      setDigits("");
      inputRef.current?.focus();
    },
    [router]
  );

  function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const next = e.target.value.replace(/\D/g, "").slice(0, LENGTH);
    if (error) setError("");
    setDigits(next);
    if (next.length === LENGTH) submit(next);
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    submit(digits);
  }

  if (!mounted || !open) return null;

  return createPortal(
    <div
      className="admin-gate"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <form
        className="admin-gate__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-gate-title"
        onSubmit={onSubmit}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <h2 className="admin-gate__title" id="admin-gate-title">관리자</h2>
        <p className="admin-gate__desc">비밀번호 4자리를 입력해 주세요.</p>
        <input
          ref={inputRef}
          className="admin-gate__input"
          type="password"
          inputMode="numeric"
          autoComplete="off"
          maxLength={LENGTH}
          autoFocus
          aria-label="관리자 비밀번호 4자리"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "admin-gate-error" : undefined}
          value={digits}
          onChange={onChange}
        />
        <p className="admin-gate__error" id="admin-gate-error" role="alert">
          {error}
        </p>
        <div className="admin-gate__actions">
          <button type="button" className="admin-gate__btn" onClick={close}>취소</button>
          <button type="submit" className="admin-gate__btn admin-gate__btn--primary">확인</button>
        </div>
      </form>
    </div>,
    document.body
  );
}
