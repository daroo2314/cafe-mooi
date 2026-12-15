import { ORIGIN_MAP_PATH } from "./OriginMapPath";
import type { Origin } from "@/lib/content";

// 지도 범위: 경도 -100..52, 위도 -22..24 (scripts/map/gen_origin_map.py 와 같은 값)
const pos = (o: Origin) => ({ left: `${((o.lon + 100) / 152) * 100}%`, top: `${((24 - o.lat) / 46) * 100}%` });

/** COFFEE ORIGIN: 은은한 지도 윤곽 위 번호 핀 4개 + 같은 번호의 설명 카드. 문구는 content/coffee.json */
export function OriginMap({ map, origins }: { map: string; origins: Origin[] }) {
  return (
    <div className="origin">
      <p className="origin-eyebrow">Coffee Origin</p>
      <div className="origin-map" role="img" aria-label={map}>
        <svg viewBox="0 0 608 184" aria-hidden="true" focusable="false">
          <path d={ORIGIN_MAP_PATH} />
        </svg>
        {origins.map((o) => (
          <span className={`origin-pin pin-${o.id}`} style={pos(o)} key={o.id} aria-hidden="true">
            <b>{o.no}</b>
            <i>{o.country}</i>
          </span>
        ))}
      </div>
      <ul className="origin-grid">
        {origins.map((o) => (
          <li className="origin-card" key={o.id}>
            <span className="origin-no" aria-hidden="true">{o.no}</span>
            <h4>{o.name}</h4>
            <p>{o.desc}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
