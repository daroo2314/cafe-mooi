"use client";

import { useId } from "react";
import type { Field, Site } from "@/lib/content/types";
import { nextSimpleId, setTentative, withTextValue } from "./admin-lib";

type Props = {
  site: Site;
  onChange: (next: Site) => void;
};

export function SiteTab({ site, onChange }: Props) {
  const setStatus = (patch: Partial<Site["status"]>) => onChange({ ...site, status: { ...site.status, ...patch } });
  const setLocation = (patch: Partial<Site["location"]>) => onChange({ ...site, location: { ...site.location, ...patch } });
  const setContact = (patch: Partial<Site["contact"]>) => onChange({ ...site, contact: { ...site.contact, ...patch } });

  const setSocial = (id: string, patch: Partial<Site["social"][number]>) =>
    onChange({ ...site, social: site.social.map((s) => (s.id === id ? { ...s, ...patch } : s)) });

  function setSocialUrl(id: string, raw: string) {
    const v = raw.trim();
    setSocial(id, { url: v === "" ? null : v, confirmed: v !== "" });
  }

  function addSocial() {
    const id = nextSimpleId(site.social.map((s) => s.id), "social-");
    onChange({ ...site, social: [...site.social, { id, label: "SNS", url: null, confirmed: false, note: "" }] });
  }

  function removeSocial(id: string) {
    if (!window.confirm("이 SNS 항목을 삭제할까요?")) return;
    onChange({ ...site, social: site.social.filter((s) => s.id !== id) });
  }

  const setPolicy = (id: string, patch: Partial<Site["inquiryPolicy"][number]>) =>
    onChange({ ...site, inquiryPolicy: site.inquiryPolicy.map((p) => (p.id === id ? { ...p, ...patch } : p)) });

  function setPolicyValue(id: string, raw: string) {
    const v = raw.trim();
    setPolicy(id, { value: v === "" ? null : v, confirmed: v !== "" });
  }

  function addPolicy() {
    const id = nextSimpleId(site.inquiryPolicy.map((p) => p.id), "policy-");
    onChange({ ...site, inquiryPolicy: [...site.inquiryPolicy, { id, label: "새 항목", value: null, confirmed: false }] });
  }

  function removePolicy(id: string) {
    if (!window.confirm("이 접수 안내 항목을 삭제할까요?")) return;
    onChange({ ...site, inquiryPolicy: site.inquiryPolicy.filter((p) => p.id !== id) });
  }

  return (
    <div className="adm-stack">
      <section className="adm-card">
        <h2 className="adm-section-title">오픈 상태</h2>
        <p className="adm-hint">홈페이지 첫 화면의 상태 배지와 &lsquo;매장 안내&rsquo; 문구에 쓰입니다. 값을 비우면 &lsquo;확인 전&rsquo;으로 표시됩니다.</p>
        <div className="adm-grid2">
          <FieldEditor label="오픈 상태 (state)" field={site.status.state} onChange={(f) => setStatus({ state: f })} placeholder="예: 개점 준비 중(인테리어 공사 중)" />
          <FieldEditor label="상태 배지 문구 (banner)" field={site.status.banner} onChange={(f) => setStatus({ banner: f })} placeholder="예: 곧 오픈 예정" />
          <FieldEditor
            label="오픈일 (openDate)"
            field={site.status.openDate}
            onChange={(f) => setStatus({ openDate: f })}
            placeholder="예: 2027년 1월 초 예정"
            tentative
            hint="날짜가 아직 예정이면 ‘(예정)’ 표시를 켜 두세요."
          />
        </div>
      </section>

      <section className="adm-card">
        <h2 className="adm-section-title">주소</h2>
        <div className="adm-grid2">
          <FieldEditor label="도로명 주소 (address)" field={site.location.address} onChange={(f) => setLocation({ address: f })} placeholder="예: 경기도 평택시 함박산3길 14, 1층" />
          <FieldEditor label="지역 안내 (areaNote)" field={site.location.areaNote} onChange={(f) => setLocation({ areaNote: f })} placeholder="예: 고덕동, 빌딩 에이스그린텍" />
        </div>
      </section>

      <section className="adm-card">
        <h2 className="adm-section-title">연락처</h2>
        <p className="adm-hint">전화번호는 매장 대표 번호만 넣어 주세요. 비워 두면 &lsquo;개통 후 추가&rsquo;로 표시됩니다.</p>
        <div className="adm-grid2">
          <FieldEditor label="이메일 (email)" field={site.contact.email} onChange={(f) => setContact({ email: f })} placeholder="예: cafemooi.pt@gmail.com" type="email" />
          <FieldEditor label="전화 (phone)" field={site.contact.phone} onChange={(f) => setContact({ phone: f })} placeholder="예: 031-000-0000" type="tel" />
        </div>
      </section>

      <section className="adm-card">
        <div className="adm-row adm-row-between">
          <div>
            <h2 className="adm-section-title">SNS</h2>
            <p className="adm-hint">주소(URL)가 비어 있으면 확정으로 저장되지 않으며, 푸터에는 &lsquo;곧 오픈 예정&rsquo;이 보입니다.</p>
          </div>
          <button type="button" className="adm-ghost" onClick={addSocial}>＋ SNS 추가</button>
        </div>
        <div className="adm-list">
          {site.social.map((s) => (
            <div className="adm-item-card" key={s.id}>
              <div className="adm-item-head">
                <div className="adm-row">
                  <strong className="adm-item-title">{s.label.trim() || "(이름 없음)"}</strong>
                  <span className="adm-id">{s.id}</span>
                  {s.confirmed && s.url ? <span className="adm-pill" data-kind="ok">확정</span> : <span className="adm-pill">미입력</span>}
                </div>
                <button type="button" className="adm-ghost adm-danger" onClick={() => removeSocial(s.id)}>삭제</button>
              </div>
              <div className="adm-grid3">
                <label className="adm-field">
                  <span className="adm-label">이름</span>
                  <input className="adm-input" value={s.label} onChange={(e) => setSocial(s.id, { label: e.target.value })} />
                </label>
                <label className="adm-field">
                  <span className="adm-label">주소 (URL)</span>
                  <input className="adm-input" value={s.url ?? ""} placeholder="https://instagram.com/..." onChange={(e) => setSocialUrl(s.id, e.target.value)} />
                </label>
                <label className="adm-field">
                  <span className="adm-label">메모</span>
                  <input className="adm-input" value={s.note ?? ""} placeholder="예: 곧 오픈 예정" onChange={(e) => setSocial(s.id, { note: e.target.value })} />
                </label>
              </div>
            </div>
          ))}
          {site.social.length === 0 && <p className="adm-empty">등록된 SNS 항목이 없습니다.</p>}
        </div>
      </section>

      <section className="adm-card">
        <div className="adm-row adm-row-between">
          <div>
            <h2 className="adm-section-title">단체·브런치 문의 접수 안내 (inquiryPolicy)</h2>
            <p className="adm-hint">문의 페이지의 &lsquo;접수 안내&rsquo; 목록에 쓰입니다. 값을 비우면 &lsquo;확인 전&rsquo;으로 표시됩니다.</p>
          </div>
          <button type="button" className="adm-ghost" onClick={addPolicy}>＋ 항목 추가</button>
        </div>
        <div className="adm-list">
          {site.inquiryPolicy.map((p) => (
            <div className="adm-policy-row" key={p.id}>
              <label className="adm-field">
                <span className="adm-label">항목 이름 ({p.id})</span>
                <input className="adm-input" value={p.label} onChange={(e) => setPolicy(p.id, { label: e.target.value })} />
              </label>
              <label className="adm-field">
                <span className="adm-label">안내 값</span>
                <input className="adm-input" value={p.value ?? ""} placeholder="비우면 확인 전" onChange={(e) => setPolicyValue(p.id, e.target.value)} />
              </label>
              <button type="button" className="adm-ghost adm-danger" onClick={() => removePolicy(p.id)}>삭제</button>
            </div>
          ))}
          {site.inquiryPolicy.length === 0 && <p className="adm-empty">접수 안내 항목이 없습니다.</p>}
        </div>
      </section>
    </div>
  );
}

function FieldEditor({
  label,
  field,
  onChange,
  placeholder,
  hint,
  type = "text",
  tentative = false,
}: {
  label: string;
  field: Field;
  onChange: (next: Field) => void;
  placeholder?: string;
  hint?: string;
  type?: "text" | "email" | "tel";
  tentative?: boolean;
}) {
  const id = useId();
  const hasValue = field.confirmed && field.value !== null && field.value !== "";
  return (
    <div className="adm-field">
      <span className="adm-labelrow">
        <label className="adm-label" htmlFor={id}>{label}</label>
        <span className="adm-state" data-on={hasValue ? "true" : "false"}>{hasValue ? "확정" : "미입력"}</span>
      </span>
      <input
        id={id}
        className="adm-input"
        type={type}
        value={field.value ?? ""}
        placeholder={placeholder}
        onChange={(e) => onChange(withTextValue(field, e.target.value))}
      />
      {field.temporary && <span className="adm-hint">임시 값(temporary)으로 표시된 항목입니다.</span>}
      {tentative && (
        <label className="adm-toggle adm-toggle-inline">
          <input type="checkbox" checked={field.tentative === true} onChange={(e) => onChange(setTentative(field, e.target.checked))} />
          &ldquo;(예정)&rdquo; 표시 붙이기
        </label>
      )}
      {hint && <span className="adm-hint">{hint}</span>}
    </div>
  );
}
