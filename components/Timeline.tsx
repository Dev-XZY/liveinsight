import { Clock3 } from "lucide-react";
import type { TimelineItem } from "@/lib/types";

export function Timeline({ items }: { items: TimelineItem[] }) {
  return (
    <div className="space-y-4">
      {items.map((item, index) => (
        <div key={`${item.time_range}-${item.topic}`} className="relative rounded-2xl border border-line bg-white p-5">
          <div className="flex flex-col gap-3 md:flex-row md:items-start">
            <div className="flex min-w-40 items-center gap-2 text-sm font-bold text-brand-blue">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-50">
                <Clock3 size={17} />
              </span>
              {item.time_range}
            </div>
            <div className="flex-1">
              <div className="mb-2 flex items-center gap-2">
                <span className="rounded-full bg-violet-50 px-2.5 py-1 text-xs font-bold text-brand-violet">
                  阶段 {index + 1}
                </span>
                <h4 className="font-bold text-ink">{item.topic}</h4>
              </div>
              <ul className="space-y-1 text-sm leading-6 text-muted">
                {item.key_points.map((point) => (
                  <li key={point}>• {point}</li>
                ))}
              </ul>
              <p className="mt-3 rounded-xl bg-cloud p-3 text-sm leading-6 text-ink">
                <span className="font-semibold">运营价值：</span>
                {item.operation_value}
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
