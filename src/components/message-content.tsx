"use client";
import { memo, useRef, useState, type ReactNode } from "react";
import Markdown from "react-markdown";
import { Check, Copy } from "lucide-react";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import rehypeHighlight from "rehype-highlight";

function CodeBlock({ children }: { children?: ReactNode }) {
  const pre = useRef<HTMLPreElement>(null);
  const [status, setStatus] = useState("");
  return (
    <div className="code-block">
      <button
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(pre.current?.textContent || "");
            setStatus("Đã sao chép");
          } catch {
            setStatus("Không thể sao chép");
          }
          setTimeout(() => setStatus(""), 2200);
        }}
      >
        {status === "Đã sao chép" ? <Check size={14} /> : <Copy size={14} />}
        {status || "Sao chép mã"}
      </button>
      <pre ref={pre}>{children}</pre>
    </div>
  );
}

export const MessageContent = memo(function MessageContent({
  text,
}: {
  text: string;
}) {
  return (
    <div className="markdown">
      <Markdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex, rehypeHighlight]}
        components={{
          pre: CodeBlock,
          img: ({ src, alt }) => {
            if (typeof src !== "string") return null;
            if (!/^\/api\/(?:images|files)\/[\w-]+$/.test(src))
              return (
                <a href={src} rel="noreferrer" target="_blank">
                  {alt || "Mở ảnh ngoài"}
                </a>
              );
            // Only load private, same-origin media inline.
            // eslint-disable-next-line @next/next/no-img-element
            return <img src={src} alt={alt || "Hình ảnh"} />;
          },
          a: ({ href, children }) => (
            <a
              href={href}
              target={href?.startsWith("/api/") ? undefined : "_blank"}
              rel="noreferrer"
            >
              {children}
            </a>
          ),
        }}
      >
        {text}
      </Markdown>
    </div>
  );
});
