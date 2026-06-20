import { ClipboardList, Film, Megaphone, UsersRound } from "lucide-react";

const values = [
  {
    icon: ClipboardList,
    title: "直播摘要自动化",
    desc: "将长直播快速转化为结构化摘要。"
  },
  {
    icon: Film,
    title: "内容切片智能推荐",
    desc: "自动识别适合二次传播的高价值片段。"
  },
  {
    icon: Megaphone,
    title: "多平台运营文案生成",
    desc: "自动生成小红书、公众号、B站、社群等文案。"
  },
  {
    icon: UsersRound,
    title: "销售与用户跟进辅助",
    desc: "从直播内容中提炼用户问题和转化线索。"
  }
];

export function ValueCards() {
  return (
    <section id="value" className="section-shell py-14">
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-brand-blue">Product Value</p>
          <h2 className="mt-3 text-3xl font-black text-ink md:text-4xl">把直播回放变成可运营资产</h2>
        </div>
        <p className="max-w-2xl text-base leading-7 text-muted">
          LiveInsight 的重点不是“写一份纪要”，而是把直播内容拆成能被运营、销售、客服和内容团队继续使用的素材。
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {values.map((item) => {
          const Icon = item.icon;
          return (
            <article key={item.title} className="card rounded-2xl p-5 transition hover:-translate-y-1 hover:shadow-soft">
              <span className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-brand-blue">
                <Icon size={22} />
              </span>
              <h3 className="text-lg font-bold text-ink">{item.title}</h3>
              <p className="mt-3 text-sm leading-6 text-muted">{item.desc}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
