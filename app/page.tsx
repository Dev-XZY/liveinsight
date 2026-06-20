"use client";

import { useState } from "react";
import { AnalyzeForm } from "@/components/AnalyzeForm";
import { CloudArchitecture } from "@/components/CloudArchitecture";
import { Dashboard } from "@/components/Dashboard";
import { Footer } from "@/components/Footer";
import { Hero } from "@/components/Hero";
import { ResultSection } from "@/components/ResultSection";
import { Roadmap } from "@/components/Roadmap";
import { Toast } from "@/components/Toast";
import { ValueCards } from "@/components/ValueCards";
import { sampleInput } from "@/lib/mockData";
import type { AnalyzeRequest, AnalyzeResponse, InputSource } from "@/lib/types";

const emptyInput: AnalyzeRequest = {
  title: "",
  scene: "企业产品发布会",
  platform: "全平台",
  transcript: ""
};

export default function Home() {
  const [formInput, setFormInput] = useState<AnalyzeRequest>(emptyInput);
  const [lastInput, setLastInput] = useState<AnalyzeRequest>(sampleInput);
  const [lastInputSource, setLastInputSource] = useState<InputSource>("text");
  const [result, setResult] = useState<AnalyzeResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState("");

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 2400);
  };

  const scrollToAnalyze = () => {
    document.getElementById("analyze")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const fillExample = () => {
    setFormInput(sampleInput);
    setLastInput(sampleInput);
    setLastInputSource("text");
    showToast("已填入示例直播文本");
    window.setTimeout(scrollToAnalyze, 80);
  };

  const clearInput = () => {
    setFormInput(emptyInput);
    setResult(null);
    setLastInputSource("text");
    showToast("已清空输入内容");
  };

  const copyText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast("复制成功");
    } catch {
      showToast("复制失败，请检查浏览器权限");
    }
  };

  const getSourceToast = (source: InputSource) => {
    if (source === "video_asr") return "视频 ASR 转写完成，AI 分析已生成";
    if (source === "audio_asr") return "音频 ASR 转写完成，AI 分析已生成";
    if (source === "video_mock") return "视频 ASR 未完成，请检查转写配置";
    if (source === "audio_mock") return "音频 ASR 未完成，请检查转写配置";
    if (source === "upload") return "媒体内容分析已生成";
    return "分析完成";
  };

  const analyze = async (payload: AnalyzeRequest, source: InputSource = "text") => {
    setLoading(true);
    setLastInput(payload);
    setLastInputSource(source);
    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const error = await response.json().catch(() => null);
        throw new Error(error?.error || "分析失败");
      }

      const data = (await response.json()) as AnalyzeResponse;
      setResult(data);
      showToast(
        data.source === "mock"
          ? "AI 内容资产已生成"
          : getSourceToast(source)
      );
      window.setTimeout(() => {
        document.getElementById("results")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    } catch (error) {
      showToast(error instanceof Error ? error.message : "分析失败，请稍后重试");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main>
      <Hero onStart={scrollToAnalyze} onExample={fillExample} />
      <ValueCards />
      <AnalyzeForm
        initialInput={formInput}
        loading={loading}
        onSubmit={analyze}
        onExample={fillExample}
        onClear={clearInput}
      />
      <ResultSection input={lastInput} inputSource={lastInputSource} result={result} onCopy={copyText} onExport={showToast} />
      <Dashboard />
      <CloudArchitecture />
      <Roadmap />
      <Footer />
      <Toast message={toast} />
    </main>
  );
}
