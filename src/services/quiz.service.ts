import { prisma } from "@/lib/prisma";
import { ApiError } from "@/lib/api";
import { assertOwner, isEnrolled } from "@/services/course.service";
import type { QuizInput } from "@/lib/validators";

export async function createQuiz(courseId: string, userId: string, { title, questions }: QuizInput) {
  await assertOwner(courseId, userId);
  return prisma.quiz.create({
    data: { title, courseId, questions: { create: questions } }, // nested create
    include: { questions: true },
  });
}

// For students: never send correctIndex to the browser
export async function getQuizForStudent(quizId: string) {
  const quiz = await prisma.quiz.findUnique({
    where: { id: quizId },
    include: { questions: { select: { id: true, text: true, options: true } } },
  });
  if (!quiz) throw new ApiError(404, "Quiz not found");
  return quiz;
}

export type StudentQuiz = Awaited<ReturnType<typeof getQuizForStudent>>;

// Marking happens on the server so students cannot cheat
export async function submitAttempt(quizId: string, studentId: string, answers: number[]) {
  const quiz = await prisma.quiz.findUnique({ where: { id: quizId }, include: { questions: true } });
  if (!quiz) throw new ApiError(404, "Quiz not found");
  if (!(await isEnrolled(studentId, quiz.courseId))) throw new ApiError(403, "Enrol in the course first");
  if (answers.length !== quiz.questions.length) throw new ApiError(400, "Answer every question");

  const score = quiz.questions.reduce((sum, q, i) => sum + (answers[i] === q.correctIndex ? 1 : 0), 0);
  return prisma.quizAttempt.create({ data: { quizId, studentId, score, total: quiz.questions.length } });
}

export function getBestAttempts(studentId: string, courseId: string) {
  return prisma.quizAttempt.findMany({
    where: { studentId, quiz: { courseId } },
    orderBy: { score: "desc" },
  });
}
