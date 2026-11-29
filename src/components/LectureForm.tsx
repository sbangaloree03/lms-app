"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Field, FormError, inputClass } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { cardClass } from "@/components/ui/Card";
import { lectureSchema, fieldErrors, type FieldErrors } from "@/lib/validators";
import { apiFetch, uploadFile, toFormErrors } from "@/lib/client";
import { useToast } from "@/components/Toast";

export default function LectureForm({ courseId }: { courseId: string }) {
  const router = useRouter();
  const toast = useToast();
  const [form, setForm] = useState({ title: "", videoUrl: "" });
  const [file, setFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget;
    const parsed = lectureSchema.safeParse(form);
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    setLoading(true);
    try {
      const fileUrl = file ? await uploadFile(file) : null; // 1) upload notes (optional)
      await apiFetch(`/api/courses/${courseId}/lectures`, { method: "POST", body: { ...parsed.data, fileUrl } }); // 2) save lecture
      toast.show("Lecture added");
      setForm({ title: "", videoUrl: "" });
      setFile(null);
      setErrors({});
      formEl.reset();
      router.refresh();
    } catch (err) {
      setErrors(toFormErrors(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className={`${cardClass} flex flex-col gap-4`} noValidate>
      <h3 className="text-lg font-semibold">🎬 Add lecture</h3>
      <FormError message={errors.form} />
      <Field label="Title" error={errors.title}>
        <input className={inputClass} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
      </Field>
      <Field label="Video URL (YouTube or .mp4)" error={errors.videoUrl}>
        <input className={inputClass} value={form.videoUrl} onChange={(e) => setForm({ ...form, videoUrl: e.target.value })} />
      </Field>
      <Field label="Notes file (optional, max 5 MB)">
        <input type="file" className="text-sm text-slate-600 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-brand-light file:px-3 file:py-2 file:text-sm file:font-medium file:text-brand hover:file:bg-indigo-100" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
      </Field>
      <Button disabled={loading}>{loading ? "Saving..." : "Add lecture"}</Button>
    </form>
  );
}
