import { redirect } from "next/navigation";
import { auth } from "@/auth";

// For server pages: returns the logged-in user (typed), or redirects to /login.
// Middleware already blocks logged-out users; this is a second safety net.
export async function getCurrentUser() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  return session.user;
}
