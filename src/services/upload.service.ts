// File uploads: local disk in development, Vercel Blob in production
// (Vercel's file system is read-only, so files must go to external storage).
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { put } from "@vercel/blob";
import { ApiError } from "@/lib/api";

export const UPLOAD_DIR = path.join(process.cwd(), "uploads");
const MAX_SIZE = 5 * 1024 * 1024; // 5 MB
const ALLOWED = [
  "application/pdf",
  "image/png",
  "image/jpeg",
  "application/zip",
  "text/plain",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
];

export async function saveFile(file: FormDataEntryValue | null): Promise<string> {
  if (!file || typeof file === "string") throw new ApiError(400, "No file received");
  if (file.size > MAX_SIZE) throw new ApiError(400, "File must be smaller than 5 MB");
  if (!ALLOWED.includes(file.type)) throw new ApiError(400, "Allowed: PDF, DOCX, PPTX, ZIP, TXT, PNG, JPG");

  const safeName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const blob = await put(`lms/${safeName}`, file, { access: "public" });
    return blob.url;
  }

  // Local: save to ./uploads and serve through /api/files/[name]
  // (files added to /public after build are NOT served by `next start`)
  await mkdir(UPLOAD_DIR, { recursive: true });
  await writeFile(path.join(UPLOAD_DIR, safeName), Buffer.from(await file.arrayBuffer()));
  return `/api/files/${safeName}`;
}
