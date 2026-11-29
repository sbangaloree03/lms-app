import { NextResponse } from "next/server";
import { withErrorHandling, requireUser } from "@/lib/api";
import { quizSchema } from "@/lib/validators";
import { createQuiz } from "@/services/quiz.service";

// POST /api/courses/:id/quizzes  { title, questions: [{ text, options[4], correctIndex }] }
export const POST = withErrorHandling<{ id: string }>(async (req, { params }) => {
  const user = await requireUser("INSTRUCTOR");
  const { id } = await params;
  const data = quizSchema.parse(await req.json());
  const quiz = await createQuiz(id, user.id, data);
  return NextResponse.json({ quiz }, { status: 201 });
});
