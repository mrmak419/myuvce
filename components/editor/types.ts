import type { Author } from "@/lib/authors";

export interface EditorDraft {
  title: string;
  slug: string;
  slugManuallyEdited: boolean;
  date: string;
  author: string;
  customAuthor: Author | null;
  tags: string[];
  content: string;
}

export type ComponentModalType =
  | "callout"
  | "accordion"
  | "metric"
  | "tabs"
  | "feature"
  | "team"
  | "testimonial"
  | "countdown"
  | "pg"
  | "box"
  | "image"
  | "code"
  | "link"
  | "table";

export const STORAGE_KEY = "myuvce-mdx-editor-draft-v2";

export function toKebabSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/['’"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function isValidSlug(slug: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
}

export function isValidIsoDate(dateStr: string): boolean {
  if (!dateStr.trim()) return false;
  const isoPattern = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/;
  if (!isoPattern.test(dateStr.trim())) return false;
  const parsed = Date.parse(dateStr);
  return !Number.isNaN(parsed);
}

export function escapeYamlString(val: string): string {
  return val.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}

export function escapeJsxAttr(val: string): string {
  return val.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\r?\n/g, " ");
}

export function buildMdxOutput(draft: EditorDraft): string {
  const safeTitle = escapeYamlString(draft.title.trim() || "Untitled Article");
  const safeDate = draft.date.trim() || new Date().toISOString();
  const safeAuthor = escapeYamlString(draft.author.trim());
  const tagsList = draft.tags
    .map((t) => `"${escapeYamlString(t.trim())}"`)
    .join(", ");

  return `---
title: "${safeTitle}"
date: "${safeDate}"
author: "${safeAuthor}"
tags: [${tagsList}]
---

${draft.content.trimStart()}`;
}

