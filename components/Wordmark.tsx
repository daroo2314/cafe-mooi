/**
 * 공식 영문 로고(`cafe-mooi_1_en.png`)에서 `mooi` 워드마크 + 위아래 가로선 + `Drip Coffee & Brunch` 부분만
 * 픽셀 그대로 잘라 낸 이미지(public/brand/hero/wordmark-en.png, scripts/logo/crop_wordmark.py).
 * 다시 그리지 않았다. 이미지를 마스크로 써서 형태는 그대로 두고, 색만 테마(--logo-ink)를 따른다.
 */
export function Wordmark({ className }: { className?: string }) {
  return <span className={["wordmark-en", className].filter(Boolean).join(" ")} aria-hidden="true" />;
}
