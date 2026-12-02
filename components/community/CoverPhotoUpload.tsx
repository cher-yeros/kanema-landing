"use client";

import { CoverPhotoCropModal } from "@/components/community/CoverPhotoCropModal";
import {
  COVER_ASPECT_HINT,
  COVER_ASPECT_LABEL,
} from "@/lib/cover-aspect";
import { cropImageToCoverFile } from "@/lib/crop-image";
import {
  communityCoverUploadUrl,
  resolveCanmaMediaUrl,
} from "@/lib/graphql-env";
import { useEffect, useId, useRef, useState } from "react";
import type { Area } from "react-easy-crop";

type CoverPhotoUploadProps = {
  value: string | null;
  onChange: (url: string | null) => void;
  disabled?: boolean;
  error?: string | null;
};

const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

function displayCoverUrl(url: string | null | undefined): string | null {
  if (!url?.trim()) return null;
  if (url.startsWith("blob:")) return url;
  return resolveCanmaMediaUrl(url) || url;
}

export function CoverPhotoUpload({
  value,
  onChange,
  disabled = false,
  error,
}: CoverPhotoUploadProps) {
  const inputId = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(displayCoverUrl(value));
  const [cropSource, setCropSource] = useState<string | null>(null);
  const [pendingFile, setPendingFile] = useState<File | null>(null);

  useEffect(() => {
    setPreview(displayCoverUrl(value));
  }, [value]);

  const displayError = error ?? uploadError;

  function resetCrop() {
    if (cropSource?.startsWith("blob:")) URL.revokeObjectURL(cropSource);
    setCropSource(null);
    setPendingFile(null);
    if (fileRef.current) fileRef.current.value = "";
  }

  async function uploadFile(file: File) {
    const localPreview = URL.createObjectURL(file);
    setPreview(localPreview);
    setUploading(true);
    setUploadError(null);

    try {
      const buildFormData = () => {
        const fd = new FormData();
        fd.set("file", file);
        return fd;
      };

      let res: Response;
      try {
        res = await fetch(communityCoverUploadUrl(), {
          method: "POST",
          body: buildFormData(),
        });
        if (res.status === 404 || res.status === 405) {
          res = await fetch("/api/community-join/cover", {
            method: "POST",
            body: buildFormData(),
          });
        }
      } catch {
        res = await fetch("/api/community-join/cover", {
          method: "POST",
          body: buildFormData(),
        });
      }

      const text = await res.text();
      let json: { url?: string; error?: string } = {};
      try {
        json = JSON.parse(text) as { url?: string; error?: string };
      } catch {
        /* ignore */
      }

      if (!res.ok || !json.url?.trim()) {
        throw new Error(json.error || `Upload failed (${res.status}).`);
      }

      onChange(json.url.trim());
      setPreview(displayCoverUrl(json.url.trim()));
    } catch (e) {
      setUploadError(e instanceof Error ? e.message : "Could not upload cover.");
      setPreview(displayCoverUrl(value));
    } finally {
      setUploading(false);
      if (localPreview.startsWith("blob:")) URL.revokeObjectURL(localPreview);
    }
  }

  function onFileSelected(file: File | null) {
    if (!file) return;
    setUploadError(null);
    if (file.size > MAX_IMAGE_BYTES) {
      setUploadError("File too large (max 8 MB).");
      if (fileRef.current) fileRef.current.value = "";
      return;
    }
    const localPreview = URL.createObjectURL(file);
    setPendingFile(file);
    setCropSource(localPreview);
  }

  async function onCropConfirm(area: Area) {
    if (!pendingFile || !cropSource) return;
    setUploading(true);
    setUploadError(null);
    try {
      const cropped = await cropImageToCoverFile(cropSource, area, pendingFile);
      if (cropped.size > MAX_IMAGE_BYTES) {
        throw new Error("Cropped cover is too large (max 8 MB).");
      }
      resetCrop();
      await uploadFile(cropped);
    } catch (e) {
      setUploading(false);
      setUploadError(e instanceof Error ? e.message : "Could not crop cover.");
      resetCrop();
    }
  }

  return (
    <div className="cover-photo-upload">
      <div
        className="cover-photo-upload__preview overflow-hidden border bg-light"
        style={{
          position: "relative",
          aspectRatio: "16 / 6",
          borderRadius: 12,
        }}
      >
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={preview}
            alt=""
            className="w-100 h-100"
            style={{ objectFit: "cover", display: "block" }}
          />
        ) : (
          <div
            className="d-flex flex-column align-items-center justify-content-center gap-1 text-secondary h-100"
            style={{ minHeight: 120 }}
          >
            <i className="bi bi-image" aria-hidden style={{ fontSize: "1.5rem" }} />
            <span className="small">Wide cover · {COVER_ASPECT_LABEL}</span>
          </div>
        )}
        {uploading ? (
          <div
            className="d-flex align-items-center justify-content-center"
            style={{
              position: "absolute",
              inset: 0,
              background: "rgba(0,0,0,0.35)",
            }}
          >
            <span className="spinner-border spinner-border-sm text-light" role="status" />
          </div>
        ) : null}
      </div>
      <div className="d-flex flex-wrap gap-2 mt-2">
        <label
          htmlFor={inputId}
          className={`btn btn-sm mb-0 ${disabled || uploading ? "btn-secondary disabled" : "btn-outline-secondary"}`}
        >
          {preview ? "Change cover" : "Upload cover"}
        </label>
        <input
          id={inputId}
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="visually-hidden"
          disabled={disabled || uploading}
          onChange={(e) => onFileSelected(e.target.files?.[0] ?? null)}
        />
        {preview ? (
          <button
            type="button"
            className="btn btn-sm btn-outline-danger"
            disabled={disabled || uploading}
            onClick={() => {
              onChange(null);
              setPreview(null);
              setUploadError(null);
            }}
          >
            Remove
          </button>
        ) : null}
      </div>
      <p className="small text-secondary mb-0 mt-2">
        Forced crop to <strong>{COVER_ASPECT_LABEL}</strong> · {COVER_ASPECT_HINT} ·
        max 8 MB
      </p>
      {displayError ? (
        <div className="invalid-feedback d-block">{displayError}</div>
      ) : null}

      <CoverPhotoCropModal
        open={Boolean(cropSource && pendingFile)}
        imageSrc={cropSource ?? ""}
        loading={uploading}
        onCancel={resetCrop}
        onConfirm={(area) => void onCropConfirm(area)}
      />
    </div>
  );
}
