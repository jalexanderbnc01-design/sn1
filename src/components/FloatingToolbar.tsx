import {
  Columns2,
  FileText,
  Maximize2,
  Minimize2,
  PanelRight,
  Plus,
  Redo2,
  Undo2,
  SplitSquareVertical,
  Sparkles,
} from "lucide-react";

export function FloatingToolbar({
  blockCount,
  columnCount,
  bayOpen,
  onToggleBay,
  onAddColumn,
  onEqualizeWidths,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  aiOpen,
  onToggleAi,
}: {
  blockCount: number;
  columnCount: number;
  bayOpen: boolean;
  onToggleBay: () => void;
  onAddColumn: () => void;
  onEqualizeWidths: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  aiOpen: boolean;
  onToggleAi: () => void;
}) {
  return (
    <div className="pointer-events-none absolute right-0 bottom-4 left-0 z-30 flex justify-center px-4">
      <div className="pointer-events-auto flex items-center gap-1 rounded-lg border border-border bg-popover/95 px-2.5 py-1 text-xs text-popover-foreground shadow-2xl backdrop-blur">
        <button
          type="button"
          onClick={onUndo}
          disabled={!canUndo}
          className={`rounded p-1.5 transition-colors ${
            canUndo
              ? "text-foreground hover:bg-accent"
              : "text-muted-foreground/40 cursor-not-allowed"
          }`}
          title="Undo"
        >
          <Undo2 className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={onRedo}
          disabled={!canRedo}
          className={`rounded p-1.5 transition-colors ${
            canRedo
              ? "text-foreground hover:bg-accent"
              : "text-muted-foreground/40 cursor-not-allowed"
          }`}
          title="Redo"
        >
          <Redo2 className="h-3.5 w-3.5" />
        </button>

        <div className="mx-1 h-4 w-px bg-border" />

        <button
          type="button"
          onClick={onToggleAi}
          aria-pressed={aiOpen}
          className={`flex items-center gap-1.5 rounded px-2.5 py-1 font-medium transition-colors ${
            aiOpen ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-accent"
          }`}
          title="Toggle AI Assistant"
        >
          <Sparkles className="h-3.5 w-3.5 text-primary" />
          <span>AI Assistant</span>
        </button>

        <div className="mx-1 h-4 w-px bg-border" />

        <button
          type="button"
          onClick={onAddColumn}
          className="flex items-center gap-1 rounded px-2 py-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          title="Add vertical column document"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Column</span>
        </button>

        <button
          type="button"
          onClick={onEqualizeWidths}
          className="flex items-center gap-1 rounded px-2 py-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          title="Equalize column widths"
        >
          <SplitSquareVertical className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Equalize</span>
        </button>

        <div className="mx-1 h-4 w-px bg-border" />

        <span className="hidden items-center gap-1 px-1.5 text-[11px] text-muted-foreground sm:flex">
          <FileText className="h-3 w-3" />
          {blockCount} blocks · {columnCount} cols
        </span>

        <button
          type="button"
          onClick={onToggleBay}
          aria-pressed={bayOpen}
          className={`flex items-center gap-1.5 rounded px-2.5 py-1 font-medium transition-colors ${
            bayOpen ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-accent"
          }`}
          title="Toggle Component Bay"
        >
          <PanelRight className="h-3.5 w-3.5" />
          <span>Components</span>
        </button>
      </div>
    </div>
  );
}
