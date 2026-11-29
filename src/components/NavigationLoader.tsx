"use client";
// Global page-transition loader.
// Shows a top progress bar + spinner as soon as an internal link is clicked
// (or startNavigation() is called before router.push), and hides it when the
// new page has rendered (pathname changes).
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const EVENT = "lms:navigation-start";

// Call this before router.push(...) in client components to show the loader
export function startNavigation() {
  window.dispatchEvent(new Event(EVENT));
}

export default function NavigationLoader() {
  const pathname = usePathname();
  const [loading, setLoading] = useState(false);
  const [visible, setVisible] = useState(false);

  // New page rendered -> hide the loader
  useEffect(() => {
    setLoading(false);
  }, [pathname]);

  // Detect link clicks anywhere on the page
  useEffect(() => {
    function onClick(e: MouseEvent) {
      // Ignore new-tab clicks (Ctrl/Cmd/Shift/middle click)
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

      const anchor = (e.target as HTMLElement).closest("a");
      if (!anchor || anchor.target === "_blank" || anchor.hasAttribute("download")) return;

      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin) return; // external link
      if (url.pathname.startsWith("/api/")) return; // file downloads
      if (url.pathname === window.location.pathname) return; // same page

      setLoading(true);
    }
    const onStart = () => setLoading(true);

    // Capture phase: Next.js <Link> calls preventDefault(), so we listen before it
    document.addEventListener("click", onClick, true);
    window.addEventListener(EVENT, onStart);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener(EVENT, onStart);
    };
  }, []);

  // Wait 150 ms before showing (no flicker on instant navigations),
  // and give up after 15 s in case the navigation never completes
  useEffect(() => {
    if (!loading) {
      setVisible(false);
      return;
    }
    const show = setTimeout(() => setVisible(true), 150);
    const giveUp = setTimeout(() => setLoading(false), 15000);
    return () => {
      clearTimeout(show);
      clearTimeout(giveUp);
    };
  }, [loading]);

  if (!visible) return null;

  return (
    <>
      <style>{`@keyframes lms-bar { 0% { transform: translateX(-100%); } 100% { transform: translateX(400%); } }`}</style>

      {/* Top progress bar */}
      <div className="fixed inset-x-0 top-0 z-[60] h-1 overflow-hidden bg-brand-light">
        <div className="h-full w-1/4 bg-brand" style={{ animation: "lms-bar 1s ease-in-out infinite" }} />
      </div>

      {/* Dimmed page + spinner */}
      <div
        role="status"
        aria-live="polite"
        className="fixed inset-0 z-50 flex items-center justify-center bg-white/60 backdrop-blur-[1px]"
      >
        <div className="flex flex-col items-center gap-3 rounded-xl bg-white px-6 py-5 shadow-lg">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand border-t-transparent" />
          <p className="text-sm font-medium text-slate-600">Loading...</p>
        </div>
      </div>
    </>
  );
}
