import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";
import { useNavigate } from "react-router-dom";
import { Copy, Check, Terminal, ExternalLink, ArrowRight } from "lucide-react";
import { getActionCardMeta } from "./ActionCard";

function stripEmojis(text) {
  if (typeof text !== "string") return text;
  return text
    .replace(/[\u{1F300}-\u{1F6FF}\u{1F900}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F600}-\u{1F64F}\u{1F900}-\u{1F9FF}]/gu, "")
    .replace(/^[\s🚀📚📊🎯🏢📄🎙️💬💼🎓📈⚔️✨💡🔥⚡]+/, "")
    .trim();
}

function cleanLinkChildren(children) {
  if (typeof children === "string") {
    return stripEmojis(children);
  }
  if (Array.isArray(children)) {
    return children.map((child) => (typeof child === "string" ? stripEmojis(child) : child));
  }
  return children;
}

function CodeBlock({ node, inline, className, children, onNavigate, ...props }) {
  const [copied, setCopied] = useState(false);
  const navigate = useNavigate();

  const match = /language-(\w+)/.exec(className || "");
  const language = match ? match[1].toLowerCase() : "";
  const codeString = String(children).replace(/\n$/, "");

  // In react-markdown v9+, inline is undefined on code elements. Check for language or newlines.
  const isInline = inline !== undefined ? inline : (!match && !String(children).includes("\n"));

  const handleCopy = () => {
    try {
      navigator.clipboard.writeText(codeString);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      console.warn("Copy failed:", e);
    }
  };

  if (isInline) {
    return (
      <code className="px-1.5 py-0.5 rounded bg-surface-2 text-indigo-ink font-mono text-[11px] font-medium border border-line break-words" {...props}>
        {children}
      </code>
    );
  }

  const isExecutableLang = [
    "cpp", "c", "java", "python", "py", "javascript", "js", "typescript", "ts", "jsx", "tsx", "sql", "go", "rust", "csharp", "cs"
  ].includes(language);

  return (
    <div className="my-2.5 rounded-xl border border-line bg-[#0C0C10] text-zinc-100 overflow-hidden max-w-full">
      <div className="px-3 py-1.5 bg-zinc-900/90 border-b border-white/10 flex items-center justify-between text-xs font-mono text-zinc-300">
        <span className="uppercase text-[10px] font-semibold tracking-wider text-indigo-400 bg-indigo-500/15 border border-indigo-500/25 px-2 py-0.5 rounded">
          {language || "code"}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center gap-1.5 text-[11px] px-2 py-0.5 rounded bg-white/10 hover:bg-white/15 text-zinc-100 transition-colors cursor-pointer font-mono"
          >
            {copied ? (
              <>
                <Check className="w-3 h-3 text-emerald-400" />
                <span className="text-emerald-400">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3 text-zinc-400" />
                <span>Copy</span>
              </>
            )}
          </button>

          {isExecutableLang && (
            <button
              type="button"
              onClick={() => {
                onNavigate?.();
                navigate("/app/coding");
              }}
              className="flex items-center gap-1.5 text-[11px] px-2 py-0.5 rounded bg-white/10 hover:bg-white/15 text-zinc-100 transition-colors cursor-pointer font-mono"
            >
              <Terminal className="w-3 h-3 text-indigo-400" />
              <span>IDE</span>
            </button>
          )}
        </div>
      </div>
      <div className="p-3 overflow-x-auto font-mono text-xs text-zinc-100 leading-relaxed">
        <pre className="!bg-transparent !p-0 !m-0">
          <code>{codeString}</code>
        </pre>
      </div>
    </div>
  );
}

function CustomLink({ href = "", children, onNavigate, ...props }) {
  const navigate = useNavigate();

  if (!href) return <span>{children}</span>;

  const isInternalApp = href.startsWith("/app") || (href.startsWith("/") && !href.startsWith("//"));
  const meta = isInternalApp ? getActionCardMeta(href) : null;
  const Icon = meta?.icon || ExternalLink;

  const handleClick = (e) => {
    if (isInternalApp) {
      e.preventDefault();
      onNavigate?.();
      navigate(href);
    } else {
      onNavigate?.();
    }
  };

  const cleanedChildren = cleanLinkChildren(children);

  return (
    <a
      href={href}
      onClick={handleClick}
      target={isInternalApp ? undefined : "_blank"}
      rel={isInternalApp ? undefined : "noopener noreferrer"}
      className="inline-flex items-center gap-1.5 font-medium text-indigo-ink hover:underline px-2 py-0.5 rounded bg-indigo-soft border border-indigo-line text-xs font-sans align-baseline cursor-pointer my-0.5"
      {...props}
    >
      <Icon className="w-3 h-3 text-indigo-ink shrink-0" />
      <span className="truncate">{cleanedChildren}</span>
      {isInternalApp ? (
        <ArrowRight className="w-3 h-3 text-indigo-ink shrink-0" />
      ) : (
        <ExternalLink className="w-3 h-3 text-indigo-ink shrink-0" />
      )}
    </a>
  );
}

export default function MarkdownRenderer({ content, onNavigate, className = "" }) {
  if (!content) return null;

  return (
    <div className={`max-w-none text-ink text-sm sm:text-[14.5px] leading-relaxed space-y-2.5 font-sans [&_.katex-display]:overflow-x-auto [&_.katex-display]:py-1.5 [&_.katex]:text-ink ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={{
          code: (props) => <CodeBlock {...props} onNavigate={onNavigate} />,
          a: (props) => <CustomLink {...props} onNavigate={onNavigate} />,
          h1: ({ node, ...props }) => (
            <h1 className="text-base sm:text-lg font-semibold text-ink tracking-tight mt-3.5 mb-2 pb-1.5 border-b border-line" {...props} />
          ),
          h2: ({ node, ...props }) => (
            <h2 className="text-sm sm:text-base font-semibold text-ink tracking-tight mt-3 mb-1.5" {...props} />
          ),
          h3: ({ node, ...props }) => (
            <h3 className="text-sm sm:text-[15px] font-semibold text-ink tracking-tight mt-2.5 mb-1" {...props} />
          ),
          p: ({ node, ...props }) => (
            <p className="my-1.5 leading-relaxed text-ink text-sm sm:text-[14.5px]" {...props} />
          ),
          ul: ({ node, ...props }) => (
            <ul className="my-1.5 space-y-1.5 text-ink text-sm sm:text-[14.5px] list-disc list-inside marker:text-indigo-ink" {...props} />
          ),
          ol: ({ node, ...props }) => (
            <ol className="my-1.5 space-y-1.5 text-ink list-decimal list-inside text-sm sm:text-[14.5px] marker:text-indigo-ink font-mono" {...props} />
          ),
          li: ({ node, ...props }) => (
            <li className="leading-relaxed" {...props} />
          ),
          blockquote: ({ node, ...props }) => (
            <blockquote className="my-2.5 pl-3.5 py-1.5 border-l-2 border-indigo-accent bg-surface-2 text-ink rounded-r text-sm sm:text-[14.5px] leading-relaxed" {...props} />
          ),
          table: ({ node, ...props }) => (
            <div className="my-2.5 overflow-x-auto rounded-xl border border-line bg-surface">
              <table className="w-full text-left text-xs sm:text-sm font-sans border-collapse" {...props} />
            </div>
          ),
          thead: ({ node, ...props }) => (
            <thead className="bg-surface-2 text-ink font-semibold text-xs uppercase tracking-wider border-b border-line" {...props} />
          ),
          tbody: ({ node, ...props }) => (
            <tbody className="divide-y divide-line" {...props} />
          ),
          tr: ({ node, ...props }) => (
            <tr className="hover:bg-surface-hover transition-colors" {...props} />
          ),
          th: ({ node, ...props }) => (
            <th className="px-3.5 py-2 font-semibold text-ink" {...props} />
          ),
          td: ({ node, ...props }) => (
            <td className="px-3.5 py-2 text-ink align-top" {...props} />
          ),
          hr: ({ node, ...props }) => (
            <hr className="my-2.5 border-line" {...props} />
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
