"use client";

import { usePhotoUrl } from "@/lib/photos";

interface PhotoThumbProps {
  path: string;
  size?: number;
  rounded?: string;
  mode?: "square" | "contain";
  imgClassName?: string;
  onOpen?: (url: string) => void;
}

export default function PhotoThumb({
  path,
  size = 48,
  rounded = "rounded-[8px]",
  mode = "square",
  imgClassName = "",
  onOpen,
}: PhotoThumbProps) {
  const { url, loading, failed, retry, handleImageError } = usePhotoUrl(path);

  if (mode === "contain") {
    if (loading) {
      return (
        <div
          className={`h-[200px] w-full animate-pulse border border-[#E5E7EB] bg-[#EEF2FF] ${rounded}`}
        />
      );
    }

    if (failed || !url) {
      return (
        <div
          className={`flex min-h-[96px] w-full flex-col items-center justify-center gap-1 border border-[#E5E7EB] bg-[#F8F7FF] p-4 text-center ${rounded}`}
        >
          <p className="text-xs text-[#6B7280]">Photo unavailable</p>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              retry();
            }}
            className="min-h-[36px] cursor-pointer px-2 text-xs font-semibold text-[#4338CA] hover:text-[#3730A3]"
          >
            Retry
          </button>
        </div>
      );
    }

    if (onOpen) {
      return (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpen(url);
          }}
          aria-label="Open full photo"
          className={`block w-full cursor-pointer overflow-hidden border border-[#E5E7EB] bg-[#F8F7FF] ${rounded}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={url}
            alt="Photo of the mistake"
            loading="lazy"
            decoding="async"
            onError={handleImageError}
            className={`w-full object-contain ${imgClassName}`}
          />
        </button>
      );
    }

    return (
      <div
        className={`overflow-hidden border border-[#E5E7EB] bg-[#F8F7FF] ${rounded}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={url}
          alt="Photo of the mistake"
          loading="lazy"
          decoding="async"
          onError={handleImageError}
          className={`w-full object-contain ${imgClassName}`}
        />
      </div>
    );
  }

  const sizeStyle = { width: size, height: size };

  if (loading) {
    return (
      <div
        style={sizeStyle}
        className={`shrink-0 animate-pulse border border-[#E5E7EB] bg-[#EEF2FF] ${rounded}`}
      />
    );
  }

  if (failed || !url) {
    return (
      <div
        style={sizeStyle}
        className={`flex shrink-0 flex-col items-center justify-center border border-[#E5E7EB] bg-[#F8F7FF] p-1 text-center ${rounded}`}
      >
        <span className="text-[9px] leading-tight text-[#6B7280]">
          Photo unavailable
        </span>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            retry();
          }}
          className="cursor-pointer text-[10px] font-semibold text-[#4338CA] hover:text-[#3730A3]"
        >
          Retry
        </button>
      </div>
    );
  }

  if (onOpen) {
    return (
      <button
        type="button"
        style={sizeStyle}
        onClick={(e) => {
          e.stopPropagation();
          onOpen(url);
        }}
        aria-label="Open full photo"
        className={`shrink-0 cursor-pointer overflow-hidden border border-[#E5E7EB] bg-[#F8F7FF] ${rounded}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={url}
          alt="Photo of the mistake"
          loading="lazy"
          decoding="async"
          onError={handleImageError}
          className={`h-full w-full object-cover ${imgClassName}`}
        />
      </button>
    );
  }

  return (
    <div
      style={sizeStyle}
      className={`shrink-0 overflow-hidden border border-[#E5E7EB] bg-[#F8F7FF] ${rounded}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={url}
        alt="Photo of the mistake"
        loading="lazy"
        decoding="async"
        onError={handleImageError}
        className={`h-full w-full object-cover ${imgClassName}`}
      />
    </div>
  );
}
