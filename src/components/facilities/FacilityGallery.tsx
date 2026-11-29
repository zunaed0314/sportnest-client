"use client";

import { useState } from "react";
import Image from "next/image";
import { MdChevronLeft, MdChevronRight } from "react-icons/md";
import type { FacilityType } from "@/types/api";

type FacilityGalleryProps = {
  name: string;
  facilityType: FacilityType;
  coverImage: string;
  images?: string[];
};

export function FacilityGallery({
  name,
  facilityType,
  coverImage,
  images,
}: FacilityGalleryProps) {
  const gallery =
    images && images.length > 0
      ? Array.from(new Set([coverImage, ...images]))
      : [coverImage];

  const [activeIndex, setActiveIndex] = useState(0);
  const currentImage = gallery[activeIndex] ?? coverImage;
  const hasMultiple = gallery.length > 1;

  const handlePrev = () => {
    setActiveIndex((prev) => (prev === 0 ? gallery.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev === gallery.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className="space-y-3">
      {/* Main Image Frame */}
      <div className="relative aspect-16/9 w-full overflow-hidden rounded-box border border-base-300 bg-base-200">
        <Image
          src={currentImage}
          alt={`${name} — photo ${activeIndex + 1}`}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 66vw"
          className="object-cover"
        />

        <span className="badge badge-primary absolute top-4 left-4 font-semibold shadow">
          {facilityType}
        </span>

        {hasMultiple && (
          <>
            <span className="badge absolute top-4 right-4 border-0 bg-neutral/85 text-xs font-medium text-neutral-content">
              {activeIndex + 1} / {gallery.length}
            </span>

            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous photo"
              className="btn btn-circle btn-sm absolute top-1/2 left-3 -translate-y-1/2 border border-base-300 bg-base-100/90 text-base-content hover:bg-base-100"
            >
              <MdChevronLeft className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={handleNext}
              aria-label="Next photo"
              className="btn btn-circle btn-sm absolute top-1/2 right-3 -translate-y-1/2 border border-base-300 bg-base-100/90 text-base-content hover:bg-base-100"
            >
              <MdChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>

      {/* Thumbnail Strip */}
      {hasMultiple && (
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
          {gallery.map((imgUrl, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={`${imgUrl}-${idx}`}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`View photo ${idx + 1}`}
                className={`relative aspect-16/10 overflow-hidden rounded-lg border-2 bg-base-200 transition-opacity ${
                  isActive
                    ? "border-primary opacity-100"
                    : "border-base-300 opacity-70 hover:opacity-100"
                }`}
              >
                <Image
                  src={imgUrl}
                  alt={`${name} thumbnail ${idx + 1}`}
                  fill
                  sizes="140px"
                  className="object-cover"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
