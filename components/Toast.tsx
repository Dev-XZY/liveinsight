"use client";

import { CheckCircle2 } from "lucide-react";

export function Toast({ message }: { message: string }) {
  if (!message) return null;

  return (
    <div className="fixed bottom-5 left-1/2 z-50 w-[calc(100%-32px)] max-w-md -translate-x-1/2 rounded-2xl border border-blue-100 bg-white px-4 py-3 shadow-card">
      <div className="flex items-center gap-3 text-sm font-semibold text-ink">
        <CheckCircle2 size={18} className="text-brand-blue" />
        {message}
      </div>
    </div>
  );
}
