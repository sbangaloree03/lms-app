import { NextResponse } from "next/server";
import { withErrorHandling, requireUser } from "@/lib/api";
import { attemptSchema } from "@/lib/validators";
import { submitAttempt } from "@/services/quiz.service";

// POST /api/quizzes/:id/attempt  { answers: [optionIndex, ...] }
export const POST = withErrorHandling<{ id: string }>(async (req, { params }) => {
  const user = await requireUser("STUDENT");
  const { id } = await params;
  const { answers } = attemptSchema.parse(await req.json());
  const attempt = await submitAttempt(id, user.id, answers);
  return NextResponse.json({ attempt }, { status: 201 });
});
