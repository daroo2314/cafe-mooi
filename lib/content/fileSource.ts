import "server-only";
import fs from "node:fs";
import path from "node:path";

/**
 * 콘텐츠 읽기 계층. 지금은 content/*.json 파일을 빌드 시점에 읽는다.
 * 나중에 CMS 나 API 로 바꿀 때 이 파일만 교체하면 된다.
 */
const CONTENT_DIR = path.join(process.cwd(), "content");

export function readJson<T>(name: string): T {
  const file = path.join(CONTENT_DIR, `${name}.json`);
  const raw = fs.readFileSync(file, "utf-8");
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch (e) {
    throw new Error(`content/${name}.json 이 올바른 JSON 이 아닙니다: ${(e as Error).message}`);
  }
  assertConfirmedRule(name, data, name);
  return data as T;
}

/** 규칙: confirmed:false 인 항목은 값이 있으면 안 된다(미확정 값을 만들어 넣지 않기). */
function assertConfirmedRule(file: string, node: unknown, where: string): void {
  if (Array.isArray(node)) {
    node.forEach((n, i) => assertConfirmedRule(file, n, `${where}[${i}]`));
    return;
  }
  if (node && typeof node === "object") {
    const o = node as Record<string, unknown>;
    if (o.confirmed === false) {
      for (const k of ["value", "url", "name", "open", "close", "closed", "price", "description"]) {
        if (k in o && o[k] !== null && o[k] !== undefined) {
          throw new Error(`content/${file}.json ${where}.${k}: confirmed:false 인 항목에는 값을 넣을 수 없습니다(null 이어야 합니다).`);
        }
      }
    }
    for (const [k, v] of Object.entries(o)) assertConfirmedRule(file, v, `${where}.${k}`);
  }
}
