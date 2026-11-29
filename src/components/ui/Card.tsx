import type { HTMLAttributes } from "react";

export const cardClass = "rounded-xl border border-slate-200 bg-white p-5 shadow-sm";

export function Card({ className = "", ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={`${cardClass} ${className}`} {...props} />;
}

export function EmptyState({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
      {children}
    </p>
  );
}
