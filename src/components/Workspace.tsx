import { useEffect, useRef, useState } from "react";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  FileText,
  Home,
  Inbox,
  Library,
  Lock,
  MoreHorizontal,
  PanelLeft,
  Plus,
  Search,
  Settings,
  Share2,
  Star,
  Trash2,
} from "lucide-react";
import { ComponentBay } from "@/components/ComponentBay";
import { FloatingToolbar } from "@/components/FloatingToolbar";
import { MultiColumnWorkspace } from "@/components/MultiColumnWorkspace";
import { AIAssistantPanel } from "@/components/AIAssistantPanel";
import { SourcePreviewModal } from "@/components/SourcePreviewModal";
import {
  ago,
  countAllBlocks,
  createBlock,
  defaultColumns,
  normalizePageLayout,
  normalizeSources,
  normalizeArtifacts,
  newId,
  type Block,
  type BlockType,
  type Page,
  type WorkspaceColumn,
  type SourceItem,
  type StudioArtifact,
} from "@/lib/blocks";

const STORE = "workspace-pages-v4";

const seed = (): Page[] => [
  {
    id: newId(),
    title: "Getting started",
    icon: "📘",
    updated: Date.now(),
    layout: {
      columns: defaultColumns(),
    },
  },
  {
    id: newId(),
    title: "Career launch system",
    icon: "🚀",
    updated: Date.now(),
    layout: {
      columns: [
        {
          id: newId(),
          title: "Career Strategy",
          width: 420,
          blocks: [
            createBlock("h1", { text: "Target Roles & Goals" }),
            createBlock("todo", { text: "Update resume with latest impact metrics" }),
            createBlock("todo", { text: "Draft portfolio case study" }),
          ],
        },
        {
          id: newId(),
          title: "Pipeline & Tracker",
          width: 420,
          blocks: [createBlock("h2", { text: "Application Metrics" }), createBlock("chart")],
        },
      ],
    },
  },
  {
    id: newId(),
    title: "Job tracker",
    icon: "📋",
    updated: Date.now(),
    layout: {
      columns: [
        {
          id: newId(),
          title: "Active Applications",
          width: 440,
          blocks: [createBlock("h1", { text: "Company Pipeline" }), createBlock("table")],
        },
      ],
    },
  },
];

export function Workspace() {
  const [pages, setPages] = useState<Page[]>([]);
  const [activeId, setActiveId] = useState<string>("");
  const [open, setOpen] = useState(true);
  const [bayOpen, setBayOpen] = useState(true);
  const [bayWidth, setBayWidth] = useState(300);
  const [aiOpen, setAiOpen] = useState(false);
  const [previewSource, setPreviewSource] = useState<SourceItem | null>(null);
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement | null>(null);

  // Undo / Redo history stacks per page
  const [historyMap, setHistoryMap] = useState<
    Record<string, { past: WorkspaceColumn[][]; future: WorkspaceColumn[][] }>
  >({});

  useEffect(() => {
    const raw = localStorage.getItem(STORE);
    let loaded: Page[] = seed();
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as Page[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          loaded = parsed.map((p) => ({
            ...p,
            layout: normalizePageLayout(p),
            sources: normalizeSources(p),
            artifacts: normalizeArtifacts(p),
          }));
        }
      } catch {
        loaded = seed();
      }
    }
    setPages(loaded);
    setActiveId(loaded[0]?.id ?? "");
    if (window.innerWidth < 768) {
      setOpen(false);
      setBayOpen(false);
    } else if (window.innerWidth < 1024) {
      setBayOpen(false);
    }
  }, []);

  useEffect(() => {
    if (pages.length) localStorage.setItem(STORE, JSON.stringify(pages));
  }, [pages]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(true);
        setTimeout(() => searchRef.current?.focus(), 20);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const page = pages.find((p) => p.id === activeId);
  const layout = page ? normalizePageLayout(page) : { columns: defaultColumns() };
  const columns = layout.columns;
  const sources = page ? normalizeSources(page) : [];
  const artifacts = page ? normalizeArtifacts(page) : [];

  const pageHistory = historyMap[activeId] ?? { past: [], future: [] };

  const commitColumns = (nextColumns: WorkspaceColumn[]) => {
    if (!page) return;
    const currentCols = columns;
    setHistoryMap((prev) => ({
      ...prev,
      [activeId]: {
        past: [...(prev[activeId]?.past ?? []), currentCols].slice(-30),
        future: [],
      },
    }));
    setPages((ps) =>
      ps.map((p) =>
        p.id === activeId
          ? {
              ...p,
              updated: Date.now(),
              layout: { columns: nextColumns },
            }
          : p,
      ),
    );
  };

  const updateSources = (nextSources: SourceItem[]) => {
    if (!page) return;
    setPages((ps) =>
      ps.map((p) => (p.id === activeId ? { ...p, updated: Date.now(), sources: nextSources } : p)),
    );
  };

  const updateArtifacts = (nextArtifacts: StudioArtifact[]) => {
    if (!page) return;
    setPages((ps) =>
      ps.map((p) =>
        p.id === activeId ? { ...p, updated: Date.now(), artifacts: nextArtifacts } : p,
      ),
    );
  };

  const undo = () => {
    if (!page || pageHistory.past.length === 0) return;
    const previous = pageHistory.past[pageHistory.past.length - 1]!;
    const newPast = pageHistory.past.slice(0, -1);
    setHistoryMap((prev) => ({
      ...prev,
      [activeId]: {
        past: newPast,
        future: [columns, ...(prev[activeId]?.future ?? [])],
      },
    }));
    setPages((ps) =>
      ps.map((p) =>
        p.id === activeId ? { ...p, updated: Date.now(), layout: { columns: previous } } : p,
      ),
    );
  };

  const redo = () => {
    if (!page || pageHistory.future.length === 0) return;
    const next = pageHistory.future[0]!;
    const newFuture = pageHistory.future.slice(1);
    setHistoryMap((prev) => ({
      ...prev,
      [activeId]: {
        past: [...(prev[activeId]?.past ?? []), columns],
        future: newFuture,
      },
    }));
    setPages((ps) =>
      ps.map((p) =>
        p.id === activeId ? { ...p, updated: Date.now(), layout: { columns: next } } : p,
      ),
    );
  };

  const pick = (id: string) => {
    setActiveId(id);
    if (window.innerWidth < 768) setOpen(false);
  };

  const updatePage = (fn: (p: Page) => Page) =>
    setPages((ps) => ps.map((p) => (p.id === activeId ? { ...fn(p), updated: Date.now() } : p)));

  const newPage = () => {
    const p: Page = {
      id: newId(),
      title: "",
      icon: "📄",
      updated: Date.now(),
      layout: { columns: defaultColumns() },
    };
    setPages((ps) => [p, ...ps]);
    setActiveId(p.id);
  };

  const deletePage = (id: string) => {
    setPages((ps) => {
      const next = ps.filter((p) => p.id !== id);
      if (id === activeId) setActiveId(next[0]?.id ?? "");
      return next.length ? next : seed();
    });
  };

  const addColumn = () => {
    const newCol: WorkspaceColumn = {
      id: newId(),
      title: `Document ${columns.length + 1}`,
      width: 400,
      blocks: [createBlock("text")],
    };
    commitColumns([...columns, newCol]);
  };

  const deleteColumn = (colId: string) => {
    if (columns.length <= 1) return;
    commitColumns(columns.filter((c) => c.id !== colId));
  };

  const duplicateColumn = (colId: string) => {
    const target = columns.find((c) => c.id === colId);
    if (!target) return;
    const duplicated: WorkspaceColumn = {
      ...target,
      id: newId(),
      title: `${target.title} (Copy)`,
      blocks: target.blocks.map((b) => ({ ...b, id: newId() })),
    };
    const idx = columns.findIndex((c) => c.id === colId);
    const next = [...columns];
    next.splice(idx + 1, 0, duplicated);
    commitColumns(next);
  };

  const toggleLockColumn = (colId: string) => {
    commitColumns(columns.map((c) => (c.id === colId ? { ...c, locked: !c.locked } : c)));
  };

  const equalizeWidths = () => {
    const equalW = 400;
    commitColumns(columns.map((c) => ({ ...c, width: equalW })));
  };

  const appendComponentToActivePage = (type: BlockType) => {
    const targetCol = columns[0];
    if (!targetCol) return;
    const newB = createBlock(type);
    const next = columns.map((c, idx) => (idx === 0 ? { ...c, blocks: [...c.blocks, newB] } : c));
    commitColumns(next);
  };

  const handleAddNoteSource = () => {
    const item: SourceItem = {
      id: newId(),
      title: `Note ${sources.length + 1}`,
      kind: "note",
      content: "New personal note added to sources.",
      selected: true,
      category: "Personal Notes",
      updatedAt: Date.now(),
    };
    updateSources([item, ...sources]);
  };

  const handleAiInsertBlock = (columnId: string, type: BlockType, text?: string) => {
    const newB = createBlock(type, text ? { text } : undefined);
    const next = columns.map((c) =>
      c.id === columnId ? { ...c, blocks: [...c.blocks, newB] } : c,
    );
    commitColumns(next);
  };

  const handleAiNewColumn = (title: string, blocks: Block[]) => {
    const newCol: WorkspaceColumn = {
      id: newId(),
      title,
      width: 420,
      blocks: blocks.length ? blocks : [createBlock("text")],
    };
    commitColumns([...columns, newCol]);
  };

  const filtered = pages.filter((p) =>
    (p.title || "Untitled").toLowerCase().includes(query.toLowerCase()),
  );
  const favs = pages.filter((p) => p.fav);
  const totalBlocks = countAllBlocks(columns);

  const NavRow = ({ p }: { p: Page }) => (
    <div
      onClick={() => pick(p.id)}
      className={`group flex h-7 cursor-pointer items-center gap-2 rounded-md px-2 text-sm transition-colors hover:bg-sidebar-accent ${
        p.id === activeId ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground" : ""
      }`}
    >
      <span className="w-5 text-center text-sm">{p.icon}</span>
      <span className="flex-1 truncate">{p.title || "Untitled"}</span>
      <button
        onClick={(e) => {
          e.stopPropagation();
          deletePage(p.id);
        }}
        className="text-muted-foreground opacity-0 hover:text-foreground group-hover:opacity-100"
        aria-label="Delete page"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  );

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background text-foreground">
      {open && (
        <div
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-30 bg-background/60 md:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-all duration-200 md:static ${
          open ? "w-60" : "w-0 overflow-hidden border-r-0"
        }`}
      >
        <div className="flex items-center gap-2 px-3 pt-3 pb-2">
          <div className="flex h-6 w-6 items-center justify-center rounded bg-primary text-xs font-bold text-primary-foreground">
            J
          </div>
          <span className="flex-1 truncate text-sm font-medium text-sidebar-accent-foreground">
            Jaime's Workspace
          </span>
          <button
            onClick={() => setOpen(false)}
            className="rounded p-1 hover:bg-sidebar-accent"
            aria-label="Close sidebar"
          >
            <PanelLeft className="h-4 w-4" />
          </button>
          <button
            onClick={newPage}
            className="rounded p-1 hover:bg-sidebar-accent"
            aria-label="New page"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        <div className="px-2">
          <div className="flex items-center gap-2 rounded-md border border-sidebar-border bg-background/40 px-2 py-1">
            <Search className="h-3.5 w-3.5 text-muted-foreground" />
            <input
              ref={searchRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search"
              className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
            <kbd className="rounded bg-muted px-1 text-[10px] text-muted-foreground">Ctrl+K</kbd>
          </div>
        </div>

        <nav className="mt-2 space-y-0.5 px-2 text-sm">
          {(
            [
              [Home, "Home"],
              [Inbox, "Inbox"],
              [Library, "Library"],
              [Calendar, "Calendar"],
              [Settings, "Settings"],
            ] as const
          ).map(([Icon, label]) => (
            <div
              key={label}
              className="flex h-7 cursor-pointer items-center gap-2 rounded-md px-2 hover:bg-sidebar-accent"
            >
              <Icon className="h-4 w-4" />
              {label}
            </div>
          ))}
        </nav>

        <div className="mt-4 flex-1 overflow-y-auto px-2">
          {favs.length > 0 && (
            <>
              <p className="px-2 pb-1 text-xs font-medium text-muted-foreground">Favorites</p>
              {favs.map((p) => (
                <NavRow key={"f" + p.id} p={p} />
              ))}
              <div className="h-4" />
            </>
          )}
          <div className="flex items-center justify-between px-2 pb-1">
            <p className="text-xs font-medium text-muted-foreground">Private</p>
            <button
              onClick={newPage}
              className="text-muted-foreground hover:text-foreground"
              aria-label="Add page"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
          {filtered.map((p) => (
            <NavRow key={p.id} p={p} />
          ))}
          <button
            onClick={newPage}
            className="mt-1 flex h-7 w-full items-center gap-2 rounded-md px-2 text-sm text-muted-foreground hover:bg-sidebar-accent"
          >
            <Plus className="h-4 w-4" />
            New page
          </button>
        </div>
      </aside>

      <main className="relative flex min-w-0 flex-1 flex-col">
        <header className="flex h-11 shrink-0 items-center gap-2 px-3 text-sm border-b border-border/40">
          {!open && (
            <button
              onClick={() => setOpen(true)}
              className="rounded p-1 hover:bg-accent"
              aria-label="Open sidebar"
            >
              <PanelLeft className="h-4 w-4" />
            </button>
          )}
          <ChevronLeft className="h-4 w-4 text-muted-foreground" />
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
          <span className="truncate">
            {page?.icon} {page?.title || "Untitled"}
          </span>
          <span className="flex items-center gap-1 text-muted-foreground">
            <Lock className="h-3 w-3" />
            Private
          </span>
          <div className="flex-1" />
          {page && (
            <span className="hidden text-muted-foreground sm:inline">
              Edited {ago(page.updated)}
            </span>
          )}
          <button className="flex items-center gap-1 rounded px-2 py-1 hover:bg-accent">
            <Share2 className="h-3.5 w-3.5" />
            Share
          </button>
          {page && (
            <button
              onClick={() => updatePage((p) => ({ ...p, fav: !p.fav }))}
              className="rounded p-1 hover:bg-accent"
              aria-label="Favorite"
            >
              <Star className={`h-4 w-4 ${page.fav ? "fill-primary text-primary" : ""}`} />
            </button>
          )}
          <button className="rounded p-1 hover:bg-accent" aria-label="More">
            <MoreHorizontal className="h-4 w-4" />
          </button>
        </header>

        {/* Page Title & Icon header area */}
        {page && (
          <div className="shrink-0 px-8 pt-6 pb-2 sm:px-10">
            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  const emojis = ["📄", "📘", "🚀", "📋", "🧠", "🎯", "🗂️", "✨", "🍔", "🏀"];
                  updatePage((p) => ({
                    ...p,
                    icon: emojis[(emojis.indexOf(p.icon) + 1) % emojis.length] ?? "📄",
                  }));
                }}
                className="rounded p-1 text-4xl leading-none hover:bg-accent"
                aria-label="Change icon"
              >
                {page.icon}
              </button>
              <div
                contentEditable
                suppressContentEditableWarning
                data-placeholder="Untitled"
                className="min-w-0 flex-1 text-3xl font-bold outline-none"
                onInput={(e) => {
                  const title = e.currentTarget.textContent ?? "";
                  updatePage((p) => ({ ...p, title }));
                }}
                ref={(el) => {
                  if (el && el.textContent !== page.title && document.activeElement !== el) {
                    el.textContent = page.title;
                  }
                }}
              />
            </div>
          </div>
        )}

        {/* Middle Multi-Column Workspace Area */}
        <div className="flex-1 overflow-hidden pb-16">
          {page && (
            <MultiColumnWorkspace
              columns={columns}
              onChange={commitColumns}
              onAddColumn={addColumn}
              onDeleteColumn={deleteColumn}
              onDuplicateColumn={duplicateColumn}
              onToggleLockColumn={toggleLockColumn}
              onEqualizeWidths={equalizeWidths}
            />
          )}
        </div>

        <FloatingToolbar
          blockCount={totalBlocks}
          columnCount={columns.length}
          bayOpen={bayOpen}
          onToggleBay={() => setBayOpen((v) => !v)}
          onAddColumn={addColumn}
          onEqualizeWidths={equalizeWidths}
          canUndo={pageHistory.past.length > 0}
          canRedo={pageHistory.future.length > 0}
          onUndo={undo}
          onRedo={redo}
          aiOpen={aiOpen}
          onToggleAi={() => setAiOpen((v) => !v)}
        />
      </main>

      <ComponentBay
        open={bayOpen}
        width={bayWidth}
        onResizeWidth={setBayWidth}
        onClose={() => setBayOpen(false)}
        onInsert={appendComponentToActivePage}
        sources={sources}
        onChangeSources={updateSources}
        onAddNote={handleAddNoteSource}
        onPreviewSource={setPreviewSource}
        artifacts={artifacts}
        onChangeArtifacts={updateArtifacts}
        columns={columns}
        onInsertArtifact={handleAiInsertBlock}
      />

      <AIAssistantPanel
        open={aiOpen}
        onClose={() => setAiOpen(false)}
        pageTitle={page?.title || "Untitled"}
        columns={columns}
        onInsertBlock={handleAiInsertBlock}
        onNewColumn={handleAiNewColumn}
      />

      <SourcePreviewModal
        source={previewSource}
        onClose={() => setPreviewSource(null)}
        columns={columns}
        onInsertToColumn={handleAiInsertBlock}
      />
    </div>
  );
}
