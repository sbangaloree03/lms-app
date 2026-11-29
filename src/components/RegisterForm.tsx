"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Field, FormError, inputClass } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { cardClass } from "@/components/ui/Card";
import { registerSchema, fieldErrors, type FieldErrors } from "@/lib/validators";
import { apiFetch, toFormErrors } from "@/lib/client";
import { useToast } from "@/components/Toast";

export default function RegisterForm() {
  const router = useRouter();
  const toast = useToast();
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "STUDENT" });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const parsed = registerSchema.safeParse(form);
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));

    setLoading(true);
    try {
      await apiFetch("/api/register", { method: "POST", body: parsed.data });
      toast.show("Account created. Please log in.");
      router.push("/login");
    } catch (err) {
      setErrors(toFormErrors(err)); // server-side errors (e.g. email already used)
    } finally {
      setLoading(false);
    }
  }

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm({ ...form, [k]: e.target.value });

  return (
    <form onSubmit={onSubmit} className={`${cardClass} flex flex-col gap-4`} noValidate>
      <div>
        <h1 className="text-2xl font-bold">Create account</h1>
        <p className="text-sm text-slate-500">Join as a student or an instructor</p>
      </div>
      <FormError message={errors.form} />
      <Field label="Full name" error={errors.name}>
        <input className={inputClass} value={form.name} onChange={set("name")} />
      </Field>
      <Field label="Email" error={errors.email}>
        <input type="email" className={inputClass} value={form.email} onChange={set("email")} />
      </Field>
      <Field label="Password" error={errors.password}>
        <input type="password" className={inputClass} value={form.password} onChange={set("password")} />
      </Field>
      <Field label="I am a" error={errors.role}>
        <select className={inputClass} value={form.role} onChange={set("role")}>
          <option value="STUDENT">Student</option>
          <option value="INSTRUCTOR">Instructor</option>
        </select>
      </Field>
      <Button disabled={loading}>{loading ? "Creating..." : "Register"}</Button>
    </form>
  );
}
