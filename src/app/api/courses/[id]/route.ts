import { NextResponse } from "next/server";
import { withErrorHandling, requireUser } from "@/lib/api";
import { getCourseById } from "@/services/course.service";

// GET /api/courses/:id
export const GET = withErrorHandling<{ id: string }>(async (_req, { params }) => {
  await requireUser();
  const { id } = await params; // Next.js 15: params is a Promise
  return NextResponse.json({ course: await getCourseById(id) });
});
