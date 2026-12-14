import { createHash, randomUUID } from "crypto";
import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";

export const MAX_PHOTO_BYTES = 4 * 1024 * 1024; // 4 MB
export const MAX_EVIDENCE_BYTES = 10 * 1024 * 1024; // 10 MB

export type UploadPurpose = "photo" | "evidence";

const PHOTO_MIME_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const EVIDENCE_MIME_TYPES: Record<string, string> = {
  ...PHOTO_MIME_TYPES,
  "application/pdf": "pdf",
  "text/plain": "txt",
  "audio/mpeg": "mp3",
  "audio/wav": "wav",
  "audio/mp4": "m4a",
  "video/mp4": "mp4",
  "video/webm": "webm",
};

const FILENAME_PATTERN =
  /^[a-f0-9-]+\.(jpg|png|webp|pdf|txt|mp3|wav|m4a|mp4|webm)$/i;

const UPLOAD_DIR = path.resolve(process.cwd(), "uploads");

export interface UploadedFileResult {
  filename: string;
  url: string;
  size: number;
  mimeType: string;
  storage: "cloudinary" | "local";
  publicId?: string;
}

function hasValidMagicBytes(buffer: Buffer, ext: string): boolean {
  if (ext === "txt") {
    return buffer.length > 0 && !buffer.includes(0x00);
  }
  if (buffer.length < 12) return false;

  if (ext === "jpg") {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (ext === "png") {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  if (ext === "webp") {
    return (
      buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
      buffer.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  if (ext === "pdf") {
    return buffer.subarray(0, 5).toString("ascii") === "%PDF-";
  }

  return true;
}

export function getCloudinaryConfig() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

  if (!cloudName || !apiKey || !apiSecret) {
    return null;
  }
  return { cloudName, apiKey, apiSecret };
}

/**
 * Generates a SHA-1 signature according to Cloudinary signed upload rules.
 */
export function signCloudinaryParams(
  params: Record<string, string | number>,
  apiSecret: string
): string {
  const serialized = Object.keys(params)
    .sort()
    .filter((key) => params[key] !== undefined && params[key] !== "")
    .map((key) => `${key}=${params[key]}`)
    .join("&");

  return createHash("sha1")
    .update(`${serialized}${apiSecret}`)
    .digest("hex");
}

async function uploadToCloudinary(
  buffer: Buffer,
  mimeType: string,
  originalName: string,
  purpose: UploadPurpose
): Promise<UploadedFileResult> {
  const config = getCloudinaryConfig();
  if (!config) {
    throw new Error("Cloudinary credentials are not configured.");
  }

  const folder = purpose === "evidence" ? "afalagi/evidence" : "afalagi/photos";
  const resourceType = purpose === "evidence" ? "auto" : "image";
  const timestamp = Math.floor(Date.now() / 1000);

  const signature = signCloudinaryParams(
    { folder, timestamp },
    config.apiSecret
  );

  const formData = new FormData();
  formData.append(
    "file",
    new Blob([new Uint8Array(buffer)], { type: mimeType }),
    originalName
  );
  formData.append("api_key", config.apiKey);
  formData.append("timestamp", String(timestamp));
  formData.append("folder", folder);
  formData.append("signature", signature);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${config.cloudName}/${resourceType}/upload`,
    {
      method: "POST",
      body: formData,
    }
  );

  const payload = (await response.json()) as {
    secure_url?: string;
    public_id?: string;
    bytes?: number;
    original_filename?: string;
    error?: { message?: string };
  };

  if (!response.ok || !payload.secure_url) {
    throw new Error(
      payload.error?.message || "Cloudinary upload failed."
    );
  }

  return {
    filename: payload.original_filename || originalName,
    url: payload.secure_url,
    size: payload.bytes ?? buffer.length,
    mimeType,
    storage: "cloudinary",
    publicId: payload.public_id,
  };
}

/**
 * Validates and uploads an image or user evidence object file to Cloudinary
 * (falling back to local storage only when Cloudinary env vars are unset).
 */
export async function saveUploadedFile(
  file: File,
  purpose: UploadPurpose = "photo"
): Promise<UploadedFileResult> {
  const allowedTypes =
    purpose === "evidence" ? EVIDENCE_MIME_TYPES : PHOTO_MIME_TYPES;
  const maxBytes =
    purpose === "evidence" ? MAX_EVIDENCE_BYTES : MAX_PHOTO_BYTES;

  const ext = allowedTypes[file.type];
  if (!ext) {
    throw new Error(
      purpose === "evidence"
        ? "Unsupported evidence file type. Allowed: JPEG, PNG, WebP, PDF, TXT, MP3, WAV, MP4, WebM."
        : "Unsupported file type. Only JPEG, PNG, and WebP images are allowed."
    );
  }

  if (file.size === 0 || file.size > maxBytes) {
    const maxMb = Math.round(maxBytes / (1024 * 1024));
    throw new Error(`File size must be between 1 byte and ${maxMb} MB.`);
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  if (!hasValidMagicBytes(buffer, ext)) {
    throw new Error("Invalid file content.");
  }

  if (getCloudinaryConfig()) {
    return uploadToCloudinary(
      buffer,
      file.type,
      file.name || `upload.${ext}`,
      purpose
    );
  }

  await mkdir(UPLOAD_DIR, { recursive: true });
  const filename = `${randomUUID()}.${ext}`;
  const targetPath = path.join(UPLOAD_DIR, filename);
  await writeFile(targetPath, buffer);

  return {
    filename,
    url: `/api/uploads/${filename}`,
    size: file.size,
    mimeType: file.type,
    storage: "local",
  };
}

/**
 * Backward-compatible wrapper for image photo uploads.
 */
export async function saveUploadedImage(file: File) {
  return saveUploadedFile(file, "photo");
}

/**
 * Reads a validated local uploaded file from storage.
 */
export async function readUploadedImage(filename: string): Promise<{
  buffer: Buffer;
  contentType: string;
} | null> {
  if (!FILENAME_PATTERN.test(filename)) {
    return null;
  }

  const targetPath = path.join(UPLOAD_DIR, filename);
  if (!targetPath.startsWith(UPLOAD_DIR + path.sep)) {
    return null;
  }

  try {
    const buffer = await readFile(targetPath);
    const ext = filename.split(".").pop()?.toLowerCase();
    const contentTypeMap: Record<string, string> = {
      png: "image/png",
      webp: "image/webp",
      pdf: "application/pdf",
      txt: "text/plain",
      mp3: "audio/mpeg",
      wav: "audio/wav",
      m4a: "audio/mp4",
      mp4: "video/mp4",
      webm: "video/webm",
    };

    return {
      buffer,
      contentType: (ext && contentTypeMap[ext]) || "image/jpeg",
    };
  } catch {
    return null;
  }
}
