import type { Metadata } from "next";
import { PageHead } from "@/components/PageHead";
import { Photo } from "@/components/Photo";
import { ArchWindowMooi } from "@/components/story/ArchWindowMooi";
import { asset } from "@/lib/asset";
import { WindowCat } from "@/components/story/WindowCat";
import { getSite, getStory } from "@/lib/content";
import "./story.css";

export const metadata: Metadata = { title: "브랜드 스토리" };

export default function StoryPage() {
  const site = getSite();
  const story = getStory();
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
        <div className="wrap">
          <WindowCat alt="무이 캐릭터 로고. 진주 목걸이를 한 검은 고양이와 mooi 글자, Drip Coffee & Brunch" />
        </div>
      </section>

      <section className="section band-beige slant">
        <div className="wrap center narrow">
          <p className="eyebrow">Logo</p>
          <h2 className="sr-only">로고</h2>
          <p className="story-logo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={asset("/images/story/story-logo.webp")} alt="Cafe 무이" width={503} height={252} decoding="async" />
          </p>
          <p className="lead logo-line">지붕을 닮은 선 위로 올리브 가지가 뻗어 나가는 모양이 카페 mooi의 로고입니다.</p>
          <p className="muted">{story.logoNote}</p>
        </div>
      </section>

      <div className="wrap wide-cut">
        <Photo id="drip" frame="wide" shape="croissant" className="crop-wide" />
      </div>

      <section className="section band-white slant rev">
        <div className="wrap center narrow">
          <p className="eyebrow">Story</p>
          <h2 className="display">{story.story.title}</h2>
          {story.story.paragraphs.map((p) => (
            <p key={p} className="lead">{p}</p>
          ))}
        </div>
        <ArchWindowMooi alt={story.illustration.alt} />
      </section>
    </>
  );
}
