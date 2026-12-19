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
        <p className="lead">매장 좌석 예약, 단체 도시락·케이터링 주문, 가맹·대관 문의를 세 갈래로 나눠 안내합니다. 편하신 방법으로 연락해 주세요.</p>
      </PageHead>

      <section className="section band-white inquiry-section">
        <div className="wrap">
          <div className="inquiry-tracks">
            <article className="inquiry-track">
              <p className="inquiry-track-no">01</p>
              <p className="eyebrow">{naverOk ? "실시간 예약" : "매장 이용"}</p>
              <h2 className="inquiry-track-title">매장 좌석 예약</h2>
              <p className="inquiry-track-desc">
                {naverOk
                  ? "브런치와 다이닝 좌석을 미리 잡아 두실 수 있습니다. 네이버 예약에서 날짜와 시간, 인원을 바로 고르실 수 있습니다."
                  : "브런치와 다이닝 좌석은 전화로 예약을 받습니다. 원하시는 날짜와 시간, 인원을 알려 주세요."}
              </p>
              <div className="btn-row">
                {naverOk && naver.url ? (
                  <a className="btn" href={naver.url} target="_blank" rel="noopener noreferrer">네이버 예약</a>
                ) : (
                  telOk && phone.value && <a className="btn" href={telHref(phone.value)}>전화 예약</a>
                )}
              </div>
            </article>

            <article className="inquiry-track">
              <p className="inquiry-track-no">02</p>
              <p className="eyebrow">단체 주문</p>
              <h2 className="inquiry-track-title">단체 도시락 · 케이터링</h2>
              <p className="inquiry-track-desc">
                샌드위치·단체 도시락·케이터링 주문과 매장 화분 구매 문의를 받습니다. 날짜와 인원, 수량을 알려 주시면 구성과 견적을 안내해 드립니다.
              </p>
              <div className="btn-row">
                {kakaoOk && kakao.url ? (
                  <>
                    <a className="btn" href={kakao.url} target="_blank" rel="noopener noreferrer">카카오톡 1:1 상담</a>
                    {telOk && phone.value && <a className="btn btn-ghost" href={telHref(phone.value)}>전화 문의</a>}
                  </>
                ) : (
                  telOk && phone.value && <a className="btn" href={telHref(phone.value)}>전화 주문</a>
                )}
              </div>
            </article>

            <article className="inquiry-track">
              <p className="inquiry-track-no">03</p>
              <p className="eyebrow">이메일 · 웹 문의</p>
              <h2 className="inquiry-track-title">일반 · 대관 · 가맹 문의</h2>
              <p className="inquiry-track-desc">
                제휴와 가맹, 공간 대관, 그 밖의 문의를 받습니다. 메일로 보내시거나 아래 양식에 남겨 주시면 확인 후 회신드립니다.
              </p>
              <div className="btn-row">
                {mailOk && email.value && <a className="btn" href={`mailto:${email.value}`}>이메일 문의</a>}
              </div>
            </article>
          </div>

          <div className="inquiry-form-wrap">
            <div className="center">
              <p className="eyebrow">Form</p>
              <h2 className="display inquiry-form-title">문의 남기기</h2>
              <p className="muted inquiry-form-lead">대관·가맹·제휴·일반 문의를 아래 양식으로 보내실 수 있습니다.</p>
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
