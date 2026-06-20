"use client";

import { ArrowRight, PlayCircle, Sparkles } from "lucide-react";

interface HeroProps {
  onStart: () => void;
  onExample: () => void;
}

export function Hero({ onStart, onExample }: HeroProps) {
  return (
    <section id="intro" className="section-shell pt-8 md:pt-12">
      <nav className="mb-14 flex flex-col gap-4 rounded-2xl border border-white/70 bg-white/80 px-5 py-4 shadow-soft backdrop-blur md:flex-row md:items-center md:justify-between">
        <a href="#intro" className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-gradient text-white shadow-soft">
            <Sparkles size={20} />
          </span>
          <span>
            <span className="block text-lg font-bold text-ink">LiveInsight</span>
            <span className="text-xs text-muted">AI 实时直播内容运营助手</span>
          </span>
        </a>
        <div className="flex flex-wrap items-center gap-3 text-sm font-medium text-muted">
          <a className="rounded-full px-3 py-2 hover:bg-cloud hover:text-ink" href="#value">
            产品介绍
          </a>
          <button className="rounded-full px-3 py-2 hover:bg-cloud hover:text-ink" onClick={onStart}>
            开始体验
          </button>
          <a className="rounded-full px-3 py-2 hover:bg-cloud hover:text-ink" href="#cloud">
            云能力协同
          </a>
          <a className="rounded-full px-3 py-2 hover:bg-cloud hover:text-ink" href="#roadmap">
            运营计划
          </a>
        </div>
      </nav>

      <div className="grid items-center gap-10 pb-14 lg:grid-cols-[1.08fr_0.92fr]">
        <div>
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-4 py-2 text-sm font-semibold text-brand-blue shadow-sm">
            <Sparkles size={16} />
            直播不是结束在“下播”，而是结束在“内容被再次分发和转化”
          </div>
          <h1 className="text-5xl font-black tracking-normal text-ink sm:text-6xl lg:text-7xl">
            LiveInsight
          </h1>
          <p className="mt-4 text-2xl font-semibold text-ink md:text-3xl">AI 实时直播内容运营助手</p>
          <p className="mt-6 max-w-3xl text-lg leading-8 text-muted">
            面向企业直播、课程直播、招聘宣讲和技术分享，支持上传视频/音频回放或粘贴转写文本，自动生成摘要、FAQ、切片建议和多平台传播文案，让直播内容从一次性观看变成可复用的内容资产。
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <button
              onClick={onStart}
              className="focus-ring inline-flex items-center justify-center gap-2 rounded-xl bg-brand-gradient px-6 py-3 font-semibold text-white shadow-soft transition hover:-translate-y-0.5 hover:shadow-card"
            >
              开始体验
              <ArrowRight size={18} />
            </button>
            <button
              onClick={onExample}
              className="focus-ring inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-white px-6 py-3 font-semibold text-ink shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:bg-cloud"
            >
              <PlayCircle size={18} />
              查看示例
            </button>
          </div>
        </div>

        <div className="card rounded-[28px] p-5">
          <div className="rounded-2xl bg-gradient-to-br from-blue-50 via-white to-violet-50 p-5">
            <div className="mb-5 flex items-center justify-between">
              <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-brand-blue shadow-sm">
                内容资产流水线
              </span>
              <span className="text-xs text-muted">Ready</span>
            </div>
            {[
              ["01", "视频/音频上传", "上传直播回放或粘贴转写文本"],
              ["02", "真实 ASR 转写", "上传媒体、语音识别、生成文本"],
              ["03", "AI 结构化分析", "摘要、时间轴、FAQ、线索识别"],
              ["04", "运营分发转化", "切片文案、社群触达、销售跟进"]
            ].map((item) => (
              <div key={item[0]} className="mb-3 flex gap-4 rounded-2xl border border-white bg-white/86 p-4 shadow-sm">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-gradient text-sm font-bold text-white">
                  {item[0]}
                </span>
                <div>
                  <p className="font-semibold text-ink">{item[1]}</p>
                  <p className="mt-1 text-sm text-muted">{item[2]}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
