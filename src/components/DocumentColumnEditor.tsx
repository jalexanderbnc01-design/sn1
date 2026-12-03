import { useEffect, useRef, useState, type KeyboardEvent, type DragEvent } from "react";
import { GripVertical, Plus, Trash2 } from "lucide-react";
import { createBlock, isTextBlock, type Block, type BlockType } from "@/lib/blocks";
import { getActiveDrag, setActiveDrag, subscribeActiveDrag, type DragPayload } from "@/lib/dnd";
import { RichBlockRenderer } from "@/components/blocks/RichBlocks";

const COMMANDS: {
  type: BlockType;
  label: string;
  hint: string;
  group: "Basic blocks" | "Data & STEM" | "Media & Interactive";
}[] = [
  { type: "text", label: "Text", hint: "Plain paragraph", group: "Basic blocks" },
  { type: "h1", label: "Heading 1", hint: "Big section heading", group: "Basic blocks" },
  { type: "h2", label: "Heading 2", hint: "Medium heading", group: "Basic blocks" },
  { type: "h3", label: "Heading 3", hint: "Small heading", group: "Basic blocks" },
  { type: "todo", label: "To-do list", hint: "Track tasks", group: "Basic blocks" },
  { type: "bullet", label: "Bulleted list", hint: "Simple list", group: "Basic blocks" },
  { type: "quote", label: "Quote", hint: "Capture a quote", group: "Basic blocks" },
  { type: "table", label: "Table", hint: "Structured rows and columns", group: "Data & STEM" },
  { type: "chart", label: "Chart", hint: "Bar, line, or area chart", group: "Data & STEM" },
  { type: "diagram", label: "Diagram", hint: "Interactive node-link flow", group: "Data & STEM" },
  {
    type: "equation",
    label: "Equation",
    hint: "Formatted mathematical formula",
    group: "Data & STEM",
  },
  { type: "image", label: "Image", hint: "Upload or embed an image", group: "Media & Interactive" },
  {
    type: "video",
    label: "Video",
    hint: "YouTube, Vimeo, or video file",
    group: "Media & Interactive",
  },
  {
    type: "html",
    label: "HTML Container",
    hint: "Sandboxed HTML block",
    group: "Media & Interactive",
  },
  {
    type: "interactive",
    label: "Interactive Placeholder",
    hint: "Simulation, quiz, or lab card",
    group: "Media & Interactive",
  },
];

const styles: Record<string, string> = {
  text: "text-base leading-7",
  h1: "text-2xl font-bold mt-5 mb-1",
  h2: "text-xl font-semibold mt-4 mb-1",
  h3: "text-lg font-semibold mt-3",
  todo: "text-base leading-7",
  bullet: "text-base leading-7",
  quote: "text-base leading-7 border-l-[3px] border-foreground pl-3",
};

const matches = (c: { type: string; label: string }, f: string) =>
  (c.label + " " + c.type)
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, "")
    .includes(f.replace(/[^a-z0-9]/g, ""));

export function DocumentColumnEditor({
  columnId,
  blocks,
  onChange,
  onMoveBlock,
  onDropNewBlock,
  locked,
}: {
  columnId: string;
  blocks: Block[];
  onChange: (nextBlocks: Block[]) => void;
  onMoveBlock: (
    blockId: string,
    fromColId: string,
    toColId: string,
    targetBlockId: string | null,
    position: "above" | "below",
  ) => void;
  onDropNewBlock: (
    columnId: string,
    blockType: BlockType,
    targetBlockId: string | null,
    position: "above" | "below",
  ) => void;
  locked?: boolean | undefined;
}) {
  const [menu, setMenu] = useState<{ blockId: string; filter: string } | null>(null);
  const [dragging, setDragging] = useState<DragPayload | null>(null);
  const [dropTargetId, setDropTargetId] = useState<{
    id: string | null;
    pos: "above" | "below";
  } | null>(null);
  const focusRef = useRef<{ id: string; end: boolean } | null>(null);
  const refs = useRef<Record<string, HTMLDivElement | null>>({});
  const list = blocks.length ? blocks : [createBlock("text")];

  useEffect(() => subscribeActiveDrag(setDragging), []);

  useEffect(() => {
    const f = focusRef.current;
    if (!f) return;
    const el = refs.current[f.id];
    if (el) {
      el.focus();
      const r = document.createRange();
      r.selectNodeContents(el);
      r.collapse(!f.end);
      const s = window.getSelection();
      s?.removeAllRanges();
      s?.addRange(r);
    }
    focusRef.current = null;
  });

  const setBlock = (id: string, patch: Partial<Block>) => {
    if (locked) return;
    onChange(list.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  };

  const insertAfter = (i: number, nb: Block) => {
    if (locked) return;
    const next = [...list];
    next.splice(i + 1, 0, nb);
    onChange(next);
    if (isTextBlock(nb.type)) {
      focusRef.current = { id: nb.id, end: false };
    }
  };

  const replaceBlockType = (targetId: string, type: BlockType) => {
    if (locked) return;
    const existing = list.find((b) => b.id === targetId);
    const replacement = createBlock(type);
    if (isTextBlock(type)) {
      onChange(list.map((b) => (b.id === targetId ? { ...b, type, text: "" } : b)));
      focusRef.current = { id: targetId, end: true };
    } else {
      onChange(list.map((b) => (b.id === targetId ? replacement : b)));
    }
  };

  const deleteBlock = (id: string, fallbackFocusId?: string) => {
    if (locked) return;
    const next = list.filter((b) => b.id !== id);
    onChange(next.length ? next : [createBlock("text")]);
    if (fallbackFocusId) {
      focusRef.current = { id: fallbackFocusId, end: true };
    }
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>, b: Block, i: number) => {
    if (locked) return;
    const el = e.currentTarget;
    if (menu && e.key === "Escape") {
      setMenu(null);
      return;
    }
    if (menu && e.key === "Enter") {
      e.preventDefault();
      const match = COMMANDS.filter((c) => matches(c, menu.filter))[0];
      if (match) {
        el.textContent = "";
        replaceBlockType(b.id, match.type);
      }
      setMenu(null);
      return;
    }
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      const carry: BlockType = b.type === "todo" || b.type === "bullet" ? b.type : "text";
      if ((b.type === "todo" || b.type === "bullet") && !el.textContent) {
        setBlock(b.id, { type: "text" });
        return;
      }
      insertAfter(i, createBlock(carry));
    } else if (e.key === "Backspace" && !el.textContent) {
      e.preventDefault();
      if (b.type !== "text") {
        setBlock(b.id, { type: "text" });
        return;
      }
      if (list.length > 1) {
        const prev = list[i - 1] ?? list[i + 1];
        deleteBlock(b.id, prev?.id);
      }
    } else if (e.key === "ArrowUp" && i > 0) {
      focusRef.current = { id: list[i - 1]!.id, end: true };
      e.preventDefault();
    } else if (e.key === "ArrowDown" && i < list.length - 1) {
      focusRef.current = { id: list[i + 1]!.id, end: true };
      e.preventDefault();
    }
  };

  const onInput = (b: Block, el: HTMLDivElement) => {
    if (locked) return;
    const t = el.textContent ?? "";
    if (t.startsWith("/")) {
      setMenu({ blockId: b.id, filter: t.slice(1).toLowerCase() });
    } else if (menu) {
      setMenu(null);
    }
    const md: [string, BlockType][] = [
      ["# ", "h1"],
      ["## ", "h2"],
      ["### ", "h3"],
      ["[] ", "todo"],
      ["- ", "bullet"],
      ["> ", "quote"],
    ];
    for (const [k, type] of md) {
      if (t === k) {
        el.textContent = "";
        setBlock(b.id, { type, text: "" });
        return;
      }
    }
    setBlock(b.id, { text: t });
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>, targetBlockId: string | null) => {
    if (locked) return;
    e.preventDefault();
    e.stopPropagation();
    setDropTargetId(null);
    const payload = getActiveDrag();
    setActiveDrag(null);
    if (!payload) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const pos = e.clientY < rect.top + rect.height / 2 ? "above" : "below";

    if (payload.source === "bay") {
      onDropNewBlock(columnId, payload.blockType, targetBlockId, pos);
    } else if (payload.source === "editor") {
      onMoveBlock(payload.blockId, payload.sourceColumnId, columnId, targetBlockId, pos);
    }
  };

  return (
    <div className="space-y-1 py-1">
      {list.map((b, i) => {
        const isTargetAbove = dropTargetId?.id === b.id && dropTargetId.pos === "above";
        const isTargetBelow = dropTargetId?.id === b.id && dropTargetId.pos === "below";

        return (
          <div
            key={b.id}
            onDragOver={(e) => {
              if (locked) return;
              e.preventDefault();
              e.stopPropagation();
              const rect = e.currentTarget.getBoundingClientRect();
              const pos = e.clientY < rect.top + rect.height / 2 ? "above" : "below";
              setDropTargetId({ id: b.id, pos });
            }}
            onDragLeave={() => setDropTargetId(null)}
            onDrop={(e) => handleDrop(e, b.id)}
            className="group/block relative py-0.5"
          >
            {isTargetAbove && (
              <div className="absolute -top-1 right-0 left-0 z-20 h-0.5 rounded-full bg-primary shadow" />
            )}
            {isTargetBelow && (
              <div className="absolute right-0 -bottom-1 left-0 z-20 h-0.5 rounded-full bg-primary shadow" />
            )}

            <div className="relative flex items-start gap-1.5">
              {!locked && (
                <div className="flex shrink-0 items-center gap-0.5 pt-1 opacity-0 transition-opacity group-hover/block:opacity-100">
                  <button
                    type="button"
                    onClick={() => insertAfter(i, createBlock("text"))}
                    className="rounded p-0.5 text-muted-foreground hover:bg-accent hover:text-foreground"
                    title="Insert block below"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                  <div
                    draggable
                    onDragStart={(e) => {
                      e.stopPropagation();
                      const payload: DragPayload = {
                        source: "editor",
                        blockId: b.id,
                        sourceColumnId: columnId,
                      };
                      e.dataTransfer.effectAllowed = "move";
                      e.dataTransfer.setData("application/x-sn-block", JSON.stringify(payload));
                      setActiveDrag(payload);
                    }}
                    onDragEnd={() => {
                      setActiveDrag(null);
                      setDropTargetId(null);
                    }}
                    className="cursor-grab rounded p-0.5 text-muted-foreground hover:bg-accent hover:text-foreground active:cursor-grabbing"
                    title="Drag block"
                  >
                    <GripVertical className="h-3 w-3" />
                  </div>
                </div>
              )}

              <div className="min-w-0 flex-1">
                {isTextBlock(b.type) ? (
                  <div className="flex items-start gap-2">
                    {b.type === "todo" && (
                      <input
                        type="checkbox"
                        checked={!!b.checked}
                        disabled={locked}
                        onChange={(e) => setBlock(b.id, { checked: e.target.checked })}
                        className="mt-2 h-3.5 w-3.5 accent-primary"
                      />
                    )}
                    {b.type === "bullet" && (
                      <span className="mt-[11px] h-1.5 w-1.5 shrink-0 rounded-full bg-foreground" />
                    )}
                    <div
                      ref={(el) => {
                        refs.current[b.id] = el;
                        if (el && document.activeElement !== el && el.textContent !== b.text) {
                          el.textContent = b.text;
                        }
                      }}
                      contentEditable={!locked}
                      suppressContentEditableWarning
                      data-placeholder={
                        i === 0 && list.length === 1
                          ? "Type '/' for commands..."
                          : b.type.startsWith("h")
                            ? "Heading"
                            : b.type === "todo"
                              ? "To-do"
                              : ""
                      }
                      onInput={(e) => onInput(b, e.currentTarget)}
                      onKeyDown={(e) => onKey(e, b, i)}
                      className={`min-w-0 flex-1 whitespace-pre-wrap break-words outline-none ${
                        styles[b.type] ?? "text-base leading-7"
                      } ${b.type === "todo" && b.checked ? "text-muted-foreground line-through" : ""}`}
                    />
                  </div>
                ) : (
                  <RichBlockRenderer block={b} onPatch={(patch) => setBlock(b.id, patch)} />
                )}

                {menu?.blockId === b.id && !locked && (
                  <div className="absolute left-0 top-full z-40 mt-1 max-h-72 w-64 overflow-y-auto rounded-lg border border-border bg-popover p-1 shadow-2xl">
                    {(["Basic blocks", "Data & STEM", "Media & Interactive"] as const).map(
                      (group) => {
                        const groupItems = COMMANDS.filter(
                          (c) => c.group === group && matches(c, menu.filter),
                        );
                        if (!groupItems.length) return null;
                        return (
                          <div key={group}>
                            <p className="px-2 py-1 text-[11px] text-muted-foreground">{group}</p>
                            {groupItems.map((c) => (
                              <button
                                key={c.type}
                                type="button"
                                onMouseDown={(e) => {
                                  e.preventDefault();
                                  const el = refs.current[b.id];
                                  if (el) el.textContent = "";
                                  replaceBlockType(b.id, c.type);
                                  setMenu(null);
                                }}
                                className="flex w-full flex-col items-start rounded px-2 py-1.5 text-left hover:bg-accent"
                              >
                                <span className="text-xs font-medium">{c.label}</span>
                                <span className="text-[10px] text-muted-foreground">{c.hint}</span>
                              </button>
                            ))}
                          </div>
                        );
                      },
                    )}
                  </div>
                )}
              </div>

              {!locked && !isTextBlock(b.type) && (
                <div className="flex shrink-0 items-center opacity-0 transition-opacity group-hover/block:opacity-100">
                  <button
                    type="button"
                    onClick={() => deleteBlock(b.id)}
                    className="rounded p-1 text-muted-foreground hover:bg-accent hover:text-destructive"
                    title="Delete block"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              )}
            </div>
          </div>
        );
      })}

      {!locked && (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
          onDrop={(e) => handleDrop(e, null)}
          onClick={() => {
            const nb = createBlock("text");
            onChange([...list, nb]);
          }}
          className="mt-4 flex h-14 cursor-pointer items-center justify-center rounded-lg border border-dashed border-border/60 text-xs text-muted-foreground transition-colors hover:border-primary/50 hover:bg-accent/30"
        >
          <Plus className="mr-1.5 h-3.5 w-3.5" /> Click or drop blocks here
        </div>
      )}
    </div>
  );
}
