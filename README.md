# 카페 mooi 홈페이지

카페 mooi(카페 무이) 공식 홈페이지 프로젝트입니다. 현재 **1단계: 공개 홈페이지**(홈 / 브랜드 스토리 / 메뉴 안내 / 매장 안내 / 단체·브런치 문의)입니다.
회원가입·게시판은 오픈 후 2단계에서 추가합니다.

- Next.js(App Router) + TypeScript, 정적 내보내기(`output: 'export'`) — 서버가 필요 없습니다.
- 배포·도메인 연결·유료 서비스는 대표님 승인 전에는 하지 않습니다. (목표: Cloudflare Pages 무료 정적 배포)
- 메뉴·가격·영업시간 등 **미확정 정보는 화면에 "확인 전"으로만** 표시합니다.

## 실행

```bash
npm install
npm run dev      # 로컬 확인: http://localhost:3000
npm run build    # 정적 빌드 → out/ 폴더 (빌드 전 콘텐츠 검수가 자동 실행됩니다)
```

## 내용 수정하는 법 (비개발자용)

화면에 나오는 글·숫자는 모두 `content/` 폴더의 파일에 있습니다. 코드를 건드릴 필요가 없습니다.

| 파일 | 담긴 내용 |
|---|---|
| `content/site.json` | 상호, 문구, 주소, 연락처(이메일·전화), SNS, 단체 문의 기준 |
| `content/hours.json` | 요일별 영업시간, 휴무일·주차·배달·픽업 |
| `content/menu.json` | 메뉴 분류·메뉴(이름·설명·가격·사진), 안내 문구 |
| `content/notices.json` | 공지 |
| `content/images.json` | 사진(파일명·규격·설명 글 alt·무드/예상 이미지 여부 `sample`)과 안내 문구 `sampleNotice` |

**확정/미확정 규칙**

1. 값이 확정되면 `"confirmed": true` 로 바꾸고 `value`(또는 해당 칸)에 내용을 넣습니다.
2. 아직 정해지지 않았으면 `"confirmed": false` 와 `null` 로 둡니다. 화면에는 "확인 전"이 표시됩니다.
3. `confirmed: false` 인데 값을 넣으면 빌드가 막힙니다(실수 방지).
4. 목록 항목(메뉴·공지·사진 등)은 항목마다 고유한 `id` 가 있습니다. 새 항목을 추가할 때는 `id` 를 겹치지 않게 지어 주세요.

**메뉴 추가 예**: `menu.json` 의 `categories` 에 `{ "id": "coffee", "name": "커피", "order": 1 }` 를 넣고, `items` 에
`{ "id": "item-1", "categoryId": "coffee", "name": "(확정된 이름)", "description": null, "price": 0000, "imageId": null, "confirmed": true }` 를 추가합니다.

**사진 (현재: 오픈 준비 중 무드/예상 이미지 6장)**

| 파일 (`public/images/sample/`) | 내용 | 규격 |
|---|---|---|
| `drip.png` | 핸드드립 커피 무드 | 1122×1402 (세로) |
| `brunch.png` | 브런치·샌드위치 무드 | 1402×1122 (가로) |
| `interior.png` | 매장 내부 눈높이 무드 | 1122×1402 (세로) |
| `lunchbox.png` | 브런치·도시락 박스 무드 | 1402×1122 (가로) |
| `exterior.png` | 실제 건물 외관 정리본(빨간 차·콘 제거) | 1083×1452 (세로) |
| `interior-plan.png` | Plan_A 도면 기반 인테리어 3D 조감도 | 1491×1055 (가로) |

- 모두 `content/images.json` 에 `"sample": true` 로 등록되어 있고, 화면에서 사진마다 "현재 사진은 오픈 준비 중 무드/예상 이미지입니다"(`sampleNotice`) 안내가 함께 보입니다.
- **실제 촬영본으로 바꾸는 법**: 같은 파일명·같은 규격(가로×세로)으로 `public/images/sample/` 의 파일을 덮어쓰고, `images.json` 에서 해당 항목의 `"sample": true` 줄만 지웁니다. 코드는 건드리지 않습니다.
- 둥근 프레임(원형·아치·유기적 형태)은 화면 연출이라 사진 파일은 자르지 않은 원본 그대로 둡니다.
- 새 사진 자리를 만들 때는 `images.json` 에 항목을 추가합니다(`ratio` 는 `"가로:세로"`). 빌드 전 검수가 파일 존재 여부와 `sample` 표시를 확인합니다.
- `alt` 는 사진을 설명하는 글로 꼭 채워 주세요.
- 현재 사진 파일은 장당 2~3.5MB PNG 입니다. 배포 전에는 WebP 등으로 용량을 줄이는 것을 권장합니다(승인 후).

**연락처**: 이메일은 `content/site.json` 의 `contact.email` **한 곳**에서만 바꿉니다. 현재 `dolswe01@gmail.com` 은 로컬 샘플 확인용 **임시 주소**(`temporary: true`)이며, 배포 전 카페 전용 주소로 바꾸거나 비공개로 전환해야 합니다. 전화·SNS 는 개통/오픈 후 값을 넣습니다. 대표님 개인 번호는 사용하지 않습니다.

## 폴더 구조

```
content/        화면에 나오는 모든 내용(JSON)
lib/content/    types.ts · fileSource.ts · index.ts (getSite / getMenu / getHours / getNotices / getImages)
app/            페이지(홈, story, menu, visit, inquiry)와 전역 스타일(색 토큰)
components/     헤더·푸터·히어로 모션·사진 자리 등
components/brand/  공식 로고(자동 생성, 손으로 수정 금지)
public/brand/hero/ 히어로 모션용 로고 레이어(원본 픽셀 그대로 분리) + 영문 워드마크(wordmark-en.png)
public/images/sample/ 오픈 준비 중 무드/예상 이미지 6장
public/fonts/   아리따 부리(원본 TTF), 마루 부리(woff2), Pretendard
scripts/        check-content.mjs(빌드 전 검수), logo/(로고 추출·워드마크 잘라내기 도구, 일회성)
```

페이지와 컴포넌트는 JSON 을 직접 읽지 않고 `lib/content` 만 사용합니다. 메뉴(헤더·푸터)는 `lib/nav.ts` 한 곳에서 관리합니다.

## 공식 로고

- 헤더·푸터 로고: `cafe mooi_logo.ai`(공식 원본, PDF 기반 벡터)의 경로를 **좌표 그대로** 추출한 것입니다(`scripts/logo/extract_logo.py`). 형태는 바꾸지 않고, 색만 라이트/다크 테마에 맞춰 바뀝니다(다크: 밝은 색, 열매는 같은 갈색 계열의 밝은 톤).
- 히어로 왼쪽 영문 워드마크: `cafe-mooi_1_en.png`(공식 원본, 2835×2835)에서 `mooi` 워드마크 + 위아래 가로선 + `Drip Coffee & Brunch` 영역만 **픽셀 그대로 잘라 낸 것**입니다(`scripts/logo/crop_wordmark.py` → `public/brand/hero/wordmark-en.png`). 다시 그리지 않았고, 이미지를 마스크로 써서 색만 라이트/다크 테마를 따릅니다.
- 히어로 모션: `cafe-mooi_cat2_en.png`(공식 원본, 래스터 900×900)의 **픽셀을 그대로** 지붕·가지·열매·고양이·꼬리·글자 레이어로 나눈 것입니다(`scripts/logo/split_hero.py`). 레이어를 합치면 원본과 픽셀 단위로 같습니다. 움직임은 위치·회전·투명도로만 표현합니다(지붕선 그려지기, 가지·열매 살랑임, 눈 깜빡임, 꼬리 흔들기). 커피잔과 김은 로고가 아닌 별도 장식입니다.
- `prefers-reduced-motion: reduce` 설정에서는 모든 움직임이 멈춥니다.
- 원본은 이 저장소 밖(`..\01_원본자료_로고_인테리어\01_로고_시안`)에 있으며 수정하지 않았습니다.

## 글꼴 출처·라이선스

- **마루 부리 (MaruBuri, Regular)** — 상단 nav 메뉴 전용. 네이버 배포, SIL Open Font License 1.1 (https://hangeul.naver.com/fonts/search?f=maru). 웹폰트 파일은 `@kfonts/maruburi`(OFL-1.1) 패키지의 `MaruBuri-Regular.woff2` 를 그대로 `public/fonts/` 에 두었습니다.
- **아리따 부리 (AritaBuri, Medium)** — 섹션 제목·브랜드 포인트. 아모레퍼시픽 배포(공식: https://www.apgroup.com/int/ko/about-us/visual-identity/arita-typeface/arita-typeface.html). 공식 페이지는 "누구나 무료로 사용할 수 있도록 배포하는 나눔 글꼴"이라고 밝히고 있습니다. 글꼴 파일의 저작권 표기는 `Copyright (c) AmorePacific & AhnSangSoo-HanJaeJoon-RyuYangHee. All rights reserved.` 이며 "Arita"는 아모레퍼시픽의 상표입니다. **이용 약관 원문(수정·변환·재배포 조건)을 확인하지 못했으므로**, 변환·서브셋 없이 **원본 TTF 를 그대로** `public/fonts/` 에서 제공합니다. 파일이 커서(약 14MB) 배포 전 약관 확인 후 최적화 여부를 결정합니다.
- **Pretendard** — 본문·안내·메뉴명·가격·버튼. SIL Open Font License 1.1, Copyright (c) Kil Hyung-jin (https://github.com/orioncactus/pretendard). 대체 글꼴: Noto Sans KR(사용자 PC 에 있을 때).
- 사이트 푸터에 "이 제작물은 아모레퍼시픽의 아리따글꼴을 사용하여 디자인 되었습니다." 문구를 표기합니다.
- 역할을 섞지 않습니다: 상단 nav = 마루 부리 / 섹션 제목·브랜드 포인트 = 아리따 부리 / 본문·메뉴명·가격·버튼 = Pretendard.

## 디자인 방향

- 에디토리얼 톤: 넉넉한 여백, 가운데 정렬 중심, 배경 밴드 교차(크림 `#F8EFE6` · 화이트 `#FFFFFF` · 베이지 `#F2EEEA`).
- 균일한 카드·박스 나열과 2단 표 배치 대신, 둥근 사진 프레임(원형·아치·유기적 형태)과 엇갈린 배치, 섹션 사이 와이드 감성 컷을 씁니다.
- 대표·이사 이름은 공개 화면에 싣지 않습니다(`site.json` 에서도 뺐습니다).

## 접근성·색

- 제목 순서(h1→h2→h3), 이미지 alt, 키보드 포커스 표시, "본문 바로가기" 링크를 지원합니다.
- 지정된 `--mute` 는 흰 배경에서 대비가 4.5:1 에 못 미쳐 장식·큰 글자에만 쓰고, 본문 보조 글자는 `--mute-text`, 작은 클레이 글자·버튼은 `--clay-text` 를 사용합니다(승인됨).

## 2단계(회원가입·게시판) 준비

- 공용 레이아웃·색 토큰·`lib/nav.ts` 를 그대로 쓰고 `app/members/`, `app/board/` 를 추가하는 방식으로 붙입니다.
- 관리자 화면은 만들지 않았습니다. `content/*.json` 은 항목별 `id` 가 있는 평평한 구조라 Keystatic·Decap CMS 같은 Git 기반 도구에서 그대로 편집할 수 있습니다.

## 펜화(잉크 스케치) 일러스트

- `components/sketch/` — 새로 그린 장식 일러스트(공식 로고와 무관). 순수 SVG 선 + CSS 모션만 씁니다(라이브러리·영상 없음).
  - `IconStrip` 홈 소개 아이콘 4종(드립 커피 · 브런치 · 고덕동 매장 · 단체 도시락), 스크롤 진입 시 차례로 그려진 뒤 라벨이 떠오름
  - `GrinderSketch` 홈 "커피 이야기" 핸드밀 그라인더. 넓은 화면(900px 이상)에서만 손잡이·가루·김이 5초 주기로 느리게 반복, 좁은 화면은 정지 그림
  - `CatSketch` 브랜드 스토리 "카페 이야기" 창가의 파란 눈 고양이(눈 깜빡임·꼬리·커피 김)
- 모두 스크롤 진입 시 한 번 그려지고, 모션 줄이기 설정(prefers-reduced-motion)에서는 완성된 그림으로 정지합니다.
- 히어로 공식 로고는 원본 그대로이며, 등장 순서(지붕선 → 올리브 가지·열매 → 고양이 → 워드마크)만 느린 인트로 리듬으로 조정했습니다.

## GitHub Pages 경로 (/cafe-mooi)

- `npm run build` 는 `https://daroo2314.github.io/cafe-mooi/` 주소에 맞춰 basePath `/cafe-mooi` 를 붙여 `out/` 을 만듭니다. `npm run dev`(로컬)는 basePath 없이 그대로입니다.
- 루트 주소(자체 도메인 등)에 올릴 때: `BASE_PATH= npm run build` (PowerShell: `$env:BASE_PATH=""; npm run build`).
- 코드에서 `public/` 파일 주소는 `lib/asset.ts` 의 `asset()` 으로, CSS 에서는 상대 경로(`../public/...`)로 적어 basePath 가 자동 반영되게 합니다.
- `public/.nojekyll` 은 GitHub Pages 가 `_next` 폴더를 무시하지 않게 하는 빈 파일입니다.
- GitHub Free 계정에서는 저장소가 Public 이어야 Pages 를 쓸 수 있습니다(Pro 이상은 Private 저장소도 가능하지만 사이트 자체는 공개). 공개 전환·배포는 장이사님 승인 후.
