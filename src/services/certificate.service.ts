import { prisma } from "@/lib/prisma";
import { ApiError } from "@/lib/api";
import { getProgress, isEnrolled } from "@/services/course.service";

export async function issueCertificate(userId: string, courseId: string) {
  if (!(await isEnrolled(userId, courseId))) throw new ApiError(403, "Enrol in the course first");
  const progress = await getProgress(userId, courseId);
  if (progress.total === 0 || progress.percent < 100) {
    throw new ApiError(400, `Complete the course first (${progress.percent}% done)`);
  }
  return prisma.certificate.upsert({
    where: { userId_courseId: { userId, courseId } },
    create: { userId, courseId },
    update: {},
  });
}

export async function getCertificate(id: string) {
  const cert = await prisma.certificate.findUnique({
    where: { id },
    include: { user: { select: { name: true } }, course: { include: { instructor: { select: { name: true } } } } },
  });
  if (!cert) throw new ApiError(404, "Certificate not found");
  return cert;
}

export function getMyCertificate(userId: string, courseId: string) {
  return prisma.certificate.findUnique({ where: { userId_courseId: { userId, courseId } } });
}
