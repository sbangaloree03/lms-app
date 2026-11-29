"use client";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { Field, FormError, inputClass } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { cardClass } from "@/components/ui/Card";
import { loginSchema, fieldErrors, type FieldErrors } from "@/lib/validators";

export default function LoginForm() {
  const router = useRouter();
  const callbackUrl = useSearchParams().get("callbackUrl") || "/dashboard";
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const parsed = loginSchema.safeParse(form); // client-side validation
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));

    setLoading(true);
    setErrors({});
    // Auth.js: POSTs to /api/auth/callback/credentials and sets the JWT cookie
    const res = await signIn("credentials", { ...parsed.data, redirect: false });
    setLoading(false);

    if (res?.error) return setErrors({ form: "Invalid email or password" });
    router.push(callbackUrl);
    router.refresh();
  }

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [k]: e.target.value });

  return (
    <form onSubmit={onSubmit} className={`${cardClass} flex flex-col gap-4`} noValidate>
      <div>
        <h1 className="text-2xl font-bold">Welcome back</h1>
        <p className="text-sm text-slate-500">Log in to continue learning</p>
      </div>
      <FormError message={errors.form} />
      <Field label="Email" error={errors.email}>
        <input type="email" className={inputClass} value={form.email} onChange={set("email")} />
      </Field>
      <Field label="Password" error={errors.password}>
        <input type="password" className={inputClass} value={form.password} onChange={set("password")} />
      </Field>
      <Button disabled={loading}>{loading ? "Logging in..." : "Login"}</Button>
    </form>
  );
}
