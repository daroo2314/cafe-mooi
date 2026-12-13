/** 헤더·푸터 메뉴의 단일 출처. 2단계(회원가입·게시판)는 여기에 항목만 추가하면 된다. */
export const NAV = [
  { href: "/", label: "홈" },
  { href: "/story/", label: "브랜드 스토리" },
  { href: "/menu/", label: "메뉴 안내" },
  { href: "/visit/", label: "매장 안내" },
  { href: "/inquiry/", label: "단체·브런치 문의" },
] as const;
