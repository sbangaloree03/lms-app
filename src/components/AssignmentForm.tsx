"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Field, FormError, inputClass } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { cardClass } from "@/components/ui/Card";
import { assignmentSchema, fieldErrors, type FieldErrors } from "@/lib/validators";
import { apiFetch, toFormErrors } from "@/lib/client";
import { useToast } from "@/components/Toast";

const empty = { title: "", description: "", dueDate: "" };

export default function AssignmentForm({ courseId }: { courseId: string }) {
  const router = useRouter();
  const toast = useToast();
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const parsed = assignmentSchema.safeParse(form);
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    setLoading(true);
    try {
      // send the date as ISO so the server reads it in the right time zone
      await apiFetch(`/api/courses/${courseId}/assignments`, {
        method: "POST",
        body: { ...form, dueDate: parsed.data.dueDate.toISOString() },
      });
      toast.show("Assignment added");
      setForm(empty);
      setErrors({});
      router.refresh();
    } catch (err) {
      setErrors(toFormErrors(err));
    } finally {
      setLoading(false);
    }
  }

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm({ ...form, [k]: e.target.value });

  return (
    <form onSubmit={onSubmit} className={`${cardClass} flex flex-col gap-4`} noValidate>
      <h3 className="text-lg font-semibold">📝 Add assignment</h3>
      <FormError message={errors.form} />
      <Field label="Title" error={errors.title}>
        <input className={inputClass} value={form.title} onChange={set("title")} />
      </Field>
      <Field label="Description" error={errors.description}>
        <textarea rows={3} className={inputClass} value={form.description} onChange={set("description")} />
      </Field>
      <Field label="Due date" error={errors.dueDate}>
        <input type="datetime-local" className={inputClass} value={form.dueDate} onChange={set("dueDate")} />
      </Field>
      <Button disabled={loading}>{loading ? "Saving..." : "Add assignment"}</Button>
    </form>
  );
}
