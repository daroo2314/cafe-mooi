import { getCompose } from "@/lib/content";
import { CupComposer } from "./CupComposer";
import { LunchBox } from "./LunchBox";

/** 「한눈에 보는 구성」: 음료 층 단면 + 도시락 구성 펜화. 문구·데이터는 content/compose.json */
export function AtAGlance() {
  const c = getCompose();
  return (
    <section className="section band-peach slant rev compose">
      <div className="wrap center">
        <p className="eyebrow">{c.eyebrow}</p>
        <h2 className="display">{c.title}</h2>
        <p className="lead">{c.desc}</p>
        {c.notice && <p className="compose-notice">{c.notice}</p>}
        <div className="compose-grid">
          <CupComposer cup={c.cup} />
          <LunchBox box={c.box} />
        </div>
      </div>
    </section>
  );
}
