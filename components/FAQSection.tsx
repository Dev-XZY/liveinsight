import { HelpCircle } from "lucide-react";
import type { FAQItem } from "@/lib/types";

export function FAQSection({ items }: { items: FAQItem[] }) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {items.map((item) => (
        <article key={item.question} className="rounded-2xl border border-line bg-white p-5">
          <div className="mb-3 flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-brand-violet">
              <HelpCircle size={18} />
            </span>
            <h4 className="font-bold leading-6 text-ink">{item.question}</h4>
          </div>
          <p className="text-sm leading-6 text-muted">{item.answer}</p>
          <p className="mt-4 rounded-xl bg-cloud p-3 text-xs font-semibold leading-5 text-brand-blue">
            使用场景：{item.use_case}
          </p>
        </article>
      ))}
    </div>
  );
}
