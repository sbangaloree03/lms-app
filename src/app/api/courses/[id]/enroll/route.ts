import { NextResponse } from "next/server";
import { withErrorHandling, requireUser } from "@/lib/api";
import { enroll } from "@/services/course.service";

// POST /api/courses/:id/enroll  (students only)
export const POST = withErrorHandling<{ id: string }>(async (_req, { params }) => {
  const user = await requireUser("STUDENT");
  const { id } = await params;
  const enrollment = await enroll(user.id, id);
  return NextResponse.json({ enrollment }, { status: 201 });
});
