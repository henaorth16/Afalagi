import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { saveUploadedFile, signCloudinaryParams } from "@/lib/storage";

describe("storage and Cloudinary uploads", () => {
  const originalEnv = { ...process.env };
  const originalFetch = global.fetch;

  beforeEach(() => {
    process.env.CLOUDINARY_CLOUD_NAME = "demo-cloud";
    process.env.CLOUDINARY_API_KEY = "demo-key";
    process.env.CLOUDINARY_API_SECRET = "demo-secret";
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    global.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it("produces deterministic SHA-1 Cloudinary signatures", () => {
    const sig1 = signCloudinaryParams(
      { timestamp: 1700000000, folder: "afalagi/photos" },
      "my-secret"
    );
    const sig2 = signCloudinaryParams(
      { folder: "afalagi/photos", timestamp: 1700000000 },
      "my-secret"
    );
    expect(sig1).toBe(sig2);
    expect(sig1).toHaveLength(40);
  });

  it("rejects unsupported MIME types and spoofed magic bytes", async () => {
    const badMime = new File(["hello"], "test.exe", {
      type: "application/x-msdownload",
    });
    await expect(saveUploadedFile(badMime, "photo")).rejects.toThrow(
      /Unsupported file type/
    );

    const fakePng = new File([new Uint8Array(16).fill(0x41)], "fake.png", {
      type: "image/png",
    });
    await expect(saveUploadedFile(fakePng, "photo")).rejects.toThrow(
      /Invalid file content/
    );
  });

  it("uploads valid image photos to Cloudinary image endpoint", async () => {
    const pngBytes = new Uint8Array([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
    ]);
    const file = new File([pngBytes], "portrait.png", { type: "image/png" });

    const fetchMock = vi.fn().mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        secure_url:
          "https://res.cloudinary.com/demo-cloud/image/upload/v1/afalagi/photos/portrait.png",
        public_id: "afalagi/photos/portrait",
        bytes: pngBytes.length,
        original_filename: "portrait",
      }),
    });
    global.fetch = fetchMock as unknown as typeof fetch;

    const result = await saveUploadedFile(file, "photo");
    expect(result.storage).toBe("cloudinary");
    expect(result.url).toContain("res.cloudinary.com/demo-cloud/image/upload");
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.cloudinary.com/v1_1/demo-cloud/image/upload",
      expect.objectContaining({ method: "POST" })
    );
  });

  it("uploads PDF evidence files to Cloudinary auto endpoint", async () => {
    const pdfBytes = Buffer.from("%PDF-1.4\n1 0 obj\n<<>>\nendobj\n");
    const file = new File([pdfBytes], "police-report.pdf", {
      type: "application/pdf",
    });

    const fetchMock = vi.fn().mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        secure_url:
          "https://res.cloudinary.com/demo-cloud/raw/upload/v1/afalagi/evidence/police-report.pdf",
        public_id: "afalagi/evidence/police-report",
        bytes: pdfBytes.length,
        original_filename: "police-report",
      }),
    });
    global.fetch = fetchMock as unknown as typeof fetch;

    const result = await saveUploadedFile(file, "evidence");
    expect(result.storage).toBe("cloudinary");
    expect(result.url).toContain("res.cloudinary.com/demo-cloud");
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.cloudinary.com/v1_1/demo-cloud/auto/upload",
      expect.objectContaining({ method: "POST" })
    );
  });
});
