import { randomUUID } from "crypto";
import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";

export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // 4 MB

const ALLOWED_MIME_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const FILENAME_PATTERN = /^[a-f0-9-]+\.(jpg|png|webp)$/i;

const UPLOAD_DIR = path.resolve(process.cwd(), "uploads");

function hasValidImageMagicBytes(buffer: Buffer, ext: string): boolean {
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

  return false;
}

/**
 * Validates an uploaded image file and persists it to local storage.
 */
export async function saveUploadedImage(file: File): Promise<{
  filename: string;
  url: string;
  size: number;
  mimeType: string;
}> {
  const ext = ALLOWED_MIME_TYPES[file.type];
  if (!ext) {
    throw new Error("Unsupported file type. Only JPEG, PNG, and WebP images are allowed.");
  }

  if (file.size === 0 || file.size > MAX_UPLOAD_BYTES) {
    throw new Error("Image size must be between 1 byte and 4 MB.");
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  if (!hasValidImageMagicBytes(buffer, ext)) {
    throw new Error("Invalid image file content.");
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
  };
}

/**
 * Reads a validated uploaded image from storage.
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
    const contentType =
      ext === "png"
        ? "image/png"
        : ext === "webp"
        ? "image/webp"
        : "image/jpeg";

    return { buffer, contentType };
  } catch {
    return null;
  }
}
