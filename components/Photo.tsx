import { getImages } from "@/lib/content";
import { asset } from "@/lib/asset";

/**
 * 사진 프레임 모양. 형태는 화면 연출일 뿐이라 images.json 이 아니라 쓰는 쪽에서 고른다.
 * - blob: 둥근 유기적 형태   - circle: 원형(1:1로 잘라 보여 줌)
 * - arch: 위가 둥근 아치     - wide: 섹션 사이 와이드 감성 컷(모서리 크게 둥글게)
 */
export type Frame = "blob" | "blob-alt" | "circle" | "arch" | "wide";
/** 빵 실루엣 모양(사진마다 고른다). frame 은 사진 비율용, shape 는 clip-path 용. 없으면 frame 의 f-* 모양을 쓴다 */
export type Shape = "toast" | "muffin" | "roll" | "batard" | "loaf" | "croissant" | "wedge";

/**
 * images.json 의 id 로 사진을 그린다.
 * - 실제 촬영본으로 바꿀 때: public/images/<section>/ 의 같은 파일명·규격으로 덮어쓰고, images.json 에서 sample 줄만 지운다.
 */
export function Photo({
  id,
  frame = "blob",
  shape,
  label,
  className,
  priority = false,
}: {
  id: string;
  frame?: Frame;
  shape?: Shape;
  label?: string;
  className?: string;
  priority?: boolean;
}) {
  const images = getImages();
  const img = images.items.find((i) => i.id === id);
  if (!img) throw new Error(`images.json 에 id "${id}" 가 없습니다.`);
  const [w, h] = img.ratio.split(":").map(Number);
  const aspect = frame === "circle" ? "1 / 1" : `${w} / ${h}`;
  const cls = ["photo", `f-${frame}`, shape ? `s-${shape}` : "", className].filter(Boolean).join(" ");

  if (img.placeholder || !img.file) {
    return (
      <div className={`${cls} is-empty`} style={{ aspectRatio: aspect }} role="img" aria-label={img.alt}>
        <span>{label ?? "사진 준비 중"}</span>
      </div>
    );
  }
  return (
    <figure className={cls}>
      <div className="photo-frame" style={{ aspectRatio: aspect }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={asset(`/images/${img.section}/${img.file}`)}
          alt={img.alt}
          width={img.width}
          height={img.height}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
        />
      </div>
    </figure>
  );
}

