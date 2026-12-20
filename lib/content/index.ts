import { readJson } from "./fileSource";
import type { Site, Hours, Menu, Notices, Images, Compose } from "./types";

export type * from "./types";

export const getSite = (): Site => readJson<Site>("site");
export const getMenu = (): Menu => readJson<Menu>("menu");
export const getHours = (): Hours => readJson<Hours>("hours");
export const getNotices = (): Notices => readJson<Notices>("notices");
/** 사진 자리 규격(16:9 / 1:1 / 4:3)과 alt 를 관리하는 images.json 읽기 */
export const getImages = (): Images => readJson<Images>("images");
export type Origin = { id: string; country: string; nameEn: string; name: string; desc: string; imageAlt: string };
export const getCoffee = () => readJson<{ origins: Origin[] }>("coffee");
export const getCompose = (): Compose => readJson<Compose>("compose");

/** /story 페이지 문구(확정된 사실만 담는다) */
export type Story = {
  illustration: { alt: string };
  head: { title: string; intro: string };
  name: { text: string };
  story: { title: string; paragraphs: string[] };
  cat: { title: string; alt: string; paragraphs: string[] };
  people: {
    eyebrow: string;
    title: string;
    members: { name: string; role: string; image: string; alt: string; bio: string }[];
  };
};
export const getStory = (): Story => readJson<Story>("story");
