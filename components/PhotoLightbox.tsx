"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";

interface PhotoLightboxProps {
  url: string | null;
  onClose: () => void;
}

export default function PhotoLightbox({ url, onClose }: PhotoLightboxProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef(false);

  const isOpen = url !== null;

  useEffect(() => {
    if (isOpen) {
      wasOpenRef.current = true;
      previousFocusRef.current =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;

      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";

      const frame = requestAnimationFrame(() => {
        closeButtonRef.current?.focus();
      });

      return () => {
        cancelAnimationFrame(frame);
        document.body.style.overflow = prevOverflow;
      };
    }

    if (!wasOpenRef.current) return;
    wasOpenRef.current = false;

    const prev = previousFocusRef.current;
    previousFocusRef.current = null;
    if (prev && document.contains(prev)) {
      prev.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!url) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mistake photo"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
    >
      <button
        ref={closeButtonRef}
        type="button"
        onClick={onClose}
        aria-label="Close photo"
        style={{
          top: "max(16px, env(safe-area-inset-top))",
          right: "max(16px, env(safe-area-inset-right))",
        }}
        className="fixed z-10 flex h-12 w-12 cursor-pointer items-center justify-center rounded-full bg-[#1E1B4B]/70 text-[#FFFFFF] transition-colors hover:bg-[#1E1B4B]"
      >
        <X className="h-6 w-6" aria-hidden="true" />
      </button>

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={url}
        alt="Photo of the mistake"
        className="max-h-full max-w-full rounded-[12px] object-contain"
      />
    </div>
  );
}
