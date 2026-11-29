import Link from "next/link";
import { listCourses } from "@/services/course.service";
import { cardClass, EmptyState } from "@/components/ui/Card";

export default async function CoursesPage() {
  const courses = await listCourses(); // server-side data fetching straight from the DB
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">All courses</h1>
      {courses.length === 0 && <EmptyState>No courses yet.</EmptyState>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {courses.map((c) => (
          <Link key={c.id} href={`/courses/${c.id}`} className={`${cardClass} flex flex-col transition hover:shadow-md`}>
            <h3 className="font-semibold">{c.title}</h3>
            <p className="mt-1 flex-1 text-sm text-slate-600 line-clamp-3">{c.description}</p>
            <p className="mt-3 text-xs text-slate-500">
              by {c.instructor.name} · {c._count.lectures} lectures · {c._count.enrollments} enrolled
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
