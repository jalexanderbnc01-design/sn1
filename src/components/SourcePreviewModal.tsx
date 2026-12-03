import { useState } from "react";
import { X, BookOpen, ExternalLink, ArrowRight, Copy, CheckCircle2 } from "lucide-react";
import type { SourceItem, WorkspaceColumn, BlockType } from "@/lib/blocks";

export function SourcePreviewModal({
  source,
  onClose,
  columns,
  onInsertToColumn,
}: {
  source: SourceItem | null;
  onClose: () => void;
  columns: WorkspaceColumn[];
  onInsertToColumn: (columnId: string, type: BlockType, text?: string) => void;
}) {
  const [targetColId, setTargetColId] = useState(columns[0]?.id ?? "");
  const [copied, setCopied] = useState(false);

  if (!source) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-border bg-card p-6 space-y-4 shadow-2xl">
        <div className="flex items-start justify-between border-b border-border pb-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl">
                {source.kind === "pdf" ? "📕" : source.kind === "markdown" ? "📝" : "📄"}
              </span>
              <h2 className="text-base font-bold text-foreground">{source.title}</h2>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Category: {source.category} · Type: {source.kind.toUpperCase()} · Updated:{" "}
              {new Date(source.updatedAt).toLocaleDateString()}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-72 overflow-y-auto rounded-lg border border-border bg-background/60 p-3 text-xs leading-relaxed text-foreground whitespace-pre-wrap">
          {source.content}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground">Insert into:</span>
            <select
              value={targetColId}
              onChange={(e) => setTargetColId(e.target.value)}
              className="rounded border border-input bg-background px-2.5 py-1 text-xs text-foreground outline-none"
            >
              {columns.map((col) => (
                <option key={col.id} value={col.id}>
                  {col.title}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(source.content);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
              className="flex items-center gap-1 rounded border border-border px-3 py-1.5 hover:bg-accent"
            >
              {copied ? (
                <CheckCircle2 className="h-3.5 w-3.5 text-green-400" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copied ? "Copied" : "Copy"}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (targetColId) {
                  onInsertToColumn(
                    targetColId,
                    "text",
                    `[Source: ${source.title}]\n${source.content}`,
                  );
                  onClose();
                }
              }}
              className="flex items-center gap-1 rounded bg-primary px-3 py-1.5 font-medium text-primary-foreground hover:bg-primary/90"
            >
              <ArrowRight className="h-3.5 w-3.5" />
              <span>Insert Excerpt</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
