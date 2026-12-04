import { useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  Calendar,
  ChevronLeft,
  ChevronRight,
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
import { KnowledgeBaseSidebar } from "@/components/KnowledgeBaseSidebar";
import { KnowledgeBaseLibrary } from "@/components/KnowledgeBaseLibrary";
import { DocumentViewerPanel, type ReadableDocumentInfo } from "@/components/DocumentViewerPanel";
import {
  SelectionActionToolbar,
  type CapturedSelection,
} from "@/components/SelectionActionToolbar";
import { HighlightInspectorPopover } from "@/components/HighlightInspectorPopover";
import { ResearchPanel } from "@/components/ResearchPanel";
import { KnowledgeBaseProvider } from "@/lib/kbContext";
import { docxText } from "@/lib/axistratumViewer";
import { deleteKbBinary, putKbBinary } from "@/lib/kbBinaryStore";
import {
  KB_ROOT_ID,
  createKbFolder,
  createSeedKbState,
  detectKbFileKind,
  ensureSeedBinaries,
  formatKbSize,
  getKbExt,
  isDescendantFolder,
  loadKbState,
  saveKbState,
  type KBFile,
  type KBState,
} from "@/lib/knowledgeBase";
import {
  ago,
  countAllBlocks,
  createBlock,
  defaultColumns,
  isTextBlock,
  normalizePageLayout,
  normalizeSources,
  normalizeArtifacts,
  normalizeHighlights,
  normalizeWhiteboard,
  newId,
  type Block,
  type BlockType,
  type Page,
  type WorkspaceColumn,
  type SourceItem,
  type StudioArtifact,
} from "@/lib/blocks";
import {
  createEmptyWhiteboard,
  WHITEBOARD_COLORS,
  type WhiteboardElement,
  type WhiteboardTool,
  type WorkspaceMode,
} from "@/lib/whiteboard";
import {
  DEFAULT_HIGHLIGHT_CATEGORIES,
  defaultReadingPreferences,
  extractBlockSelectionSegments,
  loadReadingPreferences,
  saveReadingPreferences,
  type HighlightCategory,
  type HighlightColorId,
  type ReadingMode,
  type ReadingPreferences,
  type ResearchReference,
  type SavedHighlight,
} from "@/lib/reading";
import {
  SpeechSynthesisController,
  type SpeechSnapshot,
  type SpeechUnit,
} from "@/lib/speechEngine";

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
  const [centerView, setCenterView] = useState<"notebook" | "library">("notebook");
  const [kbState, setKbState] = useState<KBState>(() => createSeedKbState());
  const [kbHydrated, setKbHydrated] = useState(false);
  const searchRef = useRef<HTMLInputElement | null>(null);

  // Undo / Redo history stacks per page (columns + whiteboard)
  const [historyMap, setHistoryMap] = useState<
    Record<string, { past: WorkspaceColumn[][]; future: WorkspaceColumn[][] }>
  >({});
  const [wbHistoryMap, setWbHistoryMap] = useState<
    Record<string, { past: WhiteboardElement[][]; future: WhiteboardElement[][] }>
  >({});
  const [wbTool, setWbTool] = useState<WhiteboardTool>("pen");
  const [wbColor, setWbColor] = useState<string>(WHITEBOARD_COLORS[1]!.value);
  const [wbThickness, setWbThickness] = useState<number>(4);
  const [selectedWbId, setSelectedWbId] = useState<string | null>(null);

  // Unified Reading & Research System state
  const [readingMode, setReadingMode] = useState<ReadingMode>("normal");
  const [readingPrefs, setReadingPrefs] = useState<ReadingPreferences>(() =>
    defaultReadingPreferences(),
  );
  const [readingPrefsHydrated, setReadingPrefsHydrated] = useState(false);
  const [activeHighlightColor, setActiveHighlightColor] = useState<HighlightColorId>("amber");
  const [activeHighlightCategoryId, setActiveHighlightCategoryId] = useState<string>(
    DEFAULT_HIGHLIGHT_CATEGORIES[0]!.id,
  );
  const [activeColumnId, setActiveColumnId] = useState<string | null>(null);
  const [capturedSelection, setCapturedSelection] = useState<CapturedSelection | null>(null);
  const [inspectedHighlight, setInspectedHighlight] = useState<{
    id: string;
    rect: { left: number; top: number; bottom: number; width: number };
  } | null>(null);
  const [flashBlockId, setFlashBlockId] = useState<string | null>(null);
  const [speechScope, setSpeechScope] = useState<"column" | "page" | "document">("page");
  const [readableDoc, setReadableDoc] = useState<ReadableDocumentInfo | null>(null);
  const [aiPromptRequest, setAiPromptRequest] = useState<{ id: string; text: string } | null>(null);
  const [bayActiveTab, setBayActiveTab] = useState<"sources" | "studio" | "components">("studio");
  const [sourcesSubTab, setSourcesSubTab] = useState<"sources" | "highlights">("sources");

  const speechControllerRef = useRef<SpeechSynthesisController | null>(null);
  const [speechSnapshot, setSpeechSnapshot] = useState<SpeechSnapshot>({
    supported: false,
    status: "idle",
    units: [],
    currentIndex: 0,
    activeRange: null,
    voices: [],
    error: null,
  });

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
            highlights: normalizeHighlights(p),
            whiteboard: normalizeWhiteboard(p),
            workspaceMode: p.workspaceMode ?? "notebook",
          }));
        }
      } catch {
        loaded = seed();
      }
    }
    setPages(loaded);
    setActiveId(loaded[0]?.id ?? "");

    const loadedPrefs = loadReadingPreferences();
    setReadingPrefs(loadedPrefs);
    setReadingPrefsHydrated(true);

    const loadedKb = loadKbState();
    setKbState(loadedKb);
    setKbHydrated(true);
    void ensureSeedBinaries(loadedKb.files);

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
    if (kbHydrated) {
      saveKbState(kbState);
    }
  }, [kbState, kbHydrated]);

  useEffect(() => {
    if (readingPrefsHydrated) {
      saveReadingPreferences(readingPrefs);
    }
  }, [readingPrefs, readingPrefsHydrated]);

  // Instantiate SpeechSynthesisController once on client mount
  useEffect(() => {
    const ctrl = new SpeechSynthesisController({
      voiceURI: readingPrefs.voiceURI,
      rate: readingPrefs.rate,
      volume: readingPrefs.volume,
      onPositionChange: (unit, index) => {
        setReadingPrefs((prev) => ({
          ...prev,
          lastPosition: {
            pageId: unit.pageId,
            columnId: unit.columnId,
            blockId: unit.blockId,
            kbFileId: unit.kbFileId,
            unitIndex: index,
            updatedAt: Date.now(),
          },
        }));
      },
    });
    speechControllerRef.current = ctrl;
    const unsub = ctrl.subscribe(setSpeechSnapshot);
    return () => {
      unsub();
      ctrl.destroy();
      speechControllerRef.current = null;
    };
  }, []);

  useEffect(() => {
    speechControllerRef.current?.setPreferences({
      voiceURI: readingPrefs.voiceURI,
      rate: readingPrefs.rate,
      volume: readingPrefs.volume,
    });
  }, [readingPrefs.voiceURI, readingPrefs.rate, readingPrefs.volume]);

  // Auto-scroll active block smoothly during speech synthesis playback
  useEffect(() => {
    const blockId = speechSnapshot.activeRange?.blockId;
    if (!blockId) return;
    const el = document.querySelector<HTMLElement>(`[data-block-id="${blockId}"]`);
    el?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [speechSnapshot.activeRange?.blockId]);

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
  const sources = useMemo(() => (page ? normalizeSources(page) : []), [page]);
  const artifacts = page ? normalizeArtifacts(page) : [];
  const activePageHighlights = useMemo(() => (page ? normalizeHighlights(page) : []), [page]);
  const allHighlights = useMemo(
    () => pages.flatMap((p) => normalizeHighlights(p)).sort((a, b) => b.createdAt - a.createdAt),
    [pages],
  );
  const allCategories = useMemo<HighlightCategory[]>(
    () => [...DEFAULT_HIGHLIGHT_CATEGORIES, ...readingPrefs.customCategories],
    [readingPrefs.customCategories],
  );
  const whiteboard = useMemo(
    () => (page ? normalizeWhiteboard(page) : createEmptyWhiteboard()),
    [page],
  );
  const workspaceMode: WorkspaceMode = page?.workspaceMode ?? "notebook";

  const pageHistory = historyMap[activeId] ?? { past: [], future: [] };
  const wbHistory = wbHistoryMap[activeId] ?? { past: [], future: [] };

  const kbImageFileIds = useMemo(
    () => new Set(kbState.files.filter((f) => f.kind === "image").map((f) => f.id)),
    [kbState.files],
  );

  const linkedSourceFileIds = useMemo(
    () => new Set(sources.map((s) => s.kbFileId).filter((id): id is string => Boolean(id))),
    [sources],
  );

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

  const commitWhiteboardElements = (nextElements: WhiteboardElement[]) => {
    if (!page) return;
    const currentEls = whiteboard.elements;
    setWbHistoryMap((prev) => ({
      ...prev,
      [activeId]: {
        past: [...(prev[activeId]?.past ?? []), currentEls].slice(-40),
        future: [],
      },
    }));
    setPages((ps) =>
      ps.map((p) =>
        p.id === activeId
          ? {
              ...p,
              updated: Date.now(),
              whiteboard: { ...whiteboard, elements: nextElements },
            }
          : p,
      ),
    );
  };

  const undoWhiteboard = () => {
    if (!page || wbHistory.past.length === 0) return;
    const previous = wbHistory.past[wbHistory.past.length - 1]!;
    const newPast = wbHistory.past.slice(0, -1);
    setWbHistoryMap((prev) => ({
      ...prev,
      [activeId]: {
        past: newPast,
        future: [whiteboard.elements, ...(prev[activeId]?.future ?? [])],
      },
    }));
    setSelectedWbId(null);
    setPages((ps) =>
      ps.map((p) =>
        p.id === activeId
          ? { ...p, updated: Date.now(), whiteboard: { ...whiteboard, elements: previous } }
          : p,
      ),
    );
  };

  const redoWhiteboard = () => {
    if (!page || wbHistory.future.length === 0) return;
    const next = wbHistory.future[0]!;
    const newFuture = wbHistory.future.slice(1);
    setWbHistoryMap((prev) => ({
      ...prev,
      [activeId]: {
        past: [...(prev[activeId]?.past ?? []), whiteboard.elements],
        future: newFuture,
      },
    }));
    setSelectedWbId(null);
    setPages((ps) =>
      ps.map((p) =>
        p.id === activeId
          ? { ...p, updated: Date.now(), whiteboard: { ...whiteboard, elements: next } }
          : p,
      ),
    );
  };

  const changeWorkspaceMode = (nextMode: WorkspaceMode) => {
    if (!page) return;
    setSelectedWbId(null);
    setPages((ps) => ps.map((p) => (p.id === activeId ? { ...p, workspaceMode: nextMode } : p)));
  };

  const toggleShowInNotebook = () => {
    if (!page) return;
    setPages((ps) =>
      ps.map((p) =>
        p.id === activeId
          ? {
              ...p,
              whiteboard: { ...whiteboard, showInNotebook: !whiteboard.showInNotebook },
            }
          : p,
      ),
    );
  };

  useEffect(() => {
    if (workspaceMode === "notebook") return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)
      ) {
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) {
          redoWhiteboard();
        } else {
          undoWhiteboard();
        }
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "y") {
        e.preventDefault();
        redoWhiteboard();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const clearWhiteboard = () => {
    if (!page || whiteboard.elements.length === 0) return;
    setSelectedWbId(null);
    commitWhiteboardElements([]);
  };

  const pick = (id: string) => {
    setActiveId(id);
    setSelectedWbId(null);
    setCenterView("notebook");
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
      workspaceMode: "notebook",
      whiteboard: createEmptyWhiteboard(),
      layout: {
        columns: [
          {
            id: newId(),
            title: "Column 1",
            width: 420,
            blocks: [createBlock("text")],
          },
          {
            id: newId(),
            title: "Column 2",
            width: 420,
            blocks: [createBlock("text")],
          },
        ],
      },
    };
    setPages((ps) => [p, ...ps]);
    setActiveId(p.id);
    setSelectedWbId(null);
    setCenterView("notebook");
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

  const handleAiInsertBlock = (
    columnId: string,
    type: BlockType,
    text?: string,
    kbFileId?: string,
  ) => {
    const newB =
      type === "reference" && kbFileId
        ? createBlock("reference", {
            kbFileId,
            displayMode: kbImageFileIds.has(kbFileId) ? "preview" : "card",
          })
        : createBlock(type, text ? { text } : undefined);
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

  /* -------------------- Reading, Highlight, Speech & Research Handlers -------------------- */

  const handleCreateHighlight = (
    sel: CapturedSelection,
    color: HighlightColorId,
    categoryId: string,
    comment: string,
  ) => {
    if (!page) return;
    const now = Date.now();
    const created: SavedHighlight[] = [];

    if (sel.sourceType === "notebook" && sel.segments.length > 0) {
      for (const seg of sel.segments) {
        const col = columns.find((c) => c.id === seg.columnId);
        created.push({
          id: `hl-${newId()}`,
          pageId: page.id,
          pageTitle: page.title || "Untitled",
          columnId: seg.columnId,
          columnTitle: col?.title || "Column",
          blockId: seg.blockId,
          sourceType: "notebook",
          sourceName: `${page.title || "Untitled"} · ${col?.title || "Column"}`,
          text: seg.text,
          startOffset: seg.startOffset,
          endOffset: seg.endOffset,
          color,
          categoryId,
          comment: comment.trim(),
          createdAt: now,
        });
      }
    } else {
      const targetColId = sel.columnId ?? activeColumnId ?? columns[0]?.id ?? "";
      const col = columns.find((c) => c.id === targetColId);
      created.push({
        id: `hl-${newId()}`,
        pageId: page.id,
        pageTitle: page.title || "Untitled",
        columnId: targetColId,
        columnTitle: col?.title || sel.columnTitle || "Document Excerpt",
        blockId: sel.blockId ?? "",
        sourceType: sel.sourceType,
        sourceName: sel.sourceName,
        kbFileId: sel.kbFileId,
        text: sel.text.trim(),
        startOffset: 0,
        endOffset: sel.text.trim().length,
        color,
        categoryId,
        comment: comment.trim(),
        createdAt: now,
      });
    }

    if (created.length === 0) return;
    setPages((ps) =>
      ps.map((p) =>
        p.id === page.id
          ? {
              ...p,
              updated: now,
              highlights: [...created, ...normalizeHighlights(p)],
            }
          : p,
      ),
    );
  };

  const handleUpdateHighlight = (
    id: string,
    patch: Partial<Pick<SavedHighlight, "color" | "categoryId" | "comment">>,
  ) => {
    const now = Date.now();
    setPages((ps) =>
      ps.map((p) => {
        const existing = normalizeHighlights(p);
        if (!existing.some((h) => h.id === id)) return p;
        return {
          ...p,
          updated: now,
          highlights: existing.map((h) => (h.id === id ? { ...h, ...patch } : h)),
        };
      }),
    );
  };

  const handleDeleteHighlight = (id: string) => {
    const now = Date.now();
    setPages((ps) =>
      ps.map((p) => {
        const existing = normalizeHighlights(p);
        if (!existing.some((h) => h.id === id)) return p;
        return {
          ...p,
          updated: now,
          highlights: existing.filter((h) => h.id !== id),
        };
      }),
    );
  };

  const handleCreateHighlightCategory = (label: string, color: HighlightColorId) => {
    const clean = label.trim();
    if (!clean) return;
    const nextCat: HighlightCategory = {
      id: `cat-${newId()}`,
      label: clean,
      color,
    };
    setReadingPrefs((prev) => ({
      ...prev,
      customCategories: [...prev.customCategories, nextCat],
    }));
    setActiveHighlightCategoryId(nextCat.id);
  };

  const handleDropHighlight = (
    columnId: string,
    highlightId: string,
    targetBlockId: string | null,
    position: "above" | "below",
  ) => {
    const h = allHighlights.find((item) => item.id === highlightId);
    if (!h) return;
    const citation =
      h.sourceType === "document" ? h.sourceName : `${h.pageTitle} · ${h.columnTitle}`;
    const formatted = h.comment
      ? `${h.text}\n— ${citation} (Note: ${h.comment})`
      : `${h.text}\n— ${citation}`;
    const quoteBlock = createBlock("quote", { text: formatted });
    const finalized = columns.map((col) => {
      if (col.id !== columnId) return col;
      if (targetBlockId === null) {
        return { ...col, blocks: [...col.blocks, quoteBlock] };
      }
      const nextBlocks: Block[] = [];
      for (const b of col.blocks) {
        if (b.id === targetBlockId) {
          if (position === "above") {
            nextBlocks.push(quoteBlock, b);
          } else {
            nextBlocks.push(b, quoteBlock);
          }
        } else {
          nextBlocks.push(b);
        }
      }
      return { ...col, blocks: nextBlocks };
    });
    commitColumns(finalized);
  };

  const handleNavigateToHighlight = (h: SavedHighlight) => {
    if (h.sourceType === "document" && h.kbFileId) {
      handleOpenKbFile(h.kbFileId);
      return;
    }
    setActiveId(h.pageId);
    setCenterView("notebook");
    setActiveColumnId(h.columnId);
    window.setTimeout(() => {
      if (h.blockId) {
        const blockEl = document.querySelector<HTMLElement>(`[data-block-id="${h.blockId}"]`);
        if (blockEl) {
          blockEl.scrollIntoView({ behavior: "smooth", block: "center" });
          setFlashBlockId(h.blockId);
          window.setTimeout(() => {
            setFlashBlockId((cur) => (cur === h.blockId ? null : cur));
          }, 1800);
        }
      }
    }, 90);
  };

  const handleRecordResearchQuery = (
    engine: ResearchReference["engine"],
    queryStr: string,
    url: string,
  ) => {
    const clean = queryStr.trim();
    if (!clean) return;
    const ref: ResearchReference = {
      id: `rq-${newId()}`,
      query: clean,
      engine,
      url,
      pageId: page?.id,
      createdAt: Date.now(),
    };
    setReadingPrefs((prev) => ({
      ...prev,
      researchQueries: [
        ref,
        ...prev.researchQueries.filter((r) => !(r.query === clean && r.engine === engine)),
      ].slice(0, 20),
    }));
  };

  const handleSaveResearchAsSource = (rq: ResearchReference) => {
    if (!page) return;
    const item: SourceItem = {
      id: `src-${newId()}`,
      title: `${rq.engine.toUpperCase()}: ${rq.query}`,
      kind: rq.engine === "youtube" ? "youtube" : "link",
      url: rq.url,
      content: `Saved research link (${rq.url}) from ${rq.engine} search.`,
      selected: true,
      category: "Research",
      updatedAt: Date.now(),
    };
    updateSources([item, ...sources]);
  };

  const buildSpeechUnitsForScope = (scope: "column" | "page" | "document"): SpeechUnit[] => {
    if (!page) return [];
    if (scope === "document" && readableDoc) {
      return readableDoc.paragraphs
        .filter((p) => p.trim().length > 0)
        .map((text, idx) => ({
          id: `doc-${readableDoc.kbFileId}-${idx}`,
          text,
          pageId: page.id,
          kbFileId: readableDoc.kbFileId,
          label: readableDoc.fileName,
        }));
    }
    const targetCols =
      scope === "column"
        ? columns.filter((c) => c.id === (activeColumnId ?? columns[0]?.id))
        : columns;
    const units: SpeechUnit[] = [];
    for (const col of targetCols) {
      for (const b of col.blocks) {
        if (isTextBlock(b.type) && b.text.trim()) {
          units.push({
            id: `blk-${b.id}`,
            text: b.text,
            pageId: page.id,
            columnId: col.id,
            blockId: b.id,
            label: col.title,
          });
        }
      }
    }
    return units;
  };

  const handleSpeechPlayPause = () => {
    const ctrl = speechControllerRef.current;
    if (!ctrl) return;
    if (speechSnapshot.status === "playing") {
      ctrl.pause();
    } else if (speechSnapshot.status === "paused") {
      ctrl.resume();
    } else {
      const units = buildSpeechUnitsForScope(speechScope);
      ctrl.startQueue(units, 0);
    }
  };

  const handleReadAloudSelection = (sel: CapturedSelection) => {
    const ctrl = speechControllerRef.current;
    if (!ctrl || !page) return;
    const unit: SpeechUnit = {
      id: `sel-${newId()}`,
      text: sel.text,
      pageId: page.id,
      columnId: sel.columnId,
      blockId: sel.blockId,
      kbFileId: sel.kbFileId,
      label: sel.sourceName,
    };
    ctrl.startQueue([unit], 0);
  };

  const handleReadAloudText = (text: string) => {
    const ctrl = speechControllerRef.current;
    if (!ctrl || !page || !text.trim()) return;
    ctrl.startQueue(
      [
        {
          id: `txt-${newId()}`,
          text: text.trim(),
          pageId: page.id,
        },
      ],
      0,
    );
  };

  const handleReadDocumentAloud = () => {
    const ctrl = speechControllerRef.current;
    if (!ctrl) return;
    setSpeechScope("document");
    setReadingMode("read-along");
    const units = buildSpeechUnitsForScope("document");
    ctrl.startQueue(units, 0);
  };

  const handleAskAiFromSelection = (text: string) => {
    setAiOpen(true);
    setAiPromptRequest({
      id: newId(),
      text: `Explain and analyze this selected excerpt:\n\n"${text}"`,
    });
    window.getSelection()?.removeAllRanges();
    setCapturedSelection(null);
  };

  const handleAddNoteFromSelection = (sel: CapturedSelection, noteText: string) => {
    const targetColId = sel.columnId ?? activeColumnId ?? columns[0]?.id;
    if (!targetColId) return;
    const nb = createBlock("quote", {
      text: `Note: ${noteText}\nExcerpt (${sel.sourceName}): "${sel.text}"`,
    });
    commitColumns(
      columns.map((c) => (c.id === targetColId ? { ...c, blocks: [...c.blocks, nb] } : c)),
    );
    window.getSelection()?.removeAllRanges();
    setCapturedSelection(null);
  };

  const handleSaveReferenceFromSelection = (sel: CapturedSelection) => {
    if (!page) return;
    const item: SourceItem = {
      id: `src-${newId()}`,
      title: `Ref: ${sel.text.slice(0, 44)}${sel.text.length > 44 ? "…" : ""}`,
      kind: "note",
      kbFileId: sel.kbFileId,
      content: `Excerpt from ${sel.sourceName}:\n\n${sel.text}`,
      selected: true,
      category: "Saved Reference",
      updatedAt: Date.now(),
    };
    updateSources([item, ...sources]);
  };

  // Global text selection listener for Contextual Toolbar & instant Highlight Mode
  const selectionCaptureRef = useRef<{
    readingMode: ReadingMode;
    workspaceMode: WorkspaceMode;
    activeHighlightColor: HighlightColorId;
    activeHighlightCategoryId: string;
    columns: WorkspaceColumn[];
    pageTitle: string;
    handleCreateHighlight: typeof handleCreateHighlight;
  }>({
    readingMode,
    workspaceMode,
    activeHighlightColor,
    activeHighlightCategoryId,
    columns,
    pageTitle: page?.title || "Untitled",
    handleCreateHighlight,
  });

  selectionCaptureRef.current = {
    readingMode,
    workspaceMode,
    activeHighlightColor,
    activeHighlightCategoryId,
    columns,
    pageTitle: page?.title || "Untitled",
    handleCreateHighlight,
  };

  useEffect(() => {
    const evaluateSelection = (isMouseUp: boolean) => {
      const ctx = selectionCaptureRef.current;
      if (ctx.workspaceMode !== "notebook") {
        setCapturedSelection(null);
        return;
      }

      const sel = window.getSelection();
      if (!sel || sel.isCollapsed || sel.rangeCount === 0) {
        setCapturedSelection(null);
        return;
      }

      const rawText = sel.toString();
      if (!rawText.trim()) {
        setCapturedSelection(null);
        return;
      }

      const range = sel.getRangeAt(0);
      const commonEl =
        range.commonAncestorContainer.nodeType === Node.ELEMENT_NODE
          ? (range.commonAncestorContainer as Element)
          : range.commonAncestorContainer.parentElement;
      if (!commonEl) {
        setCapturedSelection(null);
        return;
      }

      // Never hijack selections inside toolbars, inputs, or popovers
      if (
        commonEl.closest(
          "[data-selection-toolbar], [data-highlight-inspector], [data-research-panel], [data-speech-player], [data-highlight-strip], input, textarea",
        )
      ) {
        return;
      }

      const rect = range.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) return;

      const blockEl = commonEl.closest<HTMLElement>("[data-block-id]");
      const colEl = commonEl.closest<HTMLElement>("[data-column-id]");
      const docEl = commonEl.closest<HTMLElement>("[data-doc-viewer-text]");

      let captured: CapturedSelection | null = null;

      if (blockEl || colEl) {
        const segments = extractBlockSelectionSegments(range);
        if (segments.length > 0) {
          const firstSeg = segments[0]!;
          const col = ctx.columns.find((c) => c.id === firstSeg.columnId);
          captured = {
            text: rawText.trim(),
            rect: { left: rect.left, top: rect.top, bottom: rect.bottom, width: rect.width },
            segments,
            sourceType: "notebook",
            sourceName: `${ctx.pageTitle} · ${col?.title || "Column"}`,
            columnId: firstSeg.columnId,
            columnTitle: col?.title || "Column",
            blockId: firstSeg.blockId,
          };
        }
      } else if (docEl) {
        const kbFileId = docEl.dataset["kbFileId"];
        const fileName = docEl.dataset["kbFileName"] || "Document";
        captured = {
          text: rawText.trim(),
          rect: { left: rect.left, top: rect.top, bottom: rect.bottom, width: rect.width },
          segments: [],
          sourceType: "document",
          sourceName: fileName,
          kbFileId,
        };
      }

      if (!captured) {
        setCapturedSelection(null);
        return;
      }

      // In Highlight Mode, releasing mouse immediately highlights selection using active color & category
      if (isMouseUp && ctx.readingMode === "highlight") {
        ctx.handleCreateHighlight(
          captured,
          ctx.activeHighlightColor,
          ctx.activeHighlightCategoryId,
          "",
        );
        sel.removeAllRanges();
        setCapturedSelection(null);
        return;
      }

      setCapturedSelection(captured);
    };

    const onSelectionChange = () => evaluateSelection(false);
    const onMouseUp = () => window.setTimeout(() => evaluateSelection(true), 10);

    document.addEventListener("selectionchange", onSelectionChange);
    document.addEventListener("mouseup", onMouseUp);
    return () => {
      document.removeEventListener("selectionchange", onSelectionChange);
      document.removeEventListener("mouseup", onMouseUp);
    };
  }, []);

  /* -------------------- Knowledge Base & Viewer Handlers -------------------- */

  const handleOpenKbFile = (fileId: string) => {
    const now = Date.now();
    setKbState((prev) => {
      const target = prev.files.find((f) => f.id === fileId);
      if (!target) return prev;
      const nextOpen = prev.openFileIds.includes(fileId)
        ? prev.openFileIds
        : [...prev.openFileIds, fileId];
      const nextRecent = [fileId, ...prev.recentlyOpenedIds.filter((id) => id !== fileId)].slice(
        0,
        12,
      );
      return {
        ...prev,
        selectedFileId: fileId,
        activeFolderId: target.folderId || prev.activeFolderId,
        openFileIds: nextOpen,
        activeViewerFileId: fileId,
        viewerOpen: true,
        recentlyOpenedIds: nextRecent,
        files: prev.files.map((f) => (f.id === fileId ? { ...f, lastOpenedAt: now } : f)),
      };
    });
  };

  const handleToggleExpandFolder = (folderId: string) => {
    setKbState((prev) => {
      const exists = prev.expandedFolderIds.includes(folderId);
      return {
        ...prev,
        expandedFolderIds: exists
          ? prev.expandedFolderIds.filter((id) => id !== folderId)
          : [...prev.expandedFolderIds, folderId],
      };
    });
  };

  const handleSelectKbFolder = (folderId: string) => {
    setKbState((prev) => ({
      ...prev,
      activeFolderId: folderId,
      expandedFolderIds: prev.expandedFolderIds.includes(folderId)
        ? prev.expandedFolderIds
        : [...prev.expandedFolderIds, folderId],
    }));
  };

  const handleCreateKbFolder = (name: string, parentId: string) => {
    const folder = createKbFolder(name, parentId);
    setKbState((prev) => ({
      ...prev,
      folders: [...prev.folders, folder],
      expandedFolderIds: Array.from(new Set([...prev.expandedFolderIds, parentId, folder.id])),
    }));
  };

  const handleRenameKbFolder = (folderId: string, name: string) => {
    if (folderId === KB_ROOT_ID || !name.trim()) return;
    const now = Date.now();
    setKbState((prev) => ({
      ...prev,
      folders: prev.folders.map((f) =>
        f.id === folderId ? { ...f, name: name.trim(), updatedAt: now } : f,
      ),
    }));
  };

  const handleDeleteKbFolder = (folderId: string) => {
    if (folderId === KB_ROOT_ID) return;
    setKbState((prev) => {
      const removedFolderIds = new Set(
        prev.folders
          .filter((f) => f.id === folderId || isDescendantFolder(prev.folders, f.id, folderId))
          .map((f) => f.id),
      );
      const removedFiles = prev.files.filter((f) => removedFolderIds.has(f.folderId));
      const removedFileIds = new Set(removedFiles.map((f) => f.id));

      for (const rf of removedFiles) {
        void deleteKbBinary(rf.id);
      }

      const nextOpen = prev.openFileIds.filter((id) => !removedFileIds.has(id));
      const nextActiveViewer =
        prev.activeViewerFileId && removedFileIds.has(prev.activeViewerFileId)
          ? (nextOpen[0] ?? null)
          : prev.activeViewerFileId;

      return {
        ...prev,
        folders: prev.folders.filter((f) => !removedFolderIds.has(f.id)),
        files: prev.files.filter((f) => !removedFileIds.has(f.id)),
        activeFolderId: removedFolderIds.has(prev.activeFolderId)
          ? KB_ROOT_ID
          : prev.activeFolderId,
        selectedFileId:
          prev.selectedFileId && removedFileIds.has(prev.selectedFileId)
            ? null
            : prev.selectedFileId,
        openFileIds: nextOpen,
        activeViewerFileId: nextActiveViewer,
        recentlyOpenedIds: prev.recentlyOpenedIds.filter((id) => !removedFileIds.has(id)),
      };
    });
  };

  const handleMoveKbFolder = (folderId: string, targetParentId: string) => {
    if (folderId === KB_ROOT_ID || folderId === targetParentId) return;
    setKbState((prev) => {
      if (isDescendantFolder(prev.folders, targetParentId, folderId)) return prev;
      return {
        ...prev,
        folders: prev.folders.map((f) =>
          f.id === folderId ? { ...f, parentId: targetParentId, updatedAt: Date.now() } : f,
        ),
        expandedFolderIds: prev.expandedFolderIds.includes(targetParentId)
          ? prev.expandedFolderIds
          : [...prev.expandedFolderIds, targetParentId],
      };
    });
  };

  const handleUploadKbFiles = async (
    fileList: File[],
    targetFolderId: string,
    openFirst = false,
  ) => {
    if (!fileList.length) return;
    const now = Date.now();
    const createdFiles: KBFile[] = [];

    for (const rawFile of fileList) {
      const id = `kb-${newId()}`;
      const kind = detectKbFileKind(rawFile.name, rawFile.type);
      const ext = getKbExt(rawFile.name);
      let textContent: string | undefined;

      if (kind === "markdown" || kind === "text" || kind === "other") {
        try {
          textContent = await rawFile.text();
        } catch {
          textContent = "";
        }
      } else if (kind === "docx") {
        try {
          textContent = await docxText(rawFile);
        } catch {
          textContent = "";
        }
      }

      const needsBinary = kind === "pdf" || kind === "docx" || kind === "doc" || kind === "image";
      if (needsBinary) {
        await putKbBinary(id, rawFile);
      }

      createdFiles.push({
        id,
        name: rawFile.name,
        kind,
        ext,
        mimeType: rawFile.type || "application/octet-stream",
        sizeBytes: rawFile.size,
        sizeLabel: formatKbSize(rawFile.size),
        folderId: targetFolderId || KB_ROOT_ID,
        tags: [ext],
        addedBy: "You",
        createdAt: now,
        updatedAt: now,
        ...(kind === "pdf" ? { lastPdfPage: 1 } : {}),
        ...(textContent !== undefined ? { textContent } : {}),
        hasBinary: needsBinary,
      });
    }

    const firstId = createdFiles[0]?.id ?? null;

    setKbState((prev) => ({
      ...prev,
      files: [...createdFiles, ...prev.files],
      expandedFolderIds: prev.expandedFolderIds.includes(targetFolderId)
        ? prev.expandedFolderIds
        : [...prev.expandedFolderIds, targetFolderId],
      selectedFileId: firstId ?? prev.selectedFileId,
      ...(openFirst && firstId
        ? {
            openFileIds: prev.openFileIds.includes(firstId)
              ? prev.openFileIds
              : [...prev.openFileIds, firstId],
            activeViewerFileId: firstId,
            viewerOpen: true,
            recentlyOpenedIds: [
              firstId,
              ...prev.recentlyOpenedIds.filter((id) => id !== firstId),
            ].slice(0, 12),
          }
        : {}),
    }));
  };

  const handleCreateKbTextNote = (fileName: string) => {
    const cleanName = fileName.includes(".") ? fileName.trim() : `${fileName.trim()}.md`;
    const kind = detectKbFileKind(cleanName);
    const ext = getKbExt(cleanName);
    const now = Date.now();
    const initialBody = kind === "markdown" ? `# ${cleanName.replace(/\.[^.]+$/, "")}\n\n` : "";
    const file: KBFile = {
      id: `kb-${newId()}`,
      name: cleanName,
      kind: kind === "markdown" ? "markdown" : "text",
      ext,
      mimeType: kind === "markdown" ? "text/markdown" : "text/plain",
      sizeBytes: Math.max(1, new Blob([initialBody]).size),
      sizeLabel: formatKbSize(Math.max(1, new Blob([initialBody]).size)),
      folderId: kbState.activeFolderId || KB_ROOT_ID,
      tags: ["Note"],
      addedBy: "You",
      createdAt: now,
      updatedAt: now,
      textContent: initialBody,
    };

    setKbState((prev) => ({
      ...prev,
      files: [file, ...prev.files],
      selectedFileId: file.id,
      openFileIds: [...prev.openFileIds, file.id],
      activeViewerFileId: file.id,
      viewerOpen: true,
      recentlyOpenedIds: [file.id, ...prev.recentlyOpenedIds].slice(0, 12),
    }));
  };

  const handleRenameKbFile = (fileId: string, name: string) => {
    if (!name.trim()) return;
    const trimmed = name.trim();
    const kind = detectKbFileKind(trimmed);
    const ext = getKbExt(trimmed);
    const now = Date.now();
    setKbState((prev) => ({
      ...prev,
      files: prev.files.map((f) =>
        f.id === fileId
          ? {
              ...f,
              name: trimmed,
              ext,
              kind: f.hasBinary ? f.kind : kind,
              updatedAt: now,
            }
          : f,
      ),
    }));
  };

  const handleMoveKbFile = (fileId: string, targetFolderId: string) => {
    setKbState((prev) => ({
      ...prev,
      files: prev.files.map((f) =>
        f.id === fileId ? { ...f, folderId: targetFolderId, updatedAt: Date.now() } : f,
      ),
      expandedFolderIds: prev.expandedFolderIds.includes(targetFolderId)
        ? prev.expandedFolderIds
        : [...prev.expandedFolderIds, targetFolderId],
    }));
  };

  const handleDeleteKbFile = (fileId: string) => {
    void deleteKbBinary(fileId);
    setKbState((prev) => {
      const nextOpen = prev.openFileIds.filter((id) => id !== fileId);
      const nextActiveViewer =
        prev.activeViewerFileId === fileId ? (nextOpen[0] ?? null) : prev.activeViewerFileId;
      return {
        ...prev,
        files: prev.files.filter((f) => f.id !== fileId),
        selectedFileId: prev.selectedFileId === fileId ? null : prev.selectedFileId,
        openFileIds: nextOpen,
        activeViewerFileId: nextActiveViewer,
        recentlyOpenedIds: prev.recentlyOpenedIds.filter((id) => id !== fileId),
      };
    });
    // Also clean up any linked source items on the active page
    if (sources.some((s) => s.kbFileId === fileId)) {
      updateSources(sources.filter((s) => s.kbFileId !== fileId));
    }
  };

  const handleUpdateKbFileTags = (fileId: string, tags: string[]) => {
    setKbState((prev) => ({
      ...prev,
      files: prev.files.map((f) => (f.id === fileId ? { ...f, tags, updatedAt: Date.now() } : f)),
    }));
  };

  const handleSaveKbTextEdits = (fileId: string, nextText: string, commitToMain?: boolean) => {
    const now = Date.now();
    const bytes = new Blob([nextText]).size;
    setKbState((prev) => ({
      ...prev,
      files: prev.files.map((f) => {
        if (f.id !== fileId) return f;
        if (commitToMain) {
          const { editedTextContent: _discard, ...rest } = f;
          return {
            ...rest,
            textContent: nextText,
            sizeBytes: bytes,
            sizeLabel: formatKbSize(bytes),
            updatedAt: now,
          };
        }
        return {
          ...f,
          editedTextContent: nextText,
          updatedAt: now,
        };
      }),
    }));
  };

  const handleChangeKbPdfPage = (fileId: string, pageNum: number) => {
    setKbState((prev) => ({
      ...prev,
      files: prev.files.map((f) => (f.id === fileId ? { ...f, lastPdfPage: pageNum } : f)),
    }));
  };

  const handleCloseOpenViewerFile = (fileId: string) => {
    setKbState((prev) => {
      const nextOpen = prev.openFileIds.filter((id) => id !== fileId);
      const nextActive =
        prev.activeViewerFileId === fileId ? (nextOpen[0] ?? null) : prev.activeViewerFileId;
      return {
        ...prev,
        openFileIds: nextOpen,
        activeViewerFileId: nextActive,
        files: prev.files.map((f) => {
          if (f.id !== fileId) return f;
          const { editedTextContent: _discard, ...rest } = f;
          return rest;
        }),
      };
    });
  };

  const handleToggleKbSource = (fileId: string) => {
    if (!page) return;
    const existing = sources.find((s) => s.kbFileId === fileId);
    if (existing) {
      updateSources(sources.filter((s) => s.kbFileId !== fileId));
      return;
    }
    const kbFile = kbState.files.find((f) => f.id === fileId);
    if (!kbFile) return;

    const kindMap: Record<KBFile["kind"], SourceItem["kind"]> = {
      pdf: "pdf",
      docx: "word",
      doc: "word",
      markdown: "markdown",
      text: "text",
      image: "image",
      other: "text",
    };

    const linked: SourceItem = {
      id: `src-${newId()}`,
      kbFileId: kbFile.id,
      title: kbFile.name,
      kind: kindMap[kbFile.kind],
      // Keep content minimal since SourcesTab / PreviewModal / AI live-resolve from kbFiles
      content: "",
      selected: true,
      category: "Knowledge Base",
      updatedAt: kbFile.updatedAt,
    };
    updateSources([linked, ...sources]);
  };

  const startLeftSidebarResize = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    const startX = e.clientX;
    const startW = kbState.sidebarWidth;

    const onMove = (ev: PointerEvent) => {
      const next = Math.round(Math.min(420, Math.max(220, startW + (ev.clientX - startX))));
      setKbState((prev) => ({ ...prev, sidebarWidth: next }));
    };

    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  const filtered = pages.filter((p) =>
    (p.title || "Untitled").toLowerCase().includes(query.toLowerCase()),
  );
  const favs = pages.filter((p) => p.fav);
  const totalBlocks = countAllBlocks(columns);
  const activeKbFolder = kbState.folders.find((f) => f.id === kbState.activeFolderId);

  const NavRow = ({ p }: { p: Page }) => (
    <div
      onClick={() => pick(p.id)}
      className={`group flex h-7 cursor-pointer items-center gap-2 rounded-md px-2 text-sm transition-colors hover:bg-sidebar-accent ${
        centerView === "notebook" && p.id === activeId
          ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground"
          : ""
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
    <KnowledgeBaseProvider
      files={kbState.files}
      folders={kbState.folders}
      openFileInViewer={handleOpenKbFile}
    >
      <div className="flex h-screen w-full overflow-hidden bg-background text-foreground">
        {open && (
          <div
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-30 bg-background/60 md:hidden"
          />
        )}

        <aside
          style={open ? { width: `${kbState.sidebarWidth}px` } : { width: "0px" }}
          className={`fixed inset-y-0 left-0 z-40 flex shrink-0 flex-col bg-sidebar text-sidebar-foreground transition-[width] duration-150 md:static ${
            open ? "border-r border-sidebar-border" : "overflow-hidden border-r-0"
          }`}
        >
          {/* Right-edge resize handle for left sidebar */}
          {open && (
            <div
              role="separator"
              aria-orientation="vertical"
              aria-label="Resize left navigation"
              title="Drag to resize left sidebar"
              onPointerDown={startLeftSidebarResize}
              className="absolute inset-y-0 -right-1 z-20 hidden w-2 cursor-col-resize transition-colors hover:bg-primary/50 md:block"
            />
          )}

          <div className="flex items-center gap-2 px-3 pt-3 pb-2">
            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-primary text-xs font-bold text-primary-foreground">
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
            <div
              onClick={() => setCenterView("notebook")}
              className={`flex h-7 cursor-pointer items-center gap-2 rounded-md px-2 hover:bg-sidebar-accent ${
                centerView === "notebook"
                  ? "bg-sidebar-accent/70 font-medium text-sidebar-accent-foreground"
                  : ""
              }`}
            >
              <Home className="h-4 w-4" />
              Home
            </div>
            <div className="flex h-7 cursor-pointer items-center gap-2 rounded-md px-2 hover:bg-sidebar-accent">
              <Inbox className="h-4 w-4" />
              Inbox
            </div>
            <div
              onClick={() => {
                setCenterView("library");
                if (typeof window !== "undefined" && window.innerWidth < 768) setOpen(false);
              }}
              className={`flex h-7 cursor-pointer items-center gap-2 rounded-md px-2 hover:bg-sidebar-accent ${
                centerView === "library"
                  ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground"
                  : ""
              }`}
            >
              <Library className="h-4 w-4" />
              Library
            </div>
            <div className="flex h-7 cursor-pointer items-center gap-2 rounded-md px-2 hover:bg-sidebar-accent">
              <Calendar className="h-4 w-4" />
              Calendar
            </div>
            <div className="flex h-7 cursor-pointer items-center gap-2 rounded-md px-2 hover:bg-sidebar-accent">
              <Settings className="h-4 w-4" />
              Settings
            </div>
          </nav>

          <div className="mt-3 flex-1 overflow-y-auto px-2 pb-4">
            {favs.length > 0 && (
              <>
                <p className="px-2 pb-1 text-xs font-medium text-muted-foreground">Favorites</p>
                {favs.map((p) => (
                  <NavRow key={"f" + p.id} p={p} />
                ))}
                <div className="h-3" />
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

            <div className="my-3 border-t border-sidebar-border" />

            {/* Knowledge Base Tree Section */}
            <KnowledgeBaseSidebar
              folders={kbState.folders}
              files={kbState.files}
              activeFolderId={kbState.activeFolderId}
              selectedFileId={kbState.selectedFileId}
              expandedFolderIds={kbState.expandedFolderIds}
              sidebarTab={kbState.sidebarTab}
              linkedSourceFileIds={linkedSourceFileIds}
              onSelectFolder={handleSelectKbFolder}
              onToggleExpandFolder={handleToggleExpandFolder}
              onChangeTab={(tab) => setKbState((prev) => ({ ...prev, sidebarTab: tab }))}
              onOpenFile={handleOpenKbFile}
              onCreateFolder={handleCreateKbFolder}
              onRenameFolder={handleRenameKbFolder}
              onDeleteFolder={handleDeleteKbFolder}
              onMoveFolder={handleMoveKbFolder}
              onUploadFiles={(list, folderId) => void handleUploadKbFiles(list, folderId, false)}
              onRenameFile={handleRenameKbFile}
              onMoveFile={handleMoveKbFile}
              onDeleteFile={handleDeleteKbFile}
              onToggleSourceFile={handleToggleKbSource}
            />
          </div>
        </aside>

        <main className="relative flex min-w-0 flex-1 flex-col">
          <header className="flex h-11 shrink-0 items-center gap-2 border-b border-border/40 px-3 text-sm">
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
            <span className="truncate font-medium">
              {centerView === "library"
                ? `📚 Library · ${activeKbFolder?.name ?? "Knowledge Base"}`
                : `${page?.icon ?? "📄"} ${page?.title || "Untitled"}`}
            </span>
            {centerView === "notebook" && (
              <span className="flex items-center gap-1 text-muted-foreground">
                <Lock className="h-3 w-3" />
                Private
              </span>
            )}
            <div className="flex-1" />

            <button
              type="button"
              onClick={() => setKbState((prev) => ({ ...prev, viewerOpen: !prev.viewerOpen }))}
              className={`flex items-center gap-1.5 rounded px-2 py-1 text-xs transition-colors ${
                kbState.viewerOpen
                  ? "bg-primary/20 font-medium text-primary"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              }`}
              title="Toggle AXISTRATUM Document Viewer"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">
                {kbState.viewerOpen ? "Hide Viewer" : "Document Viewer"}
              </span>
            </button>

            {centerView === "notebook" && page && (
              <span className="hidden text-muted-foreground sm:inline">
                Edited {ago(page.updated)}
              </span>
            )}
            <button className="flex items-center gap-1 rounded px-2 py-1 hover:bg-accent">
              <Share2 className="h-3.5 w-3.5" />
              Share
            </button>
            {centerView === "notebook" && page && (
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

          {/* Split Body: Notebook/Library Center + AXISTRATUM Split Document Viewer */}
          <div className="flex min-h-0 flex-1 overflow-hidden">
            <div className="relative flex min-w-0 flex-1 flex-col overflow-hidden">
              {centerView === "library" && (
                <KnowledgeBaseLibrary
                  folders={kbState.folders}
                  files={kbState.files}
                  activeFolderId={kbState.activeFolderId}
                  selectedFileId={kbState.selectedFileId}
                  recentlyOpenedIds={kbState.recentlyOpenedIds}
                  viewMode={kbState.libraryViewMode}
                  linkedSourceFileIds={linkedSourceFileIds}
                  onChangeViewMode={(mode) =>
                    setKbState((prev) => ({ ...prev, libraryViewMode: mode }))
                  }
                  onSelectFolder={handleSelectKbFolder}
                  onOpenFile={handleOpenKbFile}
                  onCreateFolder={handleCreateKbFolder}
                  onRenameFolder={handleRenameKbFolder}
                  onDeleteFolder={handleDeleteKbFolder}
                  onUploadFiles={(list, folderId) =>
                    void handleUploadKbFiles(list, folderId, false)
                  }
                  onMoveFile={handleMoveKbFile}
                  onRenameFile={handleRenameKbFile}
                  onDeleteFile={handleDeleteKbFile}
                  onUpdateFileTags={handleUpdateKbFileTags}
                  onToggleSourceFile={handleToggleKbSource}
                />
              )}

              {/* Keep MultiColumnWorkspace mounted so columns, edits, & focus mode are always preserved */}
              <div
                className={
                  centerView === "notebook"
                    ? "flex min-h-0 flex-1 flex-col overflow-hidden"
                    : "hidden"
                }
              >
                {page && (
                  <div className="shrink-0 px-8 pt-6 pb-2 sm:px-10">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => {
                          const emojis = [
                            "📄",
                            "📘",
                            "🚀",
                            "📋",
                            "🧠",
                            "🎯",
                            "🗂️",
                            "✨",
                            "🍔",
                            "🏀",
                          ];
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
                          if (
                            el &&
                            el.textContent !== page.title &&
                            document.activeElement !== el
                          ) {
                            el.textContent = page.title;
                          }
                        }}
                      />
                    </div>
                  </div>
                )}

                {/* Integrated Research Mode Bar */}
                {readingMode === "research" && workspaceMode === "notebook" && (
                  <ResearchPanel
                    initialQuery={capturedSelection?.text ?? ""}
                    researchQueries={readingPrefs.researchQueries}
                    onRecordQuery={handleRecordResearchQuery}
                    onSaveAsSource={handleSaveResearchAsSource}
                    onRemoveQuery={(id) =>
                      setReadingPrefs((prev) => ({
                        ...prev,
                        researchQueries: prev.researchQueries.filter((r) => r.id !== id),
                      }))
                    }
                    onClose={() => setReadingMode("normal")}
                  />
                )}

                <div
                  className={`flex-1 overflow-hidden ${
                    workspaceMode === "notebook"
                      ? readingMode === "highlight" ||
                        readingMode === "read-along" ||
                        speechSnapshot.status !== "idle"
                        ? "pb-24"
                        : "pb-16"
                      : "pb-24"
                  }`}
                >
                  {page && (
                    <MultiColumnWorkspace
                      columns={columns}
                      onChange={commitColumns}
                      onAddColumn={addColumn}
                      onDeleteColumn={deleteColumn}
                      onDuplicateColumn={duplicateColumn}
                      onToggleLockColumn={toggleLockColumn}
                      kbImageFileIds={kbImageFileIds}
                      workspaceMode={workspaceMode}
                      whiteboard={whiteboard}
                      onCommitWhiteboardElements={commitWhiteboardElements}
                      activeTool={wbTool}
                      strokeColor={wbColor}
                      strokeWidth={wbThickness}
                      selectedWbId={selectedWbId}
                      onSelectWbId={setSelectedWbId}
                      readingMode={readingMode}
                      highlights={activePageHighlights}
                      activeSpeechRange={speechSnapshot.activeRange}
                      flashBlockId={flashBlockId}
                      activeColumnId={activeColumnId}
                      onSelectActiveColumn={setActiveColumnId}
                      onInspectHighlight={(h, r) =>
                        setInspectedHighlight({
                          id: h.id,
                          rect: { left: r.left, top: r.top, bottom: r.bottom, width: r.width },
                        })
                      }
                      onDropHighlight={handleDropHighlight}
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
                  canUndo={
                    workspaceMode === "notebook"
                      ? pageHistory.past.length > 0
                      : wbHistory.past.length > 0
                  }
                  canRedo={
                    workspaceMode === "notebook"
                      ? pageHistory.future.length > 0
                      : wbHistory.future.length > 0
                  }
                  onUndo={workspaceMode === "notebook" ? undo : undoWhiteboard}
                  onRedo={workspaceMode === "notebook" ? redo : redoWhiteboard}
                  aiOpen={aiOpen}
                  onToggleAi={() => setAiOpen((v) => !v)}
                  viewerOpen={kbState.viewerOpen}
                  onToggleViewer={() =>
                    setKbState((prev) => ({ ...prev, viewerOpen: !prev.viewerOpen }))
                  }
                  workspaceMode={workspaceMode}
                  onChangeMode={changeWorkspaceMode}
                  activeTool={wbTool}
                  onChangeTool={setWbTool}
                  strokeColor={wbColor}
                  onChangeColor={setWbColor}
                  strokeWidth={wbThickness}
                  onChangeStrokeWidth={setWbThickness}
                  drawingCount={whiteboard.elements.length}
                  showInNotebook={whiteboard.showInNotebook}
                  onToggleShowInNotebook={toggleShowInNotebook}
                  onClearWhiteboard={clearWhiteboard}
                  readingMode={readingMode}
                  onChangeReadingMode={setReadingMode}
                  activeHighlightColor={activeHighlightColor}
                  onChangeHighlightColor={setActiveHighlightColor}
                  activeHighlightCategoryId={activeHighlightCategoryId}
                  onChangeHighlightCategory={setActiveHighlightCategoryId}
                  categories={allCategories}
                  onCreateCategory={handleCreateHighlightCategory}
                  highlightCount={allHighlights.length}
                  onOpenHighlightsLibrary={() => {
                    setBayOpen(true);
                    setBayActiveTab("sources");
                    setSourcesSubTab("highlights");
                  }}
                  speechSnapshot={speechSnapshot}
                  speechScope={speechScope}
                  onChangeSpeechScope={(scope) => setSpeechScope(scope)}
                  speechRate={readingPrefs.rate}
                  onChangeSpeechRate={(rate) => setReadingPrefs((p) => ({ ...p, rate }))}
                  speechVolume={readingPrefs.volume}
                  onChangeSpeechVolume={(volume) => setReadingPrefs((p) => ({ ...p, volume }))}
                  speechVoiceURI={readingPrefs.voiceURI}
                  onChangeSpeechVoice={(voiceURI) => setReadingPrefs((p) => ({ ...p, voiceURI }))}
                  onSpeechPlayPause={handleSpeechPlayPause}
                  onSpeechStop={() => speechControllerRef.current?.stop()}
                  onSpeechPrev={() => speechControllerRef.current?.prevParagraph()}
                  onSpeechNext={() => speechControllerRef.current?.nextParagraph()}
                />
              </div>
            </div>

            {/* AXISTRATUM Split Document Viewer */}
            <DocumentViewerPanel
              open={kbState.viewerOpen}
              width={kbState.viewerWidth}
              maximized={kbState.viewerMaximized}
              files={kbState.files}
              openFileIds={kbState.openFileIds}
              activeFileId={kbState.activeViewerFileId}
              onResizeWidth={(nextW) => setKbState((prev) => ({ ...prev, viewerWidth: nextW }))}
              onToggleMaximize={() =>
                setKbState((prev) => ({ ...prev, viewerMaximized: !prev.viewerMaximized }))
              }
              onCloseViewer={() =>
                setKbState((prev) => ({
                  ...prev,
                  viewerOpen: false,
                  viewerMaximized: false,
                }))
              }
              onSelectOpenFile={(fileId) =>
                setKbState((prev) => ({
                  ...prev,
                  activeViewerFileId: fileId,
                  selectedFileId: fileId,
                }))
              }
              onCloseOpenFile={handleCloseOpenViewerFile}
              onUploadFiles={(list) =>
                void handleUploadKbFiles(list, kbState.activeFolderId || KB_ROOT_ID, true)
              }
              onCreateTextNote={handleCreateKbTextNote}
              onSaveTextEdits={handleSaveKbTextEdits}
              onChangePdfPage={handleChangeKbPdfPage}
              onReadableDocumentChange={setReadableDoc}
              onReadDocumentAloud={handleReadDocumentAloud}
              activeSpeechRange={speechSnapshot.activeRange}
            />
          </div>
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
          kbFiles={kbState.files}
          onToggleKbSource={handleToggleKbSource}
          onOpenInViewer={handleOpenKbFile}
          activeTab={bayActiveTab}
          onChangeActiveTab={setBayActiveTab}
          sourcesSubTab={sourcesSubTab}
          onChangeSourcesSubTab={setSourcesSubTab}
          allHighlights={allHighlights}
          highlightCategories={allCategories}
          onNavigateToHighlight={handleNavigateToHighlight}
          onUpdateHighlight={handleUpdateHighlight}
          onDeleteHighlight={handleDeleteHighlight}
          onReadAloudText={handleReadAloudText}
        />

        <AIAssistantPanel
          open={aiOpen}
          onClose={() => setAiOpen(false)}
          pageTitle={page?.title || "Untitled"}
          columns={columns}
          sources={sources}
          kbFiles={kbState.files}
          onInsertBlock={handleAiInsertBlock}
          onNewColumn={handleAiNewColumn}
          externalPromptRequest={aiPromptRequest}
        />

        <SourcePreviewModal
          source={previewSource}
          onClose={() => setPreviewSource(null)}
          columns={columns}
          onInsertToColumn={handleAiInsertBlock}
          kbFiles={kbState.files}
          onOpenInViewer={handleOpenKbFile}
        />

        {/* Contextual Text Selection Toolbar */}
        {workspaceMode === "notebook" && (
          <SelectionActionToolbar
            selection={capturedSelection}
            activeColor={activeHighlightColor}
            activeCategoryId={activeHighlightCategoryId}
            categories={allCategories}
            onClearSelection={() => {
              window.getSelection()?.removeAllRanges();
              setCapturedSelection(null);
            }}
            onCreateHighlight={handleCreateHighlight}
            onReadAloud={handleReadAloudSelection}
            onAskAi={handleAskAiFromSelection}
            onAddNote={handleAddNoteFromSelection}
            onSaveReference={handleSaveReferenceFromSelection}
            onRecordResearchQuery={handleRecordResearchQuery}
          />
        )}

        {/* Highlight Inspector Popover */}
        {inspectedHighlight &&
          (() => {
            const targetHl = allHighlights.find((h) => h.id === inspectedHighlight.id);
            if (!targetHl) return null;
            return (
              <HighlightInspectorPopover
                highlight={targetHl}
                rect={inspectedHighlight.rect}
                categories={allCategories}
                onClose={() => setInspectedHighlight(null)}
                onUpdateHighlight={handleUpdateHighlight}
                onDeleteHighlight={handleDeleteHighlight}
                onReadAloud={handleReadAloudText}
              />
            );
          })()}
      </div>
    </KnowledgeBaseProvider>
  );
}
