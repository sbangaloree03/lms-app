import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import { ToastProvider } from "@/components/Toast";
import NavigationLoader from "@/components/NavigationLoader";

export const metadata: Metadata = {
  title: "LearnHub LMS",
  description: "Learning Management System built with Next.js, Tailwind CSS, Auth.js, Prisma and PostgreSQL",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <ToastProvider>
          <NavigationLoader />
          <Navbar />
          <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
        </ToastProvider>
      </body>
    </html>
  );
}
