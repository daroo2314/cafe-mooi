"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import type { FormEvent, KeyboardEvent as ReactKeyboardEvent } from "react";
import {
  ACTIONS_URL,
  BRANCH,
  CONTENT_KEYS,
  GhError,
  REPO_NAME,
  REPO_OWNER,
  TOKEN_KEY,
  TOKEN_SETTINGS_URL,
  commitToMain,
  describeError,
  fetchRepo,
  fetchRuns,
  fetchTreePaths,
  fileToDataUrl,
  isImageFile,
  loadContent,
  makePendingImage,
  measureImage,
  pickRun,
  validateBundle,
  type Baseline,
  type ContentBundle,
  type ContentKey,
  type FetchLike,
  type PendingImage,
  type RepoInfo,
  type ValidationIssue,
} from "./admin-lib";
import { MenuTab } from "./MenuTab";
import { NoticesTab } from "./NoticesTab";
import { HoursTab } from "./HoursTab";
import { SiteTab } from "./SiteTab";
import { ImagesTab } from "./ImagesTab";

const TAB_ORDER: ContentKey[] = ["menu", "notices", "hours", "site", "images"];
const TAB_LABELS: Record<ContentKey, string> = {
  menu: "메뉴",
  notices: "공지사항",
  hours: "영업시간·안내",
  site: "매장 정보",
  images: "사진 관리",
};

type DeployPhase = "idle" | "pending" | "running" | "success" | "failure" | "unavailable";
type DeployState = {
  phase: DeployPhase;
  sha?: string;
  commitUrl?: string;
  runUrl?: string;
  detail?: string;
};

const browserFetch: FetchLike = (input, init) => window.fetch(input, init);

export default function AdminPage() {
  const [booted, setBooted] = useState(false);
  const [prefill, setPrefill] = useState("");
  const [connecting, setConnecting] = useState(false);
  const [connError, setConnError] = useState<string | null>(null);

  const [token, setToken] = useState("");
  const [repoInfo, setRepoInfo] = useState<RepoInfo | null>(null);
  const [content, setContent] = useState<ContentBundle | null>(null);
  const [baseline, setBaseline] = useState<Baseline | null>(null);
  const [knownPaths, setKnownPaths] = useState<Set<string> | null>(null);

  const [tab, setTab] = useState<ContentKey>("menu");
  const [pendingFiles, setPendingFiles] = useState<Record<string, PendingImage>>({});
  const [commitMsg, setCommitMsg] = useState("");
  const [saving, setSaving] = useState(false);
  const [reloading, setReloading] = useState(false);
  const [flash, setFlash] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [deploy, setDeploy] = useState<DeployState>({ phase: "idle" });

  async function connect(raw: string, fromSaved = false) {
    const tk = raw.trim();
    if (!tk) {
      setConnError("토큰을 입력해 주세요.");
      return;
    }
    setConnecting(true);
    setConnError(null);
    try {
      const info = await fetchRepo(browserFetch, tk);
      const loaded = await loadContent(browserFetch, tk);
      let paths: Set<string> | null = null;
      try {
        paths = new Set(await fetchTreePaths(browserFetch, tk));
      } catch {
        paths = null;
      }
      try {
        localStorage.setItem(TOKEN_KEY, tk);
      } catch {
        /* 저장 차단 브라우저는 무시 */
      }
      setToken(tk);
      setRepoInfo(info);
      setContent(loaded.content);
      setBaseline(loaded.baseline);
      setKnownPaths(paths);
      setPendingFiles((prev) => {
        for (const f of Object.values(prev)) URL.revokeObjectURL(f.previewUrl);
        return {};
      });
      setCommitMsg("");
      setFlash(null);
      setDeploy({ phase: "idle" });
      setTab("menu");
    } catch (e) {
      if (fromSaved && e instanceof GhError && (e.status === 401 || e.status === 404)) {
        try {
          localStorage.removeItem(TOKEN_KEY);
        } catch {
          /* ignore */
        }
      }
      setConnError(describeError(e, "connect"));
    } finally {
      setConnecting(false);
    }
  }

  useEffect(() => {
    let saved = "";
    try {
      saved = localStorage.getItem(TOKEN_KEY) ?? "";
    } catch {
      saved = "";
    }
    setBooted(true);
    if (saved) {
      setPrefill(saved);
      void connect(saved, true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* 탭을 옮겨 다녀도 미리보기 object URL 정리 */
  const pendingRef = useRef(pendingFiles);
  pendingRef.current = pendingFiles;
  useEffect(
    () => () => {
      for (const f of Object.values(pendingRef.current)) URL.revokeObjectURL(f.previewUrl);
    },
    [],
  );

  const dirtyKeys = useMemo<ContentKey[]>(() => {
    if (!content || !baseline) return [];
    return CONTENT_KEYS.filter((k) => JSON.stringify(content[k]) !== baseline[k]);
  }, [content, baseline]);

  const referencedPaths = useMemo(() => {
    const s = new Set<string>();
    if (!content) return s;
    for (const it of content.menu.items) if (it.thumbnail) s.add(`public/images/${it.thumbnail}`);
    for (const img of content.images.items) if (img.file) s.add(`public/images/${img.section}/${img.file}`);
    return s;
  }, [content]);

  const uploadList = useMemo(() => Object.values(pendingFiles).filter((f) => referencedPaths.has(f.path)), [pendingFiles, referencedPaths]);
  const hasChanges = dirtyKeys.length > 0 || uploadList.length > 0;

  const issues = useMemo<ValidationIssue[]>(() => {
    if (!content) return [];
    return validateBundle(content, { uploadPaths: new Set(uploadList.map((u) => u.path)), knownPaths });
  }, [content, uploadList, knownPaths]);

  const autoMessage = useMemo(() => {
    const parts: string[] = dirtyKeys.map((k) => TAB_LABELS[k]);
    if (uploadList.length > 0) parts.push(`사진 ${uploadList.length}장`);
    return parts.length > 0 ? `관리자: ${parts.join(", ")} 수정` : "관리자: 콘텐츠 수정";
  }, [dirtyKeys, uploadList.length]);

  const addPendingFile = useCallback(async (path: string, file: File): Promise<{ width: number; height: number }> => {
    if (!isImageFile(file)) throw new Error("이미지 파일만 업로드할 수 있습니다.");
    if (file.size > 20 * 1024 * 1024) throw new Error("사진은 20MB 이하로 올려 주세요.");
    const dataUrl = await fileToDataUrl(file);
    const dims = await measureImage(dataUrl);
    if (!dims.width || !dims.height) throw new Error("이미지 크기를 읽지 못했습니다.");
    const pending = makePendingImage(path, file, dataUrl, dims);
    setPendingFiles((prev) => {
      const old = prev[path];
      if (old) URL.revokeObjectURL(old.previewUrl);
      return { ...prev, [path]: pending };
    });
    return dims;
  }, []);

  const removePendingFile = useCallback((path: string) => {
    setPendingFiles((prev) => {
      const old = prev[path];
      if (!old) return prev;
      URL.revokeObjectURL(old.previewUrl);
      const next = { ...prev };
      delete next[path];
      return next;
    });
  }, []);

  function disconnect() {
    if (hasChanges && !window.confirm("저장하지 않은 변경 사항이 있습니다. 토큰을 지우고 나갈까요?")) return;
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch {
      /* ignore */
    }
    setPendingFiles((prev) => {
      for (const f of Object.values(prev)) URL.revokeObjectURL(f.previewUrl);
      return {};
    });
    setToken("");
    setPrefill("");
    setRepoInfo(null);
    setContent(null);
    setBaseline(null);
    setKnownPaths(null);
    setConnError(null);
    setCommitMsg("");
    setFlash(null);
    setDeploy({ phase: "idle" });
  }

  async function handleSave() {
    if (!content || !baseline || !token || saving || !hasChanges) return;
    if (issues.length > 0) {
      setFlash({ kind: "error", text: `저장 전에 확인할 항목이 ${issues.length}개 있습니다. 아래 검증 결과를 먼저 해결해 주세요.` });
      return;
    }
    const snapshot = content;
    const dirtySnapshot = dirtyKeys;
    const uploadSnapshot = uploadList;
    const baseSnapshot = baseline;
    const message = (commitMsg.trim() || autoMessage).slice(0, 120);
    setSaving(true);
    setFlash(null);
    try {
      const contents: Partial<Record<ContentKey, string>> = {};
      for (const k of dirtySnapshot) contents[k] = JSON.stringify(snapshot[k], null, 2) + "\n";
      const res = await commitToMain(browserFetch, token, {
        contents,
        uploads: uploadSnapshot.map((u) => ({ path: u.path, base64: u.base64 })),
        message,
      });
      const nextBaseline: Baseline = { ...baseSnapshot };
      for (const k of dirtySnapshot) nextBaseline[k] = JSON.stringify(snapshot[k]);
      setBaseline(nextBaseline);
      const committedPaths = new Set(uploadSnapshot.map((u) => u.path));
      setPendingFiles((prev) => {
        const next = { ...prev };
        for (const [p, f] of Object.entries(prev)) {
          if (committedPaths.has(p)) {
            URL.revokeObjectURL(f.previewUrl);
            delete next[p];
          }
        }
        return next;
      });
      setCommitMsg("");
      setFlash({
        kind: "ok",
        text: `커밋 완료 (${res.commitSha.slice(0, 7)}) · ${res.changedPaths.length}개 파일을 main 에 올렸습니다. 배포 상태를 확인하고 있습니다.`,
      });
      setDeploy({ phase: "pending", sha: res.commitSha, commitUrl: res.commitUrl });
    } catch (e) {
      setFlash({ kind: "error", text: describeError(e, "commit") });
    } finally {
      setSaving(false);
    }
  }

  async function reloadContent() {
    if (!token || reloading) return;
    if (hasChanges && !window.confirm("저장하지 않은 변경 사항을 버리고 GitHub의 최신 내용을 다시 불러옵니다. 계속할까요?")) return;
    setReloading(true);
    setFlash(null);
    try {
      const loaded = await loadContent(browserFetch, token);
      let paths: Set<string> | null = null;
      try {
        paths = new Set(await fetchTreePaths(browserFetch, token));
      } catch {
        paths = null;
      }
      setPendingFiles((prev) => {
        for (const f of Object.values(prev)) URL.revokeObjectURL(f.previewUrl);
        return {};
      });
      setContent(loaded.content);
      setBaseline(loaded.baseline);
      setKnownPaths(paths);
      setFlash({ kind: "ok", text: "GitHub main 브랜치의 최신 내용을 불러왔습니다." });
    } catch (e) {
      setFlash({ kind: "error", text: describeError(e, "load") });
    } finally {
      setReloading(false);
    }
  }

  /* 커밋 직후 GitHub Actions 실행을 5초마다 확인 */
  useEffect(() => {
    const sha = deploy.sha;
    if (!token || !sha) return;
    if (deploy.phase === "success" || deploy.phase === "failure" || deploy.phase === "unavailable") return;
    const commitUrl = deploy.commitUrl;
    let cancelled = false;
    let timer: number | undefined;
    let attempts = 0;

    const tick = async () => {
      attempts += 1;
      try {
        const runs = await fetchRuns(browserFetch, token);
        if (cancelled) return;
        const run = pickRun(runs, sha);
        if (run) {
          if (run.status === "completed") {
            if (run.conclusion === "success") {
              setDeploy({ phase: "success", sha, commitUrl, runUrl: run.html_url });
            } else {
              setDeploy({ phase: "failure", sha, commitUrl, runUrl: run.html_url, detail: run.conclusion ?? "unknown" });
            }
            return;
          }
          if (deploy.phase !== "running") {
            setDeploy({ phase: "running", sha, commitUrl, runUrl: run.html_url, detail: run.status });
          }
        } else if (attempts >= 90) {
          setDeploy({ phase: "unavailable", sha, commitUrl, detail: "배포 실행을 확인하지 못했습니다. Actions 페이지에서 직접 확인해 주세요." });
          return;
        }
      } catch (e) {
        if (cancelled) return;
        if (e instanceof GhError && (e.status === 403 || e.status === 404)) {
          setDeploy({ phase: "unavailable", sha, commitUrl, detail: describeError(e, "runs") });
          return;
        }
        if (attempts >= 90) {
          setDeploy({ phase: "unavailable", sha, commitUrl, detail: "배포 상태를 확인하지 못했습니다. Actions 페이지에서 직접 확인해 주세요." });
          return;
        }
      }
      if (!cancelled) timer = window.setTimeout(() => void tick(), 5000);
    };

    void tick();
    return () => {
      cancelled = true;
      if (timer !== undefined) window.clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, deploy.sha, deploy.phase]);

  function onTabKeyDown(e: ReactKeyboardEvent<HTMLButtonElement>, idx: number) {
    let nextIdx = -1;
    if (e.key === "ArrowRight") nextIdx = (idx + 1) % TAB_ORDER.length;
    else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + TAB_ORDER.length) % TAB_ORDER.length;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = TAB_ORDER.length - 1;
    if (nextIdx < 0) return;
    e.preventDefault();
    const next = TAB_ORDER[nextIdx];
    setTab(next);
    document.getElementById(`adm-tab-${next}`)?.focus();
  }

  const tabDirty = (k: ContentKey) =>
    dirtyKeys.includes(k) ||
    (k === "images" && uploadList.length > 0) ||
    (k === "menu" && uploadList.some((u) => u.path.startsWith("public/images/menu/")));

  if (!booted) {
    return (
      <div className="adm-root">
        <div className="adm-wrap">
          <div className="adm-card adm-loading">관리자 페이지를 불러오는 중…</div>
        </div>
      </div>
    );
  }

  if (!token || !content || !baseline) {
    return <TokenGate initial={prefill} busy={connecting} error={connError} onConnect={(t) => void connect(t)} />;
  }

  return (
    <div className="adm-root">
      <div className="adm-wrap">
        <header className="adm-hero">
          <div>
            <p className="adm-eyebrow">cafe mooi · admin</p>
            <h1 className="adm-title">관리자 페이지</h1>
            <p className="adm-sub">
              수정한 내용은 <strong>main 브랜치에 하나의 커밋</strong>으로 올라가고 GitHub Pages로 자동 배포됩니다. 이 페이지는 검색엔진에 노출되지 않습니다(noindex).
            </p>
          </div>
          <div className="adm-card adm-account">
            <div className="adm-account-info">
              <span className="adm-pill" data-kind="ok">GitHub 연결됨</span>
              <span className="adm-repo">{REPO_OWNER}/{REPO_NAME} · {BRANCH}</span>
              {repoInfo?.permissions?.push === false && (
                <span className="adm-hint">이 토큰은 읽기 전용으로 보입니다. 저장(커밋)하려면 Contents: Read and write 권한이 필요합니다.</span>
              )}
            </div>
            <div className="adm-row">
              <button type="button" className="adm-ghost" onClick={() => void reloadContent()} disabled={reloading || saving}>
                {reloading ? "불러오는 중…" : "새로고침"}
              </button>
              <button type="button" className="adm-ghost adm-danger" onClick={disconnect} disabled={saving}>토큰 지우기</button>
            </div>
          </div>
        </header>

        <DeployBanner deploy={deploy} />

        <section className="adm-card adm-savebar" aria-label="저장">
          <div className="adm-savebar-row">
            <div className="adm-savebar-info">
              <span className="adm-label">변경 사항</span>
              <div className="adm-chips">
                {hasChanges ? (
                  <>
                    {dirtyKeys.map((k) => (
                      <span className="adm-chip" key={k}>{TAB_LABELS[k]}</span>
                    ))}
                    {uploadList.map((u) => (
                      <span className="adm-chip" key={u.path}>사진 · {u.path.replace("public/images/", "")}</span>
                    ))}
                  </>
                ) : (
                  <span className="adm-hint">아직 수정한 내용이 없습니다. 아래 탭에서 내용을 고치면 여기에 모입니다.</span>
                )}
              </div>
            </div>
            <button
              type="button"
              className="adm-primary"
              onClick={() => void handleSave()}
              disabled={!hasChanges || saving || issues.length > 0}
            >
              {saving ? "커밋하는 중…" : hasChanges ? `main에 커밋 · 배포 (${dirtyKeys.length + (uploadList.length > 0 ? 1 : 0)}건)` : "main에 커밋 · 배포"}
            </button>
          </div>
          <label className="adm-field">
            <span className="adm-label">커밋 메시지 (비워 두면 자동: {autoMessage})</span>
            <input
              className="adm-input"
              value={commitMsg}
              onChange={(e) => setCommitMsg(e.target.value)}
              placeholder={autoMessage}
              maxLength={120}
              disabled={saving}
            />
          </label>

          {hasChanges && issues.length > 0 && (
            <div className="adm-alert" data-kind="error" role="alert">
              <strong>저장 전에 확인할 항목 {issues.length}개</strong>
              <ul className="adm-issues">
                {issues.slice(0, 12).map((it, i) => (
                  <li key={`${it.file}-${it.path}-${i}`}>
                    <code className="adm-code">{it.file}{it.path ? ` · ${it.path}` : ""}</code> {it.message}
                  </li>
                ))}
                {issues.length > 12 && <li>… 외 {issues.length - 12}개</li>}
              </ul>
            </div>
          )}
          {flash && (
            <p className="adm-alert" data-kind={flash.kind} role={flash.kind === "error" ? "alert" : "status"}>{flash.text}</p>
          )}
        </section>

        <div className="adm-tabs" role="tablist" aria-label="관리 항목">
          {TAB_ORDER.map((k, idx) => (
            <button
              type="button"
              key={k}
              role="tab"
              id={`adm-tab-${k}`}
              aria-selected={tab === k}
              aria-controls="adm-panel"
              tabIndex={tab === k ? 0 : -1}
              className="adm-tab"
              onClick={() => setTab(k)}
              onKeyDown={(e) => onTabKeyDown(e, idx)}
            >
              {TAB_LABELS[k]}
              {tabDirty(k) && <span className="adm-dirty" role="img" aria-label="수정됨" />}
            </button>
          ))}
        </div>

        <div id="adm-panel" role="tabpanel" aria-labelledby={`adm-tab-${tab}`} className="adm-tabpanel">
          {tab === "menu" && (
            <MenuTab
              menu={content.menu}
              onChange={(m) => setContent({ ...content, menu: m })}
              pending={pendingFiles}
              onAddFile={addPendingFile}
              onRemoveFile={removePendingFile}
            />
          )}
          {tab === "notices" && (
            <NoticesTab notices={content.notices} onChange={(n) => setContent({ ...content, notices: n })} />
          )}
          {tab === "hours" && (
            <HoursTab hours={content.hours} onChange={(h) => setContent({ ...content, hours: h })} />
          )}
          {tab === "site" && (
            <SiteTab site={content.site} onChange={(s) => setContent({ ...content, site: s })} />
          )}
          {tab === "images" && (
            <ImagesTab
              images={content.images}
              onChange={(im) => setContent({ ...content, images: im })}
              pending={pendingFiles}
              onAddFile={addPendingFile}
              onRemoveFile={removePendingFile}
            />
          )}
        </div>
      </div>
    </div>
  );
}

function DeployBanner({ deploy }: { deploy: DeployState }) {
  if (deploy.phase === "idle") return null;
  let kind: "info" | "warn" | "ok" | "error" = "info";
  let title = "";
  let desc = "";
  if (deploy.phase === "pending") {
    kind = "info";
    title = "배포 대기 중…";
    desc = "GitHub Actions 실행을 기다리고 있습니다. 5초마다 자동으로 확인합니다.";
  } else if (deploy.phase === "running") {
    kind = "warn";
    title = "Deploy to GitHub Pages 진행 중…";
    desc = "빌드와 배포가 끝나면 화면이 자동으로 갱신됩니다.";
  } else if (deploy.phase === "success") {
    kind = "ok";
    title = "배포 완료 — 사이트에 반영되었습니다";
    desc = "GitHub Pages 배포가 성공적으로 끝났습니다. 잠시 뒤 사이트를 새로고침해 확인해 보세요.";
  } else if (deploy.phase === "failure") {
    kind = "error";
    title = "배포 실패";
    desc = `Actions 실행이 실패했습니다${deploy.detail ? ` (${deploy.detail})` : ""}. 로그를 확인해 주세요.`;
  } else {
    kind = "warn";
    title = "배포 상태를 확인할 수 없음";
    desc = deploy.detail ?? "Actions 페이지에서 직접 확인해 주세요.";
  }
  return (
    <div className="adm-deploy" data-kind={kind} role="status" aria-live="polite">
      <span className="adm-deploy-dot" aria-hidden="true" />
      <div className="adm-deploy-text">
        <strong>{title}</strong>
        <span className="adm-hint">{desc}</span>
      </div>
      <div className="adm-row">
        {deploy.commitUrl && (
          <a className="adm-link" href={deploy.commitUrl} target="_blank" rel="noreferrer">
            커밋 {deploy.sha?.slice(0, 7)}
          </a>
        )}
        <a className="adm-link" href={deploy.runUrl ?? ACTIONS_URL} target="_blank" rel="noreferrer">Actions에서 보기 ↗</a>
      </div>
    </div>
  );
}

function TokenGate({
  initial,
  busy,
  error,
  onConnect,
}: {
  initial: string;
  busy: boolean;
  error: string | null;
  onConnect: (token: string) => void;
}) {
  const [value, setValue] = useState(initial);
  const [show, setShow] = useState(false);
  const inputId = useId();

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!busy) onConnect(value);
  }

  return (
    <div className="adm-root">
      <div className="adm-wrap">
        <div className="adm-card adm-gate">
          <p className="adm-eyebrow">cafe mooi · admin</p>
          <h1 className="adm-title">관리자 페이지</h1>
          <p className="adm-sub">
            GitHub에 연결하면 <strong>메뉴 · 공지사항 · 영업시간·안내 · 매장 정보 · 사진 관리</strong>를 이 화면에서 고쳐 main 브랜치에 한 번에 커밋할 수 있습니다.
          </p>

          <form onSubmit={submit} className="adm-gate-form">
            <label className="adm-label" htmlFor={inputId}>Fine-grained Personal Access Token</label>
            <div className="adm-token-row">
              <input
                id={inputId}
                className="adm-input"
                type={show ? "text" : "password"}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="github_pat_…"
                autoComplete="off"
                spellCheck={false}
                disabled={busy}
              />
              <button type="button" className="adm-ghost" onClick={() => setShow((v) => !v)} aria-pressed={show} disabled={busy}>
                {show ? "숨기기" : "표시"}
              </button>
            </div>
            {error && <p className="adm-alert" data-kind="error" role="alert">{error}</p>}
            <div className="adm-row">
              <button type="submit" className="adm-primary" disabled={busy || !value.trim()}>
                {busy ? "연결하는 중…" : "연결하고 불러오기"}
              </button>
              <span className="adm-hint adm-hint-inline">토큰은 이 브라우저에만 저장됩니다.</span>
            </div>
          </form>

          <div className="adm-guide">
            <h2 className="adm-section-title">토큰 만들기 (최소 권한)</h2>
            <ol className="adm-steps">
              <li>GitHub 프로필 → Settings → Developer settings → <strong>Personal access tokens → Fine-grained tokens</strong> → Generate new token.</li>
              <li><strong>Repository access</strong>: Only select repositories → <code className="adm-code">daroo2314/cafe-mooi</code> 하나만 선택.</li>
              <li><strong>Repository permissions</strong>: <code className="adm-code">Contents: Read and write</code> 하나만 꼭 필요합니다. 배포 진행 상태 표시까지 보려면 <code className="adm-code">Actions: Read-only</code>를 함께 고르세요(선택).</li>
              <li>만든 토큰(<code className="adm-code">github_pat_…</code>)을 위 칸에 붙여 넣고 연결합니다.</li>
            </ol>
            <p className="adm-hint">
              토큰은 이 브라우저의 localStorage(<code className="adm-code">mooi-admin-gh-token</code>)에만 저장되고 GitHub API(api.github.com)에만 전송됩니다. 공용 기기에서는 쓰지 말고, 다 쓰면 &lsquo;토큰 지우기&rsquo;로 삭제하세요.
            </p>
            <p className="adm-guide-link">
              <a className="adm-link" href={TOKEN_SETTINGS_URL} target="_blank" rel="noreferrer">GitHub에서 토큰 만들기 ↗</a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
