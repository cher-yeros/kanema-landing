"use client";

import { communityMemberPath } from "@/lib/site-url";
import { USERNAME_MENTION_RE } from "@/lib/username";

type MarkdownRendererProps = {
  content: string;
  className?: string;
};

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function linkifyMentions(html: string): string {
  return html.replace(USERNAME_MENTION_RE, (full, prefix: string, user: string) => {
    const href = communityMemberPath(user.toLowerCase());
    return `${prefix}<a href="${href}" class="mention">@${user.toLowerCase()}</a>`;
  });
}

function basicMarkdownToHtml(md: string): string {
  let html = escapeHtml(md);
  html = html.replace(/```([\s\S]*?)```/g, "<pre><code>$1</code></pre>");
  html = html.replace(/`([^`]+)`/g, "<code>$1</code>");
  html = html.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  html = html.replace(/\*([^*]+)\*/g, "<em>$1</em>");
  html = html.replace(
    /\[([^\]]+)\]\(([^)]+)\)/g,
    '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>',
  );
  html = linkifyMentions(html);
  html = html.replace(/\n/g, "<br />");
  return html;
}

export function MarkdownRenderer({
  content,
  className,
}: MarkdownRendererProps) {
  return (
    <div
      className={`forum-markdown ${className ?? ""}`}
      dangerouslySetInnerHTML={{ __html: basicMarkdownToHtml(content) }}
    />
  );
}
