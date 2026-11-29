import { prisma } from "@/lib/prisma";
import { ApiError } from "@/lib/api";
import { assertOwner, isEnrolled } from "@/services/course.service";

export async function submitAssignment(assignmentId: string, studentId: string, fileUrl: string) {
  const assignment = await prisma.assignment.findUnique({ where: { id: assignmentId } });
  if (!assignment) throw new ApiError(404, "Assignment not found");
  if (!(await isEnrolled(studentId, assignment.courseId))) throw new ApiError(403, "Enrol in the course first");
  if (new Date() > assignment.dueDate) throw new ApiError(400, "The due date has passed");

  // Re-submitting replaces the old file and clears the old grade
  return prisma.submission.upsert({
    where: { assignmentId_studentId: { assignmentId, studentId } },
    create: { assignmentId, studentId, fileUrl },
    update: { fileUrl, grade: null, submittedAt: new Date() },
  });
}

export async function gradeSubmission(submissionId: string, instructorId: string, grade: number) {
  const submission = await prisma.submission.findUnique({
    where: { id: submissionId },
    include: { assignment: { select: { courseId: true } } },
  });
  if (!submission) throw new ApiError(404, "Submission not found");
  await assertOwner(submission.assignment.courseId, instructorId);
  return prisma.submission.update({ where: { id: submissionId }, data: { grade } });
}

export function getSubmissionsForCourse(courseId: string) {
  return prisma.submission.findMany({
    where: { assignment: { courseId } },
    include: { student: { select: { name: true, email: true } }, assignment: { select: { title: true } } },
    orderBy: { submittedAt: "desc" },
  });
}

export function getMySubmissions(studentId: string, courseId: string) {
  return prisma.submission.findMany({ where: { studentId, assignment: { courseId } } });
}
