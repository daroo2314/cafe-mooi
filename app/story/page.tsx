import type { Metadata } from "next";
import { PageHead } from "@/components/PageHead";
import { Photo } from "@/components/Photo";
import { Pending } from "@/components/Fact";
import { CatSketch } from "@/components/sketch/CatSketch";
import { getSite } from "@/lib/content";

export const metadata: Metadata = { title: "브랜드 스토리" };

export default function StoryPage() {
  const site = getSite();
  return (
    <>
      <PageHead eyebrow="Brand Story" title="하나밖에 없는, 무이">
        <p className="lead">{site.brand.nameKo.value}({site.brand.nameReading.value})는 {site.brand.tagline.value}를 내는 공간으로 준비 중입니다.</p>
      </PageHead>

      <section className="section band-white">
        <div className="wrap center narrow">
          <p className="eyebrow">Name</p>
          <h2 className="display">이름의 뜻</h2>
          <p className="lead">무이는 <strong>{site.brand.meaning.value}</strong>을 뜻합니다.</p>
        </div>
        <div className="wrap story-photo">
          <Photo id="interior" frame="arch" shape="toast" />
        </div>
      </section>

      <section className="section band-beige slant">
        <div className="wrap center narrow">
          <p className="eyebrow">Logo</p>
          <h2 className="display">로고</h2>
          <p className="lead">지붕을 닮은 선 위로 올리브 가지가 뻗어 나가는 모양이 카페 mooi의 로고입니다.</p>
          <p className="muted">로고에 담긴 의미 설명은 <Pending text="확인 전" /> 입니다.</p>
        </div>
      </section>

      <div className="wrap wide-cut">
        <Photo id="drip" frame="wide" shape="croissant" className="crop-wide" />
      </div>

      <section className="section band-white slant rev">
        <div className="wrap center narrow">
          <p className="eyebrow">Story</p>
          <h2 className="display">카페 이야기</h2>
          <p className="muted">카페를 열게 된 이야기와 약속은 <Pending text="확인 전" /> 입니다. 확정되는 대로 이곳에 담겠습니다.</p>
        </div>
        <CatSketch />
      </section>
    </>
  );
}
