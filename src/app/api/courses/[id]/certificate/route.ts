import { NextResponse } from "next/server";
import { withErrorHandling, requireUser } from "@/lib/api";
import { issueCertificate } from "@/services/certificate.service";

// POST /api/courses/:id/certificate  -> issues a certificate if progress is 100%
export const POST = withErrorHandling<{ id: string }>(async (_req, { params }) => {
  const user = await requireUser("STUDENT");
  const { id } = await params;
  const certificate = await issueCertificate(user.id, id);
  return NextResponse.json({ certificate }, { status: 201 });
});
