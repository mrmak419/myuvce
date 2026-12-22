"use client";

import { useState } from "react";
import { X, Copy, Check, UserPlus, Sparkles } from "lucide-react";
import type { Author } from "@/lib/authors";

interface NewAuthorModalProps {
  isOpen: boolean;
  initialAuthor: Author | null;
  onClose: () => void;
  onApplyAuthor: (author: Author) => void;
}

function suggestAuthorId(name: string): string {
  const firstWord = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .split(/\s+/)[0];
  return firstWord || "author";
}

function escapeTsString(val: string): string {
  return val.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\r?\n/g, " ");
}

export default function NewAuthorModal({
  isOpen,
  initialAuthor,
  onClose,
  onApplyAuthor,
}: NewAuthorModalProps) {
  const [name, setName] = useState(initialAuthor?.name || "");
  const [id, setId] = useState(initialAuthor?.id || "");
  const [idManuallyEdited, setIdManuallyEdited] = useState(Boolean(initialAuthor?.id));
  const [role, setRole] = useState(initialAuthor?.role || "CSE '29 • Guest Author");
  const [img, setImg] = useState(initialAuthor?.img || "");
  const [bio, setBio] = useState(initialAuthor?.bio || "");
  const [link, setLink] = useState(initialAuthor?.link || "");
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const resolvedId = (id.trim() || suggestAuthorId(name)).replace(/[^a-zA-Z0-9_]/g, "");
  const safeKey = resolvedId || "author";

  const lines = [
    `  ${safeKey}: {`,
    `    id: "${escapeTsString(safeKey)}",`,
    `    name: "${escapeTsString(name.trim() || "Your Full Name")}",`,
    role.trim() ? `    role: "${escapeTsString(role.trim())}",` : null,
    img.trim() ? `    img: "${escapeTsString(img.trim())}",` : null,
    bio.trim()
      ? `    bio: "${escapeTsString(bio.trim())}",`
      : `    bio: "Student contributor at MyUVCE.",`,
    link.trim() ? `    link: "${escapeTsString(link.trim())}",` : null,
    `  },`,
  ].filter(Boolean);

  const snippet = lines.join("\n");

  const handleNameChange = (val: string) => {
    setName(val);
    if (!idManuallyEdited) {
      setId(suggestAuthorId(val));
    }
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(snippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleUseInArticle = () => {
    if (!name.trim()) return;
    onApplyAuthor({
      id: safeKey,
      name: name.trim(),
      role: role.trim() || undefined,
      img: img.trim() || undefined,
      bio: bio.trim() || undefined,
      link: link.trim() || undefined,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/60 backdrop-blur-sm animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-author-modal-title"
    >
      <div className="w-full max-w-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h2
                id="new-author-modal-title"
                className="text-lg font-bold text-zinc-900 dark:text-zinc-50"
              >
                New Author Profile Generator
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                First-time writer? Generate your <code className="font-mono">lib/authors.ts</code> entry to include in your PR.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
                Full Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="e.g., Ananya Rao"
                className="w-full px-3.5 py-2.5 text-sm bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
                Author Key (ID)
              </label>
              <input
                type="text"
                value={id}
                onChange={(e) => {
                  setIdManuallyEdited(true);
                  setId(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""));
                }}
                placeholder="e.g., ananya"
                className="w-full px-3.5 py-2.5 text-sm font-mono bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
                Role / Branch & Batch
              </label>
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g., ECE '28 • Guest Author"
                className="w-full px-3.5 py-2.5 text-sm bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
                LinkedIn / Portfolio URL
              </label>
              <input
                type="url"
                value={link}
                onChange={(e) => setLink(e.target.value)}
                placeholder="https://www.linkedin.com/in/..."
                className="w-full px-3.5 py-2.5 text-sm bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
              Avatar Image URL (Optional)
            </label>
            <input
              type="url"
              value={img}
              onChange={(e) => setImg(e.target.value)}
              placeholder="https://blogger.googleusercontent.com/... or /logo.jpg"
              className="w-full px-3.5 py-2.5 text-sm bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
              Short Bio
            </label>
            <textarea
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Writes about campus placements, labs, and student initiatives at UVCE."
              className="w-full px-3.5 py-2.5 text-sm bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
            />
          </div>

          {/* Generated Snippet */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                Paste into <code className="font-mono text-indigo-600 dark:text-indigo-400">lib/authors.ts</code> inside <code className="font-mono">AUTHORS</code>
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? "Copied!" : "Copy Snippet"}
              </button>
            </div>
            <pre className="p-4 rounded-xl bg-zinc-900 dark:bg-zinc-950 text-zinc-100 border border-zinc-800 text-xs font-mono overflow-x-auto leading-relaxed">
              {snippet}
            </pre>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 bg-zinc-50 dark:bg-zinc-800/40 border-t border-zinc-200 dark:border-zinc-800">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-semibold text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white transition-colors"
          >
            Cancel
          </button>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
              Copy `authors.ts` Snippet
            </button>
            <button
              type="button"
              disabled={!name.trim()}
              onClick={handleUseInArticle}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white shadow-sm transition-colors"
            >
              <Sparkles className="w-4 h-4" />
              Use in Article
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
