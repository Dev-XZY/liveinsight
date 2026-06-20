"use client";

import { Copy, Scissors } from "lucide-react";
import type { HighlightClip } from "@/lib/types";

interface ClipCardsProps {
  clips: HighlightClip[];
  onCopy: (text: string) => void;
}

export function ClipCards({ clips, onCopy }: ClipCardsProps) {
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      {clips.map((clip) => (
        <article key={clip.clip_title} className="rounded-2xl border border-line bg-white p-5">
          <div className="mb-4 flex items-start justify-between gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-brand-blue">
              <Scissors size={19} />
            </span>
            <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-bold text-brand-violet">
              {clip.target_platform}
            </span>
          </div>
          <h4 className="text-lg font-bold leading-7 text-ink">{clip.clip_title}</h4>
          <p className="mt-2 text-sm font-semibold text-brand-blue">{clip.recommended_duration}</p>
          <p className="mt-3 text-sm leading-6 text-muted">{clip.reason}</p>
          <div className="mt-4 rounded-xl bg-cloud p-3 text-sm leading-6 text-ink">{clip.script}</div>
          <button
            onClick={() => onCopy(clip.script)}
            className="focus-ring mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-line bg-white px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-blue-50"
          >
            <Copy size={16} />
            复制文案
          </button>
        </article>
      ))}
    </div>
  );
}
