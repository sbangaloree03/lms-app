import Link from "next/link";
import { auth, signOut } from "@/auth";
import { Button, ButtonLink } from "@/components/ui/Button";

export default async function Navbar() {
  const session = await auth(); // server-side session read
  const user = session?.user;

  async function logout() {
    "use server";
    await signOut({ redirectTo: "/login" });
  }

  const link = "text-sm font-medium text-slate-600 hover:text-brand";

  return (
    <nav className="border-b border-slate-200 bg-white print:hidden">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="text-lg font-bold text-slate-900">
          📚 LearnHub <span className="text-brand">LMS</span>
        </Link>
        <div className="flex flex-wrap items-center gap-4">
          {user ? (
            <>
              <Link href="/dashboard" className={link}>Dashboard</Link>
              <Link href="/courses" className={link}>Courses</Link>
              {user.role === "INSTRUCTOR" && <Link href="/instructor/courses/new" className={link}>+ New course</Link>}
              <span className="rounded-full bg-brand-light px-3 py-1 text-xs font-medium text-brand">
                {user.name} · {user.role.toLowerCase()}
              </span>
              <form action={logout}>
                <Button variant="outline" size="sm">Logout</Button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className={link}>Login</Link>
              <ButtonLink href="/register" size="sm">Register</ButtonLink>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
