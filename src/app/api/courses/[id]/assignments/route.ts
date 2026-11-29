import { NextResponse } from "next/server";
import { withErrorHandling, requireUser } from "@/lib/api";
import { assignmentSchema } from "@/lib/validators";
import { addAssignment } from "@/services/course.service";

// POST /api/courses/:id/assignments  { title, description, dueDate }
export const POST = withErrorHandling<{ id: string }>(async (req, { params }) => {
  const user = await requireUser("INSTRUCTOR");
  const { id } = await params;
  const data = assignmentSchema.parse(await req.json());
  const assignment = await addAssignment(id, user.id, data);
  return NextResponse.json({ assignment }, { status: 201 });
});
