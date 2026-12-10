"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export const PHOTO_BUCKET = "mistake-photos";

const MAX_INPUT_BYTES = 15 * 1024 * 1024;
const MAX_OUTPUT_BYTES = 1.8 * 1024 * 1024;
const SIGNED_URL_TTL_SECONDS = 3600;
const REFRESH_BUFFER_MS = 5 * 60 * 1000;

interface CachedUrl {
  url: string;
  expiresAt: number;
}

const signedUrlCache = new Map<string, CachedUrl>();
const inFlightUrlRequests = new Map<string, Promise<string>>();

interface DecodedImage {
  width: number;
  height: number;
  drawToCanvas: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
  cleanup: () => void;
}

async function decodeImage(file: File): Promise<DecodedImage> {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file, {
        imageOrientation: "from-image",
      });
      return {
        width: bitmap.width,
        height: bitmap.height,
        drawToCanvas: (ctx, w, h) => ctx.drawImage(bitmap, 0, 0, w, h),
        cleanup: () => bitmap.close(),
      };
    } catch {
      // Fallback to HTMLImageElement below
    }
  }

  return new Promise<DecodedImage>((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      resolve({
        width: img.naturalWidth || img.width,
        height: img.naturalHeight || img.height,
        drawToCanvas: (ctx, w, h) => ctx.drawImage(img, 0, 0, w, h),
        cleanup: () => URL.revokeObjectURL(objectUrl),
      });
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(
        new Error(
          "This photo type is not supported. Please try a JPEG or PNG photo.",
        ),
      );
    };

    img.src = objectUrl;
  });
}

async function exportCanvasJpeg(
  decoded: DecodedImage,
  maxSide: number,
  quality: number,
): Promise<Blob> {
  const longest = Math.max(decoded.width, decoded.height);
  const scale = longest > maxSide ? maxSide / longest : 1;
  const targetWidth = Math.max(1, Math.round(decoded.width * scale));
  const targetHeight = Math.max(1, Math.round(decoded.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error(
      "This photo type is not supported. Please try a JPEG or PNG photo.",
    );
  }

  // Re-drawing onto a fresh canvas strips hidden EXIF/location metadata.
  decoded.drawToCanvas(ctx, targetWidth, targetHeight);

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(
            new Error(
              "This photo type is not supported. Please try a JPEG or PNG photo.",
            ),
          );
          return;
        }
        resolve(blob);
      },
      "image/jpeg",
      quality,
    );
  });
}

export async function compressImage(file: File): Promise<Blob> {
  if (file.size > MAX_INPUT_BYTES) {
    throw new Error("Please choose a photo smaller than 15 MB.");
  }

  let decoded: DecodedImage;
  try {
    decoded = await decodeImage(file);
  } catch {
    throw new Error(
      "This photo type is not supported. Please try a JPEG or PNG photo.",
    );
  }

  try {
    let blob = await exportCanvasJpeg(decoded, 1600, 0.8);
    if (blob.size > MAX_OUTPUT_BYTES) {
      blob = await exportCanvasJpeg(decoded, 1280, 0.6);
    }
    if (blob.size > MAX_OUTPUT_BYTES) {
      throw new Error("This photo is too large. Please choose a smaller one.");
    }
    return blob;
  } finally {
    decoded.cleanup();
  }
}

export async function uploadPhoto(userId: string, blob: Blob): Promise<string> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) {
    throw new Error("Storage unavailable.");
  }

  const path = `${userId}/${crypto.randomUUID()}.jpg`;
  const { error } = await supabase.storage
    .from(PHOTO_BUCKET)
    .upload(path, blob, {
      contentType: "image/jpeg",
      upsert: false,
    });

  if (error) {
    throw error;
  }

  return path;
}

export async function removePhotos(paths: string[]): Promise<boolean> {
  const validPaths = paths.filter((p) => Boolean(p));
  if (validPaths.length === 0) return true;

  const supabase = getSupabaseBrowserClient();
  if (!supabase) return false;

  let allSucceeded = true;

  for (let i = 0; i < validPaths.length; i += 100) {
    const batch = validPaths.slice(i, i + 100);
    try {
      const { error } = await supabase.storage
        .from(PHOTO_BUCKET)
        .remove(batch);
      if (error) {
        allSucceeded = false;
      } else {
        for (const removedPath of batch) {
          signedUrlCache.delete(removedPath);
        }
      }
    } catch {
      allSucceeded = false;
    }
  }

  return allSucceeded;
}

export async function getPhotoUrl(
  path: string,
  forceRefresh = false,
): Promise<string> {
  if (!forceRefresh) {
    const cached = signedUrlCache.get(path);
    if (cached && Date.now() < cached.expiresAt - REFRESH_BUFFER_MS) {
      return cached.url;
    }

    const existingFlight = inFlightUrlRequests.get(path);
    if (existingFlight) {
      return existingFlight;
    }
  } else {
    signedUrlCache.delete(path);
  }

  const supabase = getSupabaseBrowserClient();
  if (!supabase) {
    throw new Error("Storage unavailable.");
  }

  const requestPromise = (async () => {
    const { data, error } = await supabase.storage
      .from(PHOTO_BUCKET)
      .createSignedUrl(path, SIGNED_URL_TTL_SECONDS);

    if (error || !data?.signedUrl) {
      throw new Error("Could not load photo.");
    }

    signedUrlCache.set(path, {
      url: data.signedUrl,
      expiresAt: Date.now() + SIGNED_URL_TTL_SECONDS * 1000,
    });

    return data.signedUrl;
  })();

  inFlightUrlRequests.set(path, requestPromise);

  try {
    return await requestPromise;
  } finally {
    inFlightUrlRequests.delete(path);
  }
}

export function usePhotoUrl(path: string | null | undefined) {
  const [url, setUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(Boolean(path));
  const [failed, setFailed] = useState(false);

  const autoRefreshedRef = useRef(false);
  const requestGenRef = useRef(0);

  const loadUrl = useCallback(
    async (forceRefresh: boolean) => {
      if (!path) {
        setUrl(null);
        setLoading(false);
        setFailed(false);
        return;
      }

      const gen = ++requestGenRef.current;
      setLoading(true);
      setFailed(false);

      try {
        const signed = await getPhotoUrl(path, forceRefresh);
        if (requestGenRef.current !== gen) return;
        setUrl(signed);
        setLoading(false);
      } catch {
        if (requestGenRef.current !== gen) return;
        setUrl(null);
        setLoading(false);
        setFailed(true);
      }
    },
    [path],
  );

  useEffect(() => {
    autoRefreshedRef.current = false;
    void loadUrl(false);
    return () => {
      requestGenRef.current += 1;
    };
  }, [loadUrl]);

  const retry = useCallback(() => {
    autoRefreshedRef.current = false;
    void loadUrl(true);
  }, [loadUrl]);

  const handleImageError = useCallback(() => {
    if (!autoRefreshedRef.current) {
      autoRefreshedRef.current = true;
      void loadUrl(true);
      return;
    }
    setUrl(null);
    setFailed(true);
  }, [loadUrl]);

  return { url, loading, failed, retry, handleImageError };
}
