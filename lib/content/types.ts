/** 값 하나의 확정 여부를 함께 들고 다니는 기본 단위. confirmed:false 이면 value 는 반드시 null. */
export type Field<T = string> = {
  value: T | null;
  confirmed: boolean;
  /** 임시 값(예: 로컬 샘플용 이메일). 배포 전 교체 필요 */
  temporary?: boolean;
  /** 날짜가 아직 확정이 아닌 예정 값. 화면에 "(예정)"이 붙는다 */
  tentative?: boolean;
};

/** /inquiry 3트랙의 외부 채널. 주소·ID 가 비어 있으면 전화·메일로 동작한다. */
export type SiteChannels = {
  naverBooking: { url: string | null; confirmed: boolean };
  kakaoChannel: { url: string | null; confirmed: boolean };
  formspreeId: { value: string | null; confirmed: boolean };
};

export type Site = {
  brand: { nameKo: Field; nameReading: Field; tagline: Field; meaning: Field };
  status: { state: Field; banner: Field; openDate: Field };
  location: { address: Field; areaNote: Field };
  contact: { email: Field; phone: Field };
  channels: SiteChannels;
  social: { id: string; label: string; url: string | null; confirmed: boolean; note?: string }[];
  inquiryPolicy: { id: string; label: string; value: string | null; confirmed: boolean }[];
};

export type HoursDay = {
  id: string;
  label: string;
  open: string | null;
  close: string | null;
  closed: boolean | null;
  confirmed: boolean;
};
export type Hours = {
  weekly: HoursDay[];
  facts: { id: string; label: string; value: string | null; confirmed: boolean }[];
};

export type MenuItem = {
  id: string;
  categoryId: string;
  name: string | null;
  description: string | null;
  price: number | null;
  /** (미사용) images.json 큰 사진 id. 메뉴 목록의 작은 사진은 아래 thumbnail 을 쓴다. */
  imageId: string | null;
  /** 목록용 작은 사진. public/images/ 아래 경로(예: "menu/drip-01.jpg", 정사각 권장). 없으면 null·생략 → 사진 자리 없이 글만 표시 */
  thumbnail?: string | null;
  confirmed: boolean;
};
export type Menu = {
  categories: { id: string; name: string; order: number }[];
  items: MenuItem[];
  notes: { id: string; text: string; confirmed: boolean }[];
};

export type NoticeTag = "오픈" | "안내" | "이벤트";
export type Notice = {
  id: string;
  /** 말머리 배지 */
  tag?: NoticeTag;
  title: string;
  body: string;
  date: string | null;
  pinned: boolean;
  published: boolean;
};
export type Notices = { items: Notice[] };

/** "가로:세로". 실제 촬영본도 이 규격(비율)으로 맞춰 같은 파일명으로 교체한다. 예: "1122:1402" */
export type ImageRatio = `${number}:${number}`;
export type ImageEntry = {
  id: string;
  section: string;
  /** public/images/<section>/<file> 의 파일명. 사진이 없으면 null */
  file: string | null;
  alt: string;
  ratio: ImageRatio;
  /** 원본 픽셀 크기(레이아웃 흔들림 방지용). 사진이 없으면 생략 */
  width?: number;
  height?: number;
  /** 사진이 아직 없어 빈 자리만 그릴 때 true */
  placeholder: boolean;
  /** 오픈 준비 중 무드/예상 이미지(실제 촬영본이 아님)면 true. 화면에 안내 문구는 띄우지 않는다. 실제 촬영본으로 바꾸면 이 줄만 지운다 */
  sample?: boolean;
  /** 이미지 설명(관리용 메모, 화면에는 나오지 않음) */
  note?: string;
};
export type Images = { items: ImageEntry[] };

/** 「한눈에 보는 구성」 섹션(content/compose.json) */
export type DrinkLayer = { label: string; ratio: number; tone: "coffee" | "crema" | "milk" | "foam" | "vanilla" | "syrup" | "soda" };
export type Drink = { name: string; straw?: boolean; layers: DrinkLayer[] };
export type Compose = {
  eyebrow: string;
  title: string;
  desc: string;
  notice?: string;
  cup: { title: string; sub: string; default: string; drinks: Drink[] };
  box: { title: string; sub: string; lid: string; labels: { sandwich: string; fruit: string; cookie: string; drink: string } };
};
