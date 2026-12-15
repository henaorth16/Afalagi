import fs from "fs/promises";
import path from "path";

export interface HeroImage {
  src: string;
  width: number;
  height: number;
}

const IMAGE_FILE_PATTERN = /\.(jpe?g|png|webp)$/i;
const FALLBACK_DIMENSIONS = { width: 4, height: 5 };

function parsePngDimensions(buf: Buffer): { width: number; height: number } | null {
  if (buf.length < 24) return null;
  // PNG signature + IHDR chunk
  if (
    buf[0] !== 0x89 ||
    buf[1] !== 0x50 ||
    buf[2] !== 0x4e ||
    buf[3] !== 0x47
  ) {
    return null;
  }
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  return width > 0 && height > 0 ? { width, height } : null;
}

function parseWebpDimensions(buf: Buffer): { width: number; height: number } | null {
  if (buf.length < 30) return null;
  if (
    buf.toString("ascii", 0, 4) !== "RIFF" ||
    buf.toString("ascii", 8, 12) !== "WEBP"
  ) {
    return null;
  }

  const chunk = buf.toString("ascii", 12, 16);
  if (chunk === "VP8 ") {
    const width = buf.readUInt16LE(26) & 0x3fff;
    const height = buf.readUInt16LE(28) & 0x3fff;
    return width > 0 && height > 0 ? { width, height } : null;
  }
  if (chunk === "VP8L") {
    const bits = buf.readUInt32LE(21);
    const width = (bits & 0x3fff) + 1;
    const height = ((bits >> 14) & 0x3fff) + 1;
    return width > 0 && height > 0 ? { width, height } : null;
  }
  if (chunk === "VP8X") {
    const width = (buf[24] | (buf[25] << 8) | (buf[26] << 16)) + 1;
    const height = (buf[27] | (buf[28] << 8) | (buf[29] << 16)) + 1;
    return width > 0 && height > 0 ? { width, height } : null;
  }
  return null;
}

function parseJpegDimensions(buf: Buffer): { width: number; height: number } | null {
  if (buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  let offset = 2;
  while (offset + 9 < buf.length) {
    if (buf[offset] !== 0xff) {
      offset += 1;
      continue;
    }
    const marker = buf[offset + 1];
    // SOF0..SOF3, SOF5..SOF7, SOF9..SOF11, SOF13..SOF15
    const isSof =
      (marker >= 0xc0 && marker <= 0xc3) ||
      (marker >= 0xc5 && marker <= 0xc7) ||
      (marker >= 0xc9 && marker <= 0xcb) ||
      (marker >= 0xcd && marker <= 0xcf);
    if (isSof) {
      const height = buf.readUInt16BE(offset + 5);
      const width = buf.readUInt16BE(offset + 7);
      return width > 0 && height > 0 ? { width, height } : null;
    }
    if (marker === 0xd9 || marker === 0xda) break;
    if (marker === 0x00 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd8)) {
      offset += 2;
      continue;
    }
    const segmentLength = buf.readUInt16BE(offset + 2);
    if (segmentLength < 2) break;
    offset += 2 + segmentLength;
  }
  return null;
}

export function parseImageDimensions(
  buf: Buffer,
  ext: string
): { width: number; height: number } {
  const lower = ext.toLowerCase();
  const parsed =
    lower === ".webp"
      ? parseWebpDimensions(buf)
      : lower === ".png"
        ? parsePngDimensions(buf)
        : parseJpegDimensions(buf);

  return parsed ?? FALLBACK_DIMENSIONS;
}

async function readImageMeta(
  fullPath: string,
  publicRoot: string
): Promise<HeroImage> {
  const relative = path.relative(publicRoot, fullPath).split(path.sep).join("/");
  const src = `/${relative}`;
  try {
    const handle = await fs.open(fullPath, "r");
    try {
      const buf = Buffer.alloc(65536);
      const { bytesRead } = await handle.read(buf, 0, buf.length, 0);
      const dims = parseImageDimensions(
        buf.subarray(0, bytesRead),
        path.extname(fullPath)
      );
      return { src, ...dims };
    } finally {
      await handle.close();
    }
  } catch {
    return { src, ...FALLBACK_DIMENSIONS };
  }
}

async function collectImagePaths(dir: string): Promise<string[]> {
  let entries;
  try {
    entries = await fs.readdir(dir, { withFileTypes: true });
  } catch {
    return [];
  }

  const results: string[] = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...(await collectImagePaths(fullPath)));
    } else if (entry.isFile() && IMAGE_FILE_PATTERN.test(entry.name)) {
      results.push(fullPath);
    }
  }
  return results.sort((a, b) => a.localeCompare(b));
}

export async function getHeroImages(): Promise<HeroImage[]> {
  const publicRoot = path.join(process.cwd(), "public");
  const imagesDir = path.join(publicRoot, "images");
  const paths = await collectImagePaths(imagesDir);
  return Promise.all(paths.map((filePath) => readImageMeta(filePath, publicRoot)));
}
