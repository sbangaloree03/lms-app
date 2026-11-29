import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="mx-auto mt-10 max-w-md rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
      <p className="text-5xl font-extrabold text-brand">404</p>
      <h2 className="mt-2 text-xl font-bold">Page not found</h2>
      <ButtonLink href="/dashboard" className="mt-5">Go to dashboard</ButtonLink>
    </div>
  );
}
