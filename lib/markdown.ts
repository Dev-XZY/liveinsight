import type { AnalyzeRequest, AnalyzeResult } from "./types";

const list = (items: string[]) => items.map((item) => `- ${item}`).join("\n");

export function safeFileName(value: string) {
  return value.replace(/[\\/:*?"<>|]/g, "_").replace(/\s+/g, "_").slice(0, 80);
}

export function buildMarkdown(input: AnalyzeRequest, result: AnalyzeResult) {
  const lines = [
    `# LiveInsight 分析结果：${input.title}`,
    "",
    `- 直播标题：${input.title}`,
    `- 直播场景：${input.scene}`,
    `- 目标平台：${input.platform}`,
    "",
    "## 一句话核心价值",
    "",
    result.one_sentence_intro,
    "",
    "## 三句话摘要",
    "",
    list(result.summary),
    "",
    "## 时间轴回顾",
    "",
    ...result.timeline.flatMap((item) => [
      `### ${item.time_range} ${item.topic}`,
      "",
      list(item.key_points),
      "",
      `运营价值：${item.operation_value}`,
      ""
    ]),
    "## 高价值切片建议",
    "",
    ...result.highlight_clips.flatMap((clip) => [
      `### ${clip.clip_title}`,
      "",
      `- 建议时长：${clip.recommended_duration}`,
      `- 适合平台：${clip.target_platform}`,
      `- 推荐理由：${clip.reason}`,
      "",
      `文案：${clip.script}`,
      ""
    ]),
    "## 用户 FAQ",
    "",
    ...result.faq.flatMap((item) => [
      `### Q：${item.question}`,
      "",
      `A：${item.answer}`,
      "",
      `使用场景：${item.use_case}`,
      ""
    ]),
    "## 多平台传播文案",
    "",
    "### 小红书标题",
    "",
    list(result.social_posts.xiaohongshu_titles),
    "",
    `### 公众号标题\n\n${result.social_posts.wechat_article_title}`,
    "",
    `### B站标题\n\n${result.social_posts.bilibili_title}`,
    "",
    `### 社群文案\n\n${result.social_posts.community_post}`,
    "",
    `### 朋友圈文案\n\n${result.social_posts.moments_post}`,
    "",
    "## 运营跟进建议",
    "",
    list(result.operation_suggestions),
    "",
    "## 销售/运营跟进线索",
    "",
    ...result.lead_followup.flatMap((lead) => [
      `### ${lead.user_type}`,
      "",
      `- 建议动作：${lead.followup_action}`,
      `- 跟进话术：${lead.message_template}`,
      ""
    ]),
    "## 内容质量评分",
    "",
    `- 内容复用价值：${result.quality_score.content_reuse_score}/100`,
    `- 潜在转化价值：${result.quality_score.conversion_potential_score}/100`,
    `- 内容清晰度：${result.quality_score.clarity_score}/100`,
    `- 评分理由：${result.quality_score.reason}`,
    "",
    "---",
    "",
    "由 LiveInsight 生成。直播不是结束在“下播”，而是结束在“内容被再次分发和转化”。"
  ];

  return lines.join("\n");
}
