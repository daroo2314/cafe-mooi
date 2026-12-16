import Link from "next/link";
import { LogoPanel } from "./brand/LogoPanel";
import { Fact } from "./Fact";
import { getSite } from "@/lib/content";
import { NAV } from "@/lib/nav";
import { FooterAdminEntry } from "./FooterAdminEntry";

export function Footer() {
  const site = getSite();
  return (
    <footer className="site-footer">
      <div className="wrap center">
        <div className="footer-logo"><LogoPanel title="카페 무이 Cafe 무이 Drip Coffee & Brunch" /></div>
        <p className="muted">{site.status.banner.value} · {site.status.state.value}</p>
        <nav className="footer-nav" aria-label="하단 메뉴">
          {NAV.map((n) => (<Link key={n.href} href={n.href}>{n.label}</Link>))}
        </nav>
        <ul className="footer-info">
          <li><Fact field={site.location.address} /></li>
          <li>전화 <Fact field={site.contact.phone} /></li>
          <li>이메일 <Fact field={site.contact.email} />{site.contact.email.temporary && <span className="tag-temp">임시 주소</span>}</li>
          <li>SNS {site.social.some((s) => s.confirmed && s.url) ? null : <span className="pending">곧 오픈 예정</span>}</li>
        </ul>
        <div className="footer-bottom">
          <p>© {site.brand.nameKo.value}. 현재 개점 준비 중입니다.</p>
        </div>
      </div>
      {/* 푸터 5연속 탭 → 비밀번호(1111) → /admin/ (숨은 관리자 진입, 시각적 힌트 없음) */}
      <FooterAdminEntry />
    </footer>
  );
}
