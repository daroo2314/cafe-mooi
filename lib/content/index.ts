import { readJson } from "./fileSource";
import type { Site, Hours, Menu, Notices, Images, Compose } from "./types";

export type * from "./types";

export const getSite = (): Site => readJson<Site>("site");
export const getMenu = (): Menu => readJson<Menu>("menu");
export const getHours = (): Hours => readJson<Hours>("hours");
export const getNotices = (): Notices => readJson<Notices>("notices");
/** 사진 자리 규격(16:9 / 1:1 / 4:3)과 alt 를 관리하는 images.json 읽기 */
export const getImages = (): Images => readJson<Images>("images");
export const getCompose = (): Compose => readJson<Compose>("compose");
