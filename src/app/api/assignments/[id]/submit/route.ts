import { NextResponse } from "next/server";
import { withErrorHandling, requireUser } from "@/lib/api";
import { submissionSchema } from "@/lib/validators";
import { submitAssignment } from "@/services/assignment.service";

// POST /api/assignments/:id/submit  { fileUrl }
export const POST = withErrorHandling<{ id: string }>(async (req, { params }) => {
  const user = await requireUser("STUDENT");
  const { id } = await params;
  const { fileUrl } = submissionSchema.parse(await req.json());
  const submission = await submitAssignment(id, user.id, fileUrl);
  return NextResponse.json({ submission }, { status: 201 });
});
