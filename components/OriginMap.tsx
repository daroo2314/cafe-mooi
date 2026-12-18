import { asset } from "@/lib/asset";
import type { Origin } from "@/lib/content";

/**
 * COFFEE ORIGIN: 나라별 라인 일러스트와 설명을 단정한 카드 그리드로 놓는다.
 * PC는 4열 1행, 모바일(≤760px)은 2×2. 카드마다 고정 높이의 일러스트 영역(아래 기준선 정렬, object-fit: contain)
 * 아래에 영문명 / (한글명) / 한 줄 설명이 모두 가운데 정렬로 이어진다. (12/19 라인 일러스트 교체, 그리드 정렬로 변경.)
 * 문구는 content/coffee.json.
 */
export function OriginMap({ origins }: { origins: Origin[] }) {
  return (
    <div className="origin">
      <h3 className="origin-title">Coffee Origin</h3>
      <div className="origin-rule" aria-hidden="true" />
      <ul className="origin-list">
        {origins.map((o) => (
          <li className="origin-row" key={o.id}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="origin-art" src={asset(`/images/origin/${o.id}.webp`)} alt={o.imageAlt} loading="lazy" decoding="async" />
            <div className="origin-copy">
              <h4>
                <span className="origin-en">{o.nameEn}</span>
                <span className="origin-ko">({o.name})</span>
              </h4>
              <p>{o.desc}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
