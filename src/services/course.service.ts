import { prisma } from "@/lib/prisma";
import { ApiError } from "@/lib/api";
import type { AssignmentInput, CourseInput, LectureInput } from "@/lib/validators";

export type Progress = { total: number; done: number; percent: number };

export function listCourses() {
  return prisma.course.findMany({
    orderBy: { createdAt: "desc" },
    include: { instructor: { select: { name: true } }, _count: { select: { lectures: true, enrollments: true } } },
  });
}

export async function getCourseById(id: string) {
  const course = await prisma.course.findUnique({
    where: { id },
    include: {
      instructor: { select: { id: true, name: true } },
      lectures: { orderBy: { createdAt: "asc" } },
      assignments: { orderBy: { dueDate: "asc" } },
      quizzes: { include: { _count: { select: { questions: true } } } },
      _count: { select: { enrollments: true } },
    },
  });
  if (!course) throw new ApiError(404, "Course not found");
  return course;
}

export function createCourse(instructorId: string, data: CourseInput) {
  return prisma.course.create({ data: { ...data, instructorId } });
}

// Only the instructor who created the course may change it
export async function assertOwner(courseId: string, userId: string) {
  const course = await prisma.course.findUnique({ where: { id: courseId }, select: { instructorId: true } });
  if (!course) throw new ApiError(404, "Course not found");
  if (course.instructorId !== userId) throw new ApiError(403, "You do not own this course");
}

export async function isEnrolled(userId: string, courseId: string) {
  const row = await prisma.enrollment.findUnique({ where: { userId_courseId: { userId, courseId } } });
  return Boolean(row);
}

export async function enroll(userId: string, courseId: string) {
  await getCourseById(courseId); // 404 if missing
  if (await isEnrolled(userId, courseId)) throw new ApiError(409, "Already enrolled");
  return prisma.enrollment.create({ data: { userId, courseId } });
}

export async function addLecture(courseId: string, userId: string, data: LectureInput) {
  await assertOwner(courseId, userId);
  return prisma.lecture.create({ data: { ...data, courseId } });
}

export async function addAssignment(courseId: string, userId: string, data: AssignmentInput) {
  await assertOwner(courseId, userId);
  return prisma.assignment.create({ data: { ...data, courseId } });
}

// Progress = finished items / total items, where items are assignments + quizzes.
// An assignment is finished once submitted; a quiz once scored >= 50%.
export async function getProgress(userId: string, courseId: string): Promise<Progress> {
  const [assignments, quizzes, submissions, attempts] = await Promise.all([
    prisma.assignment.count({ where: { courseId } }),
    prisma.quiz.count({ where: { courseId } }),
    prisma.submission.count({ where: { studentId: userId, assignment: { courseId } } }),
    prisma.quizAttempt.findMany({
      where: { studentId: userId, quiz: { courseId } },
      select: { quizId: true, score: true, total: true },
    }),
  ]);
  const passedQuizzes = new Set(attempts.filter((a) => a.total > 0 && a.score / a.total >= 0.5).map((a) => a.quizId)).size;
  const total = assignments + quizzes;
  const done = submissions + passedQuizzes;
  return { total, done, percent: total === 0 ? 0 : Math.round((done / total) * 100) };
}

export async function getStudentDashboard(userId: string) {
  const [enrollments, certificates] = await Promise.all([
    prisma.enrollment.findMany({
      where: { userId },
      include: { course: { include: { instructor: { select: { name: true } } } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.certificate.count({ where: { userId } }),
  ]);
  const courses = await Promise.all(
    enrollments.map(async (e) => ({ ...e.course, progress: await getProgress(userId, e.courseId) }))
  );
  return { courses, certificates };
}

export async function getInstructorDashboard(userId: string) {
  const [courses, pendingGrades] = await Promise.all([
    prisma.course.findMany({
      where: { instructorId: userId },
      include: { _count: { select: { enrollments: true, lectures: true, assignments: true, quizzes: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.submission.count({ where: { grade: null, assignment: { course: { instructorId: userId } } } }),
  ]);
  const students = courses.reduce((sum, c) => sum + c._count.enrollments, 0);
  return { courses, students, pendingGrades };
}
