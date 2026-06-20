export type LiveScene =
  | "企业产品发布会"
  | "招聘宣讲"
  | "课程直播"
  | "技术分享"
  | "客户培训"
  | "其他";

export interface AnalyzeRequest {
  title: string;
  scene: LiveScene | string;
  platform: string;
  transcript: string;
}

export type InputSource = "text" | "upload" | "video_asr" | "video_mock" | "audio_asr" | "audio_mock";

export interface TimelineItem {
  time_range: string;
  topic: string;
  key_points: string[];
  operation_value: string;
}

export interface HighlightClip {
  clip_title: string;
  recommended_duration: string;
  reason: string;
  target_platform: string;
  script: string;
}

export interface FAQItem {
  question: string;
  answer: string;
  use_case: string;
}

export interface SocialPosts {
  xiaohongshu_titles: string[];
  wechat_article_title: string;
  bilibili_title: string;
  community_post: string;
  moments_post: string;
}

export interface LeadFollowup {
  user_type: string;
  followup_action: string;
  message_template: string;
}

export interface QualityScore {
  content_reuse_score: number;
  conversion_potential_score: number;
  clarity_score: number;
  reason: string;
}

export interface AnalyzeResult {
  one_sentence_intro: string;
  summary: string[];
  timeline: TimelineItem[];
  highlight_clips: HighlightClip[];
  faq: FAQItem[];
  social_posts: SocialPosts;
  operation_suggestions: string[];
  lead_followup: LeadFollowup[];
  quality_score: QualityScore;
}

export interface AnalyzeResponse extends AnalyzeResult {
  source?: "llm" | "mock";
  notice?: string;
}
