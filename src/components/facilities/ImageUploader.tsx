"use client";

import { useCallback, useState } from "react";
import Image from "next/image";
import { useDropzone } from "react-dropzone";
import toast from "react-hot-toast";
import { MdCloudUpload, MdClose, MdStar } from "react-icons/md";
import { deleteUploadedImage, uploadImages } from "@/lib/uploads";

type ImageUploaderProps = {
  coverUrl: string;
  galleryUrls: string[];
  onChange: (next: { coverUrl: string; galleryUrls: string[] }) => void;
  maxGallery?: number;
  disabled?: boolean;
};

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_FILES_PER_REQUEST = 6;

const isManagedUrl = (url: string) =>
  url.includes("/sportnest/facilities/") ||
  url.includes("/sportnest%2Ffacilities%2F");

const publicIdFromUrl = (url: string): string | null => {
  try {
    const u = new URL(url);
    const marker = "/upload/";
    const idx = u.pathname.indexOf(marker);
    if (idx === -1) return null;
    let tail = u.pathname.slice(idx + marker.length);
    tail = tail.replace(/^v\d+\//, "");
    return tail.replace(/\.[^./]+$/, "");
  } catch {
    return null;
  }
};

export function ImageUploader({
  coverUrl,
  galleryUrls,
  onChange,
  maxGallery = 5,
  disabled = false,
}: ImageUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [pendingPreviews, setPendingPreviews] = useState<
    Array<{ localUrl: string }>
  >([]);

  const totalGallery = galleryUrls.length;
  const canAddGallery = totalGallery < maxGallery;
  const canAddCover = !coverUrl;

  const handleUpload = useCallback(
    async (files: File[]) => {
      if (files.length === 0) return;

      const localPreviews = files.map((f) => ({
        localUrl: URL.createObjectURL(f),
      }));
      setPendingPreviews(localPreviews);
      setUploading(true);

      try {
        const uploaded = await uploadImages(files);

        if (!coverUrl && uploaded.length > 0) {
          const cover = uploaded[0];
          const remaining = uploaded.slice(1).map((u) => u.url);
          const nextGallery = [...galleryUrls, ...remaining].slice(
            0,
            maxGallery,
          );
          onChange({ coverUrl: cover.url, galleryUrls: nextGallery });
          const acceptedExtra = nextGallery.length - galleryUrls.length;
          uploaded
            .slice(1 + acceptedExtra)
            .forEach((u) => void deleteUploadedImage(u.public_id));
        } else {
          const room = maxGallery - galleryUrls.length;
          const accepted = uploaded.slice(0, room);
          const rejected = uploaded.slice(room);
          const nextGallery = [...galleryUrls, ...accepted.map((u) => u.url)];
          onChange({ coverUrl, galleryUrls: nextGallery });
          rejected.forEach((u) => void deleteUploadedImage(u.public_id));
          if (rejected.length > 0) {
            toast(
              `Only ${maxGallery} gallery images allowed — extras dropped.`,
            );
          }
        }

        toast.success(
          uploaded.length === 1
            ? "Image uploaded."
            : `${uploaded.length} images uploaded.`,
        );
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : "Upload failed. Try again.",
        );
      } finally {
        localPreviews.forEach((p) => URL.revokeObjectURL(p.localUrl));
        setPendingPreviews([]);
        setUploading(false);
      }
    },
    [coverUrl, galleryUrls, maxGallery, onChange],
  );

  const onDrop = useCallback(
    (
      accepted: File[],
      rejections: import("react-dropzone").FileRejection[],
    ) => {
      if (rejections.length > 0) {
        const first = rejections[0]?.errors[0];
        toast.error(first?.message ?? "Some files were rejected.");
      }
      if (accepted.length > MAX_FILES_PER_REQUEST) {
        toast.error(`Upload at most ${MAX_FILES_PER_REQUEST} files at a time.`);
        return;
      }
      void handleUpload(accepted);
    },
    [handleUpload],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/jpeg": [".jpg", ".jpeg"],
      "image/png": [".png"],
      "image/webp": [".webp"],
      "image/avif": [".avif"],
    },
    maxSize: MAX_FILE_SIZE,
    maxFiles: MAX_FILES_PER_REQUEST,
    disabled: disabled || uploading,
    multiple: true,
  });

  const dropzoneVisible = canAddCover || canAddGallery;

  const handleRemoveCover = () => {
    const url = coverUrl;
    if (galleryUrls.length > 0) {
      const [first, ...rest] = galleryUrls;
      onChange({ coverUrl: first ?? "", galleryUrls: rest });
    } else {
      onChange({ coverUrl: "", galleryUrls });
    }
    if (url) {
      const pid = isManagedUrl(url) ? publicIdFromUrl(url) : null;
      if (pid) void deleteUploadedImage(pid);
    }
  };

  const handleRemoveGallery = (urlToRemove: string) => {
    onChange({
      coverUrl,
      galleryUrls: galleryUrls.filter((u) => u !== urlToRemove),
    });
    const pid = isManagedUrl(urlToRemove) ? publicIdFromUrl(urlToRemove) : null;
    if (pid) void deleteUploadedImage(pid);
  };

  const handlePromoteToCover = (url: string) => {
    const nextGallery = galleryUrls.filter((u) => u !== url);
    if (coverUrl) nextGallery.push(coverUrl);
    onChange({ coverUrl: url, galleryUrls: nextGallery });
  };

  return (
    <div className="space-y-3">
      {(coverUrl || galleryUrls.length > 0) && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {coverUrl && (
            <ImageTile
              url={coverUrl}
              label="Cover"
              isCover
              onRemove={handleRemoveCover}
            />
          )}
          {galleryUrls.map((url) => (
            <ImageTile
              key={url}
              url={url}
              label="Gallery"
              isCover={false}
              onRemove={() => handleRemoveGallery(url)}
              onPromote={coverUrl ? () => handlePromoteToCover(url) : undefined}
            />
          ))}
        </div>
      )}

      {pendingPreviews.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {pendingPreviews.map((p, i) => (
            <div
              key={i}
              className="relative aspect-16/10 overflow-hidden rounded-lg border-2 border-dashed border-primary/60 bg-base-200"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={p.localUrl}
                alt="Uploading preview"
                className="h-full w-full object-cover opacity-60"
              />
              <div className="absolute inset-0 flex items-center justify-center bg-base-100/40">
                <span className="loading loading-spinner loading-md text-primary" />
              </div>
            </div>
          ))}
        </div>
      )}

      {dropzoneVisible && (
        <div
          {...getRootProps()}
          className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-box border-2 border-dashed bg-base-200 px-4 py-8 text-center transition-colors ${
            isDragActive
              ? "border-primary bg-primary/5"
              : "border-base-300 hover:border-primary"
          } ${disabled || uploading ? "cursor-not-allowed opacity-60" : ""}`}
        >
          <input {...getInputProps()} />
          <MdCloudUpload className="h-8 w-8 text-primary" />
          <p className="text-sm font-medium">
            {isDragActive
              ? "Drop images here…"
              : canAddCover
                ? "Drop or click to add cover + gallery images"
                : `Drop or click to add gallery images (${totalGallery}/${maxGallery})`}
          </p>
          <p className="text-xs text-base-content/60">
            JPG, PNG, WEBP or AVIF — up to 5 MB each
          </p>
        </div>
      )}

      {!dropzoneVisible && (
        <p className="text-xs text-base-content/60">
          Maximum {maxGallery + 1} images reached. Remove one to add another.
        </p>
      )}
    </div>
  );
}

type ImageTileProps = {
  url: string;
  label: string;
  isCover: boolean;
  onRemove: () => void;
  onPromote?: () => void;
};

function ImageTile({
  url,
  label,
  isCover,
  onRemove,
  onPromote,
}: ImageTileProps) {
  return (
    <div className="group relative aspect-16/10 overflow-hidden rounded-lg border border-base-300 bg-base-200">
      <Image
        src={url}
        alt={label}
        fill
        sizes="(max-width: 640px) 50vw, 240px"
        className="object-cover"
      />

      <span
        className={`badge badge-xs absolute top-1.5 left-1.5 ${
          isCover ? "badge-primary" : "badge-ghost"
        }`}
      >
        {label}
      </span>

      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${label.toLowerCase()} image`}
        className="btn btn-circle btn-xs absolute top-1.5 right-1.5 border-0 bg-neutral/85 text-neutral-content opacity-90 hover:bg-error hover:opacity-100"
      >
        <MdClose className="h-3.5 w-3.5" />
      </button>

      {onPromote && (
        <button
          type="button"
          onClick={onPromote}
          aria-label="Set as cover"
          className="btn btn-xs absolute right-1.5 bottom-1.5 gap-1 border-0 bg-base-100/85 text-base-content opacity-0 group-hover:opacity-100"
        >
          <MdStar className="h-3.5 w-3.5" />
          Make cover
        </button>
      )}
    </div>
  );
}
