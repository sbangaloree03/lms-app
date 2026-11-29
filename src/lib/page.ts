import { notFound } from "next/navigation";
import { ApiError } from "@/lib/api";

// In pages: turn a service's 404 ApiError into Next.js's 404 page; rethrow other errors
export async function orNotFound<T>(promise: Promise<T>): Promise<T> {
  try {
    return await promise;
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) notFound();
    throw err;
  }
}
