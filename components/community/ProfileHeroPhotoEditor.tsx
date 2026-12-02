"use client";

import { CoverPhotoCropModal } from "@/components/community/CoverPhotoCropModal";
import { SquarePhotoCropModal } from "@/components/community/SquarePhotoCropModal";
import { AVATAR_ASPECT_HINT, AVATAR_ASPECT_LABEL } from "@/lib/avatar-aspect";
import { COVER_ASPECT_HINT, COVER_ASPECT_LABEL } from "@/lib/cover-aspect";
import { cropImageToCoverFile, cropImageToSquareFile } from "@/lib/crop-image";
import {
  communityAvatarUploadUrl,
  communityCoverUploadUrl,
  resolveCanmaMediaUrl,
} from "@/lib/graphql-env";
import { DEFAULT_AVATAR_SRC } from "@/lib/member-image";
import { useEffect, useId, useRef, useState } from "react";
import type { Area } from "react-easy-crop";

type ProfileHeroPhotoEditorProps = {
  coverUrl: string | null;
  avatarUrl: string | null;
  onCoverChange: (url: string | null) => void;
  onAvatarChange: (url: string | null) => void;
  coverDisabled?: boolean;
  avatarDisabled?: boolean;
  coverError?: string | null;
  avatarError?: string | null;
  coverHint?: string | null;
};

const MAX_AVATAR_BYTES = 5 * 1024 * 1024;
const MAX_COVER_BYTES = 8 * 1024 * 1024;

function displayMediaUrl(url: string | null | undefined): string | null {
  if (!url?.trim()) return null;
  if (url.startsWith("blob:")) return url;
  return resolveCanmaMediaUrl(url) || url;
}

async function postMultipart(
  primaryUrl: string,
  fallbackPath: string,
  file: File,
): Promise<{ url?: string; error?: string; status: number }> {
  const buildFormData = () => {
    const fd = new FormData();
    fd.set("file", file);
    return fd;
  };

  let res: Response;
  try {
    res = await fetch(primaryUrl, { method: "POST", body: buildFormData() });
    if (res.status === 404 || res.status === 405) {
      res = await fetch(fallbackPath, {
        method: "POST",
        body: buildFormData(),
      });
    }
  } catch {
    res = await fetch(fallbackPath, { method: "POST", body: buildFormData() });
  }

  const text = await res.text();
  let json: { url?: string; error?: string } = {};
  try {
    json = JSON.parse(text) as { url?: string; error?: string };
  } catch {
    /* ignore */
  }
  return { ...json, status: res.status };
}

export function ProfileHeroPhotoEditor({
  coverUrl,
  avatarUrl,
  onCoverChange,
  onAvatarChange,
  coverDisabled = false,
  avatarDisabled = false,
  coverError,
  avatarError,
  coverHint,
}: ProfileHeroPhotoEditorProps) {
  const coverInputId = useId();
  const avatarInputId = useId();
  const coverRef = useRef<HTMLInputElement>(null);
  const avatarRef = useRef<HTMLInputElement>(null);

  const [coverPreview, setCoverPreview] = useState(displayMediaUrl(coverUrl));
  const [avatarPreview, setAvatarPreview] = useState(
    displayMediaUrl(avatarUrl),
  );
  const [coverUploading, setCoverUploading] = useState(false);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [coverUploadError, setCoverUploadError] = useState<string | null>(null);
  const [avatarUploadError, setAvatarUploadError] = useState<string | null>(
    null,
  );
  const [avatarCropSource, setAvatarCropSource] = useState<string | null>(null);
  const [pendingAvatarFile, setPendingAvatarFile] = useState<File | null>(null);
  const [coverCropSource, setCoverCropSource] = useState<string | null>(null);
  const [pendingCoverFile, setPendingCoverFile] = useState<File | null>(null);

  useEffect(() => {
    setCoverPreview(displayMediaUrl(coverUrl));
  }, [coverUrl]);

  useEffect(() => {
    setAvatarPreview(displayMediaUrl(avatarUrl));
  }, [avatarUrl]);

  function resetCoverCrop() {
    if (coverCropSource?.startsWith("blob:")) {
      URL.revokeObjectURL(coverCropSource);
    }
    setCoverCropSource(null);
    setPendingCoverFile(null);
    if (coverRef.current) coverRef.current.value = "";
  }

  async function uploadCover(file: File) {
    const localPreview = URL.createObjectURL(file);
    setCoverPreview(localPreview);
    setCoverUploading(true);
    setCoverUploadError(null);
    try {
      const result = await postMultipart(
        communityCoverUploadUrl(),
        "/api/community-join/cover",
        file,
      );
      if (result.status >= 400 || !result.url?.trim()) {
        throw new Error(result.error || `Upload failed (${result.status}).`);
      }
      onCoverChange(result.url.trim());
      setCoverPreview(displayMediaUrl(result.url.trim()));
    } catch (e) {
      setCoverUploadError(
        e instanceof Error ? e.message : "Could not upload cover.",
      );
      setCoverPreview(displayMediaUrl(coverUrl));
    } finally {
      setCoverUploading(false);
      if (localPreview.startsWith("blob:")) URL.revokeObjectURL(localPreview);
    }
  }

  function onCoverFileSelected(file: File | null) {
    if (!file) return;
    setCoverUploadError(null);
    if (file.size > MAX_COVER_BYTES) {
      setCoverUploadError("File too large (max 8 MB).");
      if (coverRef.current) coverRef.current.value = "";
      return;
    }
    const localPreview = URL.createObjectURL(file);
    setPendingCoverFile(file);
    setCoverCropSource(localPreview);
  }

  async function onCoverCropConfirm(area: Area) {
    if (!pendingCoverFile || !coverCropSource) return;
    setCoverUploading(true);
    setCoverUploadError(null);
    try {
      const cropped = await cropImageToCoverFile(
        coverCropSource,
        area,
        pendingCoverFile,
      );
      if (cropped.size > MAX_COVER_BYTES) {
        throw new Error("Cropped cover is too large (max 8 MB).");
      }
      resetCoverCrop();
      await uploadCover(cropped);
    } catch (e) {
      setCoverUploading(false);
      setCoverUploadError(
        e instanceof Error ? e.message : "Could not crop cover.",
      );
      resetCoverCrop();
    }
  }

  async function uploadAvatar(file: File) {
    const localPreview = URL.createObjectURL(file);
    setAvatarPreview(localPreview);
    setAvatarUploading(true);
    setAvatarUploadError(null);
    try {
      const result = await postMultipart(
        communityAvatarUploadUrl(),
        "/api/community-join/avatar",
        file,
      );
      if (result.status >= 400 || !result.url?.trim()) {
        throw new Error(result.error || "Upload failed");
      }
      onAvatarChange(result.url.trim());
      setAvatarPreview(displayMediaUrl(result.url.trim()));
    } catch (e) {
      setAvatarUploadError(
        e instanceof Error ? e.message : "Could not upload photo.",
      );
      setAvatarPreview(displayMediaUrl(avatarUrl));
    } finally {
      setAvatarUploading(false);
      if (localPreview.startsWith("blob:")) URL.revokeObjectURL(localPreview);
    }
  }

  function onAvatarFileSelected(file: File | null) {
    if (!file) return;
    setAvatarUploadError(null);
    if (file.size > MAX_AVATAR_BYTES) {
      setAvatarUploadError("File too large (max 5 MB).");
      if (avatarRef.current) avatarRef.current.value = "";
      return;
    }
    const localPreview = URL.createObjectURL(file);
    setPendingAvatarFile(file);
    setAvatarCropSource(localPreview);
  }

  function resetAvatarCrop() {
    if (avatarCropSource?.startsWith("blob:")) {
      URL.revokeObjectURL(avatarCropSource);
    }
    setAvatarCropSource(null);
    setPendingAvatarFile(null);
    if (avatarRef.current) avatarRef.current.value = "";
  }

  async function onAvatarCropConfirm(area: Area) {
    if (!pendingAvatarFile || !avatarCropSource) return;
    setAvatarUploading(true);
    setAvatarUploadError(null);
    try {
      const cropped = await cropImageToSquareFile(
        avatarCropSource,
        area,
        pendingAvatarFile,
      );
      if (cropped.size > MAX_AVATAR_BYTES) {
        throw new Error(
          "Cropped image is too large (max 5 MB). Try zooming in.",
        );
      }
      resetAvatarCrop();
      await uploadAvatar(cropped);
    } catch (e) {
      setAvatarUploading(false);
      setAvatarUploadError(
        e instanceof Error ? e.message : "Could not crop photo.",
      );
      resetAvatarCrop();
    }
  }

  const shownCoverError = coverError ?? coverUploadError;
  const shownAvatarError = avatarError ?? avatarUploadError;
  const busy = coverUploading || avatarUploading;

  return (
    <div className="profile-hero-photo-editor">
      <div className="profile-hero-photo-editor__stage">
        <div className="profile-hero-photo-editor__cover">
          {coverPreview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={coverPreview} alt="" />
          ) : (
            <div className="profile-hero-photo-editor__cover-empty">
              <i className="bi bi-image" aria-hidden />
              <span>Add a cover photo</span>
            </div>
          )}
          {coverUploading ? (
            <div className="profile-hero-photo-editor__busy">
              <span className="spinner-border spinner-border-sm text-light" />
            </div>
          ) : null}
          <div className="profile-hero-photo-editor__cover-actions">
            <label
              htmlFor={coverInputId}
              className={`btn btn-sm btn-light mb-0${coverDisabled || busy ? " disabled" : ""}`}
            >
              <i className="bi bi-camera-fill me-1" aria-hidden />
              {coverPreview ? "Edit cover" : "Add cover"}
            </label>
            {coverPreview && !coverDisabled ? (
              <button
                type="button"
                className="btn btn-sm btn-light"
                disabled={busy}
                onClick={() => {
                  onCoverChange(null);
                  setCoverPreview(null);
                  setCoverUploadError(null);
                }}
              >
                Remove
              </button>
            ) : null}
          </div>
          <input
            id={coverInputId}
            ref={coverRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="visually-hidden"
            disabled={coverDisabled || busy}
            onChange={(e) => onCoverFileSelected(e.target.files?.[0] ?? null)}
          />
        </div>

        <div className="profile-hero-photo-editor__avatar-row">
          <label
            htmlFor={avatarInputId}
            className={`profile-hero-photo-editor__avatar-wrap${avatarDisabled || busy ? " is-disabled" : ""}`}
            title={avatarPreview ? "Change photo" : "Upload photo"}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={avatarPreview || DEFAULT_AVATAR_SRC}
              alt=""
              className="profile-hero-photo-editor__avatar"
            />
            {avatarUploading ? (
              <div className="profile-hero-photo-editor__avatar-busy">
                <span className="spinner-border spinner-border-sm text-light" />
              </div>
            ) : null}
            <span className="profile-hero-photo-editor__avatar-cam" aria-hidden>
              <i className="bi bi-camera-fill" />
            </span>
            <span className="visually-hidden">
              {avatarPreview ? "Change photo" : "Upload photo"}
            </span>
          </label>
          <input
            id={avatarInputId}
            ref={avatarRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="visually-hidden"
            disabled={avatarDisabled || busy}
            onChange={(e) => onAvatarFileSelected(e.target.files?.[0] ?? null)}
          />
        </div>
      </div>

      <p className="small text-secondary mb-0 mt-2">
        Cover cropped to <strong>{COVER_ASPECT_LABEL}</strong> · photo cropped
        to <strong>{AVATAR_ASPECT_LABEL}</strong> · cover max 8 MB · photo max 5
        MB.
      </p>
      <p className="small text-muted mb-0 mt-1">{COVER_ASPECT_HINT}</p>
      <p className="small text-muted mb-0 mt-1">{AVATAR_ASPECT_HINT}</p>
      {coverHint ? (
        <p className="small text-muted mt-1 mb-0">{coverHint}</p>
      ) : null}
      {shownCoverError ? (
        <div className="invalid-feedback d-block">{shownCoverError}</div>
      ) : null}
      {shownAvatarError ? (
        <div className="invalid-feedback d-block">{shownAvatarError}</div>
      ) : null}

      <CoverPhotoCropModal
        open={Boolean(coverCropSource && pendingCoverFile)}
        imageSrc={coverCropSource ?? ""}
        loading={coverUploading}
        onCancel={resetCoverCrop}
        onConfirm={(area) => void onCoverCropConfirm(area)}
      />
      <SquarePhotoCropModal
        open={Boolean(avatarCropSource && pendingAvatarFile)}
        imageSrc={avatarCropSource ?? ""}
        loading={avatarUploading}
        onCancel={resetAvatarCrop}
        onConfirm={(area) => void onAvatarCropConfirm(area)}
      />
    </div>
  );
}
