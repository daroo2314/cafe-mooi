import { HeroLoop } from "./HeroLoop";
import { asset } from "@/lib/asset";
import { getSite } from "@/lib/content";

/**
 * 홈 히어로 오른쪽(12/14 장이사님 확정 원화 방식, v13): 빈 배경 bg 를 늘 깔고 장면 scene1~4 의 opacity 만 바꾼다.
 * 8.5초 한 바퀴, 빈 배경 없음: 1번은 바닥에 고정, 2→3→3b→4번이 자기 구간 앞 0.45초 동안 위에서 0→1로 올라와 앞 장면을 덮고(덮인 뒤 앞 장면은 즉시 0), 마지막에 4번이 0.45초간 1→0으로 사라지며 1번이 드러난다(타이밍은 globals.css 의 hv-s*).
 * 화면 밖·탭 숨김은 일시정지(HeroLoop), 동작 줄이기·JS 없음은 4장면 정지.
 * 그림 교체: public/hero/ 의 bg.webp, scene1~4·scene3b·scene3b.webp 를 같은 이름·같은 비율(1000×1095)로 덮어쓰면 된다. 코드는 그대로.
 * 흰 종이는 묶음(.hv) 전체에 multiply 를 걸어 크림 바탕에 녹인다(장마다 걸면 배경과 겹쳐 진해진다).
 */
const SCENES = ["scene1", "scene2", "scene3", "scene3b", "scene4"] as const;

export function HeroStory() {
  const site = getSite();
  return (
    <HeroLoop className="hero-story">
      <div className="hs-card">
        <div
          className="hv"
          role="img"
          aria-label="카페 mooi 외관 앞에서 대표가 고양이를 쓰다듬고 안아 올려 함께 들어가는 펜 스케치"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="hv-bg" src={asset("/hero/bg.webp")} width={1000} height={1095} alt="" fetchPriority="high" />
          {SCENES.map((name) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={name}
              className={`hv-scene hv-${name.replace("scene", "s")}`}
              src={asset(`/hero/${name}.webp`)}
              width={1000}
              height={1095}
              alt=""
              decoding="async"
              {...(name === "scene1" ? { fetchPriority: "high" as const } : { loading: "lazy" as const })}
            />
          ))}
        </div>
        <noscript>
          <style dangerouslySetInnerHTML={{ __html: ".hero-story .hv-s4{opacity:1}" }} />
        </noscript>
      </div>
      {/* mooi 의 뜻: '유일무이'는 확정 정보(site.json), 아래 한 줄 카피는 샘플 문구(확정 전) */}
      <figcaption className="hero-meaning">
        <span className="hm-name">카페 mooi</span>
        <span className="hm-word">mooi <span className="hm-sep" aria-hidden="true">·</span> 唯一無二</span>
        <span className="hm-line"><span className="hm-brand">유·일·무·이</span> 세상에 하나밖에 없는, 우리만의 자리</span>
        <span className="sr-only">무이는 {site.brand.meaning.value}을 뜻합니다.</span>
      </figcaption>
    </HeroLoop>
  );
}
