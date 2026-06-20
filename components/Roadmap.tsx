import { Flag, Rocket, Shapes } from "lucide-react";

const stages = [
  {
    title: "第一阶段：真实场景冷启动",
    icon: Flag,
    items: ["找 10 场真实直播测试", "优先选择招聘宣讲、课程直播、技术分享", "对比人工整理和 AI 整理的耗时差异"]
  },
  {
    title: "第二阶段：沉淀垂直模板",
    icon: Shapes,
    items: ["招聘直播模板", "课程直播模板", "产品发布会模板", "客户培训模板"]
  },
  {
    title: "第三阶段：商业化探索",
    icon: Rocket,
    items: ["免费版：每月 3 场直播分析", "Pro 版：批量处理、多平台文案、导出能力", "企业版：接入直播云、团队协作、私有化部署和数据看板"]
  }
];

export function Roadmap() {
  return (
    <section id="roadmap" className="section-shell py-14">
      <div className="mb-8">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-brand-blue">Go To Market</p>
        <h2 className="mt-3 text-3xl font-black text-ink md:text-4xl">如果继续推进，我会怎么让它真的跑起来</h2>
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        {stages.map((stage) => {
          const Icon = stage.icon;
          return (
            <article key={stage.title} className="card rounded-2xl p-6">
              <span className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-gradient text-white shadow-soft">
                <Icon size={22} />
              </span>
              <h3 className="text-xl font-black text-ink">{stage.title}</h3>
              <ul className="mt-5 space-y-3">
                {stage.items.map((item) => (
                  <li key={item} className="rounded-xl bg-cloud p-3 text-sm leading-6 text-muted">
                    {item}
                  </li>
                ))}
              </ul>
            </article>
          );
        })}
      </div>
    </section>
  );
}
