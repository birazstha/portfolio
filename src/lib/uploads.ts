import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

const ALLOWED_IMAGE_MIMES: Record<string, string> = {
  "image/png": ".png",
  "image/jpeg": ".jpg",
  "image/webp": ".webp",
  "image/avif": ".avif",
  "image/gif": ".gif",
};

const ALLOWED_CV_MIMES: Record<string, string> = {
  "application/pdf": ".pdf",
};

const EXTENSION_TO_MIME: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".gif": "image/gif",
  ".pdf": "application/pdf",
};

export function getUploadDir(): string {
  const configured = process.env.CMS_UPLOAD_DIR?.trim();
  if (configured) {
    return path.resolve(configured);
  }
  return path.join(process.cwd(), "storage", "uploads");
}

function hasValidMagicBytes(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 4) return false;

  switch (mimeType) {
    case "image/png":
      return (
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47
      );
    case "image/jpeg":
      return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    case "image/gif":
      return (
        buffer[0] === 0x47 &&
        buffer[1] === 0x49 &&
        buffer[2] === 0x46 &&
        buffer[3] === 0x38
      );
    case "image/webp":
      return (
        buffer.length >= 12 &&
        buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
        buffer.subarray(8, 12).toString("ascii") === "WEBP"
      );
    case "image/avif":
      return (
        buffer.length >= 12 &&
        buffer.subarray(4, 8).toString("ascii") === "ftyp"
      );
    case "application/pdf":
      return buffer.subarray(0, 4).toString("ascii") === "%PDF";
    default:
      return false;
  }
}

function sanitizeBaseName(originalName: string): string {
  const withoutExt = path.basename(originalName, path.extname(originalName));
  const cleaned = withoutExt
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return cleaned || "file";
}

export async function saveUploadedFile(
  file: File,
  kind: "image" | "cv",
): Promise<{
  filename: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  kind: "image" | "cv";
  url: string;
}> {
  if (file.size <= 0) {
    throw new Error("Uploaded file is empty.");
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error("File is too large. Maximum allowed size is 10 MB.");
  }

  const allowedMap = kind === "cv" ? ALLOWED_CV_MIMES : ALLOWED_IMAGE_MIMES;
  const mimeType = file.type;
  const ext = allowedMap[mimeType];

  if (!ext) {
    throw new Error(
      kind === "cv"
        ? "Only PDF files are allowed for CV uploads."
        : "Unsupported image format. Please upload PNG, JPG, WebP, AVIF, or GIF.",
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  if (!hasValidMagicBytes(buffer, mimeType)) {
    throw new Error("File contents do not match the declared file type.");
  }

  const uploadDir = getUploadDir();
  await fs.mkdir(uploadDir, { recursive: true });

  const baseName = sanitizeBaseName(file.name);
  const randomSuffix = crypto.randomBytes(6).toString("hex");
  const filename = `${kind}-${baseName}-${randomSuffix}${ext}`;
  const destination = path.join(uploadDir, filename);

  await fs.writeFile(destination, buffer);

  return {
    filename,
    originalName: path.basename(file.name),
    mimeType,
    sizeBytes: buffer.length,
    kind,
    url: `/api/uploads/${filename}`,
  };
}

export function isValidUploadFilename(filename: string): boolean {
  return /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,140}$/.test(filename);
}

export async function readUploadedFile(filename: string): Promise<{
  buffer: Buffer;
  mimeType: string;
} | null> {
  if (!isValidUploadFilename(filename)) {
    return null;
  }

  const uploadDir = getUploadDir();
  const fullPath = path.resolve(uploadDir, filename);
  if (!fullPath.startsWith(uploadDir + path.sep)) {
    return null;
  }

  try {
    const buffer = await fs.readFile(/*turbopackIgnore: true*/ fullPath);
    const ext = path.extname(filename).toLowerCase();
    const mimeType = EXTENSION_TO_MIME[ext] || "application/octet-stream";
    return { buffer, mimeType };
  } catch {
    return null;
  }
}

export async function deleteUploadedFile(filename: string): Promise<void> {
  if (!isValidUploadFilename(filename)) {
    return;
  }

  const uploadDir = getUploadDir();
  const fullPath = path.resolve(uploadDir, filename);
  if (!fullPath.startsWith(uploadDir + path.sep)) {
    return;
  }

  await fs.unlink(/*turbopackIgnore: true*/ fullPath).catch(() => {});
}
