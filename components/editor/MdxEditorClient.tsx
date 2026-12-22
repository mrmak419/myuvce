"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Bold,
  Check,
  ChevronDown,
  Clock,
  Code,
  Copy,
  Download,
  Eye,
  FileCode2,
  FileText,
  Heading2,
  Heading3,
  Image as ImageIcon,
  Italic,
  Link2,
  List,
  ListOrdered,
  Plus,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Table,
  UserPlus,
  X,
} from "lucide-react";
import { AUTHORS } from "@/lib/authors";
import {
  buildMdxOutput,
  isValidIsoDate,
  isValidSlug,
  STORAGE_KEY,
  toKebabSlug,
  type ComponentModalType,
  type EditorDraft,
} from "./types";
import NewAuthorModal from "./NewAuthorModal";
import ComponentInsertModal from "./ComponentInsertModal";
import MdxLivePreview from "./MdxLivePreview";

const AUTHOR_LIST = Object.values(AUTHORS);

const SUGGESTED_TAGS = [
  "guide",
  "campus",
  "academics",
  "placements",
  "freshers",
  "ieee",
  "clubs",
  "heritage",
];

const CUSTOM_COMPONENT_MENU: {
  type: ComponentModalType;
  label: string;
  desc: string;
}[] = [
  { type: "callout", label: "Callout", desc: "Info, tip, warning, or success box" },
  { type: "accordion", label: "Accordion", desc: "Collapsible FAQ items" },
  { type: "metric", label: "Metric Card", desc: "Stat cards grid with trends" },
  { type: "tabs", label: "Tabs", desc: "Switchable tabbed content panels" },
  { type: "feature", label: "Feature Card", desc: "Icon feature cards with links" },
  { type: "team", label: "Team Profile", desc: "Author / coordinator contact cards" },
  { type: "testimonial", label: "Testimonial", desc: "Highlighted student or alumni quote" },
  { type: "countdown", label: "Countdown", desc: "Live countdown timer to a date" },
  { type: "pg", label: "PG Listing", desc: "Accommodation card or directory" },
  { type: "box", label: "Box", desc: "Compact label or clickable badge" },
];

function createDefaultDraft(): EditorDraft {
  return {
    title: "",
    slug: "",
    slugManuallyEdited: false,
    date: "",
    author: "",
    customAuthor: null,
    tags: [],
    content: "",
  };
}

export default function MdxEditorClient() {
  const [draft, setDraft] = useState<EditorDraft>(createDefaultDraft);
  const [isHydrated, setIsHydrated] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);

  const [tagInput, setTagInput] = useState("");
  const [rightTab, setRightTab] = useState<"preview" | "raw">("preview");
  const [mobilePane, setMobilePane] = useState<"editor" | "preview">("editor");
  const [showFrontmatter, setShowFrontmatter] = useState(true);

  const [isComponentMenuOpen, setIsComponentMenuOpen] = useState(false);
  const [activeModal, setActiveModal] = useState<ComponentModalType | null>(null);
  const [selectedSnippetText, setSelectedSnippetText] = useState("");
  const [isNewAuthorOpen, setIsNewAuthorOpen] = useState(false);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);

  const [copiedMdx, setCopiedMdx] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const componentMenuRef = useRef<HTMLDivElement>(null);

  // Hydrate from localStorage on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<EditorDraft>;
          setDraft((prev) => ({
            ...prev,
            ...parsed,
            tags: Array.isArray(parsed.tags) ? parsed.tags : prev.tags,
          }));
        } else {
          setDraft((prev) => ({
            ...prev,
            date: new Date().toISOString(),
          }));
        }
      } catch {
        // Ignore corrupted draft
      }
      setIsHydrated(true);
    }, 0);

    return () => clearTimeout(timer);
  }, []);

  // Auto-save to localStorage
  useEffect(() => {
    if (!isHydrated) return;
    const timer = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
        setLastSavedAt(
          new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
        );
      } catch {
        // Ignore storage quota errors
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [draft, isHydrated]);

  // Close Insert Component dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        componentMenuRef.current &&
        !componentMenuRef.current.contains(e.target as Node)
      ) {
        setIsComponentMenuOpen(false);
      }
    };
    if (isComponentMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isComponentMenuOpen]);

  // Derived values
  const fullMdx = useMemo(() => buildMdxOutput(draft), [draft]);

  const { wordCount, readTimeMinutes } = useMemo(() => {
    const stripped = draft.content
      .replace(/<[^>]+>/g, " ")
      .replace(/[`*_#>\[\]()]/g, " ")
      .trim();
    const words = stripped ? stripped.split(/\s+/).filter(Boolean).length : 0;
    const mins = Math.max(1, Math.ceil(words / 200));
    return { wordCount: words, readTimeMinutes: mins };
  }, [draft.content]);

  const validationWarnings = useMemo(() => {
    const warnings: string[] = [];
    if (!draft.title.trim()) warnings.push("Title is required.");
    if (!draft.slug.trim()) {
      warnings.push("Slug is required for the .mdx filename.");
    } else if (!isValidSlug(draft.slug.trim())) {
      warnings.push("Slug must be lowercase kebab-case (a-z, 0-9, hyphens).");
    }
    if (!isValidIsoDate(draft.date)) {
      warnings.push(
        'Date must be valid ISO-8601 UTC format (e.g., "2026-09-20T10:00:00.000Z").'
      );
    }
    if (!draft.author.trim()) warnings.push("Author is required.");
    if (draft.tags.length === 0) warnings.push("Add at least 1 tag.");
    if (!draft.content.trim()) warnings.push("Article body is empty.");
    return warnings;
  }, [draft]);

  // Text insertion helpers
  const replaceSelection = (
    replacement: string,
    selectOffsetStart?: number,
    selectOffsetEnd?: number
  ) => {
    const textarea = textareaRef.current;
    if (!textarea) {
      setDraft((prev) => ({
        ...prev,
        content: prev.content ? `${prev.content}\n\n${replacement}` : replacement,
      }));
      return;
    }

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const before = draft.content.slice(0, start);
    const after = draft.content.slice(end);
    const nextContent = `${before}${replacement}${after}`;

    setDraft((prev) => ({ ...prev, content: nextContent }));

    requestAnimationFrame(() => {
      textarea.focus();
      const cursorStart =
        selectOffsetStart !== undefined
          ? start + selectOffsetStart
          : start + replacement.length;
      const cursorEnd =
        selectOffsetEnd !== undefined ? start + selectOffsetEnd : cursorStart;
      textarea.setSelectionRange(cursorStart, cursorEnd);
    });
  };

  const wrapSelection = (prefix: string, suffix: string, fallback: string) => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selected = draft.content.slice(start, end) || fallback;
    const replacement = `${prefix}${selected}${suffix}`;
    replaceSelection(replacement, prefix.length, prefix.length + selected.length);
  };

  const insertLinePrefix = (prefix: string, fallback: string) => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selected = draft.content.slice(start, end) || fallback;
    const needsLeadingNewline = start > 0 && draft.content[start - 1] !== "\n";
    const leading = needsLeadingNewline ? "\n" : "";
    const formatted = selected
      .split("\n")
      .map((line) => `${prefix}${line}`)
      .join("\n");
    replaceSelection(`${leading}${formatted}`, leading.length + prefix.length);
  };

  const insertBlockSnippet = (snippet: string) => {
    const textarea = textareaRef.current;
    if (!textarea) {
      setDraft((prev) => ({
        ...prev,
        content: prev.content ? `${prev.content}\n\n${snippet}\n` : `${snippet}\n`,
      }));
      return;
    }
    const start = textarea.selectionStart;
    const needsLeading = start > 0 && !draft.content.slice(0, start).endsWith("\n\n");
    const prefix = start === 0 ? "" : needsLeading ? "\n\n" : "";
    const suffix = "\n\n";
    replaceSelection(`${prefix}${snippet}${suffix}`);
  };

  const openComponentModal = (type: ComponentModalType) => {
    const textarea = textareaRef.current;
    const selected = textarea
      ? draft.content.slice(textarea.selectionStart, textarea.selectionEnd)
      : "";
    setSelectedSnippetText(selected);
    setActiveModal(type);
    setIsComponentMenuOpen(false);
  };

  // Keyboard shortcuts inside editor
  const handleEditorKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b") {
      e.preventDefault();
      wrapSelection("**", "**", "bold text");
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "i") {
      e.preventDefault();
      wrapSelection("*", "*", "italic text");
      return;
    }
    if (e.key === "Tab") {
      e.preventDefault();
      replaceSelection("  ");
    }
  };

  // Frontmatter handlers
  const handleTitleChange = (title: string) => {
    setDraft((prev) => ({
      ...prev,
      title,
      slug: prev.slugManuallyEdited ? prev.slug : toKebabSlug(title),
    }));
  };

  const handleSlugChange = (raw: string) => {
    setDraft((prev) => ({
      ...prev,
      slug: raw.toLowerCase().replace(/\s+/g, "-"),
      slugManuallyEdited: true,
    }));
  };

  const handleSyncSlug = () => {
    setDraft((prev) => ({
      ...prev,
      slug: toKebabSlug(prev.title),
      slugManuallyEdited: false,
    }));
  };

  const handleAddTag = (rawTag: string) => {
    const cleaned = rawTag.trim().toLowerCase();
    if (!cleaned) return;
    setDraft((prev) => {
      if (prev.tags.includes(cleaned)) return prev;
      return { ...prev, tags: [...prev.tags, cleaned] };
    });
    setTagInput("");
  };

  const handleTagKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      handleAddTag(tagInput);
    } else if (e.key === "Backspace" && !tagInput && draft.tags.length > 0) {
      setDraft((prev) => ({ ...prev, tags: prev.tags.slice(0, -1) }));
    }
  };

  // Export actions
  const handleCopyMdx = async () => {
    await navigator.clipboard.writeText(fullMdx);
    setCopiedMdx(true);
    setTimeout(() => setCopiedMdx(false), 2000);
  };

  const handleDownloadMdx = () => {
    const filename = `${draft.slug.trim() || "untitled-article"}.mdx`;
    const blob = new Blob([fullMdx], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleResetDraft = () => {
    const fresh: EditorDraft = {
      ...createDefaultDraft(),
      title: "",
      slug: "",
      slugManuallyEdited: false,
      date: new Date().toISOString(),
      tags: [],
      content: "",
    };
    setDraft(fresh);
    setIsResetConfirmOpen(false);
  };

  const resolvedFilename = `${draft.slug.trim() || "my-article"}.mdx`;

  const authorOptions = useMemo(() => {
    const names = AUTHOR_LIST.map((a) => ({ name: a.name, role: a.role }));
    if (
      draft.customAuthor &&
      !AUTHOR_LIST.some((a) => a.name === draft.customAuthor?.name)
    ) {
      names.push({
        name: draft.customAuthor.name,
        role: draft.customAuthor.role || "New Author",
      });
    }
    return names;
  }, [draft.customAuthor]);

  return (
    <div className="max-w-[1440px] mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 md:py-8 space-y-5">
      {/* Top Studio Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-5 border-b border-zinc-200 dark:border-zinc-800">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <Link
              href="/blog"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-500 hover:text-indigo-600 dark:text-zinc-400 dark:hover:text-indigo-400 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Blog
            </Link>
            <span className="text-zinc-300 dark:text-zinc-700">•</span>
            <Link
              href="/blog/article-writing-guide"
              target="_blank"
              className="text-xs font-semibold text-orange-600 dark:text-orange-400 hover:underline"
            >
              Writing Guide
            </Link>
            {lastSavedAt && (
              <>
                <span className="text-zinc-300 dark:text-zinc-700">•</span>
                <span className="inline-flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                  <Check className="w-3 h-3" /> Saved locally at {lastSavedAt}
                </span>
              </>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-zinc-50 tracking-tight">
            MDX Article Studio
          </h1>
        </div>

        {/* Export & Publish Actions */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setIsResetConfirmOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold text-zinc-600 dark:text-zinc-300 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            New Blank
          </button>

          <button
            type="button"
            onClick={handleCopyMdx}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold text-zinc-800 dark:text-zinc-100 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors shadow-sm"
          >
            {copiedMdx ? (
              <Check className="w-4 h-4 text-emerald-500" />
            ) : (
              <Copy className="w-4 h-4" />
            )}
            {copiedMdx ? "Copied MDX!" : "Copy MDX"}
          </button>

          <button
            type="button"
            onClick={handleDownloadMdx}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200/70 dark:border-indigo-500/30 hover:bg-indigo-100 dark:hover:bg-indigo-500/20 transition-colors shadow-sm"
          >
            <Download className="w-4 h-4" />
            Download <span className="hidden sm:inline font-mono">{resolvedFilename}</span>
          </button>
        </div>
      </div>

      {/* Collapsible Frontmatter Card */}
      <section className="bg-white dark:bg-zinc-900/90 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 bg-zinc-50/80 dark:bg-zinc-800/40 border-b border-zinc-200 dark:border-zinc-800">
          <button
            type="button"
            onClick={() => setShowFrontmatter(!showFrontmatter)}
            className="flex items-center gap-2 text-sm font-bold text-zinc-900 dark:text-zinc-100"
          >
            <FileText className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            Article Metadata & Frontmatter
            <ChevronDown
              className={`w-4 h-4 text-zinc-400 transition-transform ${
                showFrontmatter ? "rotate-180" : ""
              }`}
            />
          </button>

          <div className="flex items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400">
            <span className="font-mono hidden sm:inline">
              content/blog/{resolvedFilename}
            </span>
          </div>
        </div>

        {showFrontmatter && (
          <div className="p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Title */}
            <div className="md:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
                Title <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={draft.title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="e.g., How to Prepare for UVCE Placements"
                className="w-full px-3.5 py-2.5 text-sm bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* Slug */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Slug (.mdx filename) <span className="text-rose-500">*</span>
                </label>
                {draft.slugManuallyEdited && (
                  <button
                    type="button"
                    onClick={handleSyncSlug}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                    title="Re-generate slug from title"
                  >
                    <RefreshCw className="w-3 h-3" /> Sync
                  </button>
                )}
              </div>
              <input
                type="text"
                value={draft.slug}
                onChange={(e) => handleSlugChange(e.target.value)}
                placeholder="my-article-slug"
                className="w-full px-3.5 py-2.5 text-sm font-mono bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* ISO-8601 Date */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  ISO-8601 Date <span className="text-rose-500">*</span>
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setDraft((prev) => ({ ...prev, date: new Date().toISOString() }))
                  }
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-500/20 transition-colors"
                >
                  <Clock className="w-3 h-3" /> Now
                </button>
              </div>
              <input
                type="text"
                value={draft.date}
                onChange={(e) => setDraft((prev) => ({ ...prev, date: e.target.value }))}
                placeholder="2026-09-20T10:00:00.000Z"
                className="w-full px-3.5 py-2.5 text-sm font-mono bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* Author Selector + New Author */}
            <div className="md:col-span-2">
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Author <span className="text-rose-500">*</span>
                </label>
                <button
                  type="button"
                  onClick={() => setIsNewAuthorOpen(true)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-orange-600 dark:text-orange-400 hover:underline"
                >
                  <UserPlus className="w-3.5 h-3.5" /> New Author?
                </button>
              </div>
              <select
                value={draft.author}
                onChange={(e) => setDraft((prev) => ({ ...prev, author: e.target.value }))}
                className="w-full px-3.5 py-2.5 text-sm bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">None</option>
                {authorOptions.map((a) => (
                  <option key={a.name} value={a.name}>
                    {a.name} {a.role ? `(${a.role})` : ""}
                  </option>
                ))}
              </select>
            </div>

            {/* Tags Input */}
            <div className="md:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
                Tags <span className="text-rose-500">*</span>
              </label>
              <div className="flex flex-wrap items-center gap-1.5 px-3 py-2 bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 rounded-xl focus-within:ring-2 focus-within:ring-indigo-500">
                {draft.tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          tags: prev.tags.filter((t) => t !== tag),
                        }))
                      }
                      className="hover:text-rose-600 dark:hover:text-rose-400"
                      aria-label={`Remove ${tag}`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
                <input
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={handleTagKeyDown}
                  placeholder="Type tag & press Enter..."
                  className="flex-1 min-w-[140px] bg-transparent text-sm text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none py-0.5"
                />
                {tagInput.trim() && (
                  <button
                    type="button"
                    onClick={() => handleAddTag(tagInput)}
                    className="p-1 rounded-md bg-indigo-600 text-white hover:bg-indigo-700"
                    aria-label="Add tag"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-1.5 mt-2">
                <span className="text-[11px] text-zinc-400">Suggestions:</span>
                {SUGGESTED_TAGS.filter((t) => !draft.tags.includes(t))
                  .slice(0, 6)
                  .map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => handleAddTag(tag)}
                      className="px-2 py-0.5 rounded text-[11px] font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                    >
                      + {tag}
                    </button>
                  ))}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Validation Warnings Strip */}
      {validationWarnings.length > 0 && (
        <div className="flex items-start gap-3 p-3.5 rounded-2xl border border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/10 text-amber-900 dark:text-amber-300 text-xs">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="font-bold">Validation Checks:</span>
            {validationWarnings.map((w, i) => (
              <span key={i}>• {w}</span>
            ))}
          </div>
        </div>
      )}

      {/* Mobile Pane Toggle */}
      <div className="flex lg:hidden p-1 bg-zinc-200/70 dark:bg-zinc-800 rounded-xl w-full">
        <button
          type="button"
          onClick={() => setMobilePane("editor")}
          className={`flex-1 py-2 text-xs font-bold rounded-lg transition-colors ${
            mobilePane === "editor"
              ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 shadow-sm"
              : "text-zinc-500 dark:text-zinc-400"
          }`}
        >
          Markdown / MDX Editor
        </button>
        <button
          type="button"
          onClick={() => setMobilePane("preview")}
          className={`flex-1 py-2 text-xs font-bold rounded-lg transition-colors ${
            mobilePane === "preview"
              ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 shadow-sm"
              : "text-zinc-500 dark:text-zinc-400"
          }`}
        >
          Preview & Raw MDX
        </button>
      </div>

      {/* Main Split-Pane Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
        {/* LEFT PANE: Rich Toolbar + MDX Editor */}
        <div
          className={`flex flex-col bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-sm overflow-hidden min-h-[620px] ${
            mobilePane === "preview" ? "hidden lg:flex" : "flex"
          }`}
        >
          {/* Toolbar */}
          <div className="flex flex-wrap items-center gap-1 p-2.5 bg-zinc-50 dark:bg-zinc-800/50 border-b border-zinc-200 dark:border-zinc-800">
            <ToolbarButton
              title="Heading 2"
              onClick={() => insertLinePrefix("## ", "Section Heading")}
            >
              <Heading2 className="w-4 h-4" />
            </ToolbarButton>
            <ToolbarButton
              title="Heading 3"
              onClick={() => insertLinePrefix("### ", "Subsection Heading")}
            >
              <Heading3 className="w-4 h-4" />
            </ToolbarButton>

            <div className="w-px h-5 bg-zinc-200 dark:bg-zinc-700 mx-1" />

            <ToolbarButton
              title="Bold (Ctrl+B)"
              onClick={() => wrapSelection("**", "**", "bold text")}
            >
              <Bold className="w-4 h-4" />
            </ToolbarButton>
            <ToolbarButton
              title="Italic (Ctrl+I)"
              onClick={() => wrapSelection("*", "*", "italic text")}
            >
              <Italic className="w-4 h-4" />
            </ToolbarButton>
            <ToolbarButton
              title="Insert Link"
              onClick={() => openComponentModal("link")}
            >
              <Link2 className="w-4 h-4" />
            </ToolbarButton>

            <div className="w-px h-5 bg-zinc-200 dark:bg-zinc-700 mx-1" />

            <ToolbarButton
              title="Bullet List"
              onClick={() => insertLinePrefix("- ", "List item")}
            >
              <List className="w-4 h-4" />
            </ToolbarButton>
            <ToolbarButton
              title="Numbered List"
              onClick={() => insertLinePrefix("1. ", "First item")}
            >
              <ListOrdered className="w-4 h-4" />
            </ToolbarButton>
            <ToolbarButton
              title="Insert Table"
              onClick={() => openComponentModal("table")}
            >
              <Table className="w-4 h-4" />
            </ToolbarButton>
            <ToolbarButton
              title="Insert Code Block"
              onClick={() => openComponentModal("code")}
            >
              <Code className="w-4 h-4" />
            </ToolbarButton>
            <ToolbarButton
              title="Insert Image with Caption"
              onClick={() => openComponentModal("image")}
            >
              <ImageIcon className="w-4 h-4" />
            </ToolbarButton>

            <div className="w-px h-5 bg-zinc-200 dark:bg-zinc-700 mx-1" />

            {/* Insert Custom Component Dropdown */}
            <div className="relative" ref={componentMenuRef}>
              <button
                type="button"
                onClick={() => setIsComponentMenuOpen((o) => !o)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Insert Component
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${
                    isComponentMenuOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {isComponentMenuOpen && (
                <div className="absolute left-0 sm:right-0 sm:left-auto mt-2 w-72 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-xl z-40 p-2 max-h-80 overflow-y-auto">
                  <div className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                    MyUVCE MDX Components
                  </div>
                  {CUSTOM_COMPONENT_MENU.map((item) => (
                    <button
                      key={item.type}
                      type="button"
                      onClick={() => openComponentModal(item.type)}
                      className="w-full text-left px-3 py-2 rounded-xl hover:bg-indigo-50 dark:hover:bg-indigo-500/10 transition-colors group"
                    >
                      <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                        &lt;{item.label.replace(/\s+/g, "")} /&gt;
                      </div>
                      <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                        {item.desc}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Textarea */}
          <textarea
            ref={textareaRef}
            value={draft.content}
            onChange={(e) =>
              setDraft((prev) => ({ ...prev, content: e.target.value }))
            }
            onKeyDown={handleEditorKeyDown}
            spellCheck
            placeholder="Write your article in Markdown / MDX here..."
            className="flex-1 w-full p-5 bg-transparent text-sm font-mono leading-relaxed text-zinc-800 dark:text-zinc-200 placeholder-zinc-400 focus:outline-none resize-none"
          />

          {/* Editor Footer Stats */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-zinc-50 dark:bg-zinc-800/40 border-t border-zinc-200 dark:border-zinc-800 text-xs text-zinc-500 dark:text-zinc-400">
            <div className="flex items-center gap-3">
              <span>
                <strong className="text-zinc-800 dark:text-zinc-200">{wordCount}</strong> words
              </span>
              <span>•</span>
              <span>
                <strong className="text-zinc-800 dark:text-zinc-200">{draft.content.length}</strong> chars
              </span>
              <span>•</span>
              <span>~{readTimeMinutes} min read</span>
            </div>
            <div className="hidden sm:block text-[11px]">
              Shortcuts: <kbd className="px-1.5 py-0.5 rounded bg-zinc-200/70 dark:bg-zinc-800 font-mono">Ctrl+B</kbd> Bold,{" "}
              <kbd className="px-1.5 py-0.5 rounded bg-zinc-200/70 dark:bg-zinc-800 font-mono">Ctrl+I</kbd> Italic
            </div>
          </div>
        </div>

        {/* RIGHT PANE: Live Rendered Preview / Raw .mdx Output */}
        <div
          className={`flex flex-col bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-sm overflow-hidden min-h-[620px] ${
            mobilePane === "editor" ? "hidden lg:flex" : "flex"
          }`}
        >
          {/* Right Header Toggle */}
          <div className="flex items-center justify-between px-4 py-2.5 bg-zinc-50 dark:bg-zinc-800/50 border-b border-zinc-200 dark:border-zinc-800">
            <div className="flex items-center gap-1 p-1 bg-zinc-200/70 dark:bg-zinc-900 rounded-xl">
              <button
                type="button"
                onClick={() => setRightTab("preview")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  rightTab === "preview"
                    ? "bg-white dark:bg-zinc-800 text-indigo-600 dark:text-indigo-400 shadow-sm"
                    : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                Live Preview
              </button>
              <button
                type="button"
                onClick={() => setRightTab("raw")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  rightTab === "raw"
                    ? "bg-white dark:bg-zinc-800 text-indigo-600 dark:text-indigo-400 shadow-sm"
                    : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
                }`}
              >
                <FileCode2 className="w-3.5 h-3.5" />
                Raw .mdx
              </button>
            </div>

            {rightTab === "raw" && (
              <button
                type="button"
                onClick={handleCopyMdx}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-zinc-200/70 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-300/70 dark:hover:bg-zinc-700 transition-colors"
              >
                {copiedMdx ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedMdx ? "Copied" : "Copy"}
              </button>
            )}
          </div>

          {/* Right Pane Content */}
          <div className="flex-1 overflow-y-auto max-h-[760px]">
            {rightTab === "preview" ? (
              <MdxLivePreview draft={draft} />
            ) : (
              <div className="p-5">
                <pre className="p-4 rounded-xl bg-zinc-900 dark:bg-zinc-950 text-zinc-100 border border-zinc-800 text-xs font-mono overflow-x-auto leading-relaxed whitespace-pre-wrap break-words">
                  {fullMdx}
                </pre>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modals */}
      <ComponentInsertModal
        key={activeModal || "closed"}
        modalType={activeModal}
        selectedText={selectedSnippetText}
        onClose={() => setActiveModal(null)}
        onInsert={insertBlockSnippet}
      />

      <NewAuthorModal
        isOpen={isNewAuthorOpen}
        initialAuthor={draft.customAuthor}
        onClose={() => setIsNewAuthorOpen(false)}
        onApplyAuthor={(newAuthor) =>
          setDraft((prev) => ({
            ...prev,
            author: newAuthor.name,
            customAuthor: newAuthor,
          }))
        }
      />

      {/* Reset Draft Confirmation Modal */}
      {isResetConfirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/60 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
              Start a blank article?
            </h3>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              This will clear your current draft from the editor and local auto-save. Make sure you have copied or downloaded anything you want to keep.
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsResetConfirmOpen(false)}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleResetDraft}
                className="px-4 py-2 rounded-xl text-sm font-semibold bg-rose-600 hover:bg-rose-700 text-white"
              >
                Clear Draft
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ToolbarButton({
  title,
  onClick,
  children,
}: {
  title: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      onClick={onClick}
      className="p-2 rounded-lg text-zinc-600 dark:text-zinc-300 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-zinc-200/70 dark:hover:bg-zinc-700/60 transition-colors"
    >
      {children}
    </button>
  );
}
