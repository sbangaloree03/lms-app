"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Field, FormError, inputClass } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { cardClass } from "@/components/ui/Card";
import { courseSchema, fieldErrors, type FieldErrors } from "@/lib/validators";
import { apiFetch, toFormErrors } from "@/lib/client";
import { useToast } from "@/components/Toast";
import { startNavigation } from "@/components/NavigationLoader";

export default function CourseForm() {
  const router = useRouter();
  const toast = useToast();
  const [form, setForm] = useState({ title: "", description: "" });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const parsed = courseSchema.safeParse(form);
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    setLoading(true);
    try {
      const { course } = await apiFetch<{ course: { id: string } }>("/api/courses", { method: "POST", body: parsed.data });
      toast.show("Course created");
      startNavigation();
      router.push(`/courses/${course.id}/manage`);
    } catch (err) {
      setErrors(toFormErrors(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className={`${cardClass} flex flex-col gap-4`} noValidate>
      <h1 className="text-2xl font-bold">New course</h1>
      <FormError message={errors.form} />
      <Field label="Title" error={errors.title}>
        <input className={inputClass} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
      </Field>
      <Field label="Description" error={errors.description}>
        <textarea rows={4} className={inputClass} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
      </Field>
      <Button disabled={loading}>{loading ? "Saving..." : "Create course"}</Button>
    </form>
  );
}
