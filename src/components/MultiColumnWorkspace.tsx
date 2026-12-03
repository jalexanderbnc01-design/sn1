import { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Columns2,
  Copy,
  Maximize2,
  Minimize2,
  Lock,
  Unlock,
  Plus,
  SplitSquareVertical,
  Trash2,
} from "lucide-react";
import { createBlock, type Block, type BlockType, type WorkspaceColumn } from "@/lib/blocks";
import { DocumentColumnEditor } from "@/components/DocumentColumnEditor";

export function MultiColumnWorkspace({
  columns,
  onChange,
  onAddColumn,
  onDeleteColumn,
  onDuplicateColumn,
  onToggleLockColumn,
  onEqualizeWidths,
}: {
  columns: WorkspaceColumn[];
  onChange: (nextColumns: WorkspaceColumn[]) => void;
  onAddColumn: () => void;
  onDeleteColumn: (id: string) => void;
  onDuplicateColumn: (id: string) => void;
  onToggleLockColumn: (id: string) => void;
  onEqualizeWidths: () => void;
}) {
  const [focusedColId, setFocusedColId] = useState<string | null>(null);

  const startResize = (
    e: React.PointerEvent<HTMLDivElement>,
    leftColId: string,
    rightColId: string,
  ) => {
    e.preventDefault();
    e.stopPropagation();
    const leftCol = columns.find((c) => c.id === leftColId);
    const rightCol = columns.find((c) => c.id === rightColId);
    if (!leftCol || !rightCol) return;

    const startX = e.clientX;
    const startLeftW = leftCol.width;
    const startRightW = rightCol.width;

    const onMove = (ev: PointerEvent) => {
      const dx = ev.clientX - startX;
      const nextLeft = Math.max(260, Math.min(800, startLeftW + dx));
      const nextRight = Math.max(260, Math.min(800, startRightW - dx));

      onChange(
        columns.map((c) => {
          if (c.id === leftColId) return { ...c, width: nextLeft };
          if (c.id === rightColId) return { ...c, width: nextRight };
          return c;
        }),
      );
    };

    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  const moveColumnOrder = (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= columns.length) return;
    const next = [...columns];
    const temp = next[index]!;
    next[index] = next[targetIdx]!;
    next[targetIdx] = temp;
    onChange(next);
  };

  const updateColumnTitle = (id: string, title: string) => {
    onChange(columns.map((c) => (c.id === id ? { ...c, title } : c)));
  };

  const handleMoveBlock = (
    blockId: string,
    fromColId: string,
    toColId: string,
    targetBlockId: string | null,
    position: "above" | "below",
  ) => {
    let movedBlock: Block | null = null;

    // Remove from source
    const stripped = columns.map((col) => {
      if (col.id === fromColId) {
        const nextBlocks: Block[] = [];
        for (const b of col.blocks) {
          if (b.id === blockId) {
            movedBlock = b;
          } else {
            nextBlocks.push(b);
          }
        }
        return { ...col, blocks: nextBlocks.length ? nextBlocks : [createPlaceholderText()] };
      }
      return col;
    });

    if (!movedBlock) return;
    const blockToInsert: Block = movedBlock;

    // Insert into target
    const finalized = stripped.map((col) => {
      if (col.id === toColId) {
        if (targetBlockId === null) {
          return { ...col, blocks: [...col.blocks, blockToInsert] };
        }
        const nextBlocks: Block[] = [];
        for (const b of col.blocks) {
          if (b.id === targetBlockId) {
            if (position === "above") {
              nextBlocks.push(blockToInsert, b);
            } else {
              nextBlocks.push(b, blockToInsert);
            }
          } else {
            nextBlocks.push(b);
          }
        }
        return { ...col, blocks: nextBlocks };
      }
      return col;
    });

    onChange(finalized);
  };

  const handleDropNewBlock = (
    columnId: string,
    blockType: BlockType,
    targetBlockId: string | null,
    position: "above" | "below",
  ) => {
    const newB = createBlock(blockType);
    const finalized = columns.map((col) => {
      if (col.id === columnId) {
        if (targetBlockId === null) {
          return { ...col, blocks: [...col.blocks, newB] };
        }
        const nextBlocks: Block[] = [];
        for (const b of col.blocks) {
          if (b.id === targetBlockId) {
            if (position === "above") {
              nextBlocks.push(newB, b);
            } else {
              nextBlocks.push(b, newB);
            }
          } else {
            nextBlocks.push(b);
          }
        }
        return { ...col, blocks: nextBlocks };
      }
      return col;
    });
    onChange(finalized);
  };

  const activeColumns = focusedColId ? columns.filter((c) => c.id === focusedColId) : columns;

  return (
    <div className="flex h-full w-full overflow-x-auto overflow-y-hidden bg-background px-6 py-6">
      <div className="flex h-full min-w-max items-stretch gap-0">
        {activeColumns.map((col, idx) => {
          const globalIdx = columns.findIndex((c) => c.id === col.id);
          const isFocused = focusedColId === col.id;

          return (
            <div key={col.id} className="flex h-full shrink-0">
              {/* Independent vertical document column */}
              <div
                style={{ width: `${col.width}px` }}
                className={`flex h-full flex-col rounded-xl border border-border/70 bg-card/40 shadow-sm transition-[border-color,box-shadow] hover:border-ring/40 ${
                  col.locked ? "bg-card/20 opacity-95" : ""
                }`}
              >
                {/* Column Top Header bar */}
                <div className="flex h-11 shrink-0 items-center justify-between border-b border-border/60 px-3 bg-secondary/30 rounded-t-xl">
                  <div className="flex min-w-0 flex-1 items-center gap-1.5">
                    <span className="text-[11px] font-semibold text-muted-foreground">
                      #{globalIdx + 1}
                    </span>
                    <input
                      value={col.title}
                      disabled={col.locked}
                      onChange={(e) => updateColumnTitle(col.id, e.target.value)}
                      placeholder="Column title..."
                      className="min-w-0 flex-1 bg-transparent text-xs font-semibold text-foreground outline-none placeholder:text-muted-foreground/60"
                    />
                  </div>

                  <div className="flex items-center gap-0.5 text-muted-foreground">
                    {globalIdx > 0 && !focusedColId && (
                      <button
                        type="button"
                        onClick={() => moveColumnOrder(globalIdx, -1)}
                        className="rounded p-1 hover:bg-accent hover:text-foreground"
                        title="Move left"
                      >
                        <ChevronLeft className="h-3.5 w-3.5" />
                      </button>
                    )}
                    {globalIdx < columns.length - 1 && !focusedColId && (
                      <button
                        type="button"
                        onClick={() => moveColumnOrder(globalIdx, 1)}
                        className="rounded p-1 hover:bg-accent hover:text-foreground"
                        title="Move right"
                      >
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onDuplicateColumn(col.id)}
                      className="rounded p-1 hover:bg-accent hover:text-foreground"
                      title="Duplicate column"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleLockColumn(col.id)}
                      className={`rounded p-1 hover:bg-accent ${
                        col.locked ? "text-primary" : "hover:text-foreground"
                      }`}
                      title={col.locked ? "Unlock column" : "Lock column"}
                    >
                      {col.locked ? (
                        <Lock className="h-3.5 w-3.5" />
                      ) : (
                        <Unlock className="h-3.5 w-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setFocusedColId(isFocused ? null : col.id)}
                      className={`rounded p-1 hover:bg-accent ${
                        isFocused ? "text-primary bg-primary/20" : "hover:text-foreground"
                      }`}
                      title={isFocused ? "Exit focus mode" : "Focus column"}
                    >
                      {isFocused ? (
                        <Minimize2 className="h-3.5 w-3.5" />
                      ) : (
                        <Maximize2 className="h-3.5 w-3.5" />
                      )}
                    </button>
                    {columns.length > 1 && !focusedColId && (
                      <button
                        type="button"
                        onClick={() => onDeleteColumn(col.id)}
                        className="rounded p-1 hover:bg-accent hover:text-destructive"
                        title="Delete column"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Independent vertical scroll body */}
                <div className="flex-1 overflow-y-auto px-4 py-3">
                  <DocumentColumnEditor
                    columnId={col.id}
                    blocks={col.blocks}
                    locked={col.locked}
                    onChange={(nextBlocks) =>
                      onChange(
                        columns.map((c) => (c.id === col.id ? { ...c, blocks: nextBlocks } : c)),
                      )
                    }
                    onMoveBlock={handleMoveBlock}
                    onDropNewBlock={handleDropNewBlock}
                  />
                </div>
              </div>

              {/* Resizable vertical divider between columns */}
              {idx < activeColumns.length - 1 && !focusedColId && (
                <div
                  role="separator"
                  aria-orientation="vertical"
                  title="Drag to resize columns"
                  onPointerDown={(e) => startResize(e, col.id, activeColumns[idx + 1]!.id)}
                  className="group/div relative flex w-3 shrink-0 cursor-col-resize items-center justify-center select-none"
                >
                  <div className="h-full w-px bg-border/80 transition-colors group-hover/div:w-1 group-hover/div:bg-primary" />
                </div>
              )}
            </div>
          );
        })}

        {!focusedColId && (
          <div className="flex items-start pl-4">
            <button
              type="button"
              onClick={onAddColumn}
              className="flex items-center gap-1.5 rounded-lg border border-dashed border-border/80 bg-card/20 px-4 py-3 text-xs font-medium text-muted-foreground transition-colors hover:border-primary hover:bg-accent/40 hover:text-foreground"
            >
              <Plus className="h-4 w-4" /> Add Column
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function createPlaceholderText(): Block {
  return {
    id: Math.random().toString(36).slice(2, 10),
    type: "text",
    text: "",
  };
}
