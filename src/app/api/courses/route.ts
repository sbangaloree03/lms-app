import { NextResponse } from "next/server";
import { withErrorHandling, requireUser } from "@/lib/api";
import { courseSchema } from "@/lib/validators";
import { listCourses, createCourse } from "@/services/course.service";

// GET /api/courses  -> all courses
export const GET = withErrorHandling(async () => {
  await requireUser();
  return NextResponse.json({ courses: await listCourses() });
});

// POST /api/courses  { title, description }  (instructors only)
export const POST = withErrorHandling(async (req) => {
  const user = await requireUser("INSTRUCTOR");
  const data = courseSchema.parse(await req.json());
  const course = await createCourse(user.id, data);
  return NextResponse.json({ course }, { status: 201 });
});
