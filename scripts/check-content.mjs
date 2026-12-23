// 콘텐츠 검수(빌드 전 자동 실행): 금지 표현·개인 번호 노출·미확정 값 채움을 막는다. 테스트가 아니라 안전장치다.
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const FORBIDDEN = ["무공해", "저당", "1등급 계란", "최고 품질"];
// 장이사님이 확정 문구로 직접 주신 표현만 파일 단위로 예외 허용(근거 확인 필요 항목, 2026-12-18 보고). 다른 파일에는 계속 적용.
const ALLOW = { "content/story.json": ["저당"], "app/page.tsx": ["저당"], "app/layout.tsx": ["저당"] };
const PRIVATE = [/010[-\s.]?9808[-\s.]?7915/, /9808[-\s.]?7915/];
const DIRS = ["content", "app", "components", "lib"];
const EXT = new Set([".json", ".ts", ".tsx", ".css", ".md"]);
const problems = [];

function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (EXT.has(path.extname(e.name))) scan(p);
  }
}
function scan(file) {
  const text = fs.readFileSync(file, "utf-8");
  const rel = path.relative(ROOT, file);
  const okWords = ALLOW[rel.split(path.sep).join("/")] ?? [];
  for (const w of FORBIDDEN) if (text.includes(w) && !okWords.includes(w)) problems.push(`${rel}: 금지 표현 "${w}"`);
  for (const re of PRIVATE) if (re.test(text)) problems.push(`${rel}: 개인 전화번호가 들어 있습니다`);
  if (file.endsWith(".json") && rel.startsWith("content")) {
    JSON.parse(text);
  }
}
for (const d of DIRS) if (fs.existsSync(path.join(ROOT, d))) walk(path.join(ROOT, d));

// confirmed:false 인데 값이 채워진 항목
function check(node, where) {
  if (Array.isArray(node)) return node.forEach((n, i) => check(n, `${where}[${i}]`));
  if (node && typeof node === "object") {
    if (node.confirmed === false) {
      for (const k of ["value", "url", "name", "open", "close", "closed", "price", "description"]) {
        if (k in node && node[k] !== null) problems.push(`${where}.${k}: confirmed:false 인데 값이 있습니다`);
      }
    }
    for (const [k, v] of Object.entries(node)) check(v, `${where}.${k}`);
  }
}
for (const f of fs.readdirSync(path.join(ROOT, "content")).filter((f) => f.endsWith(".json"))) {
  check(JSON.parse(fs.readFileSync(path.join(ROOT, "content", f), "utf-8")), `content/${f}`);
}

// 사진: 파일이 있다고 적힌 항목은 public/images/<section>/<file> 에 실제 파일이 있어야 하고, 무드/예상 이미지는 sample:true 여야 한다
const images = JSON.parse(fs.readFileSync(path.join(ROOT, "content", "images.json"), "utf-8"));
for (const img of images.items) {
  if (!/^\d+:\d+$/.test(img.ratio)) problems.push(`content/images.json ${img.id}: ratio 는 "가로:세로" 형식이어야 합니다`);
  if (img.file && !img.placeholder && !fs.existsSync(path.join(ROOT, "public", "images", img.section, img.file))) {
    problems.push(`content/images.json ${img.id}: public/images/${img.section}/${img.file} 파일이 없습니다`);
  }
  if (img.section === "sample" && img.sample !== true) problems.push(`content/images.json ${img.id}: sample 폴더 사진은 sample:true 여야 합니다`);
}

if (problems.length) {
  console.error("콘텐츠 검수 실패:\n - " + problems.join("\n - "));
  process.exit(1);
}
console.log("콘텐츠 검수 통과");
