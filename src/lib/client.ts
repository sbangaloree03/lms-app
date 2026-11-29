// Browser-side helpers used by client components
import type { FieldErrors } from "@/lib/validators";

export class ClientError extends Error {
  constructor(message: string, public fields: FieldErrors = {}) {
    super(message);
  }
}

export async function apiFetch<T = Record<string, unknown>>(
  url: string,
  { method = "GET", body }: { method?: string; body?: unknown } = {}
): Promise<T> {
  const res = await fetch(url, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ClientError(data.error || "Request failed", data.fields || {});
  return data as T;
}

export async function uploadFile(file: File): Promise<string> {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch("/api/upload", { method: "POST", body: form });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ClientError(data.error || "Upload failed");
  return data.url as string;
}

// Turns any caught error into the { form, ...fields } shape the forms display
export function toFormErrors(err: unknown): FieldErrors {
  if (err instanceof ClientError) return { form: err.message, ...err.fields };
  return { form: err instanceof Error ? err.message : "Something went wrong" };
}
