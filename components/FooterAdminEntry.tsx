"use client";

/**
 * 푸터 숨은 관리자 진입(장이사님 전용).
 *
 * - 푸터(.site-footer) 안을 2.5초 안에 5번 연속 클릭/탭하면 비밀번호 창이 열린다.
 * - 모바일 탭 누락 방지: 한 번의 탭을 pointerup 에서 세되, pointerup 이 오지 않는 브라우저·상황에서는
 *   touchend 로 한 번만 세도록 '제스처당 1카운트'로 중복을 막는다(같은 탭이 두 번 세지지 않는다).
 *   터치 스크롤·확대처럼 브라우저가 제스처를 가져간 경우(pointercancel)는 탭이 아니므로 세지 않는다.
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
const TAP_WINDOW_MS = 2500;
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
  const gestureCountedRef = useRef(false);
  const openRef = useRef(false);

  useEffect(() => setMounted(true), []);
  useEffect(() => {
    openRef.current = open;
  }, [open]);

  /* 푸터 5연속 탭/클릭 → 비밀번호 창 */
  useEffect(() => {
    /* 한 번의 탭은 pointerdown → (pointerup | pointercancel) → (touchend) → click 순서로 지나간다.
       탭이 시작될 때마다 '아직 안 셌다'로 되돌리고, 처음 도착한 종료 이벤트에서 한 번만 센다. */
    function onPointerDown() {
      gestureCountedRef.current = false;
    }

    function onTapEnd(e: Event) {
      if (openRef.current) return;
      if (gestureCountedRef.current) return;
      const el = e.target as Element | null;
      if (!el || typeof el.closest !== "function") return;
      if (!el.closest(".site-footer")) return;
      gestureCountedRef.current = true;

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
    /* pointercancel: 스크롤·확대 등으로 브라우저가 제스처를 인계했다 → 탭으로 세지 않는다. */
    function onPointerCancel() {
      gestureCountedRef.current = true;
    }

    // 캡처 단계에서 세기만 한다 → 링크 이동·버튼 동작은 그대로.
    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("pointerup", onTapEnd, true);
    document.addEventListener("touchend", onTapEnd, true);
    document.addEventListener("pointercancel", onPointerCancel, true);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("pointerup", onTapEnd, true);
      document.removeEventListener("touchend", onTapEnd, true);
      document.removeEventListener("pointercancel", onPointerCancel, true);
    };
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
