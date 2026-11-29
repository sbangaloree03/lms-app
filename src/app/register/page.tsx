import Link from "next/link";
import RegisterForm from "@/components/RegisterForm";

export default function RegisterPage() {
  return (
    <div className="mx-auto mt-6 max-w-md">
      <RegisterForm />
      <p className="mt-4 text-center text-sm text-slate-500">
        Already registered? <Link href="/login" className="font-medium text-brand">Login</Link>
      </p>
    </div>
  );
}
