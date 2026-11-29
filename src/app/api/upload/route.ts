import { NextResponse } from "next/server";
import { withErrorHandling, requireUser } from "@/lib/api";
import { saveFile } from "@/services/upload.service";

// POST /api/upload  (multipart/form-data with field "file")
export const POST = withErrorHandling(async (req) => {
  await requireUser();
  const form = await req.formData();
  const url = await saveFile(form.get("file"));
  return NextResponse.json({ url }, { status: 201 });
});
