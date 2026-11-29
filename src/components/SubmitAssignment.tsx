"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { apiFetch, uploadFile, toFormErrors } from "@/lib/client";
import { useToast } from "@/components/Toast";

export default function SubmitAssignment({ assignmentId, submitted }: { assignmentId: string; submitted: boolean }) {
  const router = useRouter();
  const toast = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!file) return setError("Choose a file to upload");
    setLoading(true);
    setError("");
    try {
      const fileUrl = await uploadFile(file);
      await apiFetch(`/api/assignments/${assignmentId}/submit`, { method: "POST", body: { fileUrl } });
      toast.show("Assignment submitted");
      router.refresh();
    } catch (err) {
      setError(toFormErrors(err).form);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-3 flex flex-wrap items-center gap-3">
      <input type="file" className="text-sm text-slate-600 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-brand-light file:px-3 file:py-2 file:text-sm file:font-medium file:text-brand hover:file:bg-indigo-100" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
      <Button size="sm" disabled={loading}>{loading ? "Uploading..." : submitted ? "Re-submit" : "Submit"}</Button>
      {error && <small className="text-red-600">{error}</small>}
    </form>
  );
}
