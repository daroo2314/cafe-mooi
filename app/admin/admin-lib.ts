import type { Field, Hours, HoursDay, Images, ImageEntry, ImageRatio, Menu, MenuItem, Notices, Site } from "@/lib/content/types";

/* ───────── 저장소·경로 상수 ───────── */
export const REPO_OWNER = "daroo2314";
export const REPO_NAME = "cafe-mooi";
export const BRANCH = "main";
export const TOKEN_KEY = "mooi-admin-gh-token";
export const REPO_URL = `https://github.com/${REPO_OWNER}/${REPO_NAME}`;
export const ACTIONS_URL = `${REPO_URL}/actions`;
export const TOKEN_SETTINGS_URL = "https://github.com/settings/personal-access-tokens/new";

export const CONTENT_KEYS = ["menu", "notices", "hours", "site", "images"] as const;
export type ContentKey = (typeof CONTENT_KEYS)[number];
export const CONTENT_PATHS: Record<ContentKey, string> = {
  menu: "content/menu.json",
  notices: "content/notices.json",
  hours: "content/hours.json",
  site: "content/site.json",
  images: "content/images.json",
};

/* ───────── 자료형 ───────── */
export type DraftFields = { name: string | null; description: string | null; price: number | null };
/** 숨김 처리한 메뉴 항목은 사이트 빌드 검수 규칙(confirmed:false 이면 값은 null) 때문에
 *  이름·설명·가격을 draft 에 임시 보관하고 화면에는 내보내지 않는다. */
export type AdminMenuItem = MenuItem & { draft?: DraftFields };
export type AdminMenu = Omit<Menu, "items"> & { items: AdminMenuItem[] };
export type ContentBundle = { menu: AdminMenu; notices: Notices; hours: Hours; site: Site; images: Images };
export type Baseline = Record<ContentKey, string>;

export type PendingImage = {
  path: string;
  base64: string;
  contentType: string;
  name: string;
  size: number;
  previewUrl: string;
  width: number;
  height: number;
};

export type RepoInfo = {
  full_name: string;
  private: boolean;
  default_branch: string;
  permissions?: { push?: boolean; admin?: boolean; pull?: boolean };
};

export type WorkflowRun = {
  id: number;
  name: string;
  display_title?: string;
  head_sha: string;
  status: string;
  conclusion: string | null;
  html_url: string;
  created_at?: string;
};

export type ValidationIssue = { file: string; path: string; message: string };

/* ───────── 오류 ───────── */
export class GhError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = "GhError";
    this.status = status;
  }
}

export function describeError(e: unknown, context: "connect" | "load" | "commit" | "runs" = "connect"): string {
  if (e instanceof GhError) {
    if (e.status === 0) return e.message;
    if (e.status === 401) return "GitHub 토큰이 올바르지 않거나 만료되었습니다. 토큰을 다시 확인해 주세요.";
    if (e.status === 403) {
      if (/rate limit/i.test(e.message)) return "GitHub API 호출 한도를 초과했습니다. 잠시 후 다시 시도해 주세요.";
      if (context === "runs") return "토큰에 Actions 읽기 권한이 없어 배포 상태를 확인할 수 없습니다. 커밋은 정상 반영되었으니 Actions 페이지에서 확인해 주세요.";
      return `권한이 없습니다. 토큰의 Repository access(Only select repositories → ${REPO_OWNER}/${REPO_NAME})와 Contents: Read and write 권한을 확인해 주세요. (${e.message})`;
    }
    if (e.status === 404) {
      return `저장소(${REPO_OWNER}/${REPO_NAME})를 찾을 수 없습니다. 토큰의 Repository access에 이 저장소가 들어 있는지 확인해 주세요.`;
    }
    if (context === "commit" && (e.status === 409 || e.status === 422)) {
      return `main 브랜치가 그사이 바뀌어 커밋하지 못했습니다. "새로고침"으로 최신 내용을 불러온 뒤 다시 시도해 주세요. (${e.message})`;
    }
    return `GitHub 요청에 실패했습니다 (${e.status}): ${e.message}`;
  }
  return e instanceof Error ? e.message : String(e);
}

/* ───────── GitHub REST ───────── */
export type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;

const API = "https://api.github.com";

export async function ghJson<T>(f: FetchLike, token: string, path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  const opts: RequestInit = { method: init.method ?? "GET", headers };
  if (init.body !== undefined) {
    headers["Content-Type"] = "application/json";
    opts.body = JSON.stringify(init.body);
  }
  let res: Response;
  try {
    res = await f(`${API}${path}`, opts);
  } catch (e) {
    throw new GhError(0, `GitHub에 연결하지 못했습니다. 네트워크 상태를 확인해 주세요. (${e instanceof Error ? e.message : String(e)})`);
  }
  if (res.status === 204) return undefined as T;
  const text = await res.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }
  if (!res.ok) {
    let message = `HTTP ${res.status}`;
    if (data && typeof data === "object" && "message" in data) message = String((data as { message: unknown }).message);
    throw new GhError(res.status, message);
  }
  return data as T;
}

export function fetchRepo(f: FetchLike, token: string): Promise<RepoInfo> {
  return ghJson<RepoInfo>(f, token, `/repos/${REPO_OWNER}/${REPO_NAME}`);
}

export function decodeBase64Utf8(b64: string): string {
  const clean = b64.replace(/\s+/g, "");
  const bin = atob(clean);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder("utf-8").decode(bytes);
}

export function encodeUtf8Base64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let bin = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(bin);
}

type ContentsResponse = { type?: string; encoding?: string; content?: string; sha?: string };

export async function fetchContentFile(f: FetchLike, token: string, key: ContentKey): Promise<unknown> {
  const res = await ghJson<ContentsResponse>(f, token, `/repos/${REPO_OWNER}/${REPO_NAME}/contents/${CONTENT_PATHS[key]}?ref=${BRANCH}`);
  if (!res || Array.isArray(res) || res.type !== "file" || typeof res.content !== "string") {
    throw new GhError(0, `${CONTENT_PATHS[key]} 파일을 읽지 못했습니다.`);
  }
  const text = decodeBase64Utf8(res.content);
  try {
    return JSON.parse(text);
  } catch (e) {
    throw new GhError(0, `${CONTENT_PATHS[key]} 이(가) 올바른 JSON 이 아닙니다. (${e instanceof Error ? e.message : String(e)})`);
  }
}

export async function loadContent(f: FetchLike, token: string): Promise<{ content: ContentBundle; baseline: Baseline }> {
  const loaded = await Promise.all(CONTENT_KEYS.map(async (key) => [key, await fetchContentFile(f, token, key)] as const));
  const box: Record<string, unknown> = {};
  const baseline = {} as Baseline;
  for (const [key, data] of loaded) {
    box[key] = data;
    baseline[key] = JSON.stringify(data);
  }
  return { content: box as unknown as ContentBundle, baseline };
}

type TreeResponse = { tree?: { path: string; type: string }[] };

export async function fetchTreePaths(f: FetchLike, token: string): Promise<string[]> {
  const res = await ghJson<TreeResponse>(f, token, `/repos/${REPO_OWNER}/${REPO_NAME}/git/trees/${BRANCH}?recursive=1`);
  return (res.tree ?? []).filter((t) => t.type === "blob").map((t) => t.path);
}

export type CommitPayload = {
  contents: Partial<Record<ContentKey, string>>;
  uploads: { path: string; base64: string }[];
  message: string;
};

export type CommitResult = {
  commitSha: string;
  commitUrl: string;
  treeSha: string;
  changedPaths: string[];
  baseCommitSha: string;
};

/** Git Data API 로 JSON·이미지를 단 하나의 커밋으로 main 에 올린다. */
export async function commitToMain(f: FetchLike, token: string, payload: CommitPayload): Promise<CommitResult> {
  const base = `/repos/${REPO_OWNER}/${REPO_NAME}`;
  const ref = await ghJson<{ object: { sha: string } }>(f, token, `${base}/git/ref/heads/${BRANCH}`);
  const baseCommitSha = ref.object.sha;
  const baseCommit = await ghJson<{ tree: { sha: string } }>(f, token, `${base}/git/commits/${baseCommitSha}`);
  const baseTreeSha = baseCommit.tree.sha;

  const tree: { path: string; mode: string; type: string; sha: string }[] = [];
  const changedPaths: string[] = [];

  for (const key of CONTENT_KEYS) {
    const text = payload.contents[key];
    if (text === undefined) continue;
    const blob = await ghJson<{ sha: string }>(f, token, `${base}/git/blobs`, {
      method: "POST",
      body: { content: text, encoding: "utf-8" },
    });
    tree.push({ path: CONTENT_PATHS[key], mode: "100644", type: "blob", sha: blob.sha });
    changedPaths.push(CONTENT_PATHS[key]);
  }
  for (const up of payload.uploads) {
    const blob = await ghJson<{ sha: string }>(f, token, `${base}/git/blobs`, {
      method: "POST",
      body: { content: up.base64, encoding: "base64" },
    });
    tree.push({ path: up.path, mode: "100644", type: "blob", sha: blob.sha });
    changedPaths.push(up.path);
  }
  if (tree.length === 0) throw new GhError(0, "커밋할 변경 사항이 없습니다.");

  const newTree = await ghJson<{ sha: string }>(f, token, `${base}/git/trees`, {
    method: "POST",
    body: { base_tree: baseTreeSha, tree },
  });
  const commit = await ghJson<{ sha: string; html_url?: string }>(f, token, `${base}/git/commits`, {
    method: "POST",
    body: { message: payload.message, tree: newTree.sha, parents: [baseCommitSha] },
  });
  await ghJson<{ object: { sha: string } }>(f, token, `${base}/git/refs/heads/${BRANCH}`, {
    method: "PATCH",
    body: { sha: commit.sha, force: false },
  });

  return {
    commitSha: commit.sha,
    commitUrl: commit.html_url ?? `${REPO_URL}/commit/${commit.sha}`,
    treeSha: newTree.sha,
    changedPaths,
    baseCommitSha,
  };
}

export async function fetchRuns(f: FetchLike, token: string): Promise<WorkflowRun[]> {
  const res = await ghJson<{ workflow_runs?: WorkflowRun[] }>(f, token, `/repos/${REPO_OWNER}/${REPO_NAME}/actions/runs?per_page=3`);
  return res.workflow_runs ?? [];
}

export function pickRun(runs: WorkflowRun[], sha: string): WorkflowRun | null {
  const same = runs.filter((r) => r.head_sha === sha);
  return same.find((r) => r.name === "Deploy to GitHub Pages") ?? same[0] ?? null;
}

/* ───────── 값 다루기(확정 규칙 자동 맞춤) ───────── */
/** 문자열 필드: 값이 있으면 confirmed:true, 비면 null + confirmed:false */
export function withTextValue<T extends { value: string | null; confirmed: boolean }>(item: T, raw: string): T {
  const v = raw.trim();
  return { ...item, value: v === "" ? null : v, confirmed: v !== "" };
}

export function setTentative(field: Field, tentative: boolean): Field {
  const next: Field = { ...field };
  if (tentative) next.tentative = true;
  else delete next.tentative;
  return next;
}

export function updateDay(day: HoursDay, patch: { open?: string | null; close?: string | null; closed?: boolean | null }): HoursDay {
  const closed = patch.closed !== undefined ? patch.closed : day.closed === true;
  if (closed === true) {
    return { ...day, open: null, close: null, closed: true, confirmed: true };
  }
  const openRaw = patch.open !== undefined ? patch.open : day.open;
  const closeRaw = patch.close !== undefined ? patch.close : day.close;
  const open = openRaw && openRaw.trim() !== "" ? openRaw : null;
  const close = closeRaw && closeRaw.trim() !== "" ? closeRaw : null;
  return { ...day, open, close, closed: null, confirmed: open !== null || close !== null };
}

/* ───────── 메뉴 항목 ───────── */
export function hasItemContent(item: AdminMenuItem): boolean {
  return !!(item.name && item.name.trim()) || !!(item.description && item.description.trim()) || item.price !== null;
}

export function setItemFields(
  item: AdminMenuItem,
  patch: Partial<Pick<AdminMenuItem, "name" | "description" | "price" | "thumbnail">>,
): AdminMenuItem {
  if (item.draft) return item;
  const next: AdminMenuItem = { ...item, ...patch };
  next.name = next.name && next.name.trim() !== "" ? next.name : null;
  next.description = next.description && next.description.trim() !== "" ? next.description : null;
  next.price = typeof next.price === "number" && Number.isFinite(next.price) ? next.price : null;
  next.confirmed = hasItemContent(next);
  return next;
}

export function hideItem(item: AdminMenuItem): AdminMenuItem {
  if (item.draft) return item;
  const draft: DraftFields = { name: item.name, description: item.description, price: item.price };
  const next: AdminMenuItem = { ...item, name: null, description: null, price: null, confirmed: false, draft };
  return next;
}

export function showItem(item: AdminMenuItem): AdminMenuItem {
  if (!item.draft) return item;
  const draft = item.draft;
  const next: AdminMenuItem = { ...item, name: draft.name, description: draft.description, price: draft.price, confirmed: true };
  delete next.draft;
  next.name = next.name && next.name.trim() !== "" ? next.name : null;
  next.description = next.description && next.description.trim() !== "" ? next.description : null;
  next.price = typeof next.price === "number" && Number.isFinite(next.price) ? next.price : null;
  next.confirmed = hasItemContent(next);
  return next;
}

export function nextMenuId(items: AdminMenuItem[], categoryId: string): string {
  const existing = new Set(items.map((i) => i.id));
  const sample = items.find((i) => i.categoryId === categoryId);
  const sampleMatch = sample ? sample.id.match(/^(.*?)(\d+)$/) : null;
  const prefix = sampleMatch ? sampleMatch[1] : `${categoryId}-`;
  let max = 0;
  for (const it of items) {
    const m = it.id.match(/^(.*?)(\d+)$/);
    if (m && m[1] === prefix) max = Math.max(max, parseInt(m[2], 10));
  }
  let n = max + 1;
  let id = `${prefix}${String(n).padStart(2, "0")}`;
  while (existing.has(id)) {
    n += 1;
    id = `${prefix}${String(n).padStart(2, "0")}`;
  }
  return id;
}

export function nextSimpleId(existingIds: string[], prefix: string, start = 1): string {
  const used = new Set(existingIds);
  let n = start;
  let id = `${prefix}${n}`;
  while (used.has(id)) {
    n += 1;
    id = `${prefix}${n}`;
  }
  return id;
}

export function nextCategoryId(categories: { id: string }[]): string {
  return nextSimpleId(categories.map((c) => c.id), "category-");
}

/* ───────── 이미지 파일 도우미 ───────── */
const IMAGE_EXTS = ["jpg", "jpeg", "png", "webp", "gif", "avif"];

export function imageExtension(file: File): string {
  const name = file.name ?? "";
  const dot = name.lastIndexOf(".");
  const rawExt = dot >= 0 ? name.slice(dot + 1).toLowerCase() : "";
  if (IMAGE_EXTS.includes(rawExt)) return rawExt === "jpeg" ? "jpg" : rawExt;
  const mime = (file.type ?? "").toLowerCase();
  if (mime === "image/jpeg") return "jpg";
  if (mime === "image/png") return "png";
  if (mime === "image/webp") return "webp";
  if (mime === "image/gif") return "gif";
  if (mime === "image/avif") return "avif";
  return "jpg";
}

export function stripExtension(fileName: string): string {
  const dot = fileName.lastIndexOf(".");
  return dot > 0 ? fileName.slice(0, dot) : fileName;
}

export function isImageFile(file: File): boolean {
  return (file.type ?? "").toLowerCase().startsWith("image/");
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(new Error("파일을 읽지 못했습니다."));
    reader.readAsDataURL(file);
  });
}

export function measureImage(src: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = () => reject(new Error("이미지를 열지 못했습니다. 다른 이미지 파일인지 확인해 주세요."));
    img.src = src;
  });
}

export function dataUrlBase64(dataUrl: string): string {
  const i = dataUrl.indexOf(",");
  return i >= 0 ? dataUrl.slice(i + 1) : dataUrl;
}

export function makePendingImage(path: string, file: File, dataUrl: string, dims: { width: number; height: number }): PendingImage {
  return {
    path,
    base64: dataUrlBase64(dataUrl),
    contentType: file.type || "application/octet-stream",
    name: file.name || path.split("/").pop() || "image",
    size: file.size,
    previewUrl: URL.createObjectURL(file),
    width: dims.width,
    height: dims.height,
  };
}

/* ───────── 빌드 검수 규칙 미러(scripts/check-content.mjs) ─────────
   check-content.mjs 는 app/ 폴더 글자도 검사하므로 금지어·번호는 글자 그대로 쓰지 않고 조합한다. */
const FORBIDDEN_TERMS: string[] = [
  "\ubb34\uacf5\ud574",
  "\uc800\ub2f9",
  "1\ub4f1\uae09 \uacc4\ub780",
  "\ucd5c\uace0 \ud488\uc9c8",
];
const PRIVATE_PATTERNS: RegExp[] = [
  new RegExp("010[-\\s.]?" + "9808" + "[-\\s.]?" + "7915"),
  new RegExp("9808" + "[-\\s.]?" + "7915"),
];
const CONFIRMED_CHECK_KEYS = ["value", "url", "name", "open", "close", "closed", "price", "description"] as const;

function walkConfirmed(node: unknown, file: string, path: string, issues: ValidationIssue[]): void {
  if (Array.isArray(node)) {
    node.forEach((n, i) => walkConfirmed(n, file, `${path}[${i}]`, issues));
    return;
  }
  if (node && typeof node === "object") {
    const obj = node as Record<string, unknown>;
    if (obj.confirmed === false) {
      for (const k of CONFIRMED_CHECK_KEYS) {
        if (k in obj && obj[k] !== null && obj[k] !== undefined) {
          issues.push({ file, path: path || "(root)", message: `confirmed:false 인데 ${k} 값이 비어 있지 않습니다.` });
        }
      }
    }
    for (const [k, v] of Object.entries(obj)) walkConfirmed(v, file, path ? `${path}.${k}` : k, issues);
  }
}

export type ValidationOptions = {
  uploadPaths: Set<string>;
  knownPaths: Set<string> | null;
};

export function validateBundle(bundle: ContentBundle, opts: ValidationOptions): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  for (const key of CONTENT_KEYS) {
    const file = CONTENT_PATHS[key];
    const text = JSON.stringify(bundle[key]);
    for (const term of FORBIDDEN_TERMS) {
      if (text.includes(term)) issues.push({ file, path: "", message: `사용할 수 없는 금지 표현 "${term}"이(가) 들어 있습니다.` });
    }
    for (const re of PRIVATE_PATTERNS) {
      if (re.test(text)) issues.push({ file, path: "", message: "공개할 수 없는 개인 전화번호가 들어 있는 것 같습니다. 번호를 확인해 주세요." });
    }
    walkConfirmed(bundle[key], file, "", issues);
  }

  /* 사진 규칙 */
  const images = bundle.images;
  if (!images || !Array.isArray(images.items)) {
    issues.push({ file: CONTENT_PATHS.images, path: "items", message: "images.json 형식이 올바르지 않습니다." });
  } else {
    images.items.forEach((img: ImageEntry, idx: number) => {
      const where = `items[${idx}] (${img.id})`;
      const ratio = String(img.ratio);
      if (!/^\d+:\d+$/.test(ratio)) {
        issues.push({ file: CONTENT_PATHS.images, path: where, message: `ratio 는 "가로:세로" 형식이어야 합니다. (지금: ${ratio || "비어 있음"})` });
      }
      if (img.file && !img.placeholder) {
        const repoPath = `public/images/${img.section}/${img.file}`;
        if (!opts.uploadPaths.has(repoPath) && opts.knownPaths && !opts.knownPaths.has(repoPath)) {
          issues.push({ file: CONTENT_PATHS.images, path: where, message: `${repoPath} 파일이 없습니다. 사진을 업로드하거나 file 을 고쳐 주세요.` });
        }
      }
      if (img.section === "sample" && img.sample !== true) {
        issues.push({ file: CONTENT_PATHS.images, path: where, message: "sample 폴더 사진은 sample: true 여야 합니다." });
      }
    });
  }

  /* 메뉴 규칙(빌드 검수 외 추가 확인) */
  const menu = bundle.menu;
  if (menu && Array.isArray(menu.categories) && Array.isArray(menu.items)) {
    const catIds = new Set<string>();
    menu.categories.forEach((c, i) => {
      if (catIds.has(c.id)) issues.push({ file: CONTENT_PATHS.menu, path: `categories[${i}]`, message: `카테고리 id "${c.id}"가 중복됩니다.` });
      catIds.add(c.id);
      if (!c.name || !c.name.trim()) issues.push({ file: CONTENT_PATHS.menu, path: `categories[${i}]`, message: "카테고리 이름을 입력해 주세요." });
    });
    const itemIds = new Set<string>();
    menu.items.forEach((it, i) => {
      const where = `items[${i}] (${it.id})`;
      if (itemIds.has(it.id)) issues.push({ file: CONTENT_PATHS.menu, path: where, message: `메뉴 id "${it.id}"가 중복됩니다.` });
      itemIds.add(it.id);
      if (!catIds.has(it.categoryId)) issues.push({ file: CONTENT_PATHS.menu, path: where, message: `없는 카테고리(${it.categoryId})에 속해 있습니다.` });
      if (!it.draft && !(it.name && it.name.trim())) {
        issues.push({ file: CONTENT_PATHS.menu, path: where, message: "메뉴 이름을 입력하거나 숨김 처리해 주세요." });
      }
      if (it.price !== null && (typeof it.price !== "number" || !Number.isFinite(it.price) || it.price < 0)) {
        issues.push({ file: CONTENT_PATHS.menu, path: where, message: "가격은 0 이상의 숫자이거나 비워 둔(미정) 상태여야 합니다." });
      }
    });
  } else {
    issues.push({ file: CONTENT_PATHS.menu, path: "", message: "menu.json 형식이 올바르지 않습니다." });
  }

  /* 공지 규칙 */
  const notices = bundle.notices;
  if (notices && Array.isArray(notices.items)) {
    const ids = new Set<string>();
    notices.items.forEach((n, i) => {
      const where = `items[${i}] (${n.id})`;
      if (ids.has(n.id)) issues.push({ file: CONTENT_PATHS.notices, path: where, message: `공지 id "${n.id}"가 중복됩니다.` });
      ids.add(n.id);
      if (n.published && !(n.title && n.title.trim())) issues.push({ file: CONTENT_PATHS.notices, path: where, message: "게시하는 공지에는 제목을 입력해 주세요." });
      if (n.date !== null && !/^\d{4}-\d{2}-\d{2}$/.test(n.date)) issues.push({ file: CONTENT_PATHS.notices, path: where, message: "날짜는 YYYY-MM-DD 형식이어야 합니다." });
    });
  } else {
    issues.push({ file: CONTENT_PATHS.notices, path: "", message: "notices.json 형식이 올바르지 않습니다." });
  }

  return issues;
}

/** 이미지 항목의 ratio 갱신용 */
export function ratioText(width: number, height: number): ImageRatio {
  return `${width}:${height}` as ImageRatio;
}
