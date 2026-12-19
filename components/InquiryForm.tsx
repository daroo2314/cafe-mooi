"use client";

import { useState } from "react";

type Props = {
  /** Formspree 폼 ID(확정된 값). 없으면 메일 앱으로 연결한다. */
  formspreeId: string | null;
  /** 문의 메일 주소 */
  email: string;
};

type Status = { kind: "idle" | "sending" | "ok" | "error"; text: string };

const CATEGORIES = ["대관 문의", "가맹·제휴", "일반 문의"] as const;

export function InquiryForm({ formspreeId, email }: Props) {
  const [status, setStatus] = useState<Status>({ kind: "idle", text: "" });

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const category = String(data.get("category") ?? CATEGORIES[2]);
    const name = String(data.get("name") ?? "").trim();
    const contact = String(data.get("contact") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();

    if (formspreeId) {
      setStatus({ kind: "sending", text: "문의를 보내는 중입니다…" });
      try {
        const res = await fetch(`https://formspree.io/f/${formspreeId}`, {
          method: "POST",
          body: data,
          headers: { Accept: "application/json" },
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        form.reset();
        setStatus({ kind: "ok", text: "문의가 접수되었습니다. 확인 후 회신드리겠습니다." });
      } catch {
        setStatus({
          kind: "error",
          text: `전송하지 못했습니다. 잠시 후 다시 시도하시거나 ${email}로 메일 주시면 됩니다.`,
        });
      }
      return;
    }

    const subject = `[카페 mooi] ${category} - ${name}`;
    const body = [
      `문의 구분: ${category}`,
      `성함: ${name}`,
      `연락처·이메일: ${contact}`,
      "",
      "문의 내용:",
      message,
    ].join("\n");
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setStatus({ kind: "idle", text: "" });
  }

  return (
    <form className="inq-form" onSubmit={handleSubmit} noValidate={false}>
      <div className="inq-field">
        <span className="inq-label" id="inq-category-label">
          문의 구분<span className="req">*</span>
        </span>
        <div className="inq-chips" role="radiogroup" aria-labelledby="inq-category-label">
          {CATEGORIES.map((c) => (
            <label className="inq-chip" key={c}>
              <input type="radio" name="category" value={c} defaultChecked={c === "일반 문의"} required />
              <span>{c}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="inq-row">
        <label className="inq-field">
          <span className="inq-label">성함<span className="req">*</span></span>
          <input className="inq-input" type="text" name="name" autoComplete="name" placeholder="예) 홍길동" required />
        </label>
        <label className="inq-field">
          <span className="inq-label">연락처 · 이메일<span className="req">*</span></span>
          <input className="inq-input" type="text" name="contact" placeholder="010-0000-0000 또는 메일 주소" required />
        </label>
      </div>

      <label className="inq-field">
        <span className="inq-label">문의 내용<span className="req">*</span></span>
        <textarea
          className="inq-textarea"
          name="message"
          rows={5}
          placeholder="예) 대관 희망 날짜와 인원, 가맹 상담, 제휴 제안 등 편하게 적어 주세요."
          required
        />
      </label>

      {/* 스팸 방지용 숨김 필드 (Formspree) */}
      <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" aria-hidden="true" className="inq-gotcha" />

      <button type="submit" className="btn inq-submit" disabled={status.kind === "sending"}>
        {status.kind === "sending" ? "보내는 중…" : formspreeId ? "문의 보내기" : "메일로 문의 보내기"}
      </button>

      <p className={`inq-status${status.kind === "error" ? " is-error" : status.kind === "ok" ? " is-ok" : ""}`} role="status" aria-live="polite">
        {status.text}
      </p>

      <p className="inq-note">
        {formspreeId
          ? `남겨 주신 내용은 카페 mooi 메일(${email})로 전달됩니다.`
          : "보내기 버튼을 누르면 메일 앱이 열립니다. 적으신 내용을 확인하신 뒤 전송해 주세요."}
      </p>
    </form>
  );
}
