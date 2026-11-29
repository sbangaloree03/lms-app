// GET /api/files/:name -> serves a locally uploaded file (development / own server)
import { readFile } from "fs/promises";
import path from "path";
import { withErrorHandling, requireUser, ApiError } from "@/lib/api";
import { UPLOAD_DIR } from "@/services/upload.service";

const TYPES: Record<string, string> = {
  ".pdf": "application/pdf",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".txt": "text/plain",
  ".zip": "application/zip",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
};

export const GET = withErrorHandling<{ name: string }>(async (_req, { params }) => {
  await requireUser(); // only logged-in users can download files
  const { name } = await params;
  if (name !== path.basename(name)) throw new ApiError(400, "Invalid file name"); // blocks ../ tricks

  const data = await readFile(path.join(UPLOAD_DIR, name)).catch(() => null);
  if (!data) throw new ApiError(404, "File not found");

  return new Response(new Uint8Array(data), {
    headers: { "Content-Type": TYPES[path.extname(name).toLowerCase()] ?? "application/octet-stream" },
  });
});
