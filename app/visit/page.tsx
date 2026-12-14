import type { Metadata } from "next";
import { PageHead } from "@/components/PageHead";
import { Photo } from "@/components/Photo";
import { Fact, Pending } from "@/components/Fact";
import { getSite, getHours } from "@/lib/content";

export const metadata: Metadata = { title: "매장 안내" };

export default function VisitPage() {
  const site = getSite();
  const hours = getHours();
  return (
    <>
      <PageHead eyebrow="Visit" title="매장 안내">
        <p className="lead">{site.status.banner.value}. {site.status.state.value}입니다.</p>
      </PageHead>

      <section className="section band-white">
        <div className="wrap center">
          <p className="eyebrow">Location</p>
          <h2 className="display">위치</h2>
          <div className="visit-teaser">
            <Photo id="exterior" frame="arch" shape="toast" className="exterior" priority />
            <div className="visit-copy">
              <p className="address"><Fact field={site.location.address} /></p>
              <p className="muted"><Fact field={site.location.areaNote} /></p>
              <ul className="info-list">
                <li><span>오픈일</span><Fact field={site.status.openDate} /></li>
                <li><span>전화</span><Fact field={site.contact.phone} /></li>
              </ul>
              <p className="muted small">지도와 찾아오는 길 안내는 오픈 일정이 확정된 뒤 추가합니다.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section band-beige">
        <div className="wrap center narrow">
          <p className="eyebrow">Hours</p>
          <h2 className="display">영업시간</h2>
          <ul className="info-list hours">
            {hours.weekly.map((d) => (
              <li key={d.id}>
                <span>{d.label}</span>
                {d.confirmed && d.closed ? "휴무" : d.confirmed && d.open && d.close ? `${d.open} – ${d.close}` : <Pending />}
              </li>
            ))}
          </ul>
          <h3 className="sub-title">이용 안내</h3>
          <ul className="info-list">
            {hours.facts.map((f) => (
              <li key={f.id}>
                <span>{f.label}</span>
                {f.confirmed && f.value ? f.value : <Pending />}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section band-peach">
        <div className="wrap center">
          <p className="eyebrow">Space</p>
          <h2 className="display">공사 현황</h2>
          <p className="lead narrow">{site.status.state.value}입니다. 아래는 도면을 바탕으로 그려 본 내부 모습이며, 오픈 일정이 정해지면 공지로 알려드리겠습니다.</p>
          <div className="plan-wide">
            <Photo id="interior-plan" frame="wide" shape="loaf" />
          </div>
        </div>
      </section>
    </>
  );
}
