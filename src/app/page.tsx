import { ButtonLink } from "@/components/ui/Button";

const features = [
  { icon: "🎬", title: "Video lectures", text: "Watch YouTube or uploaded videos with downloadable notes." },
  { icon: "📝", title: "Assignments", text: "Upload work before the due date and get graded." },
  { icon: "❓", title: "Online quizzes", text: "Multiple-choice quizzes, marked instantly on the server." },
  { icon: "🎓", title: "Certificates", text: "Finish the course and download your certificate." },
];

export default function Home() {
  return (
    <section className="py-12 text-center sm:py-20">
      <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
        Learn and teach in <span className="text-brand">one place</span>
      </h1>
      <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-600">
        Instructors create courses with video lectures, assignments and quizzes. Students enrol, submit work, take
        quizzes and earn certificates.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <ButtonLink href="/register">Get started</ButtonLink>
        <ButtonLink href="/courses" variant="outline">Browse courses</ButtonLink>
      </div>

      <div className="mt-16 grid gap-4 text-left sm:grid-cols-2 lg:grid-cols-4">
        {features.map((f) => (
          <div key={f.title} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-2xl">{f.icon}</p>
            <h3 className="mt-2 font-semibold">{f.title}</h3>
            <p className="mt-1 text-sm text-slate-500">{f.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
