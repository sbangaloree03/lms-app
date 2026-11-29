// Calls an EXTERNAL REST API (Open Library, no API key needed) to suggest
// books related to a course. Failures never break the page; we return [].
import { logger } from "@/lib/logger";

export type Book = { title: string; author: string; year: number | ""; link: string };

type OpenLibraryDoc = { key: string; title: string; author_name?: string[]; first_publish_year?: number };

export async function getSuggestedBooks(topic: string): Promise<Book[]> {
  const url = `https://openlibrary.org/search.json?q=${encodeURIComponent(topic)}&limit=5&fields=key,title,author_name,first_publish_year`;
  try {
    const res = await fetch(url, {
      next: { revalidate: 3600 }, // cache the result for 1 hour (performance)
      signal: AbortSignal.timeout(5000), // don't hang the page if the API is slow
    });
    if (!res.ok) throw new Error(`Open Library responded ${res.status}`);
    const data: { docs?: OpenLibraryDoc[] } = await res.json();
    return (data.docs ?? []).map((b) => ({
      title: b.title,
      author: b.author_name?.[0] ?? "Unknown author",
      year: b.first_publish_year ?? "",
      link: `https://openlibrary.org${b.key}`,
    }));
  } catch (err) {
    logger.warn("Book suggestions unavailable", { topic, message: (err as Error).message });
    return [];
  }
}
