"""Natural Earth 110m land(public domain) -> 커피 산지 지도 SVG path. 사용: python gen_origin_map.py land.geojson > components/OriginMapPath.ts
등장방형 투영, 경도 -100..52 / 위도 -22..24, 1도 = 4 단위(viewBox 608x184)."""
import json,sys
W0,W1,S,N=-100,52,-22,24
def pt(lon,lat): return ((lon-W0)*4,(N-lat)*4)
d=json.load(open(sys.argv[1],encoding='utf8'));out=[]
def ring(r):
    if not any(W0-5<=x<=W1+5 and S-5<=y<=N+5 for x,y in r): return
    pts=[];last=None
    for x,y in r:
        x=max(W0-3,min(W1+3,x));y=max(S-3,min(N+3,y))
        p=pt(x,y);p=(round(p[0],1),round(p[1],1))
        if p!=last:pts.append(p);last=p
    if len(pts)>2: out.append('M'+'L'.join(f'{a:g} {b:g}' for a,b in pts)+'Z')
for f in d['features']:
    g=f['geometry'];polys=[g['coordinates']] if g['type']=='Polygon' else g['coordinates']
    for p in polys: ring(p[0])
print('// 자동 생성: scripts/map/gen_origin_map.py (Natural Earth 110m land, 퍼블릭 도메인)\nexport const ORIGIN_MAP_PATH =\n  "'+''.join(out)+'";')
