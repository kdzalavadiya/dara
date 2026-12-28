import { getServerConfig } from "./config.ts";
import { isNetlifyEdgeRuntime } from "./env.ts";
import { getGoogleAccessToken } from "./google-auth.ts";

/**
 * Secure reference file storage for Custom Shape and Custom Jewellery uploads.
 * - Validates extension, MIME type, file size, AND binary magic bytes.
 * - Never writes inside `/public` (files are non-guessable UUIDs in a private dir).
 * - Optionally uploads to a private Google Drive folder when configured.
 * - Never executes or renders uploaded files as active HTML/JS.
 */

const ALLOWED_EXTENSIONS = new Map<string, string[]>([
  [".jpg", ["image/jpeg", "image/jpg"]],
  [".jpeg", ["image/jpeg", "image/jpg"]],
  [".png", ["image/png"]],
  [".webp", ["image/webp"]],
  [".pdf", ["application/pdf"]],
]);

export interface StoredFileRef {
  fileId: string;
  originalName: string;
  ext: string;
  mimeType: string;
  sizeBytes: number;
  storageType: "google-drive" | "private-local";
  referenceLabel: string;
}

function getExtension(filename: string): string {
  const dot = filename.lastIndexOf(".");
  if (dot < 0) return "";
  return filename.slice(dot).toLowerCase();
}

function sanitizeOriginalName(filename: string): string {
  return filename
    .replace(/[^a-zA-Z0-9._\s-]/g, "_")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120) || "reference";
}

function matchesMagicBytes(ext: string, bytes: Uint8Array): boolean {
  if (bytes.length < 4) return false;
  if (ext === ".jpg" || ext === ".jpeg") {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (ext === ".png") {
    return (
      bytes.length >= 8 &&
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    );
  }
  if (ext === ".webp") {
    return (
      bytes.length >= 12 &&
      bytes[0] === 0x52 && // R
      bytes[1] === 0x49 && // I
      bytes[2] === 0x46 && // F
      bytes[3] === 0x46 && // F
      bytes[8] === 0x57 && // W
      bytes[9] === 0x45 && // E
      bytes[10] === 0x42 && // B
      bytes[11] === 0x50 // P
    );
  }
  if (ext === ".pdf") {
    return (
      bytes[0] === 0x25 && // %
      bytes[1] === 0x50 && // P
      bytes[2] === 0x44 && // D
      bytes[3] === 0x46 // F
    );
  }
  return false;
}

export async function validateAndStoreUpload(
  file: File,
  enquiryRefId: string,
): Promise<{ ok: true; file: StoredFileRef } | { ok: false; error: string }> {
  const cfg = getServerConfig();
  const ext = getExtension(file.name);
  const allowedMimes = ALLOWED_EXTENSIONS.get(ext);
  if (!allowedMimes) {
    return {
      ok: false,
      error: "Unsupported file format. Please upload a JPG, JPEG, PNG, WebP, or PDF file.",
    };
  }

  if (file.size === 0) {
    return { ok: false, error: "The selected file appears to be empty." };
  }
  if (file.size > cfg.maxUploadBytes) {
    const mb = Math.round(cfg.maxUploadBytes / (1024 * 1024));
    return { ok: false, error: `File is too large. Maximum allowed size is ${mb} MB.` };
  }

  const normalizedMime = (file.type || "").toLowerCase();
  if (normalizedMime && !allowedMimes.includes(normalizedMime)) {
    return {
      ok: false,
      error: "The file type does not match its extension. Please upload a valid image or PDF.",
    };
  }

  const buffer = new Uint8Array(await file.arrayBuffer());
  if (!matchesMagicBytes(ext, buffer)) {
    return {
      ok: false,
      error: "The uploaded file content could not be verified as a valid image or PDF.",
    };
  }

  const safeName = sanitizeOriginalName(file.name);
  const fileId = `${enquiryRefId}_${crypto.randomUUID()}`;
  const canonicalMime = ext === ".pdf" ? "application/pdf" : ext === ".png" ? "image/png" : ext === ".webp" ? "image/webp" : "image/jpeg";

  // Option 1: Upload to private Google Drive folder if configured
  if (cfg.googleDriveFolderId && cfg.serviceAccountEmail && cfg.serviceAccountPrivateKey) {
    try {
      const token = await getGoogleAccessToken(["https://www.googleapis.com/auth/drive.file"]);
      const driveId = await uploadToGoogleDrive(
        token,
        cfg.googleDriveFolderId,
        `${enquiryRefId}_${safeName}`,
        canonicalMime,
        buffer,
      );
      return {
        ok: true,
        file: {
          fileId: driveId,
          originalName: safeName,
          ext,
          mimeType: canonicalMime,
          sizeBytes: buffer.byteLength,
          storageType: "google-drive",
          referenceLabel: `drive:${driveId} (${safeName})`,
        },
      };
    } catch (err) {
      console.error("[storage] Google Drive upload failed:", err instanceof Error ? err.message : "unknown error");
      return {
        ok: false,
        error: "Your reference file could not be uploaded to secure storage. Please try again or share it via WhatsApp.",
      };
    }
  }

  // Serverless Edge runtimes do not provide persistent local disk storage
  if (isNetlifyEdgeRuntime()) {
    return {
      ok: false,
      error:
        "File upload storage (Google Drive) is not yet configured on this hosting environment. Please submit without an attachment and share your reference image directly via WhatsApp.",
    };
  }

  // Option 2: Store in private non-public local directory (outside /public)
  try {
    await Deno.mkdir(cfg.privateUploadDir, { recursive: true });
    const storedFileName = `${fileId}${ext}`;
    const targetPath = `${cfg.privateUploadDir.replace(/[\\/]+$/, "")}/${storedFileName}`;
    await Deno.writeFile(targetPath, buffer);
    return {
      ok: true,
      file: {
        fileId: storedFileName,
        originalName: safeName,
        ext,
        mimeType: canonicalMime,
        sizeBytes: buffer.byteLength,
        storageType: "private-local",
        referenceLabel: `private-upload:${storedFileName} (${safeName})`,
      },
    };
  } catch (err) {
    console.error("[storage] Private local upload failed:", err instanceof Error ? err.message : "unknown error");
    return {
      ok: false,
      error: "We could not securely save your reference file. Please try again.",
    };
  }
}

async function uploadToGoogleDrive(
  accessToken: string,
  folderId: string,
  name: string,
  mimeType: string,
  content: Uint8Array,
): Promise<string> {
  const boundary = `da_${crypto.randomUUID().replace(/-/g, "")}`;
  const metadata = JSON.stringify({
    name,
    parents: [folderId],
  });

  const enc = new TextEncoder();
  const part1 = enc.encode(
    `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${metadata}\r\n`,
  );
  const part2Header = enc.encode(
    `--${boundary}\r\nContent-Type: ${mimeType}\r\n\r\n`,
  );
  const end = enc.encode(`\r\n--${boundary}--`);

  const body = new Uint8Array(part1.length + part2Header.length + content.length + end.length);
  let offset = 0;
  body.set(part1, offset);
  offset += part1.length;
  body.set(part2Header, offset);
  offset += part2Header.length;
  body.set(content, offset);
  offset += content.length;
  body.set(end, offset);

  const res = await fetch("https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": `multipart/related; boundary=${boundary}`,
    },
    body,
  });

  if (!res.ok) {
    throw new Error(`Drive API returned HTTP ${res.status}`);
  }
  const json = await res.json();
  if (!json.id || typeof json.id !== "string") {
    throw new Error("Drive API did not return a file ID");
  }
  return json.id;
}

/**
 * Safely retrieve a locally stored private file (only accessible via authenticated admin route).
 */
export async function readPrivateUpload(fileId: string): Promise<{ bytes: Uint8Array; mimeType: string } | null> {
  if (!/^[A-Za-z0-9_-]+\.(jpg|jpeg|png|webp|pdf)$/.test(fileId)) {
    return null;
  }
  const cfg = getServerConfig();
  const path = `${cfg.privateUploadDir.replace(/[\\/]+$/, "")}/${fileId}`;
  try {
    const bytes = await Deno.readFile(path);
    const ext = getExtension(fileId);
    const mimeType = ext === ".pdf" ? "application/pdf" : ext === ".png" ? "image/png" : ext === ".webp" ? "image/webp" : "image/jpeg";
    return { bytes, mimeType };
  } catch {
    return null;
  }
}
