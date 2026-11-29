import Link from "next/link";
import { getCurrentUser } from "@/lib/session";
import { getStudentDashboard, getInstructorDashboard } from "@/services/course.service";
import { ButtonLink } from "@/components/ui/Button";
import { cardClass, EmptyState } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { StatCard } from "@/components/ui/StatCard";

export default async function DashboardPage() {
  const user = await getCurrentUser();

  if (user.role === "INSTRUCTOR") {
    const { courses, students, pendingGrades } = await getInstructorDashboard(user.id);
    return (
      <div className="space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Instructor dashboard</h1>
            <p className="text-sm text-slate-500">Welcome, {user.name}</p>
          </div>
          <ButtonLink href="/instructor/courses/new">+ New course</ButtonLink>
        </div>

        <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
          <StatCard label="Courses" value={courses.length} />
          <StatCard label="Students enrolled" value={students} />
          <StatCard label="Submissions to grade" value={pendingGrades} />
        </div>

        <section>
          <h2 className="mb-3 text-lg font-semibold">My courses</h2>
          {courses.length === 0 && <EmptyState>You have not created any courses yet.</EmptyState>}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((c) => (
              <div key={c.id} className={`${cardClass} flex flex-col`}>
                <h3 className="font-semibold">{c.title}</h3>
                <p className="mt-1 flex-1 text-sm text-slate-500">
                  {c._count.enrollments} students · {c._count.lectures} lectures · {c._count.assignments} assignments ·{" "}
                  {c._count.quizzes} quizzes
                </p>
                <div className="mt-4 flex gap-2">
                  <ButtonLink href={`/courses/${c.id}`} variant="outline" size="sm">View</ButtonLink>
                  <ButtonLink href={`/courses/${c.id}/manage`} size="sm">Manage</ButtonLink>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  const { courses, certificates } = await getStudentDashboard(user.id);
  const completed = courses.filter((c) => c.progress.percent === 100).length;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Welcome, {user.name}</h1>
        <p className="text-sm text-slate-500">Here is how your learning is going</p>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
        <StatCard label="Enrolled courses" value={courses.length} />
        <StatCard label="Completed" value={completed} />
        <StatCard label="Certificates" value={certificates} />
      </div>

      <section>
        <h2 className="mb-3 text-lg font-semibold">My enrolled courses</h2>
        {courses.length === 0 && (
          <EmptyState>
            You have not enrolled yet. <Link href="/courses" className="font-medium text-brand">Browse courses</Link>
          </EmptyState>
        )}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((c) => (
            <Link key={c.id} href={`/courses/${c.id}`} className={`${cardClass} block transition hover:shadow-md`}>
              <h3 className="font-semibold">{c.title}</h3>
              <p className="mb-3 text-sm text-slate-500">by {c.instructor.name}</p>
              <ProgressBar percent={c.progress.percent} />
              <p className="mt-2 text-xs text-slate-500">
                {c.progress.percent}% complete ({c.progress.done}/{c.progress.total} items)
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
