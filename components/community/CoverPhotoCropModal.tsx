"use client";

import "react-easy-crop/react-easy-crop.css";
import "./square-photo-crop-modal.css";
import { useCallback, useEffect, useState } from "react";
import Cropper, { type Area } from "react-easy-crop";
import { createPortal } from "react-dom";

import {
  COVER_ASPECT_HINT,
  COVER_ASPECT_LABEL,
  COVER_ASPECT_RATIO,
} from "@/lib/cover-aspect";

type CoverPhotoCropModalProps = {
  open: boolean;
  imageSrc: string;
  loading?: boolean;
  onCancel: () => void;
  onConfirm: (croppedAreaPixels: Area) => void;
};

export function CoverPhotoCropModal({
  open,
  imageSrc,
  loading = false,
  onCancel,
  onConfirm,
}: CoverPhotoCropModalProps) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);

  useEffect(() => {
    if (!open) return;
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setCroppedAreaPixels(null);
  }, [open, imageSrc]);

  const onCropComplete = useCallback((_area: Area, pixels: Area) => {
    setCroppedAreaPixels(pixels);
  }, []);

  if (!open) return null;
  if (typeof document === "undefined") return null;

  return createPortal(
    <>
      <div
        className="modal-backdrop fade show square-photo-crop-dialog__backdrop"
        onClick={loading ? undefined : onCancel}
        aria-hidden
      />
      <div
        className="modal fade show d-block square-photo-crop-dialog"
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="coverPhotoCropTitle"
      >
        <div className="modal-dialog modal-dialog-centered modal-lg">
          <div className="modal-content shadow">
            <div className="modal-header border-0 pb-0">
              <h2 className="modal-title h5" id="coverPhotoCropTitle">
                Crop cover photo
              </h2>
              <button
                type="button"
                className="btn-close btn-close-white"
                aria-label="Close"
                onClick={onCancel}
                disabled={loading}
              />
            </div>
            <div className="modal-body pt-2">
              <p className="small text-muted mb-2">
                Drag to reposition and zoom to fill the frame. Covers are saved
                at a fixed <strong>{COVER_ASPECT_LABEL}</strong> ratio so they
                fit web profiles and the mobile app.
              </p>
              <p className="small mb-3">
                <span className="badge text-bg-secondary me-2">
                  {COVER_ASPECT_LABEL}
                </span>
                <span className="text-muted">{COVER_ASPECT_HINT}</span>
              </p>
              <div className="position-relative overflow-hidden square-photo-crop-dialog__crop-stage square-photo-crop-dialog__crop-stage--cover">
                <Cropper
                  image={imageSrc}
                  crop={crop}
                  zoom={zoom}
                  aspect={COVER_ASPECT_RATIO}
                  cropShape="rect"
                  showGrid
                  onCropChange={setCrop}
                  onZoomChange={setZoom}
                  onCropComplete={onCropComplete}
                />
              </div>
              <label
                htmlFor="cover-crop-zoom"
                className="form-label small mt-3 mb-1"
              >
                Zoom
              </label>
              <input
                id="cover-crop-zoom"
                type="range"
                className="form-range"
                min={1}
                max={3}
                step={0.05}
                value={zoom}
                disabled={loading}
                onChange={(e) => setZoom(Number(e.target.value))}
              />
            </div>
            <div className="modal-footer border-0 pt-0 gap-2">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={onCancel}
                disabled={loading}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-accent"
                disabled={loading || !croppedAreaPixels}
                onClick={() => {
                  if (croppedAreaPixels) onConfirm(croppedAreaPixels);
                }}
              >
                {loading ? "Uploading…" : "Use cover"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>,
    document.body,
  );
}
