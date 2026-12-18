import { asset } from "@/lib/asset";

/**
 * 스토리 상단: 무이 캐릭터 로고(진주 목걸이 검은 고양이 + mooi). 원본 비율 그대로, 흰 배경은 투명 WebP.
 * 테두리·카드 없이 페이지 배경 위에 놓는다. 다크 모드는 --card-bg(크림) 위에 원본 색 그대로.
 * 이미지는 scripts/story/gen_story_images.py 가 source-art/story/mooi-cat-logo.jpg 로 만든다.
 */
export function WindowCat({ alt }: { alt: string }) {
  return (
    <figure className="window-cat">
      <div className="wc-stage">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="wc-base" src={asset("/images/story/mooi-cat-logo.webp")} alt={alt} width={994} height={443} decoding="async" />
      </div>
    </figure>
  );
}
