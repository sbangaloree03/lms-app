import { getCurrentUser } from "@/lib/session";
import { orNotFound } from "@/lib/page";
import { toEmbedUrl } from "@/lib/video";
import { getCourseById, isEnrolled, getProgress } from "@/services/course.service";
import { getMySubmissions } from "@/services/assignment.service";
import { getBestAttempts } from "@/services/quiz.service";
import { getMyCertificate } from "@/services/certificate.service";
import { getSuggestedBooks } from "@/services/books.service";
import ActionButton from "@/components/ActionButton";
import SubmitAssignment from "@/components/SubmitAssignment";
import { ButtonLink } from "@/components/ui/Button";
import { Card, EmptyState } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";

type Props = { params: Promise<{ id: string }> };

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold">{title}</h2>
      {children}
    </section>
  );
}

export default async function CoursePage({ params }: Props) {
  const { id } = await params;
  const user = await getCurrentUser();
  const course = await orNotFound(getCourseById(id));

  const isOwner = course.instructor.id === user.id;
  const enrolled = user.role === "STUDENT" && (await isEnrolled(user.id, id));
  const canView = isOwner || enrolled;

  // Run independent queries in parallel (performance)
  const [books, progress, submissions, attempts, certificate] = await Promise.all([
    getSuggestedBooks(course.title),
    enrolled ? getProgress(user.id, id) : null,
    enrolled ? getMySubmissions(user.id, id) : [],
    enrolled ? getBestAttempts(user.id, id) : [],
    enrolled ? getMyCertificate(user.id, id) : null,
  ]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-3xl">
          <h1 className="text-3xl font-bold">{course.title}</h1>
          <p className="mt-1 text-sm text-slate-500">
            by {course.instructor.name} · {course._count.enrollments} students enrolled
          </p>
          <p className="mt-3 text-slate-700">{course.description}</p>
        </div>
        {isOwner && <ButtonLink href={`/courses/${id}/manage`}>Manage course</ButtonLink>}
        {user.role === "STUDENT" && !enrolled && (
          <ActionButton url={`/api/courses/${id}/enroll`} label="Enrol now" success="Enrolled!" />
        )}
      </div>

      {/* Progress + certificate */}
      {enrolled && progress && (
        <Card>
          <div className="mb-2 flex items-center justify-between">
            <b>Your progress</b>
            <span className="text-sm font-semibold text-emerald-600">{progress.percent}%</span>
          </div>
          <ProgressBar percent={progress.percent} />
          <p className="mt-2 text-xs text-slate-500">Submit every assignment and score at least 50% in every quiz to finish.</p>
          <div className="mt-4">
            {certificate ? (
              <ButtonLink href={`/certificates/${certificate.id}`}>View certificate</ButtonLink>
            ) : progress.percent === 100 && progress.total > 0 ? (
              <ActionButton
                url={`/api/courses/${id}/certificate`}
                label="🎓 Get certificate"
                success="Certificate issued!"
                redirectBase="/certificates/"
                redirectField="certificate"
              />
            ) : null}
          </div>
        </Card>
      )}

      {!canView && <EmptyState>Enrol in this course to see the lectures, assignments and quizzes.</EmptyState>}

      {canView && (
        <>
          <Section title="Lectures">
            {course.lectures.length === 0 && <EmptyState>No lectures yet.</EmptyState>}
            <div className="grid gap-4 md:grid-cols-2">
              {course.lectures.map((l, i) => {
                const embed = toEmbedUrl(l.videoUrl);
                return (
                  <Card key={l.id}>
                    <h3 className="mb-3 font-semibold">{i + 1}. {l.title}</h3>
                    {embed ? (
                      <iframe className="aspect-video w-full rounded-lg" src={embed} title={l.title} allowFullScreen />
                    ) : (
                      <video className="aspect-video w-full rounded-lg bg-black" src={l.videoUrl} controls />
                    )}
                    {l.fileUrl && (
                      <a href={l.fileUrl} target="_blank" className="mt-3 inline-block text-sm font-medium text-brand">
                        📄 Download notes
                      </a>
                    )}
                  </Card>
                );
              })}
            </div>
          </Section>

          <Section title="Assignments">
            {course.assignments.length === 0 && <EmptyState>No assignments yet.</EmptyState>}
            {course.assignments.map((a) => {
              const mine = submissions.find((s) => s.assignmentId === a.id);
              const overdue = new Date() > a.dueDate;
              return (
                <Card key={a.id}>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h3 className="font-semibold">{a.title}</h3>
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${overdue ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-700"}`}>
                      Due {a.dueDate.toLocaleString("en-IN")}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-600">{a.description}</p>
                  {enrolled && (
                    <>
                      {mine && (
                        <p className="mt-3 text-sm">
                          ✅ Submitted (<a href={mine.fileUrl} target="_blank" className="text-brand">file</a>) · Grade:{" "}
                          <b>{mine.grade ?? "not graded yet"}</b>
                        </p>
                      )}
                      {overdue ? (
                        <p className="mt-3 text-sm font-medium text-red-600">Closed</p>
                      ) : (
                        <SubmitAssignment assignmentId={a.id} submitted={Boolean(mine)} />
                      )}
                    </>
                  )}
                </Card>
              );
            })}
          </Section>

          <Section title="Quizzes">
            {course.quizzes.length === 0 && <EmptyState>No quizzes yet.</EmptyState>}
            {course.quizzes.map((q) => {
              const best = attempts.find((a) => a.quizId === q.id);
              return (
                <Card key={q.id} className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-semibold">{q.title}</h3>
                    <p className="text-sm text-slate-500">
                      {q._count.questions} questions{best && ` · Best score: ${best.score}/${best.total}`}
                    </p>
                  </div>
                  {enrolled && (
                    <ButtonLink href={`/courses/${id}/quizzes/${q.id}`} size="sm">
                      {best ? "Retake" : "Start quiz"}
                    </ButtonLink>
                  )}
                </Card>
              );
            })}
          </Section>
        </>
      )}

      {/* External REST API */}
      <Section title="Suggested reading">
        <p className="-mt-2 text-xs text-slate-500">From the Open Library public API</p>
        {books.length === 0 ? (
          <EmptyState>Suggestions are unavailable right now.</EmptyState>
        ) : (
          <ul className="space-y-1 text-sm">
            {books.map((b) => (
              <li key={b.link}>
                <a href={b.link} target="_blank" className="font-medium text-brand">{b.title}</a> by {b.author} {b.year && `(${b.year})`}
              </li>
            ))}
          </ul>
        )}
      </Section>
    </div>
  );
}
