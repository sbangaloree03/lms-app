"use client";
// Error boundary: shown if a page throws while rendering
import { useEffect } from "react";
import { Button } from "@/components/ui/Button";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error); // shows in the browser console
  }, [error]);

  return (
    <div className="mx-auto mt-10 max-w-md rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
      <h2 className="text-xl font-bold">Something went wrong</h2>
      <p className="mt-2 text-sm text-slate-500">Please try again. If it keeps happening, contact the admin.</p>
      <Button className="mt-5" onClick={() => reset()}>Try again</Button>
    </div>
  );
}
