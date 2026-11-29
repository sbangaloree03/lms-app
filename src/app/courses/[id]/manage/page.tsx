import { notFound } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { orNotFound } from "@/lib/page";
import { getCourseById } from "@/services/course.service";
import { getSubmissionsForCourse } from "@/services/assignment.service";
import LectureForm from "@/components/LectureForm";
import AssignmentForm from "@/components/AssignmentForm";
import QuizForm from "@/components/QuizForm";
import GradeForm from "@/components/GradeForm";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/Card";
import { StatCard } from "@/components/ui/StatCard";

type Props = { params: Promise<{ id: string }> };

export default async function ManageCoursePage({ params }: Props) {
  const { id } = await params;
  const user = await getCurrentUser();
  const course = await orNotFound(getCourseById(id));
  if (course.instructor.id !== user.id) notFound(); // middleware checks the role, this checks ownership

  const submissions = await getSubmissionsForCourse(id);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Manage: {course.title}</h1>
        <ButtonLink href={`/courses/${id}`} variant="outline">View course page</ButtonLink>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard label="Lectures" value={course.lectures.length} />
        <StatCard label="Assignments" value={course.assignments.length} />
        <StatCard label="Quizzes" value={course.quizzes.length} />
        <StatCard label="Students" value={course._count.enrollments} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <LectureForm courseId={id} />
        <AssignmentForm courseId={id} />
      </div>
      <QuizForm courseId={id} />

      <section>
        <h2 className="mb-3 text-lg font-semibold">Submissions</h2>
        {submissions.length === 0 ? (
          <EmptyState>No submissions yet.</EmptyState>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Assignment</th>
                  <th className="px-4 py-3">Submitted</th>
                  <th className="px-4 py-3">File</th>
                  <th className="px-4 py-3">Grade (/100)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {submissions.map((s) => (
                  <tr key={s.id} className="align-top">
                    <td className="px-4 py-3">
                      {s.student.name}
                      <br />
                      <small className="text-slate-500">{s.student.email}</small>
                    </td>
                    <td className="px-4 py-3">{s.assignment.title}</td>
                    <td className="px-4 py-3">{s.submittedAt.toLocaleString("en-IN")}</td>
                    <td className="px-4 py-3">
                      <a href={s.fileUrl} target="_blank" className="font-medium text-brand">Open</a>
                    </td>
                    <td className="px-4 py-3">
                      <GradeForm submissionId={s.id} current={s.grade} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
