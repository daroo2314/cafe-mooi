import type { Metadata } from "next";
import { PageHead } from "@/components/PageHead";
import { Photo } from "@/components/Photo";
import { Fact } from "@/components/Fact";
import { getSite } from "@/lib/content";

export const metadata: Metadata = { title: "단체·브런치 문의" };

const SUBJECT = "[카페 mooi] 단체·브런치 문의";
const BODY = [
  "안녕하세요. 단체·브런치 문의드립니다.",
  "",
  "· 성함/단체명:",
  "· 희망 일자:",
  "· 인원:",
  "· 문의 내용:",
  "· 회신받으실 연락처:",
].join("\r\n");

export default function InquiryPage() {
  const site = getSite();
  const email = site.contact.email;
  const phone = site.contact.phone;
  const mailOk = email.confirmed && email.value;
  const href = mailOk ? `mailto:${email.value}?subject=${encodeURIComponent(SUBJECT)}&body=${encodeURIComponent(BODY)}` : null;
  const telOk = phone.confirmed && phone.value;
  const policies = site.inquiryPolicy.filter((p) => p.confirmed && p.value);

  return (
    <>
      <PageHead eyebrow="Inquiry" title="단체·브런치 문의">
        <p className="lead">단체 이용과 브런치 문의는 {telOk ? "메일 또는 전화" : "메일"}로 받습니다. 이 사이트에서는 입력하신 정보를 저장하거나 전송하지 않습니다.</p>
      </PageHead>

      <section className="section band-white">
        <div className="wrap center narrow">
          <p className="eyebrow">Contact</p>
          <h2 className="display">문의하기</h2>
          <div className="btn-row center-row">
            {href && <a className="btn" href={href}>메일로 문의하기</a>}
            {telOk && <a className="btn btn-ghost" href={`tel:${phone.value}`}>전화로 문의하기</a>}
          </div>
          <ul className="info-list">
            <li><span>이메일</span><span><Fact field={email} /></span></li>
            {telOk && <li><span>전화</span><Fact field={phone} /></li>}
          </ul>
        </div>
      </section>

      <div className="wrap wide-cut">
        <Photo id="lunchbox" frame="wide" shape="loaf" />
      </div>

      {policies.length > 0 && (
        <section className="section band-beige">
          <div className="wrap center narrow">
            <p className="eyebrow">Guide</p>
            <h2 className="display">접수 안내</h2>
            <ul className="info-list">
              {policies.map((p) => (
                <li key={p.id}>
                  <span>{p.label}</span>
                  {p.value}
                </li>
              ))}
            </ul>
            <p className="muted small">예약 확정과 결제는 이 사이트에서 진행되지 않습니다.</p>
          </div>
        </section>
      )}
    </>
  );
}
