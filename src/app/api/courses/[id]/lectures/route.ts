import { NextResponse } from "next/server";
import { withErrorHandling, requireUser } from "@/lib/api";
import { lectureSchema } from "@/lib/validators";
import { addLecture } from "@/services/course.service";

// POST /api/courses/:id/lectures  { title, videoUrl, fileUrl? }
export const POST = withErrorHandling<{ id: string }>(async (req, { params }) => {
  const user = await requireUser("INSTRUCTOR");
  const { id } = await params;
  const data = lectureSchema.parse(await req.json());
  const lecture = await addLecture(id, user.id, data);
  return NextResponse.json({ lecture }, { status: 201 });
});
