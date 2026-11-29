import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { orNotFound } from "@/lib/page";
import { isEnrolled } from "@/services/course.service";
import { getQuizForStudent } from "@/services/quiz.service";
import QuizTaker from "@/components/QuizTaker";

type Props = { params: Promise<{ id: string; quizId: string }> };

export default async function QuizPage({ params }: Props) {
  const { id, quizId } = await params;
  const user = await getCurrentUser();
  const quiz = await orNotFound(getQuizForStudent(quizId));

  // Only enrolled students may take the quiz
  if (user.role !== "STUDENT" || quiz.courseId !== id || !(await isEnrolled(user.id, id))) {
    redirect(`/courses/${id}`);
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <h1 className="text-2xl font-bold">{quiz.title}</h1>
      <QuizTaker quiz={quiz} courseId={id} />
    </div>
  );
}
