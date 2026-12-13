import type { NextConfig } from "next";

// 정적 내보내기: `npm run build` 가 out/ 폴더에 순수 HTML/CSS/JS 를 만든다(서버 불필요).
//
// GitHub Pages 경로: https://daroo2314.github.io/cafe-mooi/ 에 올리도록 빌드 때만 basePath "/cafe-mooi" 를 붙인다.
// - 로컬 개발(`npm run dev`)은 basePath 없이 http://localhost:3000 그대로.
// - 다른 경로나 자체 도메인(루트)에 올릴 때는 BASE_PATH 로 바꾼다. 예) BASE_PATH= npm run build  → 루트
// 실제 배포·저장소 공개 전환은 장이사님 승인 후.
const isDev = process.env.NODE_ENV !== "production";
const basePath = process.env.BASE_PATH ?? (isDev ? "" : "/cafe-mooi");

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath,
  images: { unoptimized: true },
  reactStrictMode: true,
  // 코드에서 public/ 파일 경로 앞에 붙일 값(lib/asset.ts)
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
};

export default nextConfig;
