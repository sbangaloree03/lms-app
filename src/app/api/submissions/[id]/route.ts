import { NextResponse } from "next/server";
import { withErrorHandling, requireUser } from "@/lib/api";
import { gradeSchema } from "@/lib/validators";
import { gradeSubmission } from "@/services/assignment.service";

// PATCH /api/submissions/:id  { grade }
export const PATCH = withErrorHandling<{ id: string }>(async (req, { params }) => {
  const user = await requireUser("INSTRUCTOR");
  const { id } = await params;
  const { grade } = gradeSchema.parse(await req.json());
  const submission = await gradeSubmission(id, user.id, grade);
  return NextResponse.json({ submission });
});
