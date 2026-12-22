"use client";

import { useState } from "react";
import { X, Plus, Trash2, Code2 } from "lucide-react";
import pgData from "@/components/data/pg_directory.json";
import { escapeJsxAttr, type ComponentModalType } from "./types";

interface ComponentInsertModalProps {
  modalType: ComponentModalType | null;
  selectedText: string;
  onClose: () => void;
  onInsert: (snippet: string) => void;
}

const MODAL_TITLES: Record<ComponentModalType, { title: string; subtitle: string }> = {
  callout: { title: "Insert Callout", subtitle: "Highlight tips, warnings, info, or notes." },
  accordion: { title: "Insert Accordion", subtitle: "Collapsible FAQ or expandable sections." },
  metric: { title: "Insert Metric Cards", subtitle: "Display key stats and figures in a grid." },
  tabs: { title: "Insert Tabs", subtitle: "Organize content into switchable tab panels." },
  feature: { title: "Insert Feature Grid", subtitle: "Cards with optional Lucide icons, badges, and links." },
  team: { title: "Insert Team Profiles", subtitle: "Credit coordinators, contributors, or team members." },
  testimonial: { title: "Insert Testimonial", subtitle: "Styled quote block with author and role." },
  countdown: { title: "Insert Countdown", subtitle: "Live timer counting down to a target date." },
  pg: { title: "Insert PG Listing", subtitle: "Custom PG cards or an entire PG Directory category." },
  box: { title: "Insert Box", subtitle: "Compact inline label or clickable document badge." },
  image: { title: "Insert Image with Caption", subtitle: "Centered image with automatic caption from alt text." },
  code: { title: "Insert Code Block", subtitle: "Syntax-framed code block with language tag." },
  link: { title: "Insert Link", subtitle: "Standard Markdown hyperlink." },
  table: { title: "Insert Markdown Table", subtitle: "Responsive GitHub-Flavored Markdown table." },
};

const POPULAR_ICONS = [
  "Sparkles",
  "BookOpen",
  "MapPin",
  "Calculator",
  "Calendar",
  "Terminal",
  "Award",
  "Users",
  "Rocket",
  "ShieldCheck",
  "Zap",
  "ExternalLink",
];

const CODE_LANGUAGES = [
  "typescript",
  "javascript",
  "tsx",
  "python",
  "bash",
  "css",
  "json",
  "markdown",
  "sql",
  "c",
  "cpp",
];

export default function ComponentInsertModal({
  modalType,
  selectedText,
  onClose,
  onInsert,
}: ComponentInsertModalProps) {
  // Callout
  const [calloutType, setCalloutType] = useState<"info" | "tip" | "warning" | "success" | "error">("info");
  const [calloutTitle, setCalloutTitle] = useState("Did you know?");
  const [calloutBody, setCalloutBody] = useState(selectedText || "Add your important note or tip here.");

  // Accordion
  const [accordions, setAccordions] = useState([
    { title: "What is MyUVCE?", body: "MyUVCE is the student-run digital hub for UVCE." },
    { title: "How do I contribute?", body: "Write an article in the editor and submit a pull request on GitHub!" },
  ]);

  // MetricCard
  const [metrics, setMetrics] = useState([
    { title: "Total Students", value: "3,000+", description: "Across all UG & PG branches", trend: "Growing" },
    { title: "Established", value: "1917", description: "By Bharat Ratna Sir M. Visvesvaraya", trend: "" },
  ]);

  // Tabs
  const [tabs, setTabs] = useState([
    { label: "Semester 1", content: "Details and subjects for Semester 1 go here." },
    { label: "Semester 2", content: "Details and subjects for Semester 2 go here." },
  ]);

  // FeatureCard
  const [features, setFeatures] = useState([
    {
      title: "Campus Map",
      description: "Locate classrooms, labs, and blocks across K.R. Circle.",
      iconName: "MapPin",
      badge: "Popular",
      href: "/map",
      linkText: "Open Map",
    },
  ]);

  // TeamProfile
  const [team, setTeam] = useState([
    { name: "Student Lead", email: "contact@myuvce.in", image: "/logo.jpg" },
  ]);

  // Testimonial
  const [quote, setQuote] = useState(
    selectedText || "MyUVCE has completely changed how I find my study materials and classrooms!"
  );
  const [quoteAuthor, setQuoteAuthor] = useState("First Year Student");
  const [quoteRole, setQuoteRole] = useState("CSE '29");

  // Countdown
  const [countdownHeading, setCountdownHeading] = useState("Event Starts In");
  const [targetDate, setTargetDate] = useState("2026-12-31T09:00");

  // PG Listing
  const pgCategories = pgData.map((d) => d.category);
  const [pgMode, setPgMode] = useState<"custom" | "directory">("custom");
  const [pgCategory, setPgCategory] = useState(pgCategories[0] || "Girls / Women's PGs");
  const [pgName, setPgName] = useState("Sunshine PG");
  const [pgDistance, setPgDistance] = useState("~1.2 km");
  const [pgArea, setPgArea] = useState("Sampangi Rama Nagar");
  const [pgRating, setPgRating] = useState("4.5 Stars (40)");
  const [pgRent, setPgRent] = useState("₹6,500 (2-share) | ₹10,000 (1-share)");
  const [pgDeposit, setPgDeposit] = useState("₹6,000");
  const [pgAmenities, setPgAmenities] = useState("3x Meals + Wi-Fi");
  const [pgMetro, setPgMetro] = useState("Vidhana Soudha");
  const [pgDirectionsUrl, setPgDirectionsUrl] = useState("https://maps.google.com");
  const [pgMapUrl, setPgMapUrl] = useState("https://maps.google.com");

  // Box
  const [boxText, setBoxText] = useState(selectedText || "Signature");
  const [boxLabel, setBoxLabel] = useState(".jpg < 200kb");
  const [boxUrl, setBoxUrl] = useState("");

  // Image
  const [imgUrl, setImgUrl] = useState("/images/hub-logo.png");
  const [imgCaption, setImgCaption] = useState(selectedText || "Caption describing the image");

  // Code Block
  const [codeLang, setCodeLang] = useState("typescript");
  const [codeContent, setCodeContent] = useState(
    selectedText || 'function greet(name: string) {\n  return `Hello, ${name}!`;\n}'
  );

  // Link
  const [linkLabel, setLinkLabel] = useState(selectedText || "Visit MyUVCE");
  const [linkUrl, setLinkUrl] = useState("https://myuvce.in");

  // Table
  const [tableCols, setTableCols] = useState(3);
  const [tableRows, setTableRows] = useState(2);

  if (!modalType) return null;

  const info = MODAL_TITLES[modalType];

  const generateSnippet = (): string => {
    switch (modalType) {
      case "callout":
        return `<Callout type="${calloutType}" title="${escapeJsxAttr(calloutTitle)}">\n  ${calloutBody.trim()}\n</Callout>`;

      case "accordion":
        return `<AccordionGroup>\n${accordions
          .map(
            (a) =>
              `  <Accordion title="${escapeJsxAttr(a.title)}">\n    ${a.body.trim()}\n  </Accordion>`
          )
          .join("\n")}\n</AccordionGroup>`;

      case "metric":
        return `<MetricCardGroup>\n${metrics
          .map((m) => {
            const trendProp = m.trend.trim() ? ` trend="${escapeJsxAttr(m.trend)}"` : "";
            return `  <MetricCard title="${escapeJsxAttr(m.title)}" value="${escapeJsxAttr(m.value)}" description="${escapeJsxAttr(m.description)}"${trendProp} />`;
          })
          .join("\n")}\n</MetricCardGroup>`;

      case "tabs":
        return `<Tabs>\n${tabs
          .map(
            (t) =>
              `  <Tab label="${escapeJsxAttr(t.label)}">\n    ${t.content.trim()}\n  </Tab>`
          )
          .join("\n")}\n</Tabs>`;

      case "feature":
        return `<FeatureGrid>\n${features
          .map((f) => {
            const props = [
              `title="${escapeJsxAttr(f.title)}"`,
              `description="${escapeJsxAttr(f.description)}"`,
              f.iconName.trim() ? `iconName="${escapeJsxAttr(f.iconName.trim())}"` : null,
              f.badge.trim() ? `badge="${escapeJsxAttr(f.badge.trim())}"` : null,
              f.href.trim() ? `href="${escapeJsxAttr(f.href.trim())}"` : null,
              f.linkText.trim() && f.href.trim()
                ? `linkText="${escapeJsxAttr(f.linkText.trim())}"`
                : null,
            ]
              .filter(Boolean)
              .join(" ");
            return `  <FeatureCard ${props} />`;
          })
          .join("\n")}\n</FeatureGrid>`;

      case "team":
        return `<TeamGrid>\n${team
          .map(
            (member) =>
              `  <TeamProfile name="${escapeJsxAttr(member.name)}" email="${escapeJsxAttr(member.email)}" image="${escapeJsxAttr(member.image || "/logo.jpg")}" />`
          )
          .join("\n")}\n</TeamGrid>`;

      case "testimonial":
        return `<Testimonial\n  quote="${escapeJsxAttr(quote)}"\n  author="${escapeJsxAttr(quoteAuthor)}"\n  role="${escapeJsxAttr(quoteRole)}"\n/>`;

      case "countdown": {
        const formattedTarget = targetDate.length === 16 ? `${targetDate}:00` : targetDate;
        const headingLine = countdownHeading.trim()
          ? `### ${countdownHeading.trim()}\n\n`
          : "";
        return `${headingLine}<Countdown targetDate="${escapeJsxAttr(formattedTarget)}" />`;
      }

      case "pg":
        if (pgMode === "directory") {
          return `<PGDirectoryRenderer category="${escapeJsxAttr(pgCategory)}" />`;
        }
        return `<PGListingGroup>\n  <PGListing\n    name="${escapeJsxAttr(pgName)}"\n    distance="${escapeJsxAttr(pgDistance)}"\n    area="${escapeJsxAttr(pgArea)}"\n    rating="${escapeJsxAttr(pgRating)}"\n    rent="${escapeJsxAttr(pgRent)}"\n    deposit="${escapeJsxAttr(pgDeposit)}"\n    amenities="${escapeJsxAttr(pgAmenities)}"\n    metro="${escapeJsxAttr(pgMetro)}"\n    directionsUrl="${escapeJsxAttr(pgDirectionsUrl)}"\n    mapUrl="${escapeJsxAttr(pgMapUrl)}"\n  />\n</PGListingGroup>`;

      case "box": {
        const attrs = [
          boxLabel.trim() ? `label="${escapeJsxAttr(boxLabel)}"` : null,
          boxUrl.trim() ? `url="${escapeJsxAttr(boxUrl)}"` : null,
        ]
          .filter(Boolean)
          .join(" ");
        return `<Box${attrs ? ` ${attrs}` : ""}>${boxText.trim() || "Box Text"}</Box>`;
      }

      case "image":
        return `![${imgCaption.replace(/[\[\]]/g, "")}](${imgUrl.trim() || "/images/hub-logo.png"})`;

      case "code":
        return `\`\`\`${codeLang.trim() || "text"}\n${codeContent}\n\`\`\``;

      case "link":
        return `[${linkLabel.trim() || "Link"}](${linkUrl.trim() || "https://myuvce.in"})`;

      case "table": {
        const cols = Math.max(1, Math.min(8, tableCols));
        const rows = Math.max(1, Math.min(12, tableRows));
        const headers = Array.from({ length: cols }, (_, i) => `Column ${i + 1}`).join(" | ");
        const align = Array.from({ length: cols }, () => ":---").join(" | ");
        const bodyRows = Array.from(
          { length: rows },
          (_, r) =>
            `| ${Array.from({ length: cols }, (__, c) => `Row ${r + 1} Col ${c + 1}`).join(" | ")} |`
        ).join("\n");
        return `| ${headers} |\n| ${align} |\n${bodyRows}`;
      }
    }
  };

  const previewSnippet = generateSnippet();

  const inputClass =
    "w-full px-3.5 py-2 text-sm bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500";
  const labelClass =
    "block text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/60 backdrop-blur-sm animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-orange-50 dark:bg-orange-500/10 text-orange-600 dark:text-orange-400">
              <Code2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">{info.title}</h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">{info.subtitle}</p>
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

        {/* Form Body */}
        <div className="p-6 overflow-y-auto space-y-4">
          {modalType === "callout" && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Type</label>
                  <select
                    value={calloutType}
                    onChange={(e) => setCalloutType(e.target.value as typeof calloutType)}
                    className={inputClass}
                  >
                    <option value="info">info (Blue)</option>
                    <option value="tip">tip (Purple)</option>
                    <option value="warning">warning (Amber)</option>
                    <option value="success">success (Emerald)</option>
                    <option value="error">error (Rose)</option>
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Title</label>
                  <input
                    type="text"
                    value={calloutTitle}
                    onChange={(e) => setCalloutTitle(e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>
              <div>
                <label className={labelClass}>Content</label>
                <textarea
                  rows={3}
                  value={calloutBody}
                  onChange={(e) => setCalloutBody(e.target.value)}
                  className={inputClass}
                />
              </div>
            </>
          )}

          {modalType === "accordion" && (
            <div className="space-y-3">
              {accordions.map((item, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-800/30 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-zinc-500">Item #{idx + 1}</span>
                    {accordions.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setAccordions(accordions.filter((_, i) => i !== idx))}
                        className="text-rose-500 hover:text-rose-600 p-1"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    placeholder="Question / Header"
                    value={item.title}
                    onChange={(e) =>
                      setAccordions(
                        accordions.map((a, i) => (i === idx ? { ...a, title: e.target.value } : a))
                      )
                    }
                    className={inputClass}
                  />
                  <textarea
                    rows={2}
                    placeholder="Answer / Body"
                    value={item.body}
                    onChange={(e) =>
                      setAccordions(
                        accordions.map((a, i) => (i === idx ? { ...a, body: e.target.value } : a))
                      )
                    }
                    className={inputClass}
                  />
                </div>
              ))}
              <button
                type="button"
                onClick={() => setAccordions([...accordions, { title: "New Question", body: "Answer details." }])}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                <Plus className="w-4 h-4" /> Add Accordion Item
              </button>
            </div>
          )}

          {modalType === "metric" && (
            <div className="space-y-3">
              {metrics.map((m, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-800/30 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-zinc-500">Metric #{idx + 1}</span>
                    {metrics.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setMetrics(metrics.filter((_, i) => i !== idx))}
                        className="text-rose-500 hover:text-rose-600 p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <input
                      type="text"
                      placeholder="Title (e.g., Highest CTC)"
                      value={m.title}
                      onChange={(e) =>
                        setMetrics(metrics.map((x, i) => (i === idx ? { ...x, title: e.target.value } : x)))
                      }
                      className={inputClass}
                    />
                    <input
                      type="text"
                      placeholder="Value (e.g., 58 LPA)"
                      value={m.value}
                      onChange={(e) =>
                        setMetrics(metrics.map((x, i) => (i === idx ? { ...x, value: e.target.value } : x)))
                      }
                      className={inputClass}
                    />
                    <input
                      type="text"
                      placeholder="Trend (optional)"
                      value={m.trend}
                      onChange={(e) =>
                        setMetrics(metrics.map((x, i) => (i === idx ? { ...x, trend: e.target.value } : x)))
                      }
                      className={inputClass}
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="Description"
                    value={m.description}
                    onChange={(e) =>
                      setMetrics(metrics.map((x, i) => (i === idx ? { ...x, description: e.target.value } : x)))
                    }
                    className={inputClass}
                  />
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  setMetrics([
                    ...metrics,
                    { title: "New Metric", value: "100%", description: "Metric description", trend: "" },
                  ])
                }
                className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                <Plus className="w-4 h-4" /> Add Metric Card
              </button>
            </div>
          )}

          {modalType === "tabs" && (
            <div className="space-y-3">
              {tabs.map((t, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-800/30 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-zinc-500">Tab #{idx + 1}</span>
                    {tabs.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setTabs(tabs.filter((_, i) => i !== idx))}
                        className="text-rose-500 hover:text-rose-600 p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    placeholder="Tab Label"
                    value={t.label}
                    onChange={(e) =>
                      setTabs(tabs.map((x, i) => (i === idx ? { ...x, label: e.target.value } : x)))
                    }
                    className={inputClass}
                  />
                  <textarea
                    rows={2}
                    placeholder="Tab Content (Markdown supported)"
                    value={t.content}
                    onChange={(e) =>
                      setTabs(tabs.map((x, i) => (i === idx ? { ...x, content: e.target.value } : x)))
                    }
                    className={inputClass}
                  />
                </div>
              ))}
              <button
                type="button"
                onClick={() => setTabs([...tabs, { label: `Tab ${tabs.length + 1}`, content: "Tab details." }])}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                <Plus className="w-4 h-4" /> Add Tab
              </button>
            </div>
          )}

          {modalType === "feature" && (
            <div className="space-y-3">
              {features.map((f, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-800/30 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-zinc-500">Feature Card #{idx + 1}</span>
                    {features.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setFeatures(features.filter((_, i) => i !== idx))}
                        className="text-rose-500 hover:text-rose-600 p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      placeholder="Card Title"
                      value={f.title}
                      onChange={(e) =>
                        setFeatures(features.map((x, i) => (i === idx ? { ...x, title: e.target.value } : x)))
                      }
                      className={inputClass}
                    />
                    <input
                      type="text"
                      placeholder="Badge (optional, e.g., New)"
                      value={f.badge}
                      onChange={(e) =>
                        setFeatures(features.map((x, i) => (i === idx ? { ...x, badge: e.target.value } : x)))
                      }
                      className={inputClass}
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="Description"
                    value={f.description}
                    onChange={(e) =>
                      setFeatures(features.map((x, i) => (i === idx ? { ...x, description: e.target.value } : x)))
                    }
                    className={inputClass}
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <select
                      value={f.iconName}
                      onChange={(e) =>
                        setFeatures(features.map((x, i) => (i === idx ? { ...x, iconName: e.target.value } : x)))
                      }
                      className={inputClass}
                    >
                      <option value="">No Icon</option>
                      {POPULAR_ICONS.map((icon) => (
                        <option key={icon} value={icon}>
                          {icon}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      placeholder="Link URL (optional)"
                      value={f.href}
                      onChange={(e) =>
                        setFeatures(features.map((x, i) => (i === idx ? { ...x, href: e.target.value } : x)))
                      }
                      className={inputClass}
                    />
                    <input
                      type="text"
                      placeholder="Link Text (e.g., Open)"
                      value={f.linkText}
                      onChange={(e) =>
                        setFeatures(features.map((x, i) => (i === idx ? { ...x, linkText: e.target.value } : x)))
                      }
                      className={inputClass}
                    />
                  </div>
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  setFeatures([
                    ...features,
                    {
                      title: "Another Feature",
                      description: "Short description here.",
                      iconName: "Sparkles",
                      badge: "",
                      href: "",
                      linkText: "",
                    },
                  ])
                }
                className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                <Plus className="w-4 h-4" /> Add Feature Card
              </button>
            </div>
          )}

          {modalType === "team" && (
            <div className="space-y-3">
              {team.map((member, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-800/30 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-zinc-500">Member #{idx + 1}</span>
                    {team.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setTeam(team.filter((_, i) => i !== idx))}
                        className="text-rose-500 hover:text-rose-600 p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <input
                      type="text"
                      placeholder="Name"
                      value={member.name}
                      onChange={(e) =>
                        setTeam(team.map((x, i) => (i === idx ? { ...x, name: e.target.value } : x)))
                      }
                      className={inputClass}
                    />
                    <input
                      type="email"
                      placeholder="Email"
                      value={member.email}
                      onChange={(e) =>
                        setTeam(team.map((x, i) => (i === idx ? { ...x, email: e.target.value } : x)))
                      }
                      className={inputClass}
                    />
                    <input
                      type="text"
                      placeholder="Image (/logo.jpg or blogger URL)"
                      value={member.image}
                      onChange={(e) =>
                        setTeam(team.map((x, i) => (i === idx ? { ...x, image: e.target.value } : x)))
                      }
                      className={inputClass}
                    />
                  </div>
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  setTeam([...team, { name: "Co-Coordinator", email: "contact@myuvce.in", image: "/logo.jpg" }])
                }
                className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                <Plus className="w-4 h-4" /> Add Team Member
              </button>
            </div>
          )}

          {modalType === "testimonial" && (
            <>
              <div>
                <label className={labelClass}>Quote</label>
                <textarea
                  rows={3}
                  value={quote}
                  onChange={(e) => setQuote(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Author</label>
                  <input
                    type="text"
                    value={quoteAuthor}
                    onChange={(e) => setQuoteAuthor(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Role / Batch</label>
                  <input
                    type="text"
                    value={quoteRole}
                    onChange={(e) => setQuoteRole(e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>
            </>
          )}

          {modalType === "countdown" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Optional Heading Above Timer</label>
                <input
                  type="text"
                  value={countdownHeading}
                  onChange={(e) => setCountdownHeading(e.target.value)}
                  placeholder="e.g., Impetus 2026 Starts In"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Target Date & Time</label>
                <input
                  type="datetime-local"
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>
          )}

          {modalType === "pg" && (
            <div className="space-y-4">
              <div className="flex gap-2 p-1 bg-zinc-100 dark:bg-zinc-800 rounded-xl w-fit">
                <button
                  type="button"
                  onClick={() => setPgMode("custom")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                    pgMode === "custom"
                      ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 shadow-sm"
                      : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
                  }`}
                >
                  Custom PG Card
                </button>
                <button
                  type="button"
                  onClick={() => setPgMode("directory")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                    pgMode === "directory"
                      ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 shadow-sm"
                      : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
                  }`}
                >
                  PG Directory Category
                </button>
              </div>

              {pgMode === "directory" ? (
                <div>
                  <label className={labelClass}>Directory Category</label>
                  <select
                    value={pgCategory}
                    onChange={(e) => setPgCategory(e.target.value)}
                    className={inputClass}
                  >
                    {pgCategories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className={labelClass}>PG Name</label>
                    <input type="text" value={pgName} onChange={(e) => setPgName(e.target.value)} className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>Area</label>
                    <input type="text" value={pgArea} onChange={(e) => setPgArea(e.target.value)} className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>Distance from UVCE</label>
                    <input type="text" value={pgDistance} onChange={(e) => setPgDistance(e.target.value)} className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>Rating</label>
                    <input type="text" value={pgRating} onChange={(e) => setPgRating(e.target.value)} className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>Rent & Sharing (use | for line break)</label>
                    <input type="text" value={pgRent} onChange={(e) => setPgRent(e.target.value)} className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>Deposit</label>
                    <input type="text" value={pgDeposit} onChange={(e) => setPgDeposit(e.target.value)} className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>Amenities</label>
                    <input type="text" value={pgAmenities} onChange={(e) => setPgAmenities(e.target.value)} className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>Nearest Metro</label>
                    <input type="text" value={pgMetro} onChange={(e) => setPgMetro(e.target.value)} className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>Directions URL</label>
                    <input type="url" value={pgDirectionsUrl} onChange={(e) => setPgDirectionsUrl(e.target.value)} className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>Map URL</label>
                    <input type="url" value={pgMapUrl} onChange={(e) => setPgMapUrl(e.target.value)} className={inputClass} />
                  </div>
                </div>
              )}
            </div>
          )}

          {modalType === "box" && (
            <div className="space-y-3">
              <div>
                <label className={labelClass}>Main Text</label>
                <input type="text" value={boxText} onChange={(e) => setBoxText(e.target.value)} className={inputClass} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>Sub-label (Optional)</label>
                  <input type="text" value={boxLabel} onChange={(e) => setBoxLabel(e.target.value)} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>URL (Optional, makes it clickable)</label>
                  <input type="text" value={boxUrl} onChange={(e) => setBoxUrl(e.target.value)} placeholder="https://..." className={inputClass} />
                </div>
              </div>
            </div>
          )}

          {modalType === "image" && (
            <div className="space-y-3">
              <div>
                <label className={labelClass}>Image URL</label>
                <input type="text" value={imgUrl} onChange={(e) => setImgUrl(e.target.value)} placeholder="/images/... or https://..." className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Caption (Alt Text)</label>
                <input type="text" value={imgCaption} onChange={(e) => setImgCaption(e.target.value)} className={inputClass} />
              </div>
            </div>
          )}

          {modalType === "code" && (
            <div className="space-y-3">
              <div>
                <label className={labelClass}>Language</label>
                <select value={codeLang} onChange={(e) => setCodeLang(e.target.value)} className={inputClass}>
                  {CODE_LANGUAGES.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>Code</label>
                <textarea
                  rows={5}
                  value={codeContent}
                  onChange={(e) => setCodeContent(e.target.value)}
                  className={`${inputClass} font-mono text-xs`}
                />
              </div>
            </div>
          )}

          {modalType === "link" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>Link Text</label>
                <input type="text" value={linkLabel} onChange={(e) => setLinkLabel(e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>URL</label>
                <input type="url" value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} className={inputClass} />
              </div>
            </div>
          )}

          {modalType === "table" && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Columns (1–8)</label>
                <input
                  type="number"
                  min={1}
                  max={8}
                  value={tableCols}
                  onChange={(e) => setTableCols(Number(e.target.value) || 1)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Body Rows (1–12)</label>
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={tableRows}
                  onChange={(e) => setTableRows(Number(e.target.value) || 1)}
                  className={inputClass}
                />
              </div>
            </div>
          )}

          {/* Output Preview */}
          <div className="pt-2">
            <span className={labelClass}>Generated MDX Snippet</span>
            <pre className="p-3.5 rounded-xl bg-zinc-900 dark:bg-zinc-950 text-zinc-100 border border-zinc-800 text-xs font-mono overflow-x-auto max-h-40">
              {previewSnippet}
            </pre>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 bg-zinc-50 dark:bg-zinc-800/40 border-t border-zinc-200 dark:border-zinc-800">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-semibold text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onInsert(previewSnippet);
              onClose();
            }}
            className="px-5 py-2 rounded-xl text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition-colors"
          >
            Insert at Cursor
          </button>
        </div>
      </div>
    </div>
  );
}
