import { useState } from "react";
import {
  FileText,
  Plus,
  Search,
  CheckSquare,
  Square,
  Trash2,
  ExternalLink,
  BookOpen,
  Globe,
  Sparkles,
  PanelRightClose,
  X,
  FileCode,
  Youtube,
  Link,
  Edit3,
} from "lucide-react";
import type { SourceItem, SourceKind, WorkspaceColumn, BlockType } from "@/lib/blocks";
import { setActiveDrag, type DragPayload } from "@/lib/dnd";

export function SourcesTab({
  sources,
  onChangeSources,
  onAddNote,
  onPreviewSource,
}: {
  sources: SourceItem[];
  onChangeSources: (next: SourceItem[]) => void;
  onAddNote: () => void;
  onPreviewSource: (source: SourceItem) => void;
}) {
  const [search, setSearch] = useState("");
  const [researchQuery, setResearchQuery] = useState("");
  const [researchMode, setResearchMode] = useState<
    "Web" | "Fast Research" | "Deep Research" | "XRAG"
  >("Fast Research");
  const [showBanner, setShowBanner] = useState(true);
  const [addModal, setAddModal] = useState(false);

  // New source form
  const [newTitle, setNewTitle] = useState("");
  const [newKind, setNewKind] = useState<SourceKind>("pdf");
  const [newContent, setNewContent] = useState("");
  const [newCategory, setNewCategory] = useState("General");

  const filtered = sources.filter(
    (s) =>
      s.title.toLowerCase().includes(search.toLowerCase()) ||
      s.category.toLowerCase().includes(search.toLowerCase()),
  );

  const allSelected = sources.length > 0 && sources.every((s) => s.selected);
  const selectedCount = sources.filter((s) => s.selected).length;

  const toggleAll = () => {
    const nextVal = !allSelected;
    onChangeSources(sources.map((s) => ({ ...s, selected: nextVal })));
  };

  const toggleOne = (id: string) => {
    onChangeSources(sources.map((s) => (s.id === id ? { ...s, selected: !s.selected } : s)));
  };

  const deleteSource = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onChangeSources(sources.filter((s) => s.id !== id));
  };

  const handleCreateSource = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const item: SourceItem = {
      id: Math.random().toString(36).slice(2, 8),
      title: newTitle.trim(),
      kind: newKind,
      content: newContent.trim() || "Empty source document.",
      selected: true,
      category: newCategory.trim() || "General",
      updatedAt: Date.now(),
    };
    onChangeSources([item, ...sources]);
    setNewTitle("");
    setNewContent("");
    setAddModal(false);
  };

  return (
    <div className="flex h-full flex-col p-3 space-y-3 overflow-y-auto text-sidebar-foreground">
      {/* NotebookLM Banner */}
      {showBanner && (
        <div className="relative rounded-xl bg-card/60 border border-border p-3 text-xs shadow-md">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-2">
              <span className="text-base">📄</span>
              <div>
                <p className="font-semibold text-foreground">Meet the new sources!</p>
                <p className="mt-0.5 text-muted-foreground leading-relaxed">
                  Notes now live with your sources. You can chat, cite, and generate from them.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowBanner(false)}
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Add Sources & Create Note Buttons */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setAddModal(true)}
          className="flex items-center justify-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-xs font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90"
        >
          <Plus className="h-3.5 w-3.5" /> Add sources
        </button>
        <button
          type="button"
          onClick={onAddNote}
          className="flex items-center justify-center gap-1.5 rounded-lg border border-sidebar-border bg-sidebar-accent/50 px-3 py-2 text-xs font-medium text-sidebar-accent-foreground transition-colors hover:bg-sidebar-accent"
        >
          <Edit3 className="h-3.5 w-3.5" /> Create note
        </button>
      </div>

      {/* Search web for new sources / research box */}
      <div className="rounded-xl border border-sidebar-border bg-card/40 p-2.5 space-y-2">
        <div className="flex items-center gap-2 rounded-md border border-sidebar-border bg-background/50 px-2.5 py-1.5">
          <Globe className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
          <input
            value={researchQuery}
            onChange={(e) => setResearchQuery(e.target.value)}
            placeholder="Search the web for new sources..."
            className="w-full bg-transparent text-xs outline-none placeholder:text-muted-foreground"
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-1 text-[11px]">
          <div className="flex items-center gap-1">
            <select
              value={researchMode}
              onChange={(e) => setResearchMode(e.target.value as any)}
              className="rounded border border-sidebar-border bg-sidebar px-2 py-1 text-xs text-foreground outline-none"
            >
              <option value="Web">Web Search</option>
              <option value="Fast Research">Fast Research</option>
              <option value="Deep Research">Deep Research</option>
              <option value="XRAG">XRAG Knowledge</option>
            </select>
          </div>
          <button
            type="button"
            onClick={() => {
              if (!researchQuery.trim()) return;
              const item: SourceItem = {
                id: Math.random().toString(36).slice(2, 8),
                title: `Web Research: ${researchQuery}`,
                kind: "link",
                content: `Automated research findings for "${researchQuery}" using ${researchMode} engine. Disconnected service status: simulated retrieval.`,
                selected: true,
                category: "Web Search",
                updatedAt: Date.now(),
              };
              onChangeSources([item, ...sources]);
              setResearchQuery("");
            }}
            className="flex items-center gap-1 rounded bg-secondary px-2.5 py-1 font-medium text-secondary-foreground hover:bg-secondary/80"
          >
            <span>Research</span>
            <ExternalLink className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* Sources list header */}
      <div className="flex items-center justify-between px-1 text-xs text-muted-foreground pt-1">
        <div className="flex items-center gap-2">
          <span>Sources ({sources.length})</span>
          <span className="rounded bg-primary/20 px-1.5 py-0.2 text-[10px] text-primary font-medium">
            {selectedCount} selected for AI
          </span>
        </div>
        <button
          type="button"
          onClick={toggleAll}
          className="flex items-center gap-1 text-xs font-medium hover:text-foreground"
        >
          <span>Select all</span>
          {allSelected ? (
            <CheckSquare className="h-3.5 w-3.5 text-primary" />
          ) : (
            <Square className="h-3.5 w-3.5" />
          )}
        </button>
      </div>

      <div className="px-1">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter sources..."
          className="w-full rounded border border-sidebar-border bg-background/40 px-2.5 py-1 text-xs outline-none placeholder:text-muted-foreground"
        />
      </div>

      {/* Sources list */}
      <div className="flex-1 space-y-1.5 overflow-y-auto">
        {filtered.map((src) => (
          <div
            key={src.id}
            draggable
            onDragStart={(e) => {
              const payload: DragPayload = {
                source: "bay",
                blockType: "text",
              };
              e.dataTransfer.setData("application/x-sn-component", JSON.stringify(payload));
              e.dataTransfer.setData("text/plain", src.title);
              setActiveDrag(payload);
            }}
            onDragEnd={() => setActiveDrag(null)}
            onClick={() => onPreviewSource(src)}
            className="group flex cursor-grab items-center justify-between rounded-lg border border-sidebar-border bg-card/30 p-2.5 transition-colors hover:border-ring/50 hover:bg-sidebar-accent active:cursor-grabbing"
          >
            <div className="flex min-w-0 flex-1 items-center gap-2.5">
              <span className="shrink-0 text-base">
                {src.kind === "pdf"
                  ? "📕"
                  : src.kind === "markdown"
                    ? "📝"
                    : src.kind === "youtube"
                      ? "▶️"
                      : "📄"}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium text-sidebar-accent-foreground">
                  {src.title}
                </p>
                <p className="truncate text-[10px] text-muted-foreground">
                  {src.category} · {src.kind.toUpperCase()}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={(e) => deleteSource(src.id, e)}
                className="opacity-0 group-hover:opacity-100 rounded p-1 text-muted-foreground hover:text-destructive"
                title="Remove source"
              >
                <Trash2 className="h-3 w-3" />
              </button>
              <div
                onClick={(e) => {
                  e.stopPropagation();
                  toggleOne(src.id);
                }}
                className="cursor-pointer p-1 text-primary"
              >
                {src.selected ? (
                  <CheckSquare className="h-4 w-4" />
                ) : (
                  <Square className="h-4 w-4 text-muted-foreground" />
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add Source Modal / Drawer */}
      {addModal && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-background/80 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleCreateSource}
            className="w-full max-w-sm rounded-xl border border-border bg-card p-4 space-y-3 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-border pb-2">
              <span className="text-sm font-bold text-foreground">Add New Source</span>
              <button
                type="button"
                onClick={() => setAddModal(false)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-1 text-xs">
              <label className="text-muted-foreground">Title</label>
              <input
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Source title or filename..."
                className="w-full rounded border border-input bg-background px-2.5 py-1.5 text-foreground outline-none focus:border-ring"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="space-y-1">
                <label className="text-muted-foreground">Type</label>
                <select
                  value={newKind}
                  onChange={(e) => setNewKind(e.target.value as SourceKind)}
                  className="w-full rounded border border-input bg-background px-2 py-1.5 text-foreground outline-none"
                >
                  <option value="pdf">PDF Document</option>
                  <option value="word">Word Document</option>
                  <option value="markdown">Markdown</option>
                  <option value="text">Text File</option>
                  <option value="image">Image Asset</option>
                  <option value="link">Website Link</option>
                  <option value="youtube">YouTube Video</option>
                  <option value="note">Personal Note</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-muted-foreground">Category</label>
                <input
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  placeholder="Category..."
                  className="w-full rounded border border-input bg-background px-2.5 py-1.5 text-foreground outline-none"
                />
              </div>
            </div>

            <div className="space-y-1 text-xs">
              <label className="text-muted-foreground">Content / Notes / Excerpt</label>
              <textarea
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                rows={4}
                placeholder="Paste source text, summary, or link notes..."
                className="w-full resize-none rounded border border-input bg-background p-2 text-foreground outline-none focus:border-ring"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAddModal(false)}
                className="rounded px-3 py-1.5 text-xs text-muted-foreground hover:bg-accent"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90"
              >
                Add Source
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
