"use client";
// A button that POSTs to an API route (used for Enrol and Get certificate)
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { apiFetch, toFormErrors } from "@/lib/client";
import { useToast } from "@/components/Toast";

type Props = {
  url: string;
  label: string;
  success: string;
  // e.g. redirectBase "/certificates/" + data.certificate.id
  redirectBase?: string;
  redirectField?: string;
};

export default function ActionButton({ url, label, success, redirectBase, redirectField }: Props) {
  const router = useRouter();
  const toast = useToast();
  const [loading, setLoading] = useState(false);

  async function onClick() {
    setLoading(true);
    try {
      const data = await apiFetch<Record<string, { id: string }>>(url, { method: "POST" });
      toast.show(success);
      if (redirectBase && redirectField) router.push(redirectBase + data[redirectField].id);
      router.refresh(); // re-run server components to show new data
    } catch (err) {
      toast.show(toFormErrors(err).form, "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button onClick={onClick} disabled={loading}>
      {loading ? "Please wait..." : label}
    </Button>
  );
}
