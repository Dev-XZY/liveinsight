"use client";

import { Copy, MessageSquareText } from "lucide-react";
import type { SocialPosts as SocialPostsType } from "@/lib/types";

interface SocialPostsProps {
  posts: SocialPostsType;
  onCopy: (text: string) => void;
}

export function SocialPosts({ posts, onCopy }: SocialPostsProps) {
  const postItems = [
    ["公众号标题", posts.wechat_article_title],
    ["B站标题", posts.bilibili_title],
    ["社群文案", posts.community_post],
    ["朋友圈文案", posts.moments_post]
  ];

  return (
    <div className="space-y-4">
      <article className="rounded-2xl border border-line bg-white p-5">
        <div className="mb-4 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-brand-blue">
            <MessageSquareText size={18} />
          </span>
          <h4 className="font-bold text-ink">小红书标题</h4>
        </div>
        <div className="grid gap-2 md:grid-cols-3">
          {posts.xiaohongshu_titles.map((title) => (
            <button
              key={title}
              onClick={() => onCopy(title)}
              className="focus-ring rounded-xl border border-line bg-cloud p-3 text-left text-sm font-semibold leading-6 text-ink transition hover:border-blue-200 hover:bg-white"
            >
              {title}
            </button>
          ))}
        </div>
      </article>
      <div className="grid gap-4 md:grid-cols-2">
        {postItems.map(([label, text]) => (
          <article key={label} className="rounded-2xl border border-line bg-white p-5">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h4 className="font-bold text-ink">{label}</h4>
              <button
                onClick={() => onCopy(text)}
                className="focus-ring inline-flex items-center gap-1 rounded-lg border border-line bg-white px-3 py-1.5 text-xs font-semibold text-muted transition hover:bg-blue-50 hover:text-ink"
              >
                <Copy size={14} />
                复制
              </button>
            </div>
            <p className="text-sm leading-6 text-muted">{text}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
