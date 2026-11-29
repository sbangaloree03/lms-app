"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { cardClass } from "@/components/ui/Card";
import { FormError } from "@/components/ui/Field";
import { apiFetch, toFormErrors } from "@/lib/client";
import { useToast } from "@/components/Toast";
import type { StudentQuiz } from "@/services/quiz.service";

type Attempt = { score: number; total: number };

export default function QuizTaker({ quiz, courseId }: { quiz: StudentQuiz; courseId: string }) {
  const router = useRouter();
  const toast = useToast();
  const blank = () => quiz.questions.map(() => -1);
  const [answers, setAnswers] = useState<number[]>(blank);
  const [result, setResult] = useState<Attempt | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (answers.includes(-1)) return setError("Please answer every question");
    setLoading(true);
    setError("");
    try {
      const { attempt } = await apiFetch<{ attempt: Attempt }>(`/api/quizzes/${quiz.id}/attempt`, { method: "POST", body: { answers } });
      setResult(attempt);
      toast.show(`You scored ${attempt.score}/${attempt.total}`);
    } catch (err) {
      setError(toFormErrors(err).form);
    } finally {
      setLoading(false);
    }
  }

  if (result) {
    const passed = result.score / result.total >= 0.5;
    return (
      <div className={`${cardClass} text-center`}>
        <p className="text-4xl">{passed ? "🎉" : "📘"}</p>
        <h2 className="mt-2 text-xl font-bold">{passed ? "Passed!" : "Not passed yet"}</h2>
        <p className="mt-1 text-slate-600">
          Score: <b>{result.score} / {result.total}</b> (pass mark is 50%)
        </p>
        <div className="mt-4 flex justify-center gap-3">
          {!passed && (
            <Button variant="outline" onClick={() => { setResult(null); setAnswers(blank()); }}>Try again</Button>
          )}
          <Button onClick={() => { router.push(`/courses/${courseId}`); router.refresh(); }}>Back to course</Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className={`${cardClass} flex flex-col gap-4`}>
      {quiz.questions.map((q, i) => (
        <fieldset key={q.id} className="rounded-lg border border-slate-200 p-4">
          <legend className="px-1 font-semibold">{i + 1}. {q.text}</legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {q.options.map((opt, o) => (
              <label
                key={o}
                className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm ${
                  answers[i] === o ? "border-brand bg-brand-light" : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <input
                  type="radio"
                  name={q.id}
                  className="accent-brand"
                  checked={answers[i] === o}
                  onChange={() => setAnswers(answers.map((a, idx) => (idx === i ? o : a)))}
                />
                {opt}
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <FormError message={error} />
      <Button disabled={loading}>{loading ? "Submitting..." : "Submit quiz"}</Button>
    </form>
  );
}
