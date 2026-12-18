import Link from "next/link";
import { HeroStory } from "@/components/sketch/HeroStory";
import { asset } from "@/lib/asset";
import { Photo } from "@/components/Photo";
import { MooiRun } from "@/components/MooiRun";
import { SpaceMooi } from "@/components/SpaceMooi";
import { IconStrip } from "@/components/sketch/IconStrip";
import { BrewCycle } from "@/components/BrewCycle";
import { SketchDivider } from "@/components/sketch/SketchDivider";
import { TableSketch } from "@/components/sketch/TableSketch";
import { OriginMap } from "@/components/OriginMap";
import { AtAGlance } from "@/components/compose/AtAGlance";
import { getSite, getNotices, getCoffee } from "@/lib/content";

const SIGNATURES = [
  { name: "에그 베네딕트", text: "구운 잉글리시 머핀 위 잠봉과 베이컨, 치미추리·홀란다이즈 소스를 곁들인 대표 브런치" },
  { name: "브라타 샐러드", text: "크리미한 브라타 치즈와 루꼴라, 방울토마토에 발사믹과 꿀을 두른 신선한 샐러드" },
  { name: "양파 수프", text: "양파를 오래 볶아 깊은 단맛을 내고 바게트와 치즈를 얹어 구운 프랑스식 수프" },
  { name: "봉골레 파스타", text: "바지락을 마늘과 화이트 와인에 볶아 바다 향이 깔끔한 오일 파스타" },
  { name: "골뱅이 크림 파스타", text: "화이트 와인으로 볶은 골뱅이에 청양고추로 느끼함을 잡은 크림 파스타" },
  { name: "들기름 파스타", text: "향긋한 들기름·마늘·양송이에 간장으로 간을 맞춘 한국식 파스타" },
];

export default function HomePage() {
  const site = getSite();
  const coffee = getCoffee();
  const od = site.status.openDate;
  // 확정(또는 예정 표기 승인)된 경우에만 노출. 값이 없으면 아무것도 붙이지 않는다
  const openDate = od.confirmed && od.value ? `${od.value}${od.tentative ? "(예정)" : ""}` : null;
  const notices = getNotices().items.filter((n) => n.published).sort((a, b) => Number(b.pinned) - Number(a.pinned));
  return (
    <>
      {/* 히어로: 왼쪽 공식 로고(원본 색 그대로) / 오른쪽 펜화 스토리(손이 고양이를 안아 올림). 이전 장면은 HeroSketch.tsx */}
      <section className="hero band-peach">
        <div className="wrap hero-grid">
          <div className="hero-text">
            <span className="status-chip">{od.confirmed && od.value ? `${od.value} 오픈${od.tentative ? " 예정" : ""}` : site.status.banner.value}</span>
            <h1 className="hero-title">
              <span className="sr-only">{site.brand.nameKo.value}({site.brand.nameReading.value}) {site.brand.tagline.value}</span>
              {/* 공식 로고 cafe-mooi_cat3_en 원본 색·형태 그대로(여백만 자른 WebP). 다크 모드는 크림 카드 위 */}
              <span className="hero-logo">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={asset("/brand/hero-logo-840.webp")}
                  srcSet={`${asset("/brand/hero-logo-600.webp")} 600w, ${asset("/brand/hero-logo-840.webp")} 840w`}
                  sizes="(max-width: 880px) 300px, 420px"
                  width={1295}
                  height={792}
                  alt=""
                  decoding="async"
                />
              </span>
            </h1>
            <p className="hero-lead">문을 열기 전, 하나밖에 없는 공간을<br className="br-wide" /> 천천히 준비하고 있습니다.</p>
            <div className="btn-row">
              <Link className="btn" href="/story/">브랜드 스토리</Link>
              <Link className="btn btn-ghost" href="/visit/">매장 안내</Link>
            </div>
          </div>
          <HeroStory />
        </div>
      </section>

      {/* 이름의 뜻 */}
      <section className="section band-white">
        <div className="wrap center narrow">
          <p className="eyebrow">Meaning of mooi</p>
          <h2 className="display">하나밖에 없는, 무이</h2>
          <p className="lead">무이는 <strong>{site.brand.meaning.value}</strong>을 뜻합니다.<br className="br-wide" /> 한 잔을 내리는 시간도, 한 접시를 차리는 손길도 그 이름처럼 준비하고 있습니다.</p>
          <Link className="text-link" href="/story/">브랜드 스토리 읽기</Link>
          <IconStrip />
        </div>
      </section>

      {/* 와이드 감성 컷 */}
      <div className="wrap wide-cut">
        <div className="mooi-stage">
          <Photo id="brunch" frame="wide" shape="batard" />
          <MooiRun />
        </div>
      </div>

      {/* 커피 이야기: 펜화 핸드밀 그라인더 + 짧은 설명 */}
      <section className="section band-white art-after">
        <div className="wrap center">
          <p className="eyebrow">Coffee Story</p>
          <h2 className="display">커피 이야기</h2>
          <div className="coffee-story">
            <BrewCycle />
            <div className="coffee-copy">
              <h3>최고의 바리스타가 내린 한 잔을, 그대로</h3>
              <div className="rule" aria-hidden="true" />
              <p className="lead">세계 최고 수준의 브루잉 머신이 구현한 가장 이상적인 드립의 밸런스. 첫 향이 올라오는 순간부터 마지막 한 모금까지, mooi에서 만나실 수 있습니다.</p>
            </div>
          </div>
          <OriginMap origins={coffee.origins} />
        </div>
      </section>

      {/* 사선 구분선: 주전자·원두 펜화가 두 섹션 경계에 걸친다 */}
      <div className="bridge" aria-hidden="true"><SketchDivider /></div>

      {/* Drip Coffee & Brunch */}
      <section className="section band-beige slant art-before drip-brunch">
        <div className="wrap center">
          <p className="eyebrow">Drip Coffee &amp; Brunch</p>
          <h2 className="display">한 잔의 커피, 한 접시의 브런치</h2>
          <div className="db-grid">
            <div className="db-coffee">
              <Photo id="drip" frame="blob" shape="muffin" />
              <h3>게이샤 드립 커피</h3>
              <p className="muted">꽃과 열대과일 향, 홍차 같은 깔끔한 여운으로 세계 최고급 원두로 꼽히는 게이샤 품종. 최상급 원두가 가진 본연의 품격을 브루잉 머신으로 그대로 내립니다.</p>
            </div>
            <div className="db-brunch">
              <Photo id="brunch" frame="circle" shape="roll" />
              <h3>내 아이가 먹는다는 마음으로 차린 한 접시</h3>
              <p className="muted">카페 mooi의 모든 요리는 유기농 식재료와 저칼로리·저당 레시피(설탕 대신 꿀과 대체당), 글루텐프리 쌀 파스타면을 기본으로 만듭니다.</p>
              <p className="db-sig-title">시그니처 6선</p>
              <ol className="db-sig">
                {SIGNATURES.map((m) => (
                  <li key={m.name}><strong>{m.name}</strong> — {m.text}</li>
                ))}
              </ol>
            </div>
          </div>
          <p className="db-light muted">잠봉뵈르 바게트, 당근라페 바게트, 크로크 무슈 등 샌드위치와 도시락은 현재 준비 중이며 추후 판매 예정입니다.</p>
          <Link className="btn btn-ghost" href="/menu/">29종 전체 메뉴 보기</Link>
        </div>
      </section>

      {/* 한눈에 보는 구성: 음료 층 · 도시락 예시 */}
      <AtAGlance />

      {/* 공간 */}
      <section className="section band-peach slant space-after-glance">
        <div className="wrap center">
          <p className="eyebrow">Space</p>
          <h2 className="display">햇살이 머무는 자리</h2>
          <p className="lead narrow">인테리어 공사가 한창입니다. 도면을 바탕으로 그려 본 모습처럼, 편히 머물 수 있는 공간을 만들고 있습니다.</p>
          <div className="space-pair">
            <Photo id="interior" frame="arch" shape="toast" />
            <Photo id="interior-plan" frame="blob-alt" shape="loaf" />
          </div>
        </div>
        <SpaceMooi />
      </section>

      {/* 찾아오는 곳 */}
      <section className="section band-white slant rev art-after">
        <div className="wrap center">
          <p className="eyebrow">Visit</p>
          <h2 className="display">찾아오시는 곳</h2>
          <div className="visit-teaser">
            <Photo id="exterior" frame="arch" shape="toast" className="exterior" />
            <div className="visit-copy">
              <p className="address">{site.location.address.value}</p>
              <p className="muted">{site.location.areaNote.value}</p>
              <p className="muted">{site.status.state.value}입니다.{openDate && <> 오픈 {openDate}.</>}</p>
              <Link className="btn" href="/visit/">매장 안내 보기</Link>
            </div>
          </div>
        </div>
      </section>

      {/* 테이블·의자 펜화: 섹션 경계에 걸침 */}
      <div className="bridge" aria-hidden="true"><TableSketch /></div>

      {/* 공지 */}
      <section className="section band-beige slant art-before">
        <div className="wrap center narrow">
          <p className="eyebrow">Notice</p>
          <h2 className="display">공지</h2>
          <div className="notice-list">
            {notices.map((n) => (
              <article className="notice" key={n.id}>
                {n.date && <time dateTime={n.date}>{n.date}</time>}
                <h3>{n.title}</h3>
                <p>{n.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
