"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { LogoHorizontal } from "./brand/LogoHorizontal";
import { ThemeToggle } from "./ThemeToggle";
import { NAV } from "@/lib/nav";

/** 에디토리얼 헤더: 넓은 화면에서는 로고 가운데 위, 메뉴(마루 부리) 가운데 아래. 좁은 화면에서는 로고 + 메뉴 버튼. */
export function Header() {
  const pathname = usePathname() ?? "/";
  const [open, setOpen] = useState(false);
  const isCurrent = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="site-header">
      <div className="wrap header-in">
        <Link href="/" className="logo-link" aria-label="카페 무이 홈으로" onClick={() => setOpen(false)}>
          <LogoHorizontal title="카페 무이 Cafe 무이 Drip Coffee & Brunch" />
        </Link>
        <nav id="site-nav" className="nav" aria-label="주요 메뉴" data-open={open}>
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} aria-current={isCurrent(n.href) ? "page" : undefined} onClick={() => setOpen(false)}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="header-tools">
          <ThemeToggle />
          <button type="button" className="icon-btn menu-btn" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen((v) => !v)}>
            {open ? "닫기" : "메뉴"}
          </button>
        </div>
      </div>
    </header>
  );
}
