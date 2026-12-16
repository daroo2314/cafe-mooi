"use client";

import { useState } from "react";
import { asset } from "@/lib/asset";
import type { ImageEntry, Images } from "@/lib/content/types";
import { imageExtension, isImageFile, ratioText, stripExtension, type PendingImage } from "./admin-lib";

type Props = {
  images: Images;
  onChange: (next: Images) => void;
  pending: Record<string, PendingImage>;
  onAddFile: (path: string, file: File) => Promise<{ width: number; height: number }>;
  onRemoveFile: (path: string) => void;
};

export function ImagesTab({ images, onChange, pending, onAddFile, onRemoveFile }: Props) {
  const [err, setErr] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const update = (id: string, patch: Partial<ImageEntry>) =>
    onChange({ ...images, items: images.items.map((img) => (img.id === id ? { ...img, ...patch } : img)) });

  async function upload(img: ImageEntry, file: File) {
    if (!isImageFile(file)) {
      setErr("이미지 파일만 업로드할 수 있습니다.");
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      setErr("사진은 20MB 이하로 올려 주세요.");
      return;
    }
    setErr(null);
    setBusyId(img.id);
    try {
      const ext = imageExtension(file);
      const base = img.file ? stripExtension(img.file) : img.id;
      const newFile = `${base}.${ext}`;
      const newPath = `public/images/${img.section}/${newFile}`;
      const oldPath = img.file ? `public/images/${img.section}/${img.file}` : null;
      const dims = await onAddFile(newPath, file);
      if (oldPath && oldPath !== newPath && pending[oldPath]) onRemoveFile(oldPath);
      const patch: Partial<ImageEntry> = {
        file: newFile,
        width: dims.width,
        height: dims.height,
        ratio: ratioText(dims.width, dims.height),
        placeholder: false,
      };
      if (img.section === "sample") patch.sample = true;
      update(img.id, patch);
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="adm-stack">
      <section className="adm-card">
        <h2 className="adm-section-title">사진 관리</h2>
        <p className="adm-hint">
          사진을 올리면 <code className="adm-code">public/images/&lt;section&gt;/&lt;file&gt;</code> 로 커밋되고, 브라우저에서 잰 픽셀 크기로 width·height·ratio 가 함께 갱신됩니다. 저장(커밋)하고 배포가 끝나야 사이트에 반영됩니다.
        </p>
        <p className="adm-hint">미리보기는 배포된 사이트 경로({asset("/images/")}) 기준이며, 업로드 대기 중인 사진은 이 브라우저에서만 먼저 보입니다.</p>
      </section>

      {err && <p className="adm-alert" data-kind="error" role="alert">{err}</p>}

      <div className="adm-img-grid">
        {images.items.map((img) => {
          const repoPath = img.file ? `public/images/${img.section}/${img.file}` : null;
          const pendingFile = repoPath ? pending[repoPath] : null;
          const preview = pendingFile
            ? pendingFile.previewUrl
            : !img.placeholder && img.file
              ? asset(`/images/${img.section}/${img.file}`)
              : null;
          return (
            <article className="adm-img-card" key={img.id}>
              <div className="adm-item-head">
                <div className="adm-row">
                  <strong className="adm-item-title">{img.id}</strong>
                  <span className="adm-id">{img.section}</span>
                </div>
                <div className="adm-row">
                  {img.section === "sample" && <span className="adm-pill" data-kind="info">샘플</span>}
                  {img.placeholder && <span className="adm-pill">빈 자리</span>}
                  {pendingFile && <span className="adm-pill" data-kind="warn">업로드 대기</span>}
                </div>
              </div>

              <div className="adm-img-preview">
                {preview ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={preview} alt={img.alt} />
                ) : (
                  <span className="adm-hint">사진 없음</span>
                )}
              </div>

              <p className="adm-img-meta">
                {img.file ? `${img.section}/${img.file}` : "파일 없음"} · {img.ratio}
                {img.width && img.height ? ` · ${img.width}×${img.height}px` : ""}
              </p>

              <label className="adm-field">
                <span className="adm-label">설명 (alt)</span>
                <input className="adm-input" value={img.alt} onChange={(e) => update(img.id, { alt: e.target.value })} />
              </label>

              <label className="adm-field">
                <span className="adm-label">메모 (note)</span>
                <input className="adm-input" value={img.note ?? ""} placeholder="관리용 메모 (화면에 나오지 않음)" onChange={(e) => update(img.id, { note: e.target.value })} />
              </label>

              <div className="adm-row">
                <label className="adm-btn-file">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      e.target.value = "";
                      if (f) void upload(img, f);
                    }}
                  />
                  {busyId === img.id ? "올리는 중…" : img.file ? "사진 교체" : "사진 업로드"}
                </label>
                <span className="adm-hint adm-hint-inline">
                  {img.file ? `새 파일명: ${stripExtension(img.file)}.확장자` : `새 파일명: ${img.id}.확장자`}
                </span>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
