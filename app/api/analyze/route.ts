import { NextResponse } from "next/server";
import { buildFallbackAnalyzeResult, mockAnalyzeResult } from "@/lib/mockData";
import { buildAnalyzePrompt } from "@/lib/prompt";
import type { AnalyzeRequest, AnalyzeResult } from "@/lib/types";

export const runtime = "nodejs";

function withMock(notice: string, payload?: AnalyzeRequest) {
  const fallback = payload ? buildFallbackAnalyzeResult(payload) : mockAnalyzeResult;
  return NextResponse.json({
    ...sanitizeAnalyzeResult(fallback),
    source: "mock",
    notice
  });
}

function cleanModelText(text: string) {
  return text
    .trim()
    .replace(/^```(?:json)?/i, "")
    .replace(/```$/i, "")
    .trim();
}

function clampScore(value: unknown) {
  const number = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(number)) return 0;
  return Math.max(0, Math.min(100, Math.round(number)));
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.length > 0 && value.every((item) => typeof item === "string");
}

function normalizeResult(value: unknown): AnalyzeResult | null {
  if (!value || typeof value !== "object") return null;
  const data = value as AnalyzeResult;

  if (
    typeof data.one_sentence_intro !== "string" ||
    !isStringArray(data.summary) ||
    !Array.isArray(data.timeline) ||
    !Array.isArray(data.highlight_clips) ||
    !Array.isArray(data.faq) ||
    !data.social_posts ||
    !Array.isArray(data.operation_suggestions) ||
    !Array.isArray(data.lead_followup) ||
    !data.quality_score
  ) {
    return null;
  }

  return sanitizeAnalyzeResult({
    ...data,
    summary: data.summary.slice(0, 3),
    quality_score: {
      ...data.quality_score,
      content_reuse_score: clampScore(data.quality_score.content_reuse_score),
      conversion_potential_score: clampScore(data.quality_score.conversion_potential_score),
      clarity_score: clampScore(data.quality_score.clarity_score)
    }
  });
}

function sanitizeText(text: string) {
  return text
    .replace(/【第\s*\d+\s*段[^】]*】/g, "")
    .replace(/\b摘要\s*\d+\b/g, "")
    .replace(/\bStep\s*\d+\b/gi, "")
    .replace(/^\s*[\d一二三四五六七八九十]+[、.]\s*/g, "")
    .replace(/\s+([，。！？；：])/g, "$1")
    .replace(/\s{2,}/g, " ")
    .replace(/^\s*[，。；：、]\s*/g, "")
    .trim();
}

function ensureSixHighlightClips(result: AnalyzeResult): AnalyzeResult["highlight_clips"] {
  const context = [
    result.one_sentence_intro,
    ...result.summary,
    ...result.timeline.flatMap((item) => [item.topic, ...item.key_points, item.operation_value])
  ]
    .map(sanitizeText)
    .filter(Boolean);
  const pickContext = (index: number, fallback: string) => context[index % Math.max(1, context.length)] || fallback;
  const shortText = (text: string, max = 28) => (text.length > max ? `${text.slice(0, max)}...` : text);

  const seen = new Set<string>();
  const cleaned = result.highlight_clips
    .map((clip) => ({
      ...clip,
      clip_title: sanitizeText(clip.clip_title),
      reason: sanitizeText(clip.reason),
      script: sanitizeText(clip.script)
    }))
    .filter((clip) => {
      const key = `${clip.target_platform}|${clip.clip_title}|${clip.script}`.replace(/\s+/g, "");
      if (seen.has(key)) return false;
      seen.add(key);
      return Boolean(clip.clip_title && clip.script);
    });
  const base = cleaned.length ? [...cleaned] : [
    {
      clip_title: "直播核心观点切片",
      recommended_duration: "30-45 秒",
      reason: "适合提炼直播中最清晰的主张，作为二次传播开场。",
      target_platform: "小红书 / B站",
      script: "这场直播最值得复用的部分，是把核心观点重新包装成短视频开场，让用户先理解为什么这段内容值得看。"
    }
  ];
  const templates = [
    {
      clip_title: `开场痛点：${shortText(pickContext(1, "用户核心问题"), 14)}`,
      recommended_duration: "25-40 秒",
      reason: `围绕“${shortText(pickContext(1, "用户痛点"), 34)}”建立共鸣，适合短视频首发和投流素材。`,
      target_platform: "抖音 / 小红书",
      script: `先用一个真实问题抓住用户：${pickContext(1, "这场视频开头讲清楚了目标用户最关心的痛点。")} 这类内容适合放在短视频前 5 秒，先让观众知道“为什么和我有关”。`
    },
    {
      clip_title: `解决方案：${shortText(pickContext(2, "核心能力"), 14)}`,
      recommended_duration: "35-60 秒",
      reason: `承接痛点后展示“${shortText(pickContext(2, "解决方案"), 34)}”，能把抽象价值变成可理解的流程。`,
      target_platform: "B站 / 视频号",
      script: `这一段适合做成方案说明：先抛出问题，再展示解决路径，最后落到结果。视频中的关键表达是：${pickContext(2, "方案如何解决用户问题，并带来可见结果。")}`
    },
    {
      clip_title: `价值证明：${shortText(pickContext(3, "结果提升"), 14)}`,
      recommended_duration: "20-35 秒",
      reason: `突出“${shortText(pickContext(3, "效率或结果"), 34)}”，适合面向决策者传播。`,
      target_platform: "朋友圈 / 企业微信",
      script: `这条切片要讲清楚价值闭环：${pickContext(3, "它带来的不是单点功能，而是效率、复用和转化结果的提升。")} 用结果表达，比单纯讲功能更容易被记住。`
    },
    {
      clip_title: `问答资产：${shortText(pickContext(4, "用户关切"), 14)}`,
      recommended_duration: "30-50 秒",
      reason: `围绕“${shortText(pickContext(4, "用户关切"), 34)}”沉淀 FAQ，适合客服、销售和社群复用。`,
      target_platform: "社群 / 公众号",
      script: `这段适合整理成问答卡片。用户真正关心的是：${pickContext(4, "这个问题如何被解释、回答和落地。")} 把回答沉淀下来，后续社群和销售都能复用。`
    },
    {
      clip_title: `趋势判断：${shortText(pickContext(5, "行业变化"), 14)}`,
      recommended_duration: "35-55 秒",
      reason: `从“${shortText(pickContext(5, "行业变化"), 34)}”切入，适合做深度平台的观点切片。`,
      target_platform: "公众号 / B站",
      script: `这条不要只讲功能，要讲趋势：${pickContext(5, "视频内容正在从一次性观看，变成可沉淀、可复用、可转化的长期资产。")}`
    },
    {
      clip_title: `行动清单：${shortText(pickContext(6, "后续动作"), 14)}`,
      recommended_duration: "25-45 秒",
      reason: `把“${shortText(pickContext(6, "后续动作"), 34)}”转成清单，适合引导收藏和团队协作。`,
      target_platform: "社群 / 朋友圈",
      script: `结尾切片可以直接给行动建议：${pickContext(6, "先整理重点，再标记高光片段，最后围绕用户问题做后续分发和跟进。")}`
    },
    {
      clip_title: `封面金句：${shortText(pickContext(0, "核心价值"), 14)}`,
      recommended_duration: "15-25 秒",
      reason: `“${shortText(pickContext(0, "核心价值"), 34)}”适合提炼成封面标题、开屏字幕和二创素材。`,
      target_platform: "小红书 / B站",
      script: `可以把这句话做成封面主文案：${pickContext(0, "这场视频最核心的价值值得被单独拎出来传播。")}`
    },
    {
      clip_title: `跟进入口：${shortText(pickContext(7, "转化线索"), 14)}`,
      recommended_duration: "30-45 秒",
      reason: `把“${shortText(pickContext(7, "转化线索"), 34)}”连接到后续跟进，适合 ToB 转化场景。`,
      target_platform: "企业微信 / 社群",
      script: `这条切片适合给销售和私域团队：${pickContext(7, "把用户兴趣点整理成后续沟通入口，让内容继续服务转化。")}`
    }
  ];

  let templateIndex = 0;
  while (base.length < 6) {
    const template = templates[templateIndex % templates.length];
    templateIndex += 1;
    const key = `${template.target_platform}|${template.clip_title}|${template.script}`.replace(/\s+/g, "");
    if (seen.has(key)) continue;
    seen.add(key);
    base.push({ ...template });
  }

  return base.slice(0, 6);
}

function sanitizeAnalyzeResult(result: AnalyzeResult): AnalyzeResult {
  return {
    ...result,
    one_sentence_intro: sanitizeText(result.one_sentence_intro),
    summary: result.summary.map(sanitizeText).filter(Boolean).slice(0, 3),
    timeline: result.timeline.map((item) => ({
      ...item,
      topic: sanitizeText(item.topic),
      key_points: item.key_points.map(sanitizeText).filter(Boolean),
      operation_value: sanitizeText(item.operation_value)
    })),
    highlight_clips: ensureSixHighlightClips(result),
    faq: result.faq.map((item) => ({
      ...item,
      question: sanitizeText(item.question),
      answer: sanitizeText(item.answer),
      use_case: sanitizeText(item.use_case)
    })),
    social_posts: {
      xiaohongshu_titles: result.social_posts.xiaohongshu_titles.map(sanitizeText).filter(Boolean),
      wechat_article_title: sanitizeText(result.social_posts.wechat_article_title),
      bilibili_title: sanitizeText(result.social_posts.bilibili_title),
      community_post: sanitizeText(result.social_posts.community_post),
      moments_post: sanitizeText(result.social_posts.moments_post)
    },
    operation_suggestions: result.operation_suggestions.map(sanitizeText).filter(Boolean),
    lead_followup: result.lead_followup.map((lead) => ({
      ...lead,
      user_type: sanitizeText(lead.user_type),
      followup_action: sanitizeText(lead.followup_action),
      message_template: sanitizeText(lead.message_template)
    })),
    quality_score: {
      ...result.quality_score,
      reason: sanitizeText(result.quality_score.reason)
    }
  };
}

async function callLLM(payload: AnalyzeRequest) {
  const apiKey = process.env.LLM_API_KEY;
  const baseUrl = process.env.LLM_BASE_URL || "https://api.openai.com/v1";
  const model = process.env.LLM_MODEL || "gpt-4o-mini";
  const timeoutMs = Number(process.env.LLM_TIMEOUT_MS || 120000);

  if (!apiKey || apiKey === "your_api_key") {
    return { result: null, notice: "未配置 LLM_API_KEY，当前结果为基于真实转写文本的本地结构化兜底。" };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  let response: Response;

  try {
    response = await fetch(`${baseUrl.replace(/\/$/, "")}/chat/completions`, {
      method: "POST",
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model,
        temperature: 0.3,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content: "你只输出合法 JSON，不输出 Markdown、代码块或解释文字。"
          },
          {
            role: "user",
            content: buildAnalyzePrompt(payload)
          }
        ]
      })
    });
  } catch (error) {
    const timeoutNotice =
      error instanceof Error && error.name === "AbortError"
        ? "模型接口响应超时，当前结果为基于真实转写文本的本地结构化兜底。"
        : "模型接口调用失败，当前结果为基于真实转写文本的本地结构化兜底。";
    return { result: null, notice: timeoutNotice };
  } finally {
    clearTimeout(timeout);
  }

  if (!response.ok) {
    return { result: null, notice: `模型接口返回 ${response.status}，当前结果为基于真实转写文本的本地结构化兜底。` };
  }

  const json = await response.json();
  const content = json?.choices?.[0]?.message?.content;

  if (typeof content !== "string") {
    return { result: null, notice: "模型未返回有效内容，当前结果为基于真实转写文本的本地结构化兜底。" };
  }

  try {
    const parsed = JSON.parse(cleanModelText(content));
    return { result: normalizeResult(parsed), notice: "模型返回结构不完整，当前结果已补齐为 6 条高价值切片。" };
  } catch {
    return { result: null, notice: "模型返回不是合法 JSON，当前结果为基于真实转写文本的本地结构化兜底。" };
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<AnalyzeRequest>;
    const title = String(body.title || "").trim();
    const scene = String(body.scene || "").trim();
    const platform = String(body.platform || "").trim();
    const transcript = String(body.transcript || "").trim();

    if (!transcript) {
      return NextResponse.json({ error: "直播转写文本不能为空。" }, { status: 400 });
    }

    const payload: AnalyzeRequest = {
      title: title || "未命名直播",
      scene: scene || "其他",
      platform: platform || "全平台",
      transcript
    };

    const { result, notice } = await callLLM(payload);

    if (!result) {
      return withMock(notice, payload);
    }

    return NextResponse.json({
      ...result,
      source: "llm"
    });
  } catch (error) {
    console.error("[LiveInsight] analyze failed", error);
    return withMock("分析服务出现异常，已自动使用兜底数据保证 Demo 可继续体验。");
  }
}
