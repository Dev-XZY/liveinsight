import type { QualityScore as QualityScoreType } from "@/lib/types";

const scoreItems = [
  ["content_reuse_score", "内容复用价值"],
  ["conversion_potential_score", "潜在转化价值"],
  ["clarity_score", "内容清晰度"]
] as const;

export function QualityScore({ score }: { score: QualityScoreType }) {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {scoreItems.map(([key, label]) => {
        const value = score[key];
        return (
          <div key={key} className="rounded-2xl border border-line bg-white p-5">
            <div className="flex items-end justify-between">
              <span className="text-sm font-semibold text-muted">{label}</span>
              <span className="text-3xl font-black gradient-text">{value}</span>
            </div>
            <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-blue-50">
              <div className="h-full rounded-full bg-brand-gradient" style={{ width: `${value}%` }} />
            </div>
          </div>
        );
      })}
      <p className="md:col-span-3 rounded-2xl bg-blue-50 p-4 text-sm leading-6 text-muted">{score.reason}</p>
    </div>
  );
}
