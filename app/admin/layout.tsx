import type { Metadata } from "next";
import "./admin.css";

/** /admin/ 관리자 페이지: 검색엔진 색인을 막고(noindex, nofollow) 사이트 상단 메뉴에는 넣지 않는다. */
export const metadata: Metadata = {
  title: "관리자",
  description: "카페 mooi 콘텐츠 관리자 페이지",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
