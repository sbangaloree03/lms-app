// Converts a YouTube watch / short link into an embeddable URL
export function toEmbedUrl(url: string): string | null {
  try {
    const u = new URL(url);
    const v = u.searchParams.get("v");
    if (u.hostname.includes("youtube.com") && v) return `https://www.youtube.com/embed/${v}`;
    if (u.hostname === "youtu.be") return `https://www.youtube.com/embed${u.pathname}`;
    if (u.pathname.startsWith("/embed/")) return url;
  } catch {
    // not a valid URL
  }
  return null; // not YouTube -> use a <video> tag
}
