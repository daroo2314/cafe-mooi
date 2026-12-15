import { asset } from "@/lib/asset";
import type { Origin } from "@/lib/content";

/**
 * COFFEE ORIGIN: 흰 바탕 위에 나라별 펜화와 설명을 포스터처럼 좌우로 엇갈려 놓는다(홀수 행은 그림이 왼쪽, 짝수 행은 오른쪽).
 * 모바일(≤760px)도 같은 2열 지그재그(그림 42% / 글 나머지)를 유지하고 글자만 줄인다. 행마다 나라별 파스텔 붓터치 1획이 뒤를 받친다. 문구는 content/coffee.json.
 */
export function OriginMap({ origins }: { origins: Origin[] }) {
  return (
    <div className="origin">
      <h3 className="origin-title">Coffee Origin</h3>
      <div className="origin-rule" aria-hidden="true" />
      <ul className="origin-list">
        {origins.map((o, i) => (
          <li className={`origin-row ${i % 2 ? "flip" : ""}`} key={o.id}>
            {/* 장식: 나라별 색의 수채 드라이브러시 1획(마스크 = brush.webp, 색은 CSS) */}
            <i className="row-brush" aria-hidden="true" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="origin-art" src={asset(`/images/origin/${o.id}.webp`)} alt={o.imageAlt} loading="lazy" decoding="async" />
            <div className="origin-copy">
              <h4>
                {o.nameEn}
                <span>({o.name})</span>
              </h4>
              <p>{o.desc}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
