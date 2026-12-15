# 커피 산지 지도 출처

- 지도 윤곽: Natural Earth 1:110m Land (https://www.naturalearthdata.com/), 퍼블릭 도메인(출처 표기 의무 없음, 기록용).
- 받은 곳: https://github.com/nvkelso/natural-earth-vector (geojson/ne_110m_land.geojson), 2026-12-15.
- 변환: scripts/map/gen_origin_map.py (등장방형 투영, 경도 -100~52 / 위도 -22~24 잘라냄) → components/OriginMapPath.ts
