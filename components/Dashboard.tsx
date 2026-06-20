import { BarChart3, Camera, Clock, FileStack, LineChart, Repeat2, Scissors, Users } from "lucide-react";

const metrics = [
  { label: "已分析直播数", value: "12", icon: BarChart3 },
  { label: "视频/音频处理次数", value: "18", icon: Camera },
  { label: "截图与切片生成数", value: "64", icon: Scissors },
  { label: "生成内容资产数", value: "96", icon: FileStack },
  { label: "平均节省运营时间", value: "2.5 小时/场", icon: Clock },
  { label: "内容复用率提升", value: "60%", icon: Repeat2 },
  { label: "推荐二次传播平台", value: "公众号、小红书、B站", icon: LineChart },
  { label: "潜在线索识别数", value: "28", icon: Users },
  { label: "ASR 真实转写时长", value: "4.8 小时", icon: Clock }
];

const funnel = ["直播内容输入", "AI 结构化分析", "内容资产生成", "多平台分发", "用户跟进转化"];

export function Dashboard() {
  return (
    <section className="section-shell py-14">
      <div className="mb-8">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-brand-blue">Operations Dashboard</p>
        <h2 className="mt-3 text-3xl font-black text-ink md:text-4xl">模拟运营数据看板</h2>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <div key={metric.label} className="card rounded-2xl p-5">
              <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-brand-blue">
                <Icon size={21} />
              </div>
              <p className="text-sm font-semibold text-muted">{metric.label}</p>
              <p className="mt-2 text-2xl font-black text-ink">{metric.value}</p>
            </div>
          );
        })}
      </div>
      <div className="card mt-5 rounded-[24px] p-5 md:p-6">
        <h3 className="mb-5 text-xl font-black text-ink">内容资产漏斗</h3>
        <div className="grid gap-3 md:grid-cols-5">
          {funnel.map((item, index) => (
            <div key={item} className="relative rounded-2xl border border-line bg-white p-4 text-center">
              <span className="mx-auto mb-3 flex h-9 w-9 items-center justify-center rounded-full bg-brand-gradient text-sm font-bold text-white">
                {index + 1}
              </span>
              <p className="text-sm font-bold text-ink">{item}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
