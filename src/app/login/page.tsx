import { Suspense } from "react";
import Link from "next/link";
import LoginForm from "@/components/LoginForm";

export default function LoginPage() {
  return (
    <div className="mx-auto mt-6 max-w-md">
      {/* useSearchParams() inside LoginForm needs a Suspense boundary */}
      <Suspense>
        <LoginForm />
      </Suspense>
      <p className="mt-4 text-center text-sm text-slate-500">
        No account? <Link href="/register" className="font-medium text-brand">Register</Link>
      </p>
    </div>
  );
}
