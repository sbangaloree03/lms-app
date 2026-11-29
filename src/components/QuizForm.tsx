"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Field, FormError, inputClass } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { cardClass } from "@/components/ui/Card";
import { quizSchema, fieldErrors, type FieldErrors } from "@/lib/validators";
import { apiFetch, toFormErrors } from "@/lib/client";
import { useToast } from "@/components/Toast";

type DraftQuestion = { text: string; options: string[]; correctIndex: number };
const newQuestion = (): DraftQuestion => ({ text: "", options: ["", "", "", ""], correctIndex: 0 });

export default function QuizForm({ courseId }: { courseId: string }) {
  const router = useRouter();
  const toast = useToast();
  const [title, setTitle] = useState("");
  const [questions, setQuestions] = useState<DraftQuestion[]>([newQuestion()]);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [loading, setLoading] = useState(false);

  const updateQ = (i: number, patch: Partial<DraftQuestion>) =>
    setQuestions(questions.map((q, idx) => (idx === i ? { ...q, ...patch } : q)));
  const updateOpt = (i: number, o: number, value: string) =>
    updateQ(i, { options: questions[i].options.map((x, idx) => (idx === o ? value : x)) });

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const parsed = quizSchema.safeParse({ title, questions });
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    setLoading(true);
    try {
      await apiFetch(`/api/courses/${courseId}/quizzes`, { method: "POST", body: parsed.data });
      toast.show("Quiz created");
      setTitle("");
      setQuestions([newQuestion()]);
      setErrors({});
      router.refresh();
    } catch (err) {
      setErrors(toFormErrors(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className={`${cardClass} flex flex-col gap-4`} noValidate>
      <h3 className="text-lg font-semibold">❓ Create quiz</h3>
      <FormError message={errors.form ?? errors.questions} />
      <Field label="Quiz title" error={errors.title}>
        <input className={inputClass} value={title} onChange={(e) => setTitle(e.target.value)} />
      </Field>

      {questions.map((q, i) => (
        <fieldset key={i} className="flex flex-col gap-3 rounded-lg border border-slate-200 p-4">
          <legend className="px-1 text-sm font-semibold">Question {i + 1}</legend>
          <Field label="Question" error={errors[`questions.${i}.text`]}>
            <input className={inputClass} value={q.text} onChange={(e) => updateQ(i, { text: e.target.value })} />
          </Field>
          <div className="grid gap-2 sm:grid-cols-2">
            {q.options.map((opt, o) => (
              <div key={o} className="flex items-center gap-2">
                <input
                  type="radio"
                  name={`correct-${i}`}
                  checked={q.correctIndex === o}
                  onChange={() => updateQ(i, { correctIndex: o })}
                  title="Mark as correct answer"
                  className="accent-brand"
                />
                <input className={inputClass} placeholder={`Option ${o + 1}`} value={opt} onChange={(e) => updateOpt(i, o, e.target.value)} />
              </div>
            ))}
          </div>
          {Object.keys(errors).some((k) => k.startsWith(`questions.${i}.options`)) && (
            <small className="text-red-600">All 4 options are required</small>
          )}
          <div className="flex items-center justify-between">
            <small className="text-slate-500">Select the radio button next to the correct answer.</small>
            {questions.length > 1 && (
              <Button type="button" variant="ghost" size="sm" onClick={() => setQuestions(questions.filter((_, idx) => idx !== i))}>
                Remove
              </Button>
            )}
          </div>
        </fieldset>
      ))}

      <div className="flex flex-wrap gap-3">
        <Button type="button" variant="outline" onClick={() => setQuestions([...questions, newQuestion()])}>+ Add question</Button>
        <Button disabled={loading}>{loading ? "Saving..." : "Save quiz"}</Button>
      </div>
    </form>
  );
}
