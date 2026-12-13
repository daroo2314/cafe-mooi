/** public/ 폴더 파일의 주소. GitHub Pages 처럼 하위 경로(/cafe-mooi)에 올릴 때 basePath 를 앞에 붙인다. */
export const asset = (path: string) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`;
