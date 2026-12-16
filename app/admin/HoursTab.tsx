"use client";

import type { Hours, HoursDay } from "@/lib/content/types";
import { updateDay, withTextValue } from "./admin-lib";

type Props = {
  hours: Hours;
  onChange: (next: Hours) => void;
};

export function HoursTab({ hours, onChange }: Props) {
  const setDay = (id: string, patch: { open?: string | null; close?: string | null; closed?: boolean | null }) =>
    onChange({ ...hours, weekly: hours.weekly.map((d) => (d.id === id ? updateDay(d, patch) : d)) });

  const setFact = (id: string, raw: string) =>
    onChange({ ...hours, facts: hours.facts.map((f) => (f.id === id ? withTextValue(f, raw) : f)) });

  return (
    <div className="adm-stack">
      <section className="adm-card">
        <h2 className="adm-section-title">요일별 영업시간</h2>
        <p className="adm-hint">
          오픈·마감을 입력하거나 &lsquo;휴무&rsquo;를 켜면 확정으로 저장됩니다. 모두 비우면 &lsquo;확인 전&rsquo;으로 표시됩니다. 비운 요일은 비워 둔 채로도 저장할 수 있습니다.
        </p>
        <div className="adm-hours-list">
          {hours.weekly.map((d) => (
            <DayRow key={d.id} day={d} onPatch={(patch) => setDay(d.id, patch)} />
          ))}
        </div>
      </section>

      <section className="adm-card">
        <h2 className="adm-section-title">이용 안내</h2>
        <p className="adm-hint">값을 비우면 매장 안내에 &lsquo;확인 전&rsquo;으로 표시됩니다.</p>
        <div className="adm-facts-list">
          {hours.facts.map((f) => (
            <label className="adm-fact-row" key={f.id}>
              <span className="adm-label">{f.label}</span>
              <input
                className="adm-input"
                value={f.value ?? ""}
                placeholder={`${f.label} 안내 (비우면 확인 전)`}
                onChange={(e) => setFact(f.id, e.target.value)}
              />
            </label>
          ))}
        </div>
      </section>
    </div>
  );
}

function DayRow({ day, onPatch }: { day: HoursDay; onPatch: (patch: { open?: string | null; close?: string | null; closed?: boolean | null }) => void }) {
  const closed = day.closed === true;
  const partial = !closed && day.confirmed && (day.open === null || day.close === null);
  return (
    <div className="adm-hours-row" data-closed={closed}>
      <span className="adm-hours-day">{day.label}</span>
      <input
        className="adm-input"
        type="time"
        aria-label={`${day.label} 오픈`}
        value={closed ? "" : day.open ?? ""}
        disabled={closed}
        onChange={(e) => onPatch({ open: e.target.value === "" ? null : e.target.value })}
      />
      <span className="adm-hours-tilde" aria-hidden="true">–</span>
      <input
        className="adm-input"
        type="time"
        aria-label={`${day.label} 마감`}
        value={closed ? "" : day.close ?? ""}
        disabled={closed}
        onChange={(e) => onPatch({ close: e.target.value === "" ? null : e.target.value })}
      />
      <label className="adm-toggle">
        <input type="checkbox" checked={closed} onChange={(e) => onPatch({ closed: e.target.checked ? true : null })} />
        휴무
      </label>
      {partial && <span className="adm-hint adm-hours-warn">오픈·마감을 모두 넣어야 매장 안내에 시간이 표시됩니다.</span>}
    </div>
  );
}
