import type { Metadata } from "next";
import { PageHead } from "@/components/PageHead";
import { Photo } from "@/components/Photo";
import { Fact, Pending } from "@/components/Fact";
import { getSite, getHours } from "@/lib/content";

export const metadata: Metadata = { title: "매장 안내" };

export default function VisitPage() {
  const site = getSite();
  const hours = getHours();
  const weeklyConfirmed = hours.weekly.some((d) => d.confirmed);
  const factsConfirmed = hours.facts.some((f) => f.confirmed && f.value);
  const phoneOk = site.contact.phone.confirmed && site.contact.phone.value !== null;
  return (
    <>
      <PageHead eyebrow="Visit" title="매장 안내">
        <p className="lead">{site.location.address.value}에 자리하고 있습니다.</p>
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
                {phoneOk && <li><span>전화</span><Fact field={site.contact.phone} /></li>}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {(weeklyConfirmed || factsConfirmed) && (
        <section className="section band-beige">
          <div className="wrap center narrow">
            <p className="eyebrow">Hours</p>
            <h2 className="display">영업시간</h2>
            {weeklyConfirmed && (
              <ul className="info-list hours">
                {hours.weekly.map((d) => (
                  <li key={d.id}>
                    <span>{d.label}</span>
                    {d.confirmed && d.closed ? "휴무" : d.confirmed && d.open && d.close ? `${d.open} – ${d.close}` : <Pending />}
                  </li>
                ))}
              </ul>
            )}
            {factsConfirmed && (
              <>
                <h3 className="sub-title">이용 안내</h3>
                <ul className="info-list">
                  {hours.facts.map((f) => (
                    <li key={f.id}>
                      <span>{f.label}</span>
                      {f.confirmed && f.value ? f.value : <Pending />}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </section>
      )}

      <section className="section band-peach">
        <div className="wrap center">
          <p className="eyebrow">Space</p>
          <h2 className="display">햇살이 머무는 자리</h2>
          <p className="lead narrow">오랜 나무결과 식물이 자리한 친환경 매장. 건강한 식사 곁에 둔 화분은 구매가 가능합니다.</p>
          <div className="space-single">
            <Photo id="interior" frame="arch" shape="toast" />
          </div>
        </div>
      </section>
    </>
  );
}
