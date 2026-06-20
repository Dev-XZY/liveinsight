import { Bot, Cloud, Cpu, RadioTower, ServerCog } from "lucide-react";

const nodes = [
  {
    title: "直播云 / RTC",
    desc: "负责直播采集、推流、实时互动",
    icon: RadioTower
  },
  {
    title: "CDN",
    desc: "负责直播内容和回放内容的稳定分发",
    icon: Cloud
  },
  {
    title: "边缘计算",
    desc: "靠近用户侧进行实时转写、热点片段识别、低延迟处理",
    icon: Cpu
  },
  {
    title: "千帆大模型 / AI Agent",
    desc: "负责摘要、FAQ、切片建议、传播文案和运营策略生成",
    icon: Bot
  },
  {
    title: "LiveInsight",
    desc: "作为上层产品，把底层云能力包装成企业直播内容运营工具",
    icon: ServerCog
  }
];

const layers = [
  {
    title: "媒体输入层",
    desc: "视频上传 / 音频上传 / 直播流"
  },
  {
    title: "内容获取层",
    desc: "ASR转写 / 关键帧截图 / 切片标记"
  },
  {
    title: "AI运营层",
    desc: "摘要 / FAQ / 多平台文案 / 分发建议"
  }
];

export function CloudArchitecture() {
  return (
    <section id="cloud" className="section-shell py-14">
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-brand-blue">Baidu AI Cloud</p>
          <h2 className="mt-3 text-3xl font-black text-ink md:text-4xl">与百度智能云能力的协同设想</h2>
        </div>
        <p className="max-w-2xl text-sm leading-6 text-muted">
          当前 Demo 先验证“直播内容资产化”的最小闭环，后续可接入百度智能云直播云、RTC、CDN、边缘计算和千帆大模型平台。
        </p>
      </div>
      <div className="card rounded-[28px] p-5 md:p-6">
        <div className="grid gap-4 lg:grid-cols-5">
          {nodes.map((node, index) => {
            const Icon = node.icon;
            return (
              <article key={node.title} className="relative rounded-2xl border border-line bg-white p-5">
                <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-brand-blue">
                  <Icon size={22} />
                </span>
                <h3 className="font-black text-ink">{node.title}</h3>
                <p className="mt-3 text-sm leading-6 text-muted">{node.desc}</p>
                {index < nodes.length - 1 ? (
                  <span className="absolute -right-3 top-1/2 hidden h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full bg-brand-gradient text-xs font-black text-white lg:flex">
                    →
                  </span>
                ) : null}
              </article>
            );
          })}
        </div>
        <div className="mt-5 rounded-2xl bg-gradient-to-r from-blue-50 to-violet-50 p-5 text-sm leading-7 text-ink">
          未来完整闭环：直播采集与互动 → 稳定分发 → 实时转写与热点识别 → 大模型生成运营资产 → LiveInsight 统一承接分发、导出、跟进和数据看板。
        </div>
        <div className="mt-5 grid gap-3 md:grid-cols-3">
          {layers.map((layer) => (
            <article key={layer.title} className="rounded-2xl border border-line bg-white p-4">
              <h3 className="font-black text-ink">{layer.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted">{layer.desc}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
