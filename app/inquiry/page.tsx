import type { Metadata } from "next";
import { PageHead } from "@/components/PageHead";
import { Photo } from "@/components/Photo";
import { InquiryForm } from "@/components/InquiryForm";
import { getSite } from "@/lib/content";

export const metadata: Metadata = { title: "예약 · 주문 · 문의" };

const telHref = (value: string) => `tel:${value.replace(/[^0-9+]/g, "")}`;

export default function InquiryPage() {
  const site = getSite();
  const email = site.contact.email;
  const phone = site.contact.phone;
  const mailOk = email.confirmed && Boolean(email.value);
  const telOk = phone.confirmed && Boolean(phone.value);
  const policies = site.inquiryPolicy.filter((p) => p.confirmed && p.value);

  const naver = site.channels.naverBooking;
  const kakao = site.channels.kakaoChannel;
  const formspree = site.channels.formspreeId;
  const naverOk = naver.confirmed && Boolean(naver.url);
  const kakaoOk = kakao.confirmed && Boolean(kakao.url);
  const formspreeOk = formspree.confirmed && Boolean(formspree.value);

  return (
    <>
      <PageHead eyebrow="Inquiry" title="예약 · 주문 · 문의">
        <p className="lead">예약·단체 주문은 위 버튼으로, 일반·대관·가맹·제휴 문의는 아래 양식으로 남겨 주세요.</p>
      </PageHead>

      <section className="section band-white inquiry-section">
        <div className="wrap">
          <div className="center">
            <p className="eyebrow">Contact</p>
            <h2 className="display inquiry-quick-title">예약 · 주문</h2>
            <div className="btn-row center-row inquiry-quick">
              {naverOk && naver.url ? (
                <a className="btn" href={naver.url} target="_blank" rel="noopener noreferrer">네이버 예약</a>
              ) : (
                telOk && phone.value && <a className="btn" href={telHref(phone.value)}>매장 좌석 예약</a>
              )}
              {kakaoOk && kakao.url ? (
                <a className="btn" href={kakao.url} target="_blank" rel="noopener noreferrer">카카오톡 단체 주문</a>
              ) : (
                telOk && phone.value && <a className="btn" href={telHref(phone.value)}>단체 · 도시락 주문</a>
              )}
            </div>
          </div>

          <div className="inquiry-form-wrap">
            <div className="center">
              <p className="eyebrow">Form</p>
              <h2 className="display inquiry-form-title">문의 남기기</h2>
              <p className="muted inquiry-form-lead">답변받으실 연락처와 내용을 남겨 주시면 확인 후 회신드립니다.</p>
            </div>
            <div className="inquiry-form-card">
              <InquiryForm
                formspreeId={formspreeOk && formspree.value ? formspree.value : null}
                email={mailOk && email.value ? email.value : ""}
              />
            </div>
          </div>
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
