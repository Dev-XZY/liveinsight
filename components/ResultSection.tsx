"use client";

import { CheckCircle2, Copy, Download, Lightbulb, Radar, Sparkles, Target, UserRoundCheck } from "lucide-react";
import type { ReactNode } from "react";
import { buildMarkdown, safeFileName } from "@/lib/markdown";
import type { AnalyzeRequest, AnalyzeResponse, InputSource } from "@/lib/types";
import { ClipCards } from "./ClipCards";
import { FAQSection } from "./FAQSection";
import { QualityScore } from "./QualityScore";
import { SocialPosts } from "./SocialPosts";
import { Timeline } from "./Timeline";

interface ResultSectionProps {
  input: AnalyzeRequest;
  inputSource: InputSource;
  result: AnalyzeResponse | null;
  onCopy: (text: string) => void;
  onExport: (message: string) => void;
}

function SectionCard({
  title,
  icon,
  children
}: {
  title: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="card rounded-[24px] p-5 md:p-6">
      <div className="mb-5 flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-brand-blue">
          {icon}
        </span>
        <h3 className="text-xl font-black text-ink">{title}</h3>
      </div>
      {children}
    </section>
  );
}

function sourceLabel(inputSource: InputSource) {
  const labels: Record<InputSource, string> = {
    text: "文本输入",
    upload: "视频/音频上传",
    video_asr: "视频上传 + ASR转写",
    video_mock: "视频上传 + ASR未完成",
    audio_asr: "音频上传 + ASR转写",
    audio_mock: "音频上传 + ASR未完成"
  };
  return labels[inputSource];
}

function shouldShowNotice(notice?: string) {
  if (!notice) return false;
  return !/模型接口|兜底|未配置 LLM|本地结构化|返回结构不完整|合法 JSON|分析服务出现异常/.test(notice);
}

export function ResultSection({ input, inputSource, result, onCopy, onExport }: ResultSectionProps) {
  if (!result) {
    return (
      <section id="results" className="section-shell py-14">
        <div className="rounded-[28px] border border-dashed border-blue-200 bg-white/70 p-10 text-center">
          <Sparkles className="mx-auto text-brand-blue" size={34} />
          <h2 className="mt-4 text-2xl font-black text-ink">等待生成 AI 分析结果</h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-muted">
            上传视频/音频或输入直播转写文本后，这里会展示一句话价值、三句话摘要、时间轴、切片建议、FAQ、多平台文案、跟进线索和质量评分。
          </p>
        </div>
      </section>
    );
  }

  const markdown = buildMarkdown(input, result);

  const exportMarkdown = () => {
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `LiveInsight_${safeFileName(input.title || "未命名直播")}_分析结果.md`;
    anchor.click();
    URL.revokeObjectURL(url);
    onExport("Markdown 已导出");
  };

  return (
    <section id="results" className="section-shell py-14">
      <div className="mb-7 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-brand-blue">AI Analysis</p>
          <h2 className="mt-3 text-3xl font-black text-ink md:text-4xl">AI 分析结果</h2>
          <p className="mt-3 max-w-3xl rounded-2xl bg-blue-50 px-4 py-3 text-sm leading-6 text-ink">
            当前内容来源：{sourceLabel(inputSource)}。{inputSource === "text" ? "文本转写已参与分析。" : "视频截图与切片信息已作为内容结构提示参与分析。"}
          </p>
          {shouldShowNotice(result.notice) ? (
            <p className="mt-3 inline-flex rounded-full bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-700">
              {result.notice}
            </p>
          ) : null}
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            onClick={() => onCopy(markdown)}
            className="focus-ring inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-white px-4 py-3 text-sm font-semibold text-ink shadow-sm transition hover:bg-blue-50"
          >
            <Copy size={17} />
            复制完整结果
          </button>
          <button
            onClick={exportMarkdown}
            className="focus-ring inline-flex items-center justify-center gap-2 rounded-xl bg-brand-gradient px-4 py-3 text-sm font-semibold text-white shadow-soft transition hover:-translate-y-0.5"
          >
            <Download size={17} />
            导出 Markdown
          </button>
        </div>
      </div>

      <div className="space-y-5">
        <div className="rounded-[28px] bg-brand-gradient p-[1px] shadow-soft">
          <div className="rounded-[27px] bg-white p-6 md:p-8">
            <div className="mb-4 flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-brand-blue">
                <Radar size={21} />
              </span>
              <h3 className="text-xl font-black text-ink">一句话核心价值</h3>
            </div>
            <p className="text-2xl font-black leading-10 text-ink md:text-3xl">{result.one_sentence_intro}</p>
          </div>
        </div>

        <SectionCard title="三句话摘要" icon={<CheckCircle2 size={21} />}>
          <div className="grid gap-3 md:grid-cols-3">
            {result.summary.map((item, index) => (
              <div key={item} className="rounded-2xl border border-line bg-white p-4">
                <span className="mb-3 inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-brand-blue">
                  摘要 {index + 1}
                </span>
                <p className="text-sm leading-6 text-muted">{item}</p>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="时间轴回顾" icon={<Target size={21} />}>
          <Timeline items={result.timeline} />
        </SectionCard>

        <SectionCard title="高价值切片建议" icon={<Sparkles size={21} />}>
          <ClipCards clips={result.highlight_clips} onCopy={onCopy} />
        </SectionCard>

        <SectionCard title="用户 FAQ" icon={<Lightbulb size={21} />}>
          <FAQSection items={result.faq} />
        </SectionCard>

        <SectionCard title="多平台传播文案" icon={<Copy size={21} />}>
          <SocialPosts posts={result.social_posts} onCopy={onCopy} />
        </SectionCard>

        <SectionCard title="运营跟进建议" icon={<Target size={21} />}>
          <ul className="grid gap-3 md:grid-cols-2">
            {result.operation_suggestions.map((item) => (
              <li key={item} className="rounded-2xl border border-line bg-white p-4 text-sm leading-6 text-muted">
                <span className="mr-2 font-black text-brand-blue">•</span>
                {item}
              </li>
            ))}
          </ul>
        </SectionCard>

        <SectionCard title="销售/运营跟进线索" icon={<UserRoundCheck size={21} />}>
          <div className="grid gap-4 lg:grid-cols-3">
            {result.lead_followup.map((lead) => (
              <article key={lead.user_type} className="rounded-2xl border border-line bg-white p-5">
                <h4 className="font-bold text-ink">{lead.user_type}</h4>
                <p className="mt-3 text-sm leading-6 text-muted">{lead.followup_action}</p>
                <div className="mt-4 rounded-xl bg-cloud p-3 text-sm leading-6 text-ink">{lead.message_template}</div>
              </article>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="内容质量评分" icon={<Radar size={21} />}>
          <QualityScore score={result.quality_score} />
        </SectionCard>
      </div>
    </section>
  );
}
