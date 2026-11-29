"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { inputClass } from "@/components/ui/Field";
import { apiFetch, ClientError } from "@/lib/client";
import { useToast } from "@/components/Toast";

export default function GradeForm({ submissionId, current }: { submissionId: string; current: number | null }) {
  const router = useRouter();
  const toast = useToast();
  const [grade, setGrade] = useState(current?.toString() ?? "");
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    try {
      await apiFetch(`/api/submissions/${submissionId}`, { method: "PATCH", body: { grade } });
      setError("");
      toast.show("Grade saved");
      router.refresh();
    } catch (err) {
      setError(err instanceof ClientError ? err.fields.grade ?? err.message : "Could not save");
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-wrap items-center gap-2">
      <input type="number" min={0} max={100} value={grade} onChange={(e) => setGrade(e.target.value)} className={`${inputClass} w-20`} />
      <Button size="sm">Save</Button>
      {error && <small className="text-red-600">{error}</small>}
    </form>
  );
}
