import Link from "next/link";
import { LogoPanel } from "./brand/LogoPanel";
import { Fact } from "./Fact";
import { getSite } from "@/lib/content";
import { NAV } from "@/lib/nav";
import { FooterAdminEntry } from "./FooterAdminEntry";

/** tel: 링크용 — 숫자·+만 남긴다. 푸터 화면에는 번호를 표시하지 않고 '단체·브런치 문의' 메뉴에만 연결한다. */
const telHref = (value: string) => `tel:${value.replace(/[^0-9+]/g, "")}`;

export function Footer() {
  const site = getSite();
  const socials = site.social.filter((s) => s.confirmed && s.url);
  const phoneOk = site.contact.phone.confirmed && Boolean(site.contact.phone.value);
  return (
    <footer className="site-footer">
      <div className="wrap center">
        <div className="footer-logo"><LogoPanel title="카페 무이 Cafe 무이 Drip Coffee & Brunch" /></div>
        <p className="muted">{site.status.banner.value}</p>
        <nav className="footer-nav" aria-label="하단 메뉴">
          {NAV.map((n) =>
            n.href === "/inquiry/" && phoneOk && site.contact.phone.value
              ? (<a key={n.href} href={telHref(site.contact.phone.value)}>{n.label}</a>)
              : (<Link key={n.href} href={n.href}>{n.label}</Link>)
          )}
        </nav>
        <ul className="footer-info">
          <li><Fact field={site.location.address} /></li>
          <li>이메일 <Fact field={site.contact.email} /></li>
          {socials.length > 0 && (
            <li>SNS {socials.map((s) => (<a key={s.id} href={s.url!} target="_blank" rel="noopener noreferrer">{s.label}</a>))}</li>
          )}
        </ul>
        <div className="footer-bottom">
          <p>© {site.brand.nameKo.value}.</p>
        </div>
      </div>
      {/* 푸터 5연속 탭 → 비밀번호(1111) → /admin/ (숨은 관리자 진입, 시각적 힌트 없음) */}
      <FooterAdminEntry />
    </footer>
  );
}
