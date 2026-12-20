import type { Metadata } from "next";
import { PageHead } from "@/components/PageHead";
import { Photo } from "@/components/Photo";
import { ArchWindowMooi } from "@/components/story/ArchWindowMooi";
import { CatHeadTurn } from "@/components/story/CatHeadTurn";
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
              <h2 className="display">이름의 뜻</h2>
              <p className="lead">{story.name.text}</p>
              <WindowCat alt="무이 캐릭터 로고. 진주 목걸이를 한 검은 고양이와 mooi 글자" />
            </article>
            <article className="brand-sub-item">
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
          <CatHeadTurn alt={story.cat.alt} />
          {story.cat.paragraphs.map((p) => (
            <p key={p} className="lead">{p}</p>
          ))}
        </div>
      </section>

      <section className="section people-story">
        <div className="wrap">
          <div className="center">
            <p className="eyebrow">{story.people.eyebrow}</p>
            <h2 className="display">{story.people.title}</h2>
          </div>
          <div className="people-grid">
            {story.people.members.map((m) => (
              <article key={m.name} className="person">
                <figure className="person-photo">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={asset(m.image)} alt={m.alt} width={864} height={1152} loading="lazy" decoding="async" />
                </figure>
                <h3 className="person-name">{m.name}</h3>
                <p className="person-role">{m.role}</p>
                <p className="person-bio">{m.bio}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
