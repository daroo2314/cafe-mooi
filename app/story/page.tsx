import type { Metadata } from "next";
import { PageHead } from "@/components/PageHead";
import { Photo } from "@/components/Photo";
import { ArchWindowMooi } from "@/components/story/ArchWindowMooi";
import { asset } from "@/lib/asset";
import { WindowCat } from "@/components/story/WindowCat";
import { getStory } from "@/lib/content";
import "./story.css";

export const metadata: Metadata = { title: "브랜드 스토리" };

export default function StoryPage() {
  const story = getStory();
  return (
    <>
      <PageHead eyebrow="Brand Story" title={story.head.title}>
        <p className="lead">{story.head.intro}</p>
      </PageHead>

      <section className="section band-white brand-sub">
        <div className="wrap">
          <div className="brand-sub-grid">
            <article className="brand-sub-item">
              <p className="sub-no">01</p>
              <h2 className="display">이름의 뜻</h2>
              <p className="lead">{story.name.text}</p>
              <WindowCat alt="무이 캐릭터 로고. 진주 목걸이를 한 검은 고양이와 mooi 글자" />
            </article>
            <article className="brand-sub-item">
              <p className="sub-no">02</p>
              <h2 className="display">로고</h2>
              <p className="story-logo">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={asset("/images/story/story-logo.webp")} alt="Cafe 무이" width={503} height={252} decoding="async" />
              </p>
              <p className="lead logo-line">지붕을 닮은 선 위로 올리브 가지가 뻗어 나가는 모양이 카페 mooi의 로고입니다.</p>
            </article>
          </div>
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

      <section className="section cat-story">
        <div className="wrap center narrow">
          <p className="eyebrow">Mooi the Cat</p>
          <h2 className="display">{story.cat.title}</h2>
          <figure className="cat-necklace">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={asset("/images/story/mooi-cat-story-necklace-clear.png")} alt={story.cat.alt} width={499} height={499} loading="lazy" decoding="async" />
          </figure>
          {story.cat.paragraphs.map((p) => (
            <p key={p} className="lead">{p}</p>
          ))}
        </div>
      </section>
    </>
  );
}
