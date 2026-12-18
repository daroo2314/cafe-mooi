import { asset } from "@/lib/asset";
import type { Origin } from "@/lib/content";

/**
 * COFFEE ORIGIN: 흰 바탕 위에 나라별 라인 일러스트와 설명을 포스터처럼 좌우로 엇갈려 놓는다.
 * 홀수 행(에티오피아·콜롬비아)은 그림 왼쪽·설명 왼쪽 정렬, 짝수 행(케냐·과테말라)은 설명 오른쪽 정렬·그림 오른쪽.
 * 모바일(≤760px)도 같은 2열 지그재그(그림 20% / 글 나머지)를 유지하고 글자만 줄인다. (12/19 라인 일러스트 교체.) 문구는 content/coffee.json.
 */
export function OriginMap({ origins }: { origins: Origin[] }) {
  return (
    <div className="origin">
      <h3 className="origin-title">Coffee Origin</h3>
      <div className="origin-rule" aria-hidden="true" />
      <ul className="origin-list">
        {origins.map((o, i) => (
          <li className={`origin-row ${i % 2 ? "flip" : ""}`} key={o.id}>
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
