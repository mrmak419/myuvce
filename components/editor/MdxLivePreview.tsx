"use client";

import React, { useEffect, useState } from "react";
import { MDXRemote, type MDXRemoteSerializeResult } from "next-mdx-remote";
import { serialize } from "next-mdx-remote/serialize";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import { Calendar, ExternalLink, AlertCircle, Loader2 } from "lucide-react";
import { sharedMdxComponents } from "@/lib/mdx-components-map";
import { AUTHORS, type Author } from "@/lib/authors";
import type { EditorDraft } from "./types";

interface ErrorBoundaryProps {
  resetKey: string;
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class MdxPreviewErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || "Failed to render MDX preview.",
    };
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false, message: "" });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-4 my-4 rounded-xl border border-rose-200 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-500/10 text-rose-800 dark:text-rose-300 text-sm">
          <div className="flex items-center gap-2 font-bold mb-1">
            <AlertCircle className="w-4 h-4 shrink-0" />
            Component Render Error
          </div>
          <p className="text-xs font-mono break-words">{this.state.message}</p>
        </div>
      );
    }
    return this.props.children;
  }
}

interface MdxLivePreviewProps {
  draft: EditorDraft;
}

export default function MdxLivePreview({ draft }: MdxLivePreviewProps) {
  const [compiled, setCompiled] = useState<MDXRemoteSerializeResult | null>(null);
  const [compileError, setCompileError] = useState<string | null>(null);
  const [isCompiling, setIsCompiling] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const timer = setTimeout(async () => {
      if (!cancelled) {
        setIsCompiling(true);
      }
      try {
        const result = await serialize(draft.content || "", {
          mdxOptions: {
            remarkPlugins: [remarkGfm],
            rehypePlugins: [rehypeSlug],
          },
        });
        if (!cancelled) {
          setCompiled(result);
          setCompileError(null);
        }
      } catch (err) {
        if (!cancelled) {
          const msg =
            err instanceof Error
              ? err.message
              : "Invalid MDX syntax. Check unclosed JSX tags.";
          setCompileError(msg);
        }
      } finally {
        if (!cancelled) {
          setIsCompiling(false);
        }
      }
    }, 180);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [draft.content]);

  // Match author resolution logic from app/blog/[slug]/page.tsx + customAuthor support
  const matchedBuiltinAuthor: Author | null = (() => {
    if (!draft.author.trim()) return null;
    const key =
      Object.keys(AUTHORS).find((k) => AUTHORS[k].name === draft.author) ||
      draft.author.toLowerCase().split(" ")[0];
    return AUTHORS[key] || null;
  })();

  const activeAuthor: Author | null =
    draft.author.trim() &&
    draft.customAuthor &&
    draft.customAuthor.name === draft.author
      ? draft.customAuthor
      : matchedBuiltinAuthor;

  const formattedDate = (() => {
    if (!draft.date.trim()) return "No date set";
    const parsed = new Date(draft.date);
    if (Number.isNaN(parsed.getTime())) return "Invalid Date";
    return parsed.toLocaleDateString("en-IN", { dateStyle: "long" });
  })();

  return (
    <div className="p-5 sm:p-8">
      {/* Compile Error Banner */}
      {compileError && (
        <div className="mb-6 p-4 rounded-xl border border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/10 text-amber-800 dark:text-amber-300 text-xs">
          <div className="flex items-center gap-2 font-bold mb-1">
            <AlertCircle className="w-4 h-4 shrink-0" />
            MDX Syntax Warning (showing last valid preview)
          </div>
          <pre className="whitespace-pre-wrap font-mono text-[11px] opacity-90">
            {compileError}
          </pre>
        </div>
      )}

      {/* Article Header matching app/blog/[slug]/page.tsx */}
      <header className="mb-6 pb-6 border-b border-neutral-200 dark:border-neutral-800">
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Live Blog Preview
          </span>
          {isCompiling && (
            <span className="inline-flex items-center gap-1 text-[11px] text-zinc-400">
              <Loader2 className="w-3 h-3 animate-spin" /> Rendering
            </span>
          )}
        </div>

        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-neutral-900 dark:text-white mb-4">
          {draft.title.trim() || "Untitled Article"}
        </h1>

        <div className="flex flex-wrap items-center gap-4 text-sm text-neutral-500 dark:text-neutral-400">
          <div className="flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-orange-600 dark:text-orange-400" />
            <span>{formattedDate}</span>
          </div>

          {draft.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {draft.tags.map((tag) => (
                <span
                  key={tag}
                  className="bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-300 px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-wider"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </header>

      {/* MDX Body matching app/blog/[slug]/page.tsx */}
      <section className="prose-config prose dark:prose-invert max-w-none w-full overflow-x-hidden">
        {compiled ? (
          <MdxPreviewErrorBoundary resetKey={compiled.compiledSource}>
            <MDXRemote {...compiled} components={sharedMdxComponents} />
          </MdxPreviewErrorBoundary>
        ) : (
          <div className="py-12 text-center text-sm text-zinc-400">
            Start typing Markdown or MDX on the left to preview your article...
          </div>
        )}
      </section>

      {/* Author Card matching app/blog/[slug]/page.tsx */}
      {activeAuthor && (
        <div className="mt-12 p-6 sm:p-8 bg-neutral-50 dark:bg-neutral-900/70 rounded-2xl border border-neutral-200 dark:border-neutral-800">
          <p className="text-xs font-bold uppercase tracking-wider text-neutral-500 mb-5">
            About the Author
          </p>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            {activeAuthor.img && (
              <div className="relative w-20 h-20 flex-shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activeAuthor.img}
                  alt={activeAuthor.name}
                  className="w-20 h-20 rounded-full object-cover border-4 border-white dark:border-neutral-800 shadow-sm"
                />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <h3 className="text-xl font-bold text-neutral-900 dark:text-white">
                {activeAuthor.name}
              </h3>
              {activeAuthor.role && (
                <span className="inline-block mt-1 text-sm font-medium text-orange-600 dark:text-orange-400">
                  {activeAuthor.role}
                </span>
              )}
              {activeAuthor.bio && (
                <p className="mt-2.5 text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
                  {activeAuthor.bio}
                </p>
              )}
              {activeAuthor.link && (
                <a
                  href={activeAuthor.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 mt-4 px-4 py-2 bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 text-xs font-semibold rounded-lg hover:bg-neutral-800 dark:hover:bg-neutral-100 transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  View Profile
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
