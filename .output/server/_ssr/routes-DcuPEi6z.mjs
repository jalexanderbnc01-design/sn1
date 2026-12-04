import { i as __toESM } from "../_runtime.mjs";
import { r as require_react } from "../_libs/react+tanstack__react-query.mjs";
import { t as require_jsx_dev_runtime } from "../_libs/react.mjs";
import { $ as FolderInput, A as Minimize2, B as Inbox, C as Pencil, Ct as Calendar, D as PanelRightClose, Dt as ArrowRight, E as PanelRight, Et as Atom, F as ListTree, G as Heading1, H as House, I as Link2, J as GitBranch, K as GripVertical, L as Lightbulb, M as Lock, N as LockOpen, O as PanelLeft, Ot as ArrowDownUp, P as List, Q as FolderOpen, R as Library, S as Play, St as ChartColumn, T as Paperclip, Tt as BookMarked, U as Heading3, V as ImagePlus, W as Heading2, X as FolderUp, Y as Folder, Z as FolderPlus, _ as Search, _t as ChevronRight, a as Trash2, at as FilePlusCorner, b as Presentation, bt as Check, c as Star, ct as Eye, d as SquareCheckBig, dt as Download, et as Film, f as Sparkles, ft as Copy, g as Send, gt as CircleCheck, h as Settings, ht as CircleQuestionMark, i as Type, it as FileSpreadsheet, j as Maximize2, k as Minus, l as Square, lt as ExternalLink, m as Share2, mt as Clock, n as Upload, nt as File, o as Tag, ot as FileImage, p as Sigma, pt as CodeXml, q as Globe, r as Undo2, rt as FileText, s as Table2, st as FileCodeCorner, t as X, tt as Files, u as SquareSplitVertical, ut as Ellipsis, v as Redo2, vt as ChevronLeft, w as PenLine, wt as BookOpen, x as Plus, xt as ChartNoAxesColumn, y as Quote, yt as ChevronDown, z as LayoutGrid } from "../_libs/lucide-react.mjs";
import { t as clsx } from "../_libs/clsx.mjs";
import { a as XAxis, c as CartesianGrid, d as Tooltip, i as YAxis, l as Bar, n as BarChart, o as Area, r as LineChart, s as Line, t as AreaChart, u as ResponsiveContainer } from "../_libs/recharts+[...].mjs";
import { t as twMerge } from "../_libs/tailwind-merge.mjs";
import { t as O } from "../_libs/marked.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-DcuPEi6z.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_dev_runtime = require_jsx_dev_runtime();
var DB_NAME = "student-notebook-kb-db";
var DB_VERSION = 1;
var STORE_NAME = "kb_binaries";
function openDb() {
	if (typeof indexedDB === "undefined") return Promise.resolve(null);
	return new Promise((resolve) => {
		try {
			const req = indexedDB.open(DB_NAME, DB_VERSION);
			req.onupgradeneeded = () => {
				const db = req.result;
				if (!db.objectStoreNames.contains(STORE_NAME)) db.createObjectStore(STORE_NAME);
			};
			req.onsuccess = () => resolve(req.result);
			req.onerror = () => resolve(null);
		} catch {
			resolve(null);
		}
	});
}
async function putKbBinary(fileId, blob) {
	const db = await openDb();
	if (!db) return false;
	return new Promise((resolve) => {
		try {
			const tx = db.transaction(STORE_NAME, "readwrite");
			tx.objectStore(STORE_NAME).put(blob, fileId);
			tx.oncomplete = () => resolve(true);
			tx.onerror = () => resolve(false);
		} catch {
			resolve(false);
		}
	});
}
async function getKbBinary(fileId) {
	const db = await openDb();
	if (!db) return null;
	return new Promise((resolve) => {
		try {
			const req = db.transaction(STORE_NAME, "readonly").objectStore(STORE_NAME).get(fileId);
			req.onsuccess = () => resolve(req.result instanceof Blob ? req.result : null);
			req.onerror = () => resolve(null);
		} catch {
			resolve(null);
		}
	});
}
async function deleteKbBinary(fileId) {
	const db = await openDb();
	if (!db) return;
	await new Promise((resolve) => {
		try {
			const tx = db.transaction(STORE_NAME, "readwrite");
			tx.objectStore(STORE_NAME).delete(fileId);
			tx.oncomplete = () => resolve();
			tx.onerror = () => resolve();
		} catch {
			resolve();
		}
	});
}
function escapePdfText(text) {
	return text.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}
/**
* Generates a valid PDF 1.4 Blob in-memory with multiple pages, searchable Helvetica text,
* and optional clickable URI annotations so seeded PDFs open immediately in AXISTRATUM's pdf.js reader.
*/
function buildMinimalPdfBlob(title, pages) {
	const encoder = new TextEncoder();
	const safePages = pages.length > 0 ? pages : [{
		heading: title,
		lines: [""]
	}];
	const objects = [];
	const pageIds = [];
	safePages.forEach((pg, idx) => {
		const pageId = 4 + idx * 3;
		const contentId = pageId + 1;
		const annotId = pg.linkUrl ? pageId + 2 : null;
		pageIds.push(pageId);
		const streamLines = [
			"BT",
			"/F1 18 Tf",
			"54 736 Td",
			`(${escapePdfText(pg.heading)}) Tj`,
			"/F1 11 Tf",
			"0 -28 Td"
		];
		for (const line of pg.lines) {
			streamLines.push(`(${escapePdfText(line)}) Tj`);
			streamLines.push("0 -18 Td");
		}
		if (pg.linkUrl) {
			streamLines.push("0 -12 Td");
			streamLines.push(`(${escapePdfText(pg.linkLabel || pg.linkUrl)}) Tj`);
		}
		streamLines.push("ET");
		const stream = streamLines.join("\n");
		const streamLen = encoder.encode(stream).length;
		const annotsEntry = annotId ? ` /Annots [${annotId} 0 R]` : "";
		objects.push({
			id: pageId,
			body: `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R >> >> /Contents ${contentId} 0 R${annotsEntry} >>`
		});
		objects.push({
			id: contentId,
			body: `<< /Length ${streamLen} >>\nstream\n${stream}\nendstream`
		});
		if (annotId && pg.linkUrl) {
			const linkY = Math.max(120, 708 - pg.lines.length * 18 - 18);
			objects.push({
				id: annotId,
				body: `<< /Type /Annot /Subtype /Link /Rect [54 ${linkY} 420 ${linkY + 18}] /Border [0 0 0] /A << /S /URI /URI (${escapePdfText(pg.linkUrl)}) >> >>`
			});
		}
	});
	const allObjects = [
		{
			id: 1,
			body: "<< /Type /Catalog /Pages 2 0 R >>"
		},
		{
			id: 2,
			body: `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pageIds.length} >>`
		},
		{
			id: 3,
			body: "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"
		},
		...objects
	].sort((a, b) => a.id - b.id);
	let pdf = "%PDF-1.4\n";
	const maxId = allObjects[allObjects.length - 1].id;
	const offsets = new Array(maxId + 1).fill(0);
	for (const obj of allObjects) {
		offsets[obj.id] = encoder.encode(pdf).length;
		pdf += `${obj.id} 0 obj\n${obj.body}\nendobj\n`;
	}
	const xrefOffset = encoder.encode(pdf).length;
	pdf += `xref\n0 ${maxId + 1}\n0000000000 65535 f \n`;
	for (let i = 1; i <= maxId; i++) {
		const off = offsets[i] ?? 0;
		pdf += `${String(off).padStart(10, "0")} 00000 n \n`;
	}
	pdf += `trailer\n<< /Size ${maxId + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
	return new Blob([encoder.encode(pdf)], { type: "application/pdf" });
}
function crc32(bytes) {
	let c = 4294967295;
	for (let i = 0; i < bytes.length; i++) {
		c ^= bytes[i];
		for (let k = 0; k < 8; k++) c = c >>> 1 ^ (c & 1 ? 3988292384 : 0);
	}
	return (c ^ 4294967295) >>> 0;
}
function escapeXml(text) {
	return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
/**
* Generates a valid uncompressed .docx ZIP Blob containing word/document.xml
* so seeded DOCX files work with the ported AXISTRATUM docxText() extractor and Save Copy.
*/
function buildMinimalDocxBlob(paragraphs) {
	const enc = new TextEncoder();
	const xml = "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?><w:document xmlns:w=\"http://schemas.openxmlformats.org/wordprocessingml/2006/main\"><w:body>" + paragraphs.map((p) => `<w:p><w:r><w:t>${escapeXml(p)}</w:t></w:r></w:p>`).join("") + `</w:body></w:document>`;
	const entries = [{
		name: "[Content_Types].xml",
		data: enc.encode("<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?><Types xmlns=\"http://schemas.openxmlformats.org/package/2006/content-types\"><Default Extension=\"xml\" ContentType=\"application/xml\"/><Override PartName=\"/word/document.xml\" ContentType=\"application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml\"/></Types>")
	}, {
		name: "word/document.xml",
		data: enc.encode(xml)
	}];
	const localParts = [];
	const centralParts = [];
	let offset = 0;
	for (const entry of entries) {
		const nameBytes = enc.encode(entry.name);
		const crc = crc32(entry.data);
		const localHeader = new Uint8Array(30 + nameBytes.length);
		const lv = new DataView(localHeader.buffer);
		lv.setUint32(0, 67324752, true);
		lv.setUint16(4, 20, true);
		lv.setUint16(6, 0, true);
		lv.setUint16(8, 0, true);
		lv.setUint16(10, 0, true);
		lv.setUint16(12, 0, true);
		lv.setUint32(14, crc, true);
		lv.setUint32(18, entry.data.length, true);
		lv.setUint32(22, entry.data.length, true);
		lv.setUint16(26, nameBytes.length, true);
		lv.setUint16(28, 0, true);
		localHeader.set(nameBytes, 30);
		const centralHeader = new Uint8Array(46 + nameBytes.length);
		const cv = new DataView(centralHeader.buffer);
		cv.setUint32(0, 33639248, true);
		cv.setUint16(4, 20, true);
		cv.setUint16(6, 20, true);
		cv.setUint16(8, 0, true);
		cv.setUint16(10, 0, true);
		cv.setUint16(12, 0, true);
		cv.setUint16(14, 0, true);
		cv.setUint32(16, crc, true);
		cv.setUint32(20, entry.data.length, true);
		cv.setUint32(24, entry.data.length, true);
		cv.setUint16(28, nameBytes.length, true);
		cv.setUint16(30, 0, true);
		cv.setUint16(32, 0, true);
		cv.setUint16(34, 0, true);
		cv.setUint16(36, 0, true);
		cv.setUint32(38, 0, true);
		cv.setUint32(42, offset, true);
		centralHeader.set(nameBytes, 46);
		localParts.push(localHeader, entry.data);
		centralParts.push(centralHeader);
		offset += localHeader.length + entry.data.length;
	}
	const centralSize = centralParts.reduce((sum, p) => sum + p.length, 0);
	const eocd = /* @__PURE__ */ new Uint8Array(22);
	const ev = new DataView(eocd.buffer);
	ev.setUint32(0, 101010256, true);
	ev.setUint16(4, 0, true);
	ev.setUint16(6, 0, true);
	ev.setUint16(8, entries.length, true);
	ev.setUint16(10, entries.length, true);
	ev.setUint32(12, centralSize, true);
	ev.setUint32(16, offset, true);
	ev.setUint16(20, 0, true);
	return new Blob([
		...localParts,
		...centralParts,
		eocd
	], { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
}
var currentDrag = null;
var listeners = /* @__PURE__ */ new Set();
function setActiveDrag(payload) {
	currentDrag = payload;
	for (const fn of listeners) fn(payload);
}
function getActiveDrag() {
	return currentDrag;
}
function subscribeActiveDrag(fn) {
	listeners.add(fn);
	return () => {
		listeners.delete(fn);
	};
}
var _jsxFileName$16 = "/app/applet/src/components/SourcesTab.tsx";
function mapKbKindToSourceKind(kind) {
	switch (kind) {
		case "pdf": return "pdf";
		case "docx":
		case "doc": return "word";
		case "markdown": return "markdown";
		case "image": return "image";
		default: return "text";
	}
}
function SourcesTab({ sources, onChangeSources, onAddNote, onPreviewSource, kbFiles = [], onToggleKbSource, onOpenInViewer }) {
	const [search, setSearch] = (0, import_react.useState)("");
	const [researchQuery, setResearchQuery] = (0, import_react.useState)("");
	const [researchMode, setResearchMode] = (0, import_react.useState)("Fast Research");
	const [showBanner, setShowBanner] = (0, import_react.useState)(true);
	const [showKbPicker, setShowKbPicker] = (0, import_react.useState)(false);
	const [addModal, setAddModal] = (0, import_react.useState)(false);
	const [newTitle, setNewTitle] = (0, import_react.useState)("");
	const [newKind, setNewKind] = (0, import_react.useState)("pdf");
	const [newContent, setNewContent] = (0, import_react.useState)("");
	const [newCategory, setNewCategory] = (0, import_react.useState)("General");
	const resolvedSources = sources.map((src) => {
		if (!src.kbFileId) return src;
		const kb = kbFiles.find((f) => f.id === src.kbFileId);
		if (!kb) return src;
		const liveContent = kb.editedTextContent ?? kb.textContent ?? (kb.kind === "pdf" || kb.kind === "docx" || kb.kind === "image" ? `Linked Knowledge Base ${kb.ext} document (${kb.sizeLabel}). Open in Document Viewer to inspect full contents.` : "");
		return {
			...src,
			title: kb.name,
			kind: mapKbKindToSourceKind(kb.kind),
			content: liveContent,
			updatedAt: kb.updatedAt
		};
	});
	const linkedKbIds = new Set(sources.map((s) => s.kbFileId).filter((id) => Boolean(id)));
	const filtered = resolvedSources.filter((s) => s.title.toLowerCase().includes(search.toLowerCase()) || s.category.toLowerCase().includes(search.toLowerCase()));
	const allSelected = resolvedSources.length > 0 && resolvedSources.every((s) => s.selected);
	const selectedCount = resolvedSources.filter((s) => s.selected).length;
	const toggleAll = () => {
		const nextVal = !allSelected;
		onChangeSources(sources.map((s) => ({
			...s,
			selected: nextVal
		})));
	};
	const toggleOne = (id) => {
		onChangeSources(sources.map((s) => s.id === id ? {
			...s,
			selected: !s.selected
		} : s));
	};
	const deleteSource = (id, e) => {
		e.stopPropagation();
		onChangeSources(sources.filter((s) => s.id !== id));
	};
	const handleCreateSource = (e) => {
		e.preventDefault();
		if (!newTitle.trim()) return;
		onChangeSources([{
			id: Math.random().toString(36).slice(2, 8),
			title: newTitle.trim(),
			kind: newKind,
			content: newContent.trim() || "Empty source document.",
			selected: true,
			category: newCategory.trim() || "General",
			updatedAt: Date.now()
		}, ...sources]);
		setNewTitle("");
		setNewContent("");
		setAddModal(false);
	};
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
		className: "flex h-full flex-col space-y-3 overflow-y-auto p-3 text-sidebar-foreground",
		children: [
			showBanner && /* @__PURE__ */ (void 0)("div", {
				className: "relative rounded-xl border border-border bg-card/60 p-3 text-xs shadow-md",
				children: /* @__PURE__ */ (void 0)("div", {
					className: "flex items-start justify-between gap-2",
					children: [/* @__PURE__ */ (void 0)("div", {
						className: "flex items-start gap-2",
						children: [/* @__PURE__ */ (void 0)("span", {
							className: "text-base",
							children: "📄"
						}, void 0, false, {
							fileName: _jsxFileName$16,
							lineNumber: 138,
							columnNumber: 15
						}, this), /* @__PURE__ */ (void 0)("div", { children: [/* @__PURE__ */ (void 0)("p", {
							className: "font-semibold text-foreground",
							children: "Connected Knowledge Base"
						}, void 0, false, {
							fileName: _jsxFileName$16,
							lineNumber: 140,
							columnNumber: 17
						}, this), /* @__PURE__ */ (void 0)("p", {
							className: "mt-0.5 leading-relaxed text-muted-foreground",
							children: "Link Knowledge Base documents directly as sources, open them in the viewer, or drag into any column."
						}, void 0, false, {
							fileName: _jsxFileName$16,
							lineNumber: 141,
							columnNumber: 17
						}, this)] }, void 0, true, {
							fileName: _jsxFileName$16,
							lineNumber: 139,
							columnNumber: 15
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$16,
						lineNumber: 137,
						columnNumber: 13
					}, this), /* @__PURE__ */ (void 0)("button", {
						type: "button",
						onClick: () => setShowBanner(false),
						className: "text-muted-foreground hover:text-foreground",
						children: /* @__PURE__ */ (void 0)(X, { className: "h-3.5 w-3.5" }, void 0, false, {
							fileName: _jsxFileName$16,
							lineNumber: 152,
							columnNumber: 15
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$16,
						lineNumber: 147,
						columnNumber: 13
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$16,
					lineNumber: 136,
					columnNumber: 11
				}, this)
			}, void 0, false, {
				fileName: _jsxFileName$16,
				lineNumber: 135,
				columnNumber: 9
			}, this),
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				className: "grid grid-cols-2 gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
					type: "button",
					onClick: () => setAddModal(true),
					className: "flex items-center justify-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-xs font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Plus, { className: "h-3.5 w-3.5" }, void 0, false, {
						fileName: _jsxFileName$16,
						lineNumber: 165,
						columnNumber: 11
					}, this), " Add sources"]
				}, void 0, true, {
					fileName: _jsxFileName$16,
					lineNumber: 160,
					columnNumber: 9
				}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
					type: "button",
					onClick: onAddNote,
					className: "flex items-center justify-center gap-1.5 rounded-lg border border-sidebar-border bg-sidebar-accent/50 px-3 py-2 text-xs font-medium text-sidebar-accent-foreground transition-colors hover:bg-sidebar-accent",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(PenLine, { className: "h-3.5 w-3.5" }, void 0, false, {
						fileName: _jsxFileName$16,
						lineNumber: 172,
						columnNumber: 11
					}, this), " Create note"]
				}, void 0, true, {
					fileName: _jsxFileName$16,
					lineNumber: 167,
					columnNumber: 9
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$16,
				lineNumber: 159,
				columnNumber: 7
			}, this),
			kbFiles.length > 0 && onToggleKbSource && /* @__PURE__ */ (void 0)("div", {
				className: "rounded-lg border border-sidebar-border bg-card/30",
				children: [/* @__PURE__ */ (void 0)("button", {
					type: "button",
					onClick: () => setShowKbPicker((v) => !v),
					className: "flex w-full items-center justify-between px-2.5 py-1.5 text-left text-xs font-medium text-sidebar-accent-foreground hover:bg-sidebar-accent/40",
					children: [/* @__PURE__ */ (void 0)("span", {
						className: "flex items-center gap-1.5",
						children: [/* @__PURE__ */ (void 0)(FolderOpen, { className: "h-3.5 w-3.5 text-primary" }, void 0, false, {
							fileName: _jsxFileName$16,
							lineNumber: 185,
							columnNumber: 15
						}, this), /* @__PURE__ */ (void 0)("span", { children: "Link from Knowledge Base" }, void 0, false, {
							fileName: _jsxFileName$16,
							lineNumber: 186,
							columnNumber: 15
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$16,
						lineNumber: 184,
						columnNumber: 13
					}, this), /* @__PURE__ */ (void 0)("span", {
						className: "text-[11px] tabular-nums text-muted-foreground",
						children: [
							linkedKbIds.size,
							"/",
							kbFiles.length
						]
					}, void 0, true, {
						fileName: _jsxFileName$16,
						lineNumber: 188,
						columnNumber: 13
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$16,
					lineNumber: 179,
					columnNumber: 11
				}, this), showKbPicker && /* @__PURE__ */ (void 0)("div", {
					className: "max-h-40 space-y-1 overflow-y-auto border-t border-sidebar-border p-2",
					children: kbFiles.map((file) => {
						return /* @__PURE__ */ (void 0)("div", {
							className: "flex items-center justify-between gap-2 rounded px-1.5 py-1 text-xs hover:bg-sidebar-accent/50",
							children: [/* @__PURE__ */ (void 0)("button", {
								type: "button",
								onClick: () => onToggleKbSource(file.id),
								className: "flex min-w-0 flex-1 items-center gap-2 text-left",
								children: [linkedKbIds.has(file.id) ? /* @__PURE__ */ (void 0)(SquareCheckBig, { className: "h-3.5 w-3.5 shrink-0 text-primary" }, void 0, false, {
									fileName: _jsxFileName$16,
									lineNumber: 208,
									columnNumber: 25
								}, this) : /* @__PURE__ */ (void 0)(Square, { className: "h-3.5 w-3.5 shrink-0 text-muted-foreground" }, void 0, false, {
									fileName: _jsxFileName$16,
									lineNumber: 210,
									columnNumber: 25
								}, this), /* @__PURE__ */ (void 0)("span", {
									className: "truncate",
									children: file.name
								}, void 0, false, {
									fileName: _jsxFileName$16,
									lineNumber: 212,
									columnNumber: 23
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$16,
								lineNumber: 202,
								columnNumber: 21
							}, this), onOpenInViewer && /* @__PURE__ */ (void 0)("button", {
								type: "button",
								onClick: () => onOpenInViewer(file.id),
								className: "shrink-0 text-[10px] text-muted-foreground hover:text-primary",
								title: "Open in Document Viewer",
								children: "View"
							}, void 0, false, {
								fileName: _jsxFileName$16,
								lineNumber: 215,
								columnNumber: 23
							}, this)]
						}, file.id, true, {
							fileName: _jsxFileName$16,
							lineNumber: 198,
							columnNumber: 19
						}, this);
					})
				}, void 0, false, {
					fileName: _jsxFileName$16,
					lineNumber: 194,
					columnNumber: 13
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$16,
				lineNumber: 178,
				columnNumber: 9
			}, this),
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				className: "space-y-2 rounded-xl border border-sidebar-border bg-card/40 p-2.5",
				children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "flex items-center gap-2 rounded-md border border-sidebar-border bg-background/50 px-2.5 py-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Globe, { className: "h-3.5 w-3.5 shrink-0 text-muted-foreground" }, void 0, false, {
						fileName: _jsxFileName$16,
						lineNumber: 235,
						columnNumber: 11
					}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("input", {
						value: researchQuery,
						onChange: (e) => setResearchQuery(e.target.value),
						placeholder: "Search the web for new sources...",
						className: "w-full bg-transparent text-xs outline-none placeholder:text-muted-foreground"
					}, void 0, false, {
						fileName: _jsxFileName$16,
						lineNumber: 236,
						columnNumber: 11
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$16,
					lineNumber: 234,
					columnNumber: 9
				}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "flex flex-wrap items-center justify-between gap-1 text-[11px]",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "flex items-center gap-1",
						children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("select", {
							value: researchMode,
							onChange: (e) => setResearchMode(e.target.value),
							className: "rounded border border-sidebar-border bg-sidebar px-2 py-1 text-xs text-foreground outline-none",
							children: [
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("option", {
									value: "Web",
									children: "Web Search (Offline)"
								}, void 0, false, {
									fileName: _jsxFileName$16,
									lineNumber: 250,
									columnNumber: 15
								}, this),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("option", {
									value: "Fast Research",
									children: "Fast Research (Offline)"
								}, void 0, false, {
									fileName: _jsxFileName$16,
									lineNumber: 251,
									columnNumber: 15
								}, this),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("option", {
									value: "Deep Research",
									children: "Deep Research (Offline)"
								}, void 0, false, {
									fileName: _jsxFileName$16,
									lineNumber: 252,
									columnNumber: 15
								}, this),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("option", {
									value: "XRAG",
									children: "XRAG Knowledge (Disconnected)"
								}, void 0, false, {
									fileName: _jsxFileName$16,
									lineNumber: 253,
									columnNumber: 15
								}, this)
							]
						}, void 0, true, {
							fileName: _jsxFileName$16,
							lineNumber: 245,
							columnNumber: 13
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$16,
						lineNumber: 244,
						columnNumber: 11
					}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
						type: "button",
						onClick: () => {
							if (!researchQuery.trim()) return;
							onChangeSources([{
								id: Math.random().toString(36).slice(2, 8),
								title: `Web Research: ${researchQuery}`,
								kind: "link",
								content: `Research query "${researchQuery}" queued for ${researchMode}. External research service is currently disconnected.`,
								selected: true,
								category: "Web Search",
								updatedAt: Date.now()
							}, ...sources]);
							setResearchQuery("");
						},
						className: "flex items-center gap-1 rounded bg-secondary px-2.5 py-1 font-medium text-secondary-foreground hover:bg-secondary/80",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "Research" }, void 0, false, {
							fileName: _jsxFileName$16,
							lineNumber: 274,
							columnNumber: 13
						}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(ExternalLink, { className: "h-3 w-3" }, void 0, false, {
							fileName: _jsxFileName$16,
							lineNumber: 275,
							columnNumber: 13
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$16,
						lineNumber: 256,
						columnNumber: 11
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$16,
					lineNumber: 243,
					columnNumber: 9
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$16,
				lineNumber: 233,
				columnNumber: 7
			}, this),
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				className: "flex items-center justify-between px-1 pt-1 text-xs text-muted-foreground",
				children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "flex items-center gap-2 tabular-nums",
					children: [
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: [
							"Sources (",
							resolvedSources.length,
							")"
						] }, void 0, true, {
							fileName: _jsxFileName$16,
							lineNumber: 283,
							columnNumber: 11
						}, this),
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "·" }, void 0, false, {
							fileName: _jsxFileName$16,
							lineNumber: 284,
							columnNumber: 11
						}, this),
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
							className: "font-medium text-primary",
							children: [selectedCount, " selected for AI"]
						}, void 0, true, {
							fileName: _jsxFileName$16,
							lineNumber: 285,
							columnNumber: 11
						}, this)
					]
				}, void 0, true, {
					fileName: _jsxFileName$16,
					lineNumber: 282,
					columnNumber: 9
				}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
					type: "button",
					onClick: toggleAll,
					className: "flex items-center gap-1 text-xs font-medium hover:text-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "Select all" }, void 0, false, {
						fileName: _jsxFileName$16,
						lineNumber: 292,
						columnNumber: 11
					}, this), allSelected ? /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(SquareCheckBig, { className: "h-3.5 w-3.5 text-primary" }, void 0, false, {
						fileName: _jsxFileName$16,
						lineNumber: 294,
						columnNumber: 13
					}, this) : /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Square, { className: "h-3.5 w-3.5" }, void 0, false, {
						fileName: _jsxFileName$16,
						lineNumber: 296,
						columnNumber: 13
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$16,
					lineNumber: 287,
					columnNumber: 9
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$16,
				lineNumber: 281,
				columnNumber: 7
			}, this),
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				className: "px-1",
				children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("input", {
					value: search,
					onChange: (e) => setSearch(e.target.value),
					placeholder: "Filter sources...",
					className: "w-full rounded border border-sidebar-border bg-background/40 px-2.5 py-1 text-xs outline-none placeholder:text-muted-foreground"
				}, void 0, false, {
					fileName: _jsxFileName$16,
					lineNumber: 302,
					columnNumber: 9
				}, this)
			}, void 0, false, {
				fileName: _jsxFileName$16,
				lineNumber: 301,
				columnNumber: 7
			}, this),
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				className: "flex-1 space-y-1.5 overflow-y-auto",
				children: filtered.map((src) => /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					draggable: true,
					onDragStart: (e) => {
						if (src.kbFileId) {
							const payload = {
								source: "kb-file",
								fileId: src.kbFileId
							};
							e.dataTransfer.effectAllowed = "copy";
							e.dataTransfer.setData("application/x-sn-kb", JSON.stringify(payload));
							e.dataTransfer.setData("text/plain", src.title);
							setActiveDrag(payload);
						} else {
							const payload = {
								source: "bay",
								blockType: "text"
							};
							e.dataTransfer.effectAllowed = "copy";
							e.dataTransfer.setData("application/x-sn-component", JSON.stringify(payload));
							e.dataTransfer.setData("text/plain", src.title);
							setActiveDrag(payload);
						}
					},
					onDragEnd: () => setActiveDrag(null),
					onClick: () => onPreviewSource(src),
					className: "group flex cursor-grab items-center justify-between rounded-lg border border-sidebar-border bg-card/30 p-2.5 transition-colors hover:border-ring/50 hover:bg-sidebar-accent active:cursor-grabbing",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "flex min-w-0 flex-1 items-center gap-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
							className: "shrink-0 text-base",
							children: src.kind === "pdf" ? "📕" : src.kind === "markdown" ? "📝" : src.kind === "youtube" ? "▶️" : src.kind === "image" ? "🖼️" : "📄"
						}, void 0, false, {
							fileName: _jsxFileName$16,
							lineNumber: 342,
							columnNumber: 15
						}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "min-w-0 flex-1",
							children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
								className: "truncate text-xs font-medium text-sidebar-accent-foreground",
								children: src.title
							}, void 0, false, {
								fileName: _jsxFileName$16,
								lineNumber: 354,
								columnNumber: 17
							}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
								className: "truncate text-[10px] text-muted-foreground",
								children: [
									src.kbFileId ? "KB Link" : src.category,
									" · ",
									src.kind.toUpperCase()
								]
							}, void 0, true, {
								fileName: _jsxFileName$16,
								lineNumber: 357,
								columnNumber: 17
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$16,
							lineNumber: 353,
							columnNumber: 15
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$16,
						lineNumber: 341,
						columnNumber: 13
					}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "flex shrink-0 items-center gap-1",
						children: [
							src.kbFileId && onOpenInViewer && /* @__PURE__ */ (void 0)("button", {
								type: "button",
								onClick: (e) => {
									e.stopPropagation();
									onOpenInViewer(src.kbFileId);
								},
								className: "rounded p-1 text-muted-foreground opacity-0 hover:text-primary group-hover:opacity-100",
								title: "Open in Document Viewer",
								children: /* @__PURE__ */ (void 0)(BookOpen, { className: "h-3 w-3" }, void 0, false, {
									fileName: _jsxFileName$16,
									lineNumber: 374,
									columnNumber: 19
								}, this)
							}, void 0, false, {
								fileName: _jsxFileName$16,
								lineNumber: 365,
								columnNumber: 17
							}, this),
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
								type: "button",
								onClick: (e) => deleteSource(src.id, e),
								className: "rounded p-1 text-muted-foreground opacity-0 hover:text-destructive group-hover:opacity-100",
								title: "Remove source",
								children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Trash2, { className: "h-3 w-3" }, void 0, false, {
									fileName: _jsxFileName$16,
									lineNumber: 383,
									columnNumber: 17
								}, this)
							}, void 0, false, {
								fileName: _jsxFileName$16,
								lineNumber: 377,
								columnNumber: 15
							}, this),
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
								onClick: (e) => {
									e.stopPropagation();
									toggleOne(src.id);
								},
								className: "cursor-pointer p-1 text-primary",
								children: src.selected ? /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(SquareCheckBig, { className: "h-4 w-4" }, void 0, false, {
									fileName: _jsxFileName$16,
									lineNumber: 393,
									columnNumber: 19
								}, this) : /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Square, { className: "h-4 w-4 text-muted-foreground" }, void 0, false, {
									fileName: _jsxFileName$16,
									lineNumber: 395,
									columnNumber: 19
								}, this)
							}, void 0, false, {
								fileName: _jsxFileName$16,
								lineNumber: 385,
								columnNumber: 15
							}, this)
						]
					}, void 0, true, {
						fileName: _jsxFileName$16,
						lineNumber: 363,
						columnNumber: 13
					}, this)]
				}, src.id, true, {
					fileName: _jsxFileName$16,
					lineNumber: 313,
					columnNumber: 11
				}, this))
			}, void 0, false, {
				fileName: _jsxFileName$16,
				lineNumber: 311,
				columnNumber: 7
			}, this),
			addModal && /* @__PURE__ */ (void 0)("div", {
				className: "absolute inset-0 z-50 flex items-center justify-center bg-background/80 p-4 backdrop-blur-sm",
				children: /* @__PURE__ */ (void 0)("form", {
					onSubmit: handleCreateSource,
					className: "w-full max-w-sm rounded-xl border border-border bg-card p-4 space-y-3 shadow-2xl",
					children: [
						/* @__PURE__ */ (void 0)("div", {
							className: "flex items-center justify-between border-b border-border pb-2",
							children: [/* @__PURE__ */ (void 0)("span", {
								className: "text-sm font-bold text-foreground",
								children: "Add New Source"
							}, void 0, false, {
								fileName: _jsxFileName$16,
								lineNumber: 411,
								columnNumber: 15
							}, this), /* @__PURE__ */ (void 0)("button", {
								type: "button",
								onClick: () => setAddModal(false),
								className: "text-muted-foreground hover:text-foreground",
								children: /* @__PURE__ */ (void 0)(X, { className: "h-4 w-4" }, void 0, false, {
									fileName: _jsxFileName$16,
									lineNumber: 417,
									columnNumber: 17
								}, this)
							}, void 0, false, {
								fileName: _jsxFileName$16,
								lineNumber: 412,
								columnNumber: 15
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$16,
							lineNumber: 410,
							columnNumber: 13
						}, this),
						/* @__PURE__ */ (void 0)("div", {
							className: "space-y-1 text-xs",
							children: [/* @__PURE__ */ (void 0)("label", {
								className: "text-muted-foreground",
								children: "Title"
							}, void 0, false, {
								fileName: _jsxFileName$16,
								lineNumber: 422,
								columnNumber: 15
							}, this), /* @__PURE__ */ (void 0)("input", {
								value: newTitle,
								onChange: (e) => setNewTitle(e.target.value),
								placeholder: "Source title or filename...",
								className: "w-full rounded border border-input bg-background px-2.5 py-1.5 text-foreground outline-none focus:border-ring",
								required: true
							}, void 0, false, {
								fileName: _jsxFileName$16,
								lineNumber: 423,
								columnNumber: 15
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$16,
							lineNumber: 421,
							columnNumber: 13
						}, this),
						/* @__PURE__ */ (void 0)("div", {
							className: "grid grid-cols-2 gap-2 text-xs",
							children: [/* @__PURE__ */ (void 0)("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (void 0)("label", {
									className: "text-muted-foreground",
									children: "Type"
								}, void 0, false, {
									fileName: _jsxFileName$16,
									lineNumber: 434,
									columnNumber: 17
								}, this), /* @__PURE__ */ (void 0)("select", {
									value: newKind,
									onChange: (e) => setNewKind(e.target.value),
									className: "w-full rounded border border-input bg-background px-2 py-1.5 text-foreground outline-none",
									children: [
										/* @__PURE__ */ (void 0)("option", {
											value: "pdf",
											children: "PDF Document"
										}, void 0, false, {
											fileName: _jsxFileName$16,
											lineNumber: 440,
											columnNumber: 19
										}, this),
										/* @__PURE__ */ (void 0)("option", {
											value: "word",
											children: "Word Document"
										}, void 0, false, {
											fileName: _jsxFileName$16,
											lineNumber: 441,
											columnNumber: 19
										}, this),
										/* @__PURE__ */ (void 0)("option", {
											value: "markdown",
											children: "Markdown"
										}, void 0, false, {
											fileName: _jsxFileName$16,
											lineNumber: 442,
											columnNumber: 19
										}, this),
										/* @__PURE__ */ (void 0)("option", {
											value: "text",
											children: "Text File"
										}, void 0, false, {
											fileName: _jsxFileName$16,
											lineNumber: 443,
											columnNumber: 19
										}, this),
										/* @__PURE__ */ (void 0)("option", {
											value: "image",
											children: "Image Asset"
										}, void 0, false, {
											fileName: _jsxFileName$16,
											lineNumber: 444,
											columnNumber: 19
										}, this),
										/* @__PURE__ */ (void 0)("option", {
											value: "link",
											children: "Website Link"
										}, void 0, false, {
											fileName: _jsxFileName$16,
											lineNumber: 445,
											columnNumber: 19
										}, this),
										/* @__PURE__ */ (void 0)("option", {
											value: "youtube",
											children: "YouTube Video"
										}, void 0, false, {
											fileName: _jsxFileName$16,
											lineNumber: 446,
											columnNumber: 19
										}, this),
										/* @__PURE__ */ (void 0)("option", {
											value: "note",
											children: "Personal Note"
										}, void 0, false, {
											fileName: _jsxFileName$16,
											lineNumber: 447,
											columnNumber: 19
										}, this)
									]
								}, void 0, true, {
									fileName: _jsxFileName$16,
									lineNumber: 435,
									columnNumber: 17
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$16,
								lineNumber: 433,
								columnNumber: 15
							}, this), /* @__PURE__ */ (void 0)("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (void 0)("label", {
									className: "text-muted-foreground",
									children: "Category"
								}, void 0, false, {
									fileName: _jsxFileName$16,
									lineNumber: 451,
									columnNumber: 17
								}, this), /* @__PURE__ */ (void 0)("input", {
									value: newCategory,
									onChange: (e) => setNewCategory(e.target.value),
									placeholder: "Category...",
									className: "w-full rounded border border-input bg-background px-2.5 py-1.5 text-foreground outline-none"
								}, void 0, false, {
									fileName: _jsxFileName$16,
									lineNumber: 452,
									columnNumber: 17
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$16,
								lineNumber: 450,
								columnNumber: 15
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$16,
							lineNumber: 432,
							columnNumber: 13
						}, this),
						/* @__PURE__ */ (void 0)("div", {
							className: "space-y-1 text-xs",
							children: [/* @__PURE__ */ (void 0)("label", {
								className: "text-muted-foreground",
								children: "Content / Notes / Excerpt"
							}, void 0, false, {
								fileName: _jsxFileName$16,
								lineNumber: 462,
								columnNumber: 15
							}, this), /* @__PURE__ */ (void 0)("textarea", {
								value: newContent,
								onChange: (e) => setNewContent(e.target.value),
								rows: 4,
								placeholder: "Paste source text, summary, or link notes...",
								className: "w-full resize-none rounded border border-input bg-background p-2 text-foreground outline-none focus:border-ring"
							}, void 0, false, {
								fileName: _jsxFileName$16,
								lineNumber: 463,
								columnNumber: 15
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$16,
							lineNumber: 461,
							columnNumber: 13
						}, this),
						/* @__PURE__ */ (void 0)("div", {
							className: "flex justify-end gap-2 pt-2",
							children: [/* @__PURE__ */ (void 0)("button", {
								type: "button",
								onClick: () => setAddModal(false),
								className: "rounded px-3 py-1.5 text-xs text-muted-foreground hover:bg-accent",
								children: "Cancel"
							}, void 0, false, {
								fileName: _jsxFileName$16,
								lineNumber: 473,
								columnNumber: 15
							}, this), /* @__PURE__ */ (void 0)("button", {
								type: "submit",
								className: "rounded bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90",
								children: "Add Source"
							}, void 0, false, {
								fileName: _jsxFileName$16,
								lineNumber: 480,
								columnNumber: 15
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$16,
							lineNumber: 472,
							columnNumber: 13
						}, this)
					]
				}, void 0, true, {
					fileName: _jsxFileName$16,
					lineNumber: 406,
					columnNumber: 11
				}, this)
			}, void 0, false, {
				fileName: _jsxFileName$16,
				lineNumber: 405,
				columnNumber: 9
			}, this)
		]
	}, void 0, true, {
		fileName: _jsxFileName$16,
		lineNumber: 132,
		columnNumber: 5
	}, this);
}
var _jsxFileName$15 = "/app/applet/src/components/ArtifactCreationDialog.tsx";
function ArtifactCreationDialog({ tool, onClose, sources, onCreate }) {
	const [title, setTitle] = (0, import_react.useState)(tool ? `${tool.label} — Study Guide` : "");
	const [topic, setTopic] = (0, import_react.useState)("");
	const [objectives, setObjectives] = (0, import_react.useState)("Focus on key definitions, core equations, and summary takeaways.");
	const [selectedSourceIds, setSelectedSourceIds] = (0, import_react.useState)(sources.filter((s) => s.selected).map((s) => s.id));
	if (!tool) return null;
	const handleSubmit = (e) => {
		e.preventDefault();
		if (!title.trim()) return;
		onCreate({
			id: Math.random().toString(36).slice(2, 8),
			title: title.trim(),
			kind: tool.kind,
			sourceCount: selectedSourceIds.length,
			createdAt: Date.now(),
			status: "Ready",
			content: `Generated ${tool.label} based on topic "${topic || title}" using ${selectedSourceIds.length} sources.\n\nLearning Objectives:\n${objectives}\n\nKey Insights & Summarized Notes:\n- Core theorems verified.\n- Practice questions compiled.\n- References mapped successfully.`
		});
		onClose();
	};
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4 backdrop-blur-sm",
		children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("form", {
			onSubmit: handleSubmit,
			className: "w-full max-w-md rounded-2xl border border-border bg-card p-6 space-y-4 shadow-2xl",
			children: [
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "flex items-center justify-between border-b border-border pb-3",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "flex items-center gap-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "flex h-8 w-8 items-center justify-center rounded-lg text-white",
							style: { backgroundColor: tool.color },
							children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(tool.icon, { className: "h-4 w-4" }, void 0, false, {
								fileName: _jsxFileName$15,
								lineNumber: 80,
								columnNumber: 15
							}, this)
						}, void 0, false, {
							fileName: _jsxFileName$15,
							lineNumber: 76,
							columnNumber: 13
						}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("h2", {
							className: "text-sm font-bold text-foreground",
							children: ["Create ", tool.label]
						}, void 0, true, {
							fileName: _jsxFileName$15,
							lineNumber: 82,
							columnNumber: 13
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$15,
						lineNumber: 75,
						columnNumber: 11
					}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
						type: "button",
						onClick: onClose,
						className: "rounded p-1 text-muted-foreground hover:bg-accent hover:text-foreground",
						children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(X, { className: "h-4 w-4" }, void 0, false, {
							fileName: _jsxFileName$15,
							lineNumber: 89,
							columnNumber: 13
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$15,
						lineNumber: 84,
						columnNumber: 11
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$15,
					lineNumber: 74,
					columnNumber: 9
				}, this),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "space-y-1 text-xs",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("label", {
						className: "text-muted-foreground",
						children: "Artifact Title"
					}, void 0, false, {
						fileName: _jsxFileName$15,
						lineNumber: 94,
						columnNumber: 11
					}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("input", {
						value: title,
						onChange: (e) => setTitle(e.target.value),
						placeholder: "Title...",
						className: "w-full rounded border border-input bg-background px-3 py-2 text-foreground outline-none focus:border-ring",
						required: true
					}, void 0, false, {
						fileName: _jsxFileName$15,
						lineNumber: 95,
						columnNumber: 11
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$15,
					lineNumber: 93,
					columnNumber: 9
				}, this),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "space-y-1 text-xs",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("label", {
						className: "text-muted-foreground",
						children: "Specific Topic or Focus"
					}, void 0, false, {
						fileName: _jsxFileName$15,
						lineNumber: 105,
						columnNumber: 11
					}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("input", {
						value: topic,
						onChange: (e) => setTopic(e.target.value),
						placeholder: "e.g. Chapter 4 orbital mechanics & resonance...",
						className: "w-full rounded border border-input bg-background px-3 py-2 text-foreground outline-none focus:border-ring"
					}, void 0, false, {
						fileName: _jsxFileName$15,
						lineNumber: 106,
						columnNumber: 11
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$15,
					lineNumber: 104,
					columnNumber: 9
				}, this),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "space-y-1 text-xs",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("label", {
						className: "text-muted-foreground",
						children: "Learning Objectives / Prompt"
					}, void 0, false, {
						fileName: _jsxFileName$15,
						lineNumber: 115,
						columnNumber: 11
					}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("textarea", {
						value: objectives,
						onChange: (e) => setObjectives(e.target.value),
						rows: 3,
						className: "w-full resize-none rounded border border-input bg-background p-2.5 text-foreground outline-none focus:border-ring"
					}, void 0, false, {
						fileName: _jsxFileName$15,
						lineNumber: 116,
						columnNumber: 11
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$15,
					lineNumber: 114,
					columnNumber: 9
				}, this),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "space-y-1.5 text-xs",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("label", {
						className: "text-muted-foreground",
						children: [
							"Source Material (",
							selectedSourceIds.length,
							" selected)"
						]
					}, void 0, true, {
						fileName: _jsxFileName$15,
						lineNumber: 125,
						columnNumber: 11
					}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "max-h-32 overflow-y-auto rounded border border-border bg-background/50 p-2 space-y-1",
						children: sources.map((s) => /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("label", {
							className: "flex items-center gap-2 text-xs text-foreground",
							children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("input", {
								type: "checkbox",
								checked: selectedSourceIds.includes(s.id),
								onChange: (e) => {
									if (e.target.checked) setSelectedSourceIds([...selectedSourceIds, s.id]);
									else setSelectedSourceIds(selectedSourceIds.filter((id) => id !== s.id));
								},
								className: "h-3.5 w-3.5 accent-primary"
							}, void 0, false, {
								fileName: _jsxFileName$15,
								lineNumber: 131,
								columnNumber: 17
							}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
								className: "truncate",
								children: s.title
							}, void 0, false, {
								fileName: _jsxFileName$15,
								lineNumber: 143,
								columnNumber: 17
							}, this)]
						}, s.id, true, {
							fileName: _jsxFileName$15,
							lineNumber: 130,
							columnNumber: 15
						}, this))
					}, void 0, false, {
						fileName: _jsxFileName$15,
						lineNumber: 128,
						columnNumber: 11
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$15,
					lineNumber: 124,
					columnNumber: 9
				}, this),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "flex justify-end gap-2 pt-2",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
						type: "button",
						onClick: onClose,
						className: "rounded px-3 py-1.5 text-xs text-muted-foreground hover:bg-accent",
						children: "Cancel"
					}, void 0, false, {
						fileName: _jsxFileName$15,
						lineNumber: 150,
						columnNumber: 11
					}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
						type: "submit",
						className: "flex items-center gap-1.5 rounded bg-primary px-4 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Sparkles, { className: "h-3.5 w-3.5" }, void 0, false, {
							fileName: _jsxFileName$15,
							lineNumber: 161,
							columnNumber: 13
						}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "Generate Artifact" }, void 0, false, {
							fileName: _jsxFileName$15,
							lineNumber: 162,
							columnNumber: 13
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$15,
						lineNumber: 157,
						columnNumber: 11
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$15,
					lineNumber: 149,
					columnNumber: 9
				}, this)
			]
		}, void 0, true, {
			fileName: _jsxFileName$15,
			lineNumber: 70,
			columnNumber: 7
		}, this)
	}, void 0, false, {
		fileName: _jsxFileName$15,
		lineNumber: 69,
		columnNumber: 5
	}, this);
}
var _jsxFileName$14 = "/app/applet/src/components/StudioTab.tsx";
var STUDIO_TOOLS = [
	{
		id: "audio",
		label: "Audio Overview",
		kind: "audio",
		icon: Play,
		color: "#8b5cf6"
	},
	{
		id: "video",
		label: "Video Overview",
		kind: "video",
		icon: Play,
		color: "#ec4899"
	},
	{
		id: "slides",
		label: "Slide Deck",
		kind: "slides",
		icon: Presentation,
		color: "#3b82f6"
	},
	{
		id: "mindmap",
		label: "Mind Map",
		kind: "mindmap",
		icon: GitBranch,
		color: "#10b981"
	},
	{
		id: "reports",
		label: "Reports",
		kind: "report",
		icon: FileText,
		color: "#f59e0b"
	},
	{
		id: "flashcards",
		label: "Flashcards",
		kind: "flashcards",
		icon: CircleQuestionMark,
		color: "#6366f1"
	},
	{
		id: "quiz",
		label: "Quiz",
		kind: "quiz",
		icon: Sparkles,
		color: "#ef4444"
	},
	{
		id: "infographic",
		label: "Infographic",
		kind: "infographic",
		icon: ChartNoAxesColumn,
		color: "#14b8a6"
	},
	{
		id: "charts",
		label: "Charts",
		kind: "chart",
		icon: FileSpreadsheet,
		color: "#06b6d4"
	},
	{
		id: "diagrams",
		label: "Diagrams",
		kind: "diagram",
		icon: GitBranch,
		color: "#84cc16"
	},
	{
		id: "equations",
		label: "Equations",
		kind: "equation",
		icon: Sigma,
		color: "#f97316"
	},
	{
		id: "simulations",
		label: "Simulations",
		kind: "simulation",
		icon: Atom,
		color: "#a855f7"
	}
];
function StudioTab({ artifacts, onChangeArtifacts, sources, columns, onInsertArtifact }) {
	const [activeTool, setActiveTool] = (0, import_react.useState)(null);
	const [previewArtifact, setPreviewArtifact] = (0, import_react.useState)(null);
	const [targetColId, setTargetColId] = (0, import_react.useState)(columns[0]?.id ?? "");
	const [copied, setCopied] = (0, import_react.useState)(false);
	const handleDelete = (id, e) => {
		e.stopPropagation();
		onChangeArtifacts(artifacts.filter((a) => a.id !== id));
	};
	const handleDuplicate = (art, e) => {
		e.stopPropagation();
		onChangeArtifacts([{
			...art,
			id: Math.random().toString(36).slice(2, 8),
			title: `${art.title} (Copy)`,
			createdAt: Date.now()
		}, ...artifacts]);
	};
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
		className: "flex h-full flex-col p-3 space-y-4 overflow-y-auto text-sidebar-foreground",
		children: [
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", { children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
				className: "mb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider",
				children: "Studio Tools"
			}, void 0, false, {
				fileName: _jsxFileName$14,
				lineNumber: 92,
				columnNumber: 9
			}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				className: "grid grid-cols-2 gap-2",
				children: STUDIO_TOOLS.map((tool) => {
					const Icon = tool.icon;
					return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
						type: "button",
						onClick: () => setActiveTool(tool),
						className: "group flex items-center gap-2.5 rounded-xl border border-sidebar-border bg-card/40 p-2.5 text-left transition-all hover:border-ring/50 hover:bg-sidebar-accent",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-white shadow-sm",
							style: { backgroundColor: tool.color },
							children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Icon, { className: "h-3.5 w-3.5" }, void 0, false, {
								fileName: _jsxFileName$14,
								lineNumber: 109,
								columnNumber: 19
							}, this)
						}, void 0, false, {
							fileName: _jsxFileName$14,
							lineNumber: 105,
							columnNumber: 17
						}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
							className: "truncate text-xs font-medium text-sidebar-accent-foreground",
							children: tool.label
						}, void 0, false, {
							fileName: _jsxFileName$14,
							lineNumber: 111,
							columnNumber: 17
						}, this)]
					}, tool.id, true, {
						fileName: _jsxFileName$14,
						lineNumber: 99,
						columnNumber: 15
					}, this);
				})
			}, void 0, false, {
				fileName: _jsxFileName$14,
				lineNumber: 95,
				columnNumber: 9
			}, this)] }, void 0, true, {
				fileName: _jsxFileName$14,
				lineNumber: 91,
				columnNumber: 7
			}, this),
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				className: "border-t border-sidebar-border pt-3",
				children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "flex items-center justify-between mb-2",
					children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
						className: "text-xs font-semibold text-muted-foreground uppercase tracking-wider",
						children: [
							"Created Artifacts (",
							artifacts.length,
							")"
						]
					}, void 0, true, {
						fileName: _jsxFileName$14,
						lineNumber: 122,
						columnNumber: 11
					}, this)
				}, void 0, false, {
					fileName: _jsxFileName$14,
					lineNumber: 121,
					columnNumber: 9
				}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "space-y-2",
					children: artifacts.map((art) => /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						draggable: true,
						onDragStart: (e) => {
							const payload = {
								source: "bay",
								blockType: "text"
							};
							e.dataTransfer.setData("application/x-sn-component", JSON.stringify(payload));
							e.dataTransfer.setData("text/plain", art.title);
							setActiveDrag(payload);
						},
						onDragEnd: () => setActiveDrag(null),
						onClick: () => setPreviewArtifact(art),
						className: "group flex cursor-grab items-center justify-between rounded-xl border border-sidebar-border bg-card/30 p-3 transition-colors hover:border-ring/50 hover:bg-sidebar-accent active:cursor-grabbing",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "flex min-w-0 flex-1 items-center gap-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
								className: "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/20 text-primary",
								children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Sparkles, { className: "h-3.5 w-3.5" }, void 0, false, {
									fileName: _jsxFileName$14,
									lineNumber: 147,
									columnNumber: 19
								}, this)
							}, void 0, false, {
								fileName: _jsxFileName$14,
								lineNumber: 146,
								columnNumber: 17
							}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
								className: "min-w-0 flex-1",
								children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
									className: "truncate text-xs font-medium text-sidebar-accent-foreground",
									children: art.title
								}, void 0, false, {
									fileName: _jsxFileName$14,
									lineNumber: 150,
									columnNumber: 19
								}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
									className: "truncate text-[10px] text-muted-foreground",
									children: [
										art.kind.toUpperCase(),
										" · ",
										art.sourceCount,
										" sources · ",
										art.status
									]
								}, void 0, true, {
									fileName: _jsxFileName$14,
									lineNumber: 153,
									columnNumber: 19
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$14,
								lineNumber: 149,
								columnNumber: 17
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$14,
							lineNumber: 145,
							columnNumber: 15
						}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100",
							children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
								type: "button",
								onClick: (e) => handleDuplicate(art, e),
								className: "rounded p-1 text-muted-foreground hover:text-foreground",
								title: "Duplicate",
								children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Copy, { className: "h-3 w-3" }, void 0, false, {
									fileName: _jsxFileName$14,
									lineNumber: 166,
									columnNumber: 19
								}, this)
							}, void 0, false, {
								fileName: _jsxFileName$14,
								lineNumber: 160,
								columnNumber: 17
							}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
								type: "button",
								onClick: (e) => handleDelete(art.id, e),
								className: "rounded p-1 text-muted-foreground hover:text-destructive",
								title: "Delete",
								children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Trash2, { className: "h-3 w-3" }, void 0, false, {
									fileName: _jsxFileName$14,
									lineNumber: 174,
									columnNumber: 19
								}, this)
							}, void 0, false, {
								fileName: _jsxFileName$14,
								lineNumber: 168,
								columnNumber: 17
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$14,
							lineNumber: 159,
							columnNumber: 15
						}, this)]
					}, art.id, true, {
						fileName: _jsxFileName$14,
						lineNumber: 129,
						columnNumber: 13
					}, this))
				}, void 0, false, {
					fileName: _jsxFileName$14,
					lineNumber: 127,
					columnNumber: 9
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$14,
				lineNumber: 120,
				columnNumber: 7
			}, this),
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(ArtifactCreationDialog, {
				tool: activeTool,
				onClose: () => setActiveTool(null),
				sources,
				onCreate: (art) => onChangeArtifacts([art, ...artifacts])
			}, void 0, false, {
				fileName: _jsxFileName$14,
				lineNumber: 183,
				columnNumber: 7
			}, this),
			previewArtifact && /* @__PURE__ */ (void 0)("div", {
				className: "fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4 backdrop-blur-sm",
				children: /* @__PURE__ */ (void 0)("div", {
					className: "w-full max-w-lg rounded-2xl border border-border bg-card p-6 space-y-4 shadow-2xl",
					children: [
						/* @__PURE__ */ (void 0)("div", {
							className: "flex items-start justify-between border-b border-border pb-3",
							children: [/* @__PURE__ */ (void 0)("div", { children: [/* @__PURE__ */ (void 0)("h2", {
								className: "text-base font-bold text-foreground",
								children: previewArtifact.title
							}, void 0, false, {
								fileName: _jsxFileName$14,
								lineNumber: 196,
								columnNumber: 17
							}, this), /* @__PURE__ */ (void 0)("p", {
								className: "mt-0.5 text-xs text-muted-foreground",
								children: [
									"Type: ",
									previewArtifact.kind.toUpperCase(),
									" · ",
									previewArtifact.sourceCount,
									" sources linked"
								]
							}, void 0, true, {
								fileName: _jsxFileName$14,
								lineNumber: 197,
								columnNumber: 17
							}, this)] }, void 0, true, {
								fileName: _jsxFileName$14,
								lineNumber: 195,
								columnNumber: 15
							}, this), /* @__PURE__ */ (void 0)("button", {
								type: "button",
								onClick: () => setPreviewArtifact(null),
								className: "rounded p-1 text-muted-foreground hover:bg-accent hover:text-foreground",
								children: /* @__PURE__ */ (void 0)(X, { className: "h-4 w-4" }, void 0, false, {
									fileName: _jsxFileName$14,
									lineNumber: 207,
									columnNumber: 17
								}, this)
							}, void 0, false, {
								fileName: _jsxFileName$14,
								lineNumber: 202,
								columnNumber: 15
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$14,
							lineNumber: 194,
							columnNumber: 13
						}, this),
						/* @__PURE__ */ (void 0)("div", {
							className: "max-h-72 overflow-y-auto rounded-lg border border-border bg-background/60 p-3 text-xs leading-relaxed text-foreground whitespace-pre-wrap",
							children: previewArtifact.content
						}, void 0, false, {
							fileName: _jsxFileName$14,
							lineNumber: 211,
							columnNumber: 13
						}, this),
						/* @__PURE__ */ (void 0)("div", {
							className: "flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs",
							children: [/* @__PURE__ */ (void 0)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (void 0)("span", {
									className: "text-muted-foreground",
									children: "Insert into:"
								}, void 0, false, {
									fileName: _jsxFileName$14,
									lineNumber: 217,
									columnNumber: 17
								}, this), /* @__PURE__ */ (void 0)("select", {
									value: targetColId,
									onChange: (e) => setTargetColId(e.target.value),
									className: "rounded border border-input bg-background px-2.5 py-1 text-xs text-foreground outline-none",
									children: columns.map((col) => /* @__PURE__ */ (void 0)("option", {
										value: col.id,
										children: col.title
									}, col.id, false, {
										fileName: _jsxFileName$14,
										lineNumber: 224,
										columnNumber: 21
									}, this))
								}, void 0, false, {
									fileName: _jsxFileName$14,
									lineNumber: 218,
									columnNumber: 17
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$14,
								lineNumber: 216,
								columnNumber: 15
							}, this), /* @__PURE__ */ (void 0)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (void 0)("button", {
									type: "button",
									onClick: () => {
										navigator.clipboard.writeText(previewArtifact.content);
										setCopied(true);
										setTimeout(() => setCopied(false), 2e3);
									},
									className: "flex items-center gap-1 rounded border border-border px-3 py-1.5 hover:bg-accent",
									children: [copied ? /* @__PURE__ */ (void 0)(CircleCheck, { className: "h-3.5 w-3.5 text-green-400" }, void 0, false, {
										fileName: _jsxFileName$14,
										lineNumber: 242,
										columnNumber: 21
									}, this) : /* @__PURE__ */ (void 0)(Copy, { className: "h-3.5 w-3.5" }, void 0, false, {
										fileName: _jsxFileName$14,
										lineNumber: 244,
										columnNumber: 21
									}, this), /* @__PURE__ */ (void 0)("span", { children: copied ? "Copied" : "Copy" }, void 0, false, {
										fileName: _jsxFileName$14,
										lineNumber: 246,
										columnNumber: 19
									}, this)]
								}, void 0, true, {
									fileName: _jsxFileName$14,
									lineNumber: 232,
									columnNumber: 17
								}, this), /* @__PURE__ */ (void 0)("button", {
									type: "button",
									onClick: () => {
										if (targetColId) {
											onInsertArtifact(targetColId, "text", `[Studio Artifact: ${previewArtifact.title}]\n${previewArtifact.content}`);
											setPreviewArtifact(null);
										}
									},
									className: "flex items-center gap-1 rounded bg-primary px-3 py-1.5 font-medium text-primary-foreground hover:bg-primary/90",
									children: [/* @__PURE__ */ (void 0)(ArrowRight, { className: "h-3.5 w-3.5" }, void 0, false, {
										fileName: _jsxFileName$14,
										lineNumber: 263,
										columnNumber: 19
									}, this), /* @__PURE__ */ (void 0)("span", { children: "Insert into Notebook" }, void 0, false, {
										fileName: _jsxFileName$14,
										lineNumber: 264,
										columnNumber: 19
									}, this)]
								}, void 0, true, {
									fileName: _jsxFileName$14,
									lineNumber: 249,
									columnNumber: 17
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$14,
								lineNumber: 231,
								columnNumber: 15
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$14,
							lineNumber: 215,
							columnNumber: 13
						}, this)
					]
				}, void 0, true, {
					fileName: _jsxFileName$14,
					lineNumber: 193,
					columnNumber: 11
				}, this)
			}, void 0, false, {
				fileName: _jsxFileName$14,
				lineNumber: 192,
				columnNumber: 9
			}, this)
		]
	}, void 0, true, {
		fileName: _jsxFileName$14,
		lineNumber: 90,
		columnNumber: 5
	}, this);
}
var _jsxFileName$13 = "/app/applet/src/components/ComponentBay.tsx";
var BAY_ITEMS = [
	{
		id: "text",
		blockType: "text",
		label: "Text",
		hint: "Plain paragraph block",
		group: "Text & Structure",
		icon: Type
	},
	{
		id: "h1",
		blockType: "h1",
		label: "Heading 1",
		hint: "Large section heading",
		group: "Text & Structure",
		icon: Heading1
	},
	{
		id: "h2",
		blockType: "h2",
		label: "Heading 2",
		hint: "Medium subheading",
		group: "Text & Structure",
		icon: Heading2
	},
	{
		id: "h3",
		blockType: "h3",
		label: "Heading 3",
		hint: "Compact heading",
		group: "Text & Structure",
		icon: Heading3
	},
	{
		id: "table",
		blockType: "table",
		label: "Table",
		hint: "Editable rows & columns",
		group: "Data & STEM",
		icon: Table2
	},
	{
		id: "chart",
		blockType: "chart",
		label: "Chart",
		hint: "Bar, line, or area plot",
		group: "Data & STEM",
		icon: ChartColumn
	},
	{
		id: "diagram",
		blockType: "diagram",
		label: "Diagram",
		hint: "Node-and-edge visual flow",
		group: "Data & STEM",
		icon: GitBranch
	},
	{
		id: "equation",
		blockType: "equation",
		label: "Equation",
		hint: "Formatted math formula",
		group: "Data & STEM",
		icon: Sigma
	},
	{
		id: "image",
		blockType: "image",
		label: "Image",
		hint: "Upload or paste image URL",
		group: "Media & Interactive",
		icon: ImagePlus
	},
	{
		id: "video",
		blockType: "video",
		label: "Video",
		hint: "Embed or play lecture video",
		group: "Media & Interactive",
		icon: Film
	},
	{
		id: "html",
		blockType: "html",
		label: "HTML Container",
		hint: "Sandboxed HTML & CSS block",
		group: "Media & Interactive",
		icon: CodeXml
	},
	{
		id: "interactive",
		blockType: "interactive",
		label: "Interactive Placeholder",
		hint: "Lab, quiz, or simulation slot",
		group: "Media & Interactive",
		icon: Sparkles
	}
];
var GROUPS = [
	"Text & Structure",
	"Data & STEM",
	"Media & Interactive"
];
function ComponentBay({ open, width, onResizeWidth, onClose, onInsert, sources, onChangeSources, onAddNote, onPreviewSource, artifacts, onChangeArtifacts, columns, onInsertArtifact, kbFiles, onToggleKbSource, onOpenInViewer }) {
	const [activeTab, setActiveTab] = (0, import_react.useState)("studio");
	const [filter, setFilter] = (0, import_react.useState)("");
	const [insertFullWidth, setInsertFullWidth] = (0, import_react.useState)(false);
	const startResize = (e) => {
		e.preventDefault();
		const startX = e.clientX;
		const startW = width;
		const onMove = (ev) => {
			onResizeWidth(Math.round(Math.min(500, Math.max(260, startW + (startX - ev.clientX)))));
		};
		const onUp = () => {
			window.removeEventListener("pointermove", onMove);
			window.removeEventListener("pointerup", onUp);
		};
		window.addEventListener("pointermove", onMove);
		window.addEventListener("pointerup", onUp);
	};
	const filtered = BAY_ITEMS.filter((item) => {
		const q = filter.trim().toLowerCase();
		if (!q) return true;
		return item.label.toLowerCase().includes(q) || item.hint.toLowerCase().includes(q);
	});
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(import_jsx_dev_runtime.Fragment, { children: [open && /* @__PURE__ */ (void 0)("div", {
		onClick: onClose,
		className: "fixed inset-0 z-30 bg-background/60 md:hidden"
	}, void 0, false, {
		fileName: _jsxFileName$13,
		lineNumber: 200,
		columnNumber: 16
	}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("aside", {
		style: open ? { width: `${width}px` } : { width: "0px" },
		className: `fixed inset-y-0 right-0 z-40 flex shrink-0 flex-col bg-sidebar text-sidebar-foreground transition-[width] duration-150 md:static ${open ? "border-l border-sidebar-border" : "overflow-hidden border-l-0"}`,
		children: [
			open && /* @__PURE__ */ (void 0)("div", {
				role: "separator",
				"aria-orientation": "vertical",
				title: "Drag to resize sidebar",
				onPointerDown: startResize,
				className: "absolute inset-y-0 -left-1 z-20 hidden w-2 cursor-col-resize transition-colors hover:bg-primary/50 md:block"
			}, void 0, false, {
				fileName: _jsxFileName$13,
				lineNumber: 209,
				columnNumber: 11
			}, this),
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				className: "flex h-11 shrink-0 items-center justify-between border-b border-sidebar-border px-3",
				children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "flex items-center gap-0.5 bg-secondary/60 p-0.5 rounded-lg",
					children: [
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
							type: "button",
							onClick: () => setActiveTab("sources"),
							className: `rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${activeTab === "sources" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`,
							children: "Sources"
						}, void 0, false, {
							fileName: _jsxFileName$13,
							lineNumber: 221,
							columnNumber: 13
						}, this),
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
							type: "button",
							onClick: () => setActiveTab("studio"),
							className: `rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${activeTab === "studio" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`,
							children: "Studio"
						}, void 0, false, {
							fileName: _jsxFileName$13,
							lineNumber: 232,
							columnNumber: 13
						}, this),
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
							type: "button",
							onClick: () => setActiveTab("components"),
							className: `rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${activeTab === "components" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`,
							children: "Components"
						}, void 0, false, {
							fileName: _jsxFileName$13,
							lineNumber: 243,
							columnNumber: 13
						}, this)
					]
				}, void 0, true, {
					fileName: _jsxFileName$13,
					lineNumber: 220,
					columnNumber: 11
				}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
					type: "button",
					onClick: onClose,
					"aria-label": "Close sidebar",
					className: "rounded p-1 text-muted-foreground hover:bg-sidebar-accent hover:text-foreground",
					children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(PanelRightClose, { className: "h-4 w-4" }, void 0, false, {
						fileName: _jsxFileName$13,
						lineNumber: 262,
						columnNumber: 13
					}, this)
				}, void 0, false, {
					fileName: _jsxFileName$13,
					lineNumber: 256,
					columnNumber: 11
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$13,
				lineNumber: 219,
				columnNumber: 9
			}, this),
			activeTab === "sources" ? /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				className: "flex-1 overflow-hidden",
				children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(SourcesTab, {
					sources,
					onChangeSources,
					onAddNote,
					onPreviewSource,
					kbFiles,
					onToggleKbSource,
					onOpenInViewer
				}, void 0, false, {
					fileName: _jsxFileName$13,
					lineNumber: 269,
					columnNumber: 13
				}, this)
			}, void 0, false, {
				fileName: _jsxFileName$13,
				lineNumber: 268,
				columnNumber: 11
			}, this) : activeTab === "studio" ? /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				className: "flex-1 overflow-hidden",
				children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(StudioTab, {
					artifacts,
					onChangeArtifacts,
					sources,
					columns,
					onInsertArtifact
				}, void 0, false, {
					fileName: _jsxFileName$13,
					lineNumber: 281,
					columnNumber: 13
				}, this)
			}, void 0, false, {
				fileName: _jsxFileName$13,
				lineNumber: 280,
				columnNumber: 11
			}, this) : /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				className: "flex flex-1 flex-col overflow-hidden",
				children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "border-b border-sidebar-border p-2.5 space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "flex items-center gap-2 rounded-md border border-sidebar-border bg-background/40 px-2 py-1",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Search, { className: "h-3.5 w-3.5 text-muted-foreground" }, void 0, false, {
							fileName: _jsxFileName$13,
							lineNumber: 293,
							columnNumber: 17
						}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("input", {
							value: filter,
							onChange: (e) => setFilter(e.target.value),
							placeholder: "Filter components...",
							className: "w-full bg-transparent text-xs outline-none placeholder:text-muted-foreground"
						}, void 0, false, {
							fileName: _jsxFileName$13,
							lineNumber: 294,
							columnNumber: 17
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$13,
						lineNumber: 292,
						columnNumber: 15
					}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("label", {
						className: "flex cursor-pointer items-center justify-between px-1 text-[11px] text-muted-foreground",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "Insert across full width" }, void 0, false, {
							fileName: _jsxFileName$13,
							lineNumber: 302,
							columnNumber: 17
						}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("input", {
							type: "checkbox",
							checked: insertFullWidth,
							onChange: (e) => setInsertFullWidth(e.target.checked),
							className: "h-3.5 w-3.5 accent-primary"
						}, void 0, false, {
							fileName: _jsxFileName$13,
							lineNumber: 303,
							columnNumber: 17
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$13,
						lineNumber: 301,
						columnNumber: 15
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$13,
					lineNumber: 291,
					columnNumber: 13
				}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "flex-1 space-y-4 overflow-y-auto p-2.5",
					children: GROUPS.map((group) => {
						const items = filtered.filter((it) => it.group === group);
						if (!items.length) return null;
						return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", { children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
							className: "mb-1.5 px-1 text-[11px] font-medium text-muted-foreground",
							children: group
						}, void 0, false, {
							fileName: _jsxFileName$13,
							lineNumber: 318,
							columnNumber: 21
						}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "grid grid-cols-1 gap-1.5",
							children: items.map((item) => {
								const Icon = item.icon;
								return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
									draggable: true,
									onDragStart: (e) => {
										const payload = {
											source: "bay",
											blockType: item.blockType
										};
										e.dataTransfer.effectAllowed = "copy";
										e.dataTransfer.setData("application/x-sn-component", JSON.stringify(payload));
										e.dataTransfer.setData("text/plain", item.label);
										setActiveDrag(payload);
									},
									onDragEnd: () => setActiveDrag(null),
									onClick: () => onInsert(item.blockType, insertFullWidth),
									className: "group flex cursor-grab items-center gap-2.5 rounded-md border border-sidebar-border bg-background/30 px-2.5 py-2 text-left transition-colors hover:border-ring/50 hover:bg-sidebar-accent active:cursor-grabbing",
									children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
										className: "flex h-7 w-7 shrink-0 items-center justify-center rounded bg-secondary text-foreground/90 group-hover:bg-primary/20 group-hover:text-primary",
										children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Icon, { className: "h-3.5 w-3.5" }, void 0, false, {
											fileName: _jsxFileName$13,
											lineNumber: 346,
											columnNumber: 31
										}, this)
									}, void 0, false, {
										fileName: _jsxFileName$13,
										lineNumber: 345,
										columnNumber: 29
									}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
										className: "min-w-0 flex-1",
										children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
											className: "truncate text-xs font-medium text-sidebar-accent-foreground",
											children: item.label
										}, void 0, false, {
											fileName: _jsxFileName$13,
											lineNumber: 349,
											columnNumber: 31
										}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
											className: "truncate text-[11px] text-muted-foreground",
											children: item.hint
										}, void 0, false, {
											fileName: _jsxFileName$13,
											lineNumber: 352,
											columnNumber: 31
										}, this)]
									}, void 0, true, {
										fileName: _jsxFileName$13,
										lineNumber: 348,
										columnNumber: 29
									}, this)]
								}, item.id, true, {
									fileName: _jsxFileName$13,
									lineNumber: 325,
									columnNumber: 27
								}, this);
							})
						}, void 0, false, {
							fileName: _jsxFileName$13,
							lineNumber: 321,
							columnNumber: 21
						}, this)] }, group, true, {
							fileName: _jsxFileName$13,
							lineNumber: 317,
							columnNumber: 19
						}, this);
					})
				}, void 0, false, {
					fileName: _jsxFileName$13,
					lineNumber: 312,
					columnNumber: 13
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$13,
				lineNumber: 290,
				columnNumber: 11
			}, this)
		]
	}, void 0, true, {
		fileName: _jsxFileName$13,
		lineNumber: 201,
		columnNumber: 7
	}, this)] }, void 0, true, {
		fileName: _jsxFileName$13,
		lineNumber: 199,
		columnNumber: 5
	}, this);
}
var _jsxFileName$12 = "/app/applet/src/components/FloatingToolbar.tsx";
function FloatingToolbar({ blockCount, columnCount, bayOpen, onToggleBay, onAddColumn, onEqualizeWidths, canUndo, canRedo, onUndo, onRedo, aiOpen, onToggleAi, viewerOpen, onToggleViewer }) {
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
		className: "pointer-events-none absolute right-0 bottom-4 left-0 z-30 flex justify-center px-4",
		children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
			className: "pointer-events-auto flex items-center gap-1 rounded-lg border border-border bg-popover/95 px-2.5 py-1 text-xs text-popover-foreground shadow-2xl backdrop-blur",
			children: [
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
					type: "button",
					onClick: onUndo,
					disabled: !canUndo,
					className: `rounded p-1.5 transition-colors ${canUndo ? "text-foreground hover:bg-accent" : "text-muted-foreground/40 cursor-not-allowed"}`,
					title: "Undo",
					children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Undo2, { className: "h-3.5 w-3.5" }, void 0, false, {
						fileName: _jsxFileName$12,
						lineNumber: 57,
						columnNumber: 11
					}, this)
				}, void 0, false, {
					fileName: _jsxFileName$12,
					lineNumber: 46,
					columnNumber: 9
				}, this),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
					type: "button",
					onClick: onRedo,
					disabled: !canRedo,
					className: `rounded p-1.5 transition-colors ${canRedo ? "text-foreground hover:bg-accent" : "text-muted-foreground/40 cursor-not-allowed"}`,
					title: "Redo",
					children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Redo2, { className: "h-3.5 w-3.5" }, void 0, false, {
						fileName: _jsxFileName$12,
						lineNumber: 70,
						columnNumber: 11
					}, this)
				}, void 0, false, {
					fileName: _jsxFileName$12,
					lineNumber: 59,
					columnNumber: 9
				}, this),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", { className: "mx-1 h-4 w-px bg-border" }, void 0, false, {
					fileName: _jsxFileName$12,
					lineNumber: 73,
					columnNumber: 9
				}, this),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
					type: "button",
					onClick: onToggleAi,
					"aria-pressed": aiOpen,
					className: `flex items-center gap-1.5 rounded px-2.5 py-1 font-medium transition-colors ${aiOpen ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-accent"}`,
					title: "Toggle AI Assistant",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Sparkles, { className: `h-3.5 w-3.5 ${aiOpen ? "text-primary-foreground" : "text-primary"}` }, void 0, false, {
						fileName: _jsxFileName$12,
						lineNumber: 84,
						columnNumber: 11
					}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "AI Assistant" }, void 0, false, {
						fileName: _jsxFileName$12,
						lineNumber: 87,
						columnNumber: 11
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$12,
					lineNumber: 75,
					columnNumber: 9
				}, this),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", { className: "mx-1 h-4 w-px bg-border" }, void 0, false, {
					fileName: _jsxFileName$12,
					lineNumber: 90,
					columnNumber: 9
				}, this),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
					type: "button",
					onClick: onAddColumn,
					className: "flex items-center gap-1 rounded px-2 py-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
					title: "Add vertical column document",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Plus, { className: "h-3.5 w-3.5" }, void 0, false, {
						fileName: _jsxFileName$12,
						lineNumber: 98,
						columnNumber: 11
					}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "Add Column" }, void 0, false, {
						fileName: _jsxFileName$12,
						lineNumber: 99,
						columnNumber: 11
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$12,
					lineNumber: 92,
					columnNumber: 9
				}, this),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
					type: "button",
					onClick: onEqualizeWidths,
					className: "flex items-center gap-1 rounded px-2 py-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
					title: "Equalize column widths",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(SquareSplitVertical, { className: "h-3.5 w-3.5" }, void 0, false, {
						fileName: _jsxFileName$12,
						lineNumber: 108,
						columnNumber: 11
					}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
						className: "hidden sm:inline",
						children: "Equalize"
					}, void 0, false, {
						fileName: _jsxFileName$12,
						lineNumber: 109,
						columnNumber: 11
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$12,
					lineNumber: 102,
					columnNumber: 9
				}, this),
				onToggleViewer && /* @__PURE__ */ (void 0)("button", {
					type: "button",
					onClick: onToggleViewer,
					"aria-pressed": Boolean(viewerOpen),
					className: `flex items-center gap-1 rounded px-2 py-1 transition-colors ${viewerOpen ? "bg-primary/20 font-medium text-primary" : "text-muted-foreground hover:bg-accent hover:text-foreground"}`,
					title: "Toggle Document Viewer",
					children: [/* @__PURE__ */ (void 0)(BookOpen, { className: "h-3.5 w-3.5" }, void 0, false, {
						fileName: _jsxFileName$12,
						lineNumber: 124,
						columnNumber: 13
					}, this), /* @__PURE__ */ (void 0)("span", {
						className: "hidden sm:inline",
						children: "Viewer"
					}, void 0, false, {
						fileName: _jsxFileName$12,
						lineNumber: 125,
						columnNumber: 13
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$12,
					lineNumber: 113,
					columnNumber: 11
				}, this),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", { className: "mx-1 h-4 w-px bg-border" }, void 0, false, {
					fileName: _jsxFileName$12,
					lineNumber: 129,
					columnNumber: 9
				}, this),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
					className: "hidden items-center gap-1 px-1.5 text-[11px] text-muted-foreground tabular-nums sm:flex",
					children: [
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(FileText, { className: "h-3 w-3" }, void 0, false, {
							fileName: _jsxFileName$12,
							lineNumber: 132,
							columnNumber: 11
						}, this),
						blockCount,
						" blocks · ",
						columnCount,
						" cols"
					]
				}, void 0, true, {
					fileName: _jsxFileName$12,
					lineNumber: 131,
					columnNumber: 9
				}, this),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
					type: "button",
					onClick: onToggleBay,
					"aria-pressed": bayOpen,
					className: `flex items-center gap-1.5 rounded px-2.5 py-1 font-medium transition-colors ${bayOpen ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-accent"}`,
					title: "Toggle Component Bay",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(PanelRight, { className: "h-3.5 w-3.5" }, void 0, false, {
						fileName: _jsxFileName$12,
						lineNumber: 145,
						columnNumber: 11
					}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "Components" }, void 0, false, {
						fileName: _jsxFileName$12,
						lineNumber: 146,
						columnNumber: 11
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$12,
					lineNumber: 136,
					columnNumber: 9
				}, this)
			]
		}, void 0, true, {
			fileName: _jsxFileName$12,
			lineNumber: 45,
			columnNumber: 7
		}, this)
	}, void 0, false, {
		fileName: _jsxFileName$12,
		lineNumber: 44,
		columnNumber: 5
	}, this);
}
var newId = () => typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
	const r = Math.random() * 16 | 0;
	return (c === "x" ? r : r & 3 | 8).toString(16);
});
function createBlock(type = "text", opts) {
	const base = {
		id: newId(),
		type,
		text: opts?.text ?? ""
	};
	switch (type) {
		case "image": return {
			...base,
			widthPct: 100,
			heightPx: 260,
			data: { image: {
				src: "",
				alt: "Study figure",
				caption: "",
				fit: "contain"
			} }
		};
		case "video": return {
			...base,
			widthPct: 100,
			heightPx: 280,
			data: { video: {
				url: "",
				caption: ""
			} }
		};
		case "table": return {
			...base,
			widthPct: 100,
			data: { table: {
				headers: [
					"Concept",
					"Formula / Rule",
					"Notes"
				],
				rows: [[
					"Velocity",
					"v = dx / dt",
					"Rate of change of position"
				], [
					"Acceleration",
					"a = dv / dt",
					"Rate of change of velocity"
				]]
			} }
		};
		case "chart": return {
			...base,
			widthPct: 100,
			heightPx: 250,
			data: { chart: {
				kind: "bar",
				title: "Weekly Study Hours",
				seriesLabel: "Hours",
				items: [
					{
						label: "Mon",
						value: 2.5
					},
					{
						label: "Tue",
						value: 3
					},
					{
						label: "Wed",
						value: 2
					},
					{
						label: "Thu",
						value: 4
					},
					{
						label: "Fri",
						value: 3.5
					}
				]
			} }
		};
		case "diagram": {
			const n1 = newId();
			const n2 = newId();
			const n3 = newId();
			return {
				...base,
				widthPct: 100,
				heightPx: 240,
				data: { diagram: {
					title: "Concept Flow",
					nodes: [
						{
							id: n1,
							label: "Input",
							x: 75,
							y: 110
						},
						{
							id: n2,
							label: "Process",
							x: 255,
							y: 110
						},
						{
							id: n3,
							label: "Output",
							x: 435,
							y: 110
						}
					],
					edges: [{
						id: newId(),
						from: n1,
						to: n2,
						label: "transform"
					}, {
						id: newId(),
						from: n2,
						to: n3,
						label: "result"
					}]
				} }
			};
		}
		case "equation": return {
			...base,
			widthPct: 100,
			data: { equation: {
				expression: "x = (-b ± √(b^2 - 4ac)) / (2a)",
				label: "Quadratic Formula"
			} }
		};
		case "html": return {
			...base,
			widthPct: 100,
			heightPx: 200,
			data: { html: {
				mode: "preview",
				html: `<div style="font-family: system-ui, sans-serif; color: #e5e7eb; padding: 14px; border-radius: 8px; background: rgba(255,255,255,0.03);">\n  <h3 style="margin: 0 0 6px; font-size: 15px;">Custom HTML Container</h3>\n  <p style="margin: 0; font-size: 13px; opacity: 0.8;">Edit HTML markup to embed interactive notes, callouts, or formatted cards.</p>\n</div>`
			} }
		};
		case "interactive": return {
			...base,
			widthPct: 100,
			heightPx: 210,
			data: { interactive: {
				title: "Interactive Study Module",
				kind: "simulation",
				description: "Placeholder for an interactive lab, simulation, or concept check.",
				notes: "Configure parameters or study prompts here."
			} }
		};
		case "reference": return {
			...base,
			widthPct: 100,
			data: { reference: {
				kbFileId: opts?.kbFileId ?? "",
				displayMode: opts?.displayMode ?? "card",
				note: ""
			} }
		};
		default: return base;
	}
}
function isTextBlock(type) {
	return type === "text" || type === "h1" || type === "h2" || type === "h3" || type === "todo" || type === "bullet" || type === "quote";
}
function defaultSources() {
	return [
		{
			id: newId(),
			title: "AXIOM — Book 1: Sin Armageddon",
			kind: "pdf",
			content: "Detailed treatise on Armageddon physics, cybernetics, and kinetic energy propagation.",
			selected: true,
			category: "Textbooks",
			updatedAt: Date.now()
		},
		{
			id: newId(),
			title: "AXIOM — Book 2: The Man We Left Behind",
			kind: "pdf",
			content: "Historical overview of orbital mechanics and gravitational resonance circuits.",
			selected: true,
			category: "Textbooks",
			updatedAt: Date.now()
		},
		{
			id: newId(),
			title: "AXIOM — Book 3: The Sanctuary Protocol",
			kind: "pdf",
			content: "Ethical frameworks and protocol guidelines for autonomous agent networks.",
			selected: true,
			category: "Protocols",
			updatedAt: Date.now()
		},
		{
			id: newId(),
			title: "AXIOM — Story Dashboard & Legacy Source",
			kind: "markdown",
			content: "Consolidated project overview, milestones, and architectural notes.",
			selected: true,
			category: "Notes",
			updatedAt: Date.now()
		}
	];
}
function defaultColumns() {
	return [{
		id: newId(),
		title: "Notes & Concepts",
		width: 420,
		blocks: [
			createBlock("h1", { text: "Chapter Overview" }),
			createBlock("text", { text: "Welcome to your multi-column Student Notebook. Each column is an independent vertical document." }),
			createBlock("todo", { text: "Review lecture slides" }),
			createBlock("todo", { text: "Complete practice problem set" })
		]
	}, {
		id: newId(),
		title: "Examples & References",
		width: 420,
		blocks: [
			createBlock("h2", { text: "Key Equations" }),
			createBlock("equation"),
			createBlock("h2", { text: "Summary Chart" }),
			createBlock("chart")
		]
	}];
}
function normalizePageLayout(page) {
	if (page.layout && Array.isArray(page.layout.columns) && page.layout.columns.length > 0) return { columns: page.layout.columns.map((col) => ({
		...col,
		width: col.width || 380,
		blocks: Array.isArray(col.blocks) && col.blocks.length > 0 ? col.blocks : [createBlock("text")]
	})) };
	if (Array.isArray(page.blocks) && page.blocks.length > 0) {
		const mid = Math.ceil(page.blocks.length / 2);
		const leftBlocks = page.blocks.slice(0, mid);
		const rightBlocks = page.blocks.slice(mid);
		return { columns: [{
			id: newId(),
			title: "Main Document",
			width: 420,
			blocks: leftBlocks.length > 0 ? leftBlocks : [createBlock("text")]
		}, {
			id: newId(),
			title: "Reference & Notes",
			width: 420,
			blocks: rightBlocks.length > 0 ? rightBlocks : [createBlock("text")]
		}] };
	}
	return { columns: defaultColumns() };
}
function defaultArtifacts() {
	return [
		{
			id: newId(),
			title: "Audio Overview Podcast — AXIOM Core",
			kind: "audio",
			sourceCount: 3,
			createdAt: Date.now() - 36e5,
			status: "Ready",
			content: "Deep-dive discussion between expert hosts analyzing the core themes and principles of AXIOM books."
		},
		{
			id: newId(),
			title: "Slide Deck Summary — Sanctuary Protocol",
			kind: "slides",
			sourceCount: 2,
			createdAt: Date.now() - 72e5,
			status: "Ready",
			content: "Slide 1: Introduction to Sanctuary Protocols.\nSlide 2: Autonomous Agent Security.\nSlide 3: Key Takeaways."
		},
		{
			id: newId(),
			title: "Mind Map — Kinetic Energy Propagation",
			kind: "mindmap",
			sourceCount: 4,
			createdAt: Date.now() - 144e5,
			status: "Ready",
			content: "Central Node: Kinetic Energy\n- Branch A: Velocity Vectors\n- Branch B: Resonance Circuits\n- Branch C: Mass Acceleration"
		}
	];
}
function normalizeSources(page) {
	if (Array.isArray(page.sources)) return page.sources;
	return defaultSources();
}
function normalizeArtifacts(page) {
	if (Array.isArray(page.artifacts)) return page.artifacts;
	return defaultArtifacts();
}
function countAllBlocks(columns) {
	let total = 0;
	for (const c of columns) total += c.blocks.length;
	return total;
}
function ago(t) {
	const m = Math.round((Date.now() - t) / 6e4);
	if (m < 1) return "just now";
	if (m < 60) return `${m}m ago`;
	const h = Math.round(m / 60);
	return h < 24 ? `${h}h ago` : `${Math.round(h / 24)}d ago`;
}
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
var _jsxFileName$11 = "/app/applet/src/components/ui/table.tsx";
var Table = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
	className: "relative w-full overflow-auto",
	children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("table", {
		ref,
		className: cn("w-full caption-bottom text-sm", className),
		...props
	}, void 0, false, {
		fileName: _jsxFileName$11,
		lineNumber: 8,
		columnNumber: 7
	}, void 0)
}, void 0, false, {
	fileName: _jsxFileName$11,
	lineNumber: 7,
	columnNumber: 5
}, void 0));
Table.displayName = "Table";
var TableHeader = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("thead", {
	ref,
	className: cn("[&_tr]:border-b", className),
	...props
}, void 0, false, {
	fileName: _jsxFileName$11,
	lineNumber: 18,
	columnNumber: 3
}, void 0));
TableHeader.displayName = "TableHeader";
var TableBody = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("tbody", {
	ref,
	className: cn("[&_tr:last-child]:border-0", className),
	...props
}, void 0, false, {
	fileName: _jsxFileName$11,
	lineNumber: 26,
	columnNumber: 3
}, void 0));
TableBody.displayName = "TableBody";
var TableFooter = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("tfoot", {
	ref,
	className: cn("border-t bg-muted/50 font-medium [&>tr]:last:border-b-0", className),
	...props
}, void 0, false, {
	fileName: _jsxFileName$11,
	lineNumber: 34,
	columnNumber: 3
}, void 0));
TableFooter.displayName = "TableFooter";
var TableRow = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("tr", {
	ref,
	className: cn("border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted", className),
	...props
}, void 0, false, {
	fileName: _jsxFileName$11,
	lineNumber: 44,
	columnNumber: 5
}, void 0));
TableRow.displayName = "TableRow";
var TableHead = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("th", {
	ref,
	className: cn("h-10 px-2 text-left align-middle font-medium text-muted-foreground [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]", className),
	...props
}, void 0, false, {
	fileName: _jsxFileName$11,
	lineNumber: 60,
	columnNumber: 3
}, void 0));
TableHead.displayName = "TableHead";
var TableCell = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("td", {
	ref,
	className: cn("p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]", className),
	...props
}, void 0, false, {
	fileName: _jsxFileName$11,
	lineNumber: 75,
	columnNumber: 3
}, void 0));
TableCell.displayName = "TableCell";
var TableCaption = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("caption", {
	ref,
	className: cn("mt-4 text-sm text-muted-foreground", className),
	...props
}, void 0, false, {
	fileName: _jsxFileName$11,
	lineNumber: 90,
	columnNumber: 3
}, void 0));
TableCaption.displayName = "TableCaption";
var _jsxFileName$10 = "/app/applet/src/lib/kbContext.tsx";
var KnowledgeBaseContext = (0, import_react.createContext)({
	files: [],
	folders: [],
	openFileInViewer: () => {}
});
function KnowledgeBaseProvider({ files, folders, openFileInViewer, children }) {
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(KnowledgeBaseContext.Provider, {
		value: {
			files,
			folders,
			openFileInViewer
		},
		children
	}, void 0, false, {
		fileName: _jsxFileName$10,
		lineNumber: 23,
		columnNumber: 5
	}, this);
}
function useKnowledgeBaseContext() {
	return (0, import_react.useContext)(KnowledgeBaseContext);
}
var KB_ROOT_ID = "kb-root";
var KB_STORE_KEY = "student-notebook-kb-v1";
function formatKbSize(bytes) {
	if (bytes >= 1048576) return `${(bytes / 1048576).toFixed(1)} MB`;
	return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}
function detectKbFileKind(name, mimeType = "") {
	const ext = name.split(".").pop()?.toLowerCase() ?? "";
	if (ext === "pdf" || mimeType === "application/pdf") return "pdf";
	if (ext === "docx" || mimeType.includes("wordprocessingml")) return "docx";
	if (ext === "doc" || mimeType === "application/msword") return "doc";
	if (ext === "md" || ext === "markdown" || mimeType === "text/markdown") return "markdown";
	if (ext === "txt" || ext === "text" || mimeType === "text/plain") return "text";
	if ([
		"png",
		"jpg",
		"jpeg",
		"gif",
		"webp",
		"svg"
	].includes(ext) || mimeType.startsWith("image/")) return "image";
	return "other";
}
function getKbExt(name) {
	const parts = name.split(".");
	return parts.length > 1 ? parts.pop().toUpperCase() : "FILE";
}
function isDescendantFolder(folders, candidateChildId, targetParentId) {
	if (candidateChildId === targetParentId) return true;
	let cursor = folders.find((f) => f.id === candidateChildId);
	while (cursor && cursor.parentId) {
		if (cursor.parentId === targetParentId) return true;
		cursor = folders.find((f) => f.id === cursor.parentId);
	}
	return false;
}
function getFolderBreadcrumbs(folders, folderId) {
	const path = [];
	let cursor = folders.find((f) => f.id === folderId) ?? folders.find((f) => f.id === "kb-root");
	const guard = /* @__PURE__ */ new Set();
	while (cursor && !guard.has(cursor.id)) {
		guard.add(cursor.id);
		path.unshift(cursor);
		cursor = cursor.parentId ? folders.find((f) => f.id === cursor.parentId) : void 0;
	}
	return path;
}
function getDirectFolderCounts(folders, files, folderId) {
	return {
		filesCount: files.filter((f) => f.folderId === folderId).length,
		subfoldersCount: folders.filter((f) => f.parentId === folderId).length
	};
}
function createSeedKbState() {
	const now = Date.now();
	const folders = [
		{
			id: KB_ROOT_ID,
			name: "Knowledge Base",
			parentId: null,
			createdAt: now,
			updatedAt: now
		},
		{
			id: "kb-courses",
			name: "Course Notes",
			parentId: KB_ROOT_ID,
			createdAt: now,
			updatedAt: now
		},
		{
			id: "kb-physics",
			name: "Physics & Mechanics",
			parentId: "kb-courses",
			createdAt: now,
			updatedAt: now
		},
		{
			id: "kb-research",
			name: "Research Papers",
			parentId: KB_ROOT_ID,
			createdAt: now,
			updatedAt: now
		},
		{
			id: "kb-career",
			name: "Career Launch",
			parentId: KB_ROOT_ID,
			createdAt: now,
			updatedAt: now
		},
		{
			id: "kb-assets",
			name: "Reference Diagrams",
			parentId: KB_ROOT_ID,
			createdAt: now,
			updatedAt: now
		}
	];
	const mdOverview = `# Orbital Mechanics & Study Reference

## Core Equations

- **Vis-viva equation**: \`v^2 = GM (2/r - 1/a)\`
- **Angular momentum**: \`h = r x v\` (conserved in central-force motion)
- **Escape velocity**: \`v_esc = sqrt(2GM / r)\`

## Key Takeaways

1. Specific orbital energy depends strictly on the semi-major axis \`a\`.
2. Hohmann transfer orbits minimize delta-v between coplanar circular orbits.
3. Resonance circuits stabilize feedback gains across multi-stage trajectories.

> Tip: Edit this Markdown note directly in the split viewer, toggle Rendered preview, or drag it from the file tree into a notebook column.`;
	const txtNotes = `AXIOM Reading Log — Session Notes
==================================

- Book 1: Sin Armageddon — Focus on kinetic propagation derivations (Chapter 3 & 4).
- Book 2: The Man We Left Behind — Orbital resonance transfer case study.
- Book 3: The Sanctuary Protocol — Ethical constraints and verification checkpoints.

Follow-up checklist:
[ ] Cross-check delta-v calculations in Column 2
[ ] Export clean Markdown study brief`;
	return {
		folders,
		files: [
			{
				id: "kb-file-orbital-pdf",
				name: "Orbital_Mechanics_Lecture_Notes.pdf",
				kind: "pdf",
				ext: "PDF",
				mimeType: "application/pdf",
				sizeBytes: 18432,
				sizeLabel: "18 KB",
				folderId: "kb-physics",
				tags: ["Physics", "Lecture"],
				addedBy: "You",
				createdAt: now - 2592e5,
				updatedAt: now - 1728e5,
				lastPdfPage: 1,
				textContent: "Orbital Mechanics & Central Force Motion. Vis-viva equation, Kepler's laws, Hohmann transfers, and specific orbital energy.",
				hasBinary: true
			},
			{
				id: "kb-file-axiom-pdf",
				name: "AXIOM_Sanctuary_Protocol_Brief.pdf",
				kind: "pdf",
				ext: "PDF",
				mimeType: "application/pdf",
				sizeBytes: 14200,
				sizeLabel: "14 KB",
				folderId: "kb-research",
				tags: ["Protocols", "Research"],
				addedBy: "You",
				createdAt: now - 3456e5,
				updatedAt: now - 864e5,
				lastPdfPage: 1,
				textContent: "AXIOM Book 3: The Sanctuary Protocol. Autonomous verification rules, source provenance, and review checkpoints.",
				hasBinary: true
			},
			{
				id: "kb-file-study-md",
				name: "Orbital_Study_Guide.md",
				kind: "markdown",
				ext: "MD",
				mimeType: "text/markdown",
				sizeBytes: new Blob([mdOverview]).size,
				sizeLabel: formatKbSize(new Blob([mdOverview]).size),
				folderId: "kb-physics",
				tags: ["Study Guide", "Physics"],
				addedBy: "You",
				createdAt: now - 1728e5,
				updatedAt: now - 18e6,
				textContent: mdOverview
			},
			{
				id: "kb-file-interview-docx",
				name: "Interview_Prep_Playbook.docx",
				kind: "docx",
				ext: "DOCX",
				mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
				sizeBytes: 6144,
				sizeLabel: "6 KB",
				folderId: "kb-career",
				tags: ["Career", "Interview"],
				addedBy: "You",
				createdAt: now - 432e6,
				updatedAt: now - 864e5,
				textContent: [
					"Career Launch — Technical Interview Prep",
					"1. System Design Framework: Clarify constraints, throughput targets, storage model, and failure modes before drawing components.",
					"2. Behavioral Stories (STAR): Quantify baseline, bottleneck, engineering trade-off, and measurable outcome.",
					"3. Portfolio Checklist: Include live interactive artifacts, concise architecture notes, and performance benchmarks."
				].join("\n"),
				hasBinary: true
			},
			{
				id: "kb-file-reading-txt",
				name: "AXIOM_Reading_Log.txt",
				kind: "text",
				ext: "TXT",
				mimeType: "text/plain",
				sizeBytes: new Blob([txtNotes]).size,
				sizeLabel: formatKbSize(new Blob([txtNotes]).size),
				folderId: "kb-courses",
				tags: ["Notes", "AXIOM"],
				addedBy: "You",
				createdAt: now - 5184e5,
				updatedAt: now - 432e5,
				textContent: txtNotes
			},
			{
				id: "kb-file-diagram-svg",
				name: "System_Architecture_Schematic.svg",
				kind: "image",
				ext: "SVG",
				mimeType: "image/svg+xml",
				sizeBytes: 1240,
				sizeLabel: "2 KB",
				folderId: "kb-assets",
				tags: ["Diagram", "Architecture"],
				addedBy: "You",
				createdAt: now - 1728e5,
				updatedAt: now - 864e5,
				hasBinary: true
			}
		],
		activeFolderId: KB_ROOT_ID,
		selectedFileId: null,
		openFileIds: [],
		activeViewerFileId: null,
		viewerOpen: false,
		viewerWidth: 520,
		viewerMaximized: false,
		sidebarWidth: 268,
		expandedFolderIds: [
			KB_ROOT_ID,
			"kb-courses",
			"kb-physics",
			"kb-research",
			"kb-career"
		],
		sidebarTab: "folders",
		libraryViewMode: "grid",
		recentlyOpenedIds: []
	};
}
var seededBinariesDone = false;
/**
* Ensures seeded binary files (PDFs, DOCX, SVG diagram) exist in IndexedDB so
* clicking them immediately renders real documents in the AXISTRATUM viewer.
*/
async function ensureSeedBinaries(files) {
	if (seededBinariesDone || typeof window === "undefined") return;
	seededBinariesDone = true;
	const { getKbBinary } = await import("./kbBinaryStore-BrgKsfEV.mjs");
	const orbitalPdf = files.find((f) => f.id === "kb-file-orbital-pdf");
	if (orbitalPdf && !await getKbBinary(orbitalPdf.id)) {
		const blob = buildMinimalPdfBlob("Orbital Mechanics Lecture Notes", [{
			heading: "1. Central-Force Motion & Orbital Energy",
			lines: [
				"Specific mechanical energy epsilon = v^2 / 2 - mu / r = -mu / (2a).",
				"Angular momentum vector h = r x v remains constant in magnitude and direction.",
				"Kepler's Third Law links orbital period T^2 = (4 * pi^2 / mu) * a^3.",
				"Searchable keyword: Hohmann transfer efficiency and resonance stability."
			],
			linkUrl: "https://en.wikipedia.org/wiki/Orbital_mechanics",
			linkLabel: "Reference: Orbital mechanics overview (external link)"
		}, {
			heading: "2. Hohmann Transfer Orbit Derivation",
			lines: [
				"To move between circular coplanar radii r1 and r2, apply two tangential impulses:",
				"Delta-v1 raises apoapsis from r1 to r2 using transfer semi-major axis a_t = (r1 + r2) / 2.",
				"Delta-v2 circularizes velocity at apoapsis r2 to match v_c2 = sqrt(mu / r2).",
				"Total delta-v = Delta-v1 + Delta-v2 minimizes fuel for most transfers below r2/r1 = 11.94."
			]
		}]);
		await putKbBinary(orbitalPdf.id, blob);
	}
	const axiomPdf = files.find((f) => f.id === "kb-file-axiom-pdf");
	if (axiomPdf && !await getKbBinary(axiomPdf.id)) {
		const blob = buildMinimalPdfBlob("AXIOM Sanctuary Protocol Brief", [{
			heading: "AXIOM — Book 3: The Sanctuary Protocol",
			lines: [
				"Abstract: Autonomous agent networks require verifiable source provenance.",
				"Every synthesized claim maps back to a stable document identifier and page anchor.",
				"Human review checkpoints preserve original artifacts alongside working annotations."
			],
			linkUrl: "https://example.org/sanctuary-protocol",
			linkLabel: "Protocol specification reference"
		}, {
			heading: "Verification & Source Integrity",
			lines: ["1. Immutable source blobs remain separated from derived summaries.", "2. Exporting edited notes creates a new copy without altering source records."]
		}]);
		await putKbBinary(axiomPdf.id, blob);
	}
	const interviewDocx = files.find((f) => f.id === "kb-file-interview-docx");
	if (interviewDocx && !await getKbBinary(interviewDocx.id)) {
		const blob = buildMinimalDocxBlob([
			"Career Launch — Technical Interview Prep",
			"1. System Design Framework: Clarify constraints, throughput targets, storage model, and failure modes before drawing components.",
			"2. Behavioral Stories (STAR): Quantify baseline, bottleneck, engineering trade-off, and measurable outcome.",
			"3. Portfolio Checklist: Include live interactive artifacts, concise architecture notes, and performance benchmarks."
		]);
		await putKbBinary(interviewDocx.id, blob);
	}
	const diagramSvg = files.find((f) => f.id === "kb-file-diagram-svg");
	if (diagramSvg && !await getKbBinary(diagramSvg.id)) await putKbBinary(diagramSvg.id, new Blob([`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 360" width="720" height="360">
  <rect width="720" height="360" fill="#18191d"/>
  <g stroke="#3a3d46" stroke-width="1">
    <line x1="0" y1="90" x2="720" y2="90"/><line x1="0" y1="180" x2="720" y2="180"/><line x1="0" y1="270" x2="720" y2="270"/>
    <line x1="180" y1="0" x2="180" y2="360"/><line x1="360" y1="0" x2="360" y2="360"/><line x1="540" y1="0" x2="540" y2="360"/>
  </g>
  <rect x="60" y="130" width="160" height="84" rx="10" fill="#23262e" stroke="#6293d6" stroke-width="2"/>
  <text x="140" y="166" fill="#eef1f6" font-family="sans-serif" font-size="14" font-weight="600" text-anchor="middle">Knowledge Base</text>
  <text x="140" y="188" fill="#9ca3af" font-family="sans-serif" font-size="11" text-anchor="middle">Folders · Tags · Blobs</text>
  <rect x="280" y="130" width="160" height="84" rx="10" fill="#23262e" stroke="#6293d6" stroke-width="2"/>
  <text x="360" y="166" fill="#eef1f6" font-family="sans-serif" font-size="14" font-weight="600" text-anchor="middle">Notebook Columns</text>
  <text x="360" y="188" fill="#9ca3af" font-family="sans-serif" font-size="11" text-anchor="middle">References · Blocks</text>
  <rect x="500" y="130" width="160" height="84" rx="10" fill="#23262e" stroke="#6293d6" stroke-width="2"/>
  <text x="580" y="166" fill="#eef1f6" font-family="sans-serif" font-size="14" font-weight="600" text-anchor="middle">Document Viewer</text>
  <text x="580" y="188" fill="#9ca3af" font-family="sans-serif" font-size="11" text-anchor="middle">PDF · MD · DOCX · IMG</text>
  <line x1="220" y1="172" x2="278" y2="172" stroke="#6293d6" stroke-width="2"/>
  <line x1="440" y1="172" x2="498" y2="172" stroke="#6293d6" stroke-width="2"/>
</svg>`], { type: "image/svg+xml" }));
}
function loadKbState() {
	if (typeof window === "undefined") return createSeedKbState();
	const raw = localStorage.getItem(KB_STORE_KEY);
	if (!raw) return createSeedKbState();
	try {
		const parsed = JSON.parse(raw);
		const seed = createSeedKbState();
		return {
			folders: Array.isArray(parsed.folders) && parsed.folders.length ? parsed.folders : seed.folders,
			files: Array.isArray(parsed.files) ? parsed.files : seed.files,
			activeFolderId: parsed.activeFolderId || "kb-root",
			selectedFileId: parsed.selectedFileId ?? null,
			openFileIds: Array.isArray(parsed.openFileIds) ? parsed.openFileIds : [],
			activeViewerFileId: parsed.activeViewerFileId ?? null,
			viewerOpen: Boolean(parsed.viewerOpen),
			viewerWidth: typeof parsed.viewerWidth === "number" ? parsed.viewerWidth : 520,
			viewerMaximized: Boolean(parsed.viewerMaximized),
			sidebarWidth: typeof parsed.sidebarWidth === "number" ? parsed.sidebarWidth : 268,
			expandedFolderIds: Array.isArray(parsed.expandedFolderIds) ? parsed.expandedFolderIds : seed.expandedFolderIds,
			sidebarTab: parsed.sidebarTab === "tags" ? "tags" : "folders",
			libraryViewMode: parsed.libraryViewMode === "list" ? "list" : "grid",
			recentlyOpenedIds: Array.isArray(parsed.recentlyOpenedIds) ? parsed.recentlyOpenedIds : []
		};
	} catch {
		return createSeedKbState();
	}
}
function saveKbState(state) {
	if (typeof window === "undefined") return;
	localStorage.setItem(KB_STORE_KEY, JSON.stringify(state));
}
function createKbFolder(name, parentId) {
	const now = Date.now();
	return {
		id: `folder-${newId()}`,
		name: name.trim() || "Untitled folder",
		parentId,
		createdAt: now,
		updatedAt: now
	};
}
var _jsxFileName$9 = "/app/applet/src/components/KnowledgeBaseSidebar.tsx";
function KbFileGlyph({ kind, className = "h-3.5 w-3.5" }) {
	switch (kind) {
		case "pdf": return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(FileText, { className: `${className} text-rose-400` }, void 0, false, {
			fileName: _jsxFileName$9,
			lineNumber: 41,
			columnNumber: 14
		}, this);
		case "docx":
		case "doc": return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(FileText, { className: `${className} text-sky-400` }, void 0, false, {
			fileName: _jsxFileName$9,
			lineNumber: 44,
			columnNumber: 14
		}, this);
		case "markdown": return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(FileCodeCorner, { className: `${className} text-emerald-400` }, void 0, false, {
			fileName: _jsxFileName$9,
			lineNumber: 46,
			columnNumber: 14
		}, this);
		case "image": return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(FileImage, { className: `${className} text-amber-400` }, void 0, false, {
			fileName: _jsxFileName$9,
			lineNumber: 48,
			columnNumber: 14
		}, this);
		case "text": return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(FileText, { className: `${className} text-zinc-300` }, void 0, false, {
			fileName: _jsxFileName$9,
			lineNumber: 50,
			columnNumber: 14
		}, this);
		default: return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(File, { className: `${className} text-muted-foreground` }, void 0, false, {
			fileName: _jsxFileName$9,
			lineNumber: 52,
			columnNumber: 14
		}, this);
	}
}
function KnowledgeBaseSidebar({ folders, files, activeFolderId, selectedFileId, expandedFolderIds, sidebarTab, linkedSourceFileIds, onSelectFolder, onToggleExpandFolder, onChangeTab, onOpenFile, onCreateFolder, onRenameFolder, onDeleteFolder, onMoveFolder, onUploadFiles, onRenameFile, onMoveFile, onDeleteFile, onToggleSourceFile }) {
	const [search, setSearch] = (0, import_react.useState)("");
	const [creatingInParent, setCreatingInParent] = (0, import_react.useState)(null);
	const [newFolderName, setNewFolderName] = (0, import_react.useState)("");
	const [renamingId, setRenamingId] = (0, import_react.useState)(null);
	const [renameVal, setRenameVal] = (0, import_react.useState)("");
	const [movingFileId, setMovingFileId] = (0, import_react.useState)(null);
	const [dragOverFolderId, setDragOverFolderId] = (0, import_react.useState)(null);
	const [activeTag, setActiveTag] = (0, import_react.useState)(null);
	const uploadInputRef = (0, import_react.useRef)(null);
	const query = search.trim().toLowerCase();
	const allTags = Array.from(new Set(files.flatMap((f) => f.tags))).sort();
	const submitCreateFolder = (e) => {
		e.preventDefault();
		if (!creatingInParent || !newFolderName.trim()) return;
		onCreateFolder(newFolderName.trim(), creatingInParent);
		setNewFolderName("");
		setCreatingInParent(null);
	};
	const submitRename = (e) => {
		e.preventDefault();
		if (!renamingId || !renameVal.trim()) {
			setRenamingId(null);
			return;
		}
		if (renamingId.kind === "folder") onRenameFolder(renamingId.id, renameVal.trim());
		else onRenameFile(renamingId.id, renameVal.trim());
		setRenamingId(null);
	};
	const handleFolderDrop = (e, targetFolderId) => {
		e.preventDefault();
		e.stopPropagation();
		setDragOverFolderId(null);
		if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
			onUploadFiles(Array.from(e.dataTransfer.files), targetFolderId);
			return;
		}
		let payload = getActiveDrag();
		if (!payload) {
			const raw = e.dataTransfer.getData("application/x-sn-kb");
			if (raw) try {
				payload = JSON.parse(raw);
			} catch {
				payload = null;
			}
		}
		setActiveDrag(null);
		if (!payload) return;
		if (payload.source === "kb-file") onMoveFile(payload.fileId, targetFolderId);
		else if (payload.source === "kb-folder") {
			if (payload.folderId !== "kb-root" && !isDescendantFolder(folders, targetFolderId, payload.folderId)) onMoveFolder(payload.folderId, targetFolderId);
		}
	};
	const renderFileRow = (file, depth) => {
		const isSelected = selectedFileId === file.id;
		const isSourceLinked = linkedSourceFileIds.has(file.id);
		const isRenaming = renamingId?.kind === "file" && renamingId.id === file.id;
		return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
			className: "space-y-0.5",
			children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				draggable: !isRenaming,
				onDragStart: (e) => {
					e.stopPropagation();
					const payload = {
						source: "kb-file",
						fileId: file.id
					};
					e.dataTransfer.effectAllowed = "copyMove";
					e.dataTransfer.setData("application/x-sn-kb", JSON.stringify(payload));
					e.dataTransfer.setData("application/x-sn-component", JSON.stringify(payload));
					e.dataTransfer.setData("text/plain", file.name);
					setActiveDrag(payload);
				},
				onDragEnd: () => setActiveDrag(null),
				onClick: () => {
					if (!isRenaming) onOpenFile(file.id);
				},
				style: { paddingLeft: `${12 + depth * 12}px` },
				className: `group flex h-7 cursor-pointer items-center gap-1.5 rounded pr-1.5 text-xs transition-colors ${isSelected ? "bg-primary/20 font-medium text-foreground" : "text-sidebar-foreground/90 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"}`,
				title: `${file.name} (${file.ext} · ${file.sizeLabel}) — Click to preview or drag into a column`,
				children: [
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(KbFileGlyph, {
						kind: file.kind,
						className: "h-3.5 w-3.5 shrink-0"
					}, void 0, false, {
						fileName: _jsxFileName$9,
						lineNumber: 202,
						columnNumber: 11
					}, this),
					isRenaming ? /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("form", {
						onSubmit: submitRename,
						className: "flex flex-1 items-center gap-1",
						onClick: (e) => e.stopPropagation(),
						children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("input", {
							autoFocus: true,
							value: renameVal,
							onChange: (e) => setRenameVal(e.target.value),
							onBlur: submitRename,
							onKeyDown: (e) => {
								if (e.key === "Escape") setRenamingId(null);
							},
							className: "min-w-0 flex-1 rounded border border-ring bg-background px-1 py-0.5 text-xs text-foreground outline-none"
						}, void 0, false, {
							fileName: _jsxFileName$9,
							lineNumber: 209,
							columnNumber: 15
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$9,
						lineNumber: 204,
						columnNumber: 13
					}, this) : /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
						className: "min-w-0 flex-1 truncate",
						children: file.name
					}, void 0, false, {
						fileName: _jsxFileName$9,
						lineNumber: 221,
						columnNumber: 13
					}, this),
					!isRenaming && /* @__PURE__ */ (void 0)("div", {
						className: "flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100",
						children: [
							/* @__PURE__ */ (void 0)("button", {
								type: "button",
								onClick: (e) => {
									e.stopPropagation();
									onToggleSourceFile(file.id);
								},
								className: `rounded p-0.5 hover:bg-background/60 ${isSourceLinked ? "text-primary opacity-100" : "text-muted-foreground hover:text-foreground"}`,
								title: isSourceLinked ? "Remove from Notebook Sources" : "Use as Notebook Source",
								"aria-label": "Toggle notebook source",
								children: /* @__PURE__ */ (void 0)(BookMarked, { className: "h-3 w-3" }, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 240,
									columnNumber: 17
								}, this)
							}, void 0, false, {
								fileName: _jsxFileName$9,
								lineNumber: 226,
								columnNumber: 15
							}, this),
							/* @__PURE__ */ (void 0)("button", {
								type: "button",
								onClick: (e) => {
									e.stopPropagation();
									setRenamingId({
										kind: "file",
										id: file.id
									});
									setRenameVal(file.name);
								},
								className: "rounded p-0.5 text-muted-foreground hover:bg-background/60 hover:text-foreground",
								title: "Rename file",
								"aria-label": "Rename file",
								children: /* @__PURE__ */ (void 0)(Pencil, { className: "h-3 w-3" }, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 253,
									columnNumber: 17
								}, this)
							}, void 0, false, {
								fileName: _jsxFileName$9,
								lineNumber: 242,
								columnNumber: 15
							}, this),
							/* @__PURE__ */ (void 0)("button", {
								type: "button",
								onClick: (e) => {
									e.stopPropagation();
									setMovingFileId((cur) => cur === file.id ? null : file.id);
								},
								className: "rounded p-0.5 text-muted-foreground hover:bg-background/60 hover:text-foreground",
								title: "Move to folder",
								"aria-label": "Move file",
								children: /* @__PURE__ */ (void 0)(FolderInput, { className: "h-3 w-3" }, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 265,
									columnNumber: 17
								}, this)
							}, void 0, false, {
								fileName: _jsxFileName$9,
								lineNumber: 255,
								columnNumber: 15
							}, this),
							/* @__PURE__ */ (void 0)("button", {
								type: "button",
								onClick: (e) => {
									e.stopPropagation();
									onDeleteFile(file.id);
								},
								className: "rounded p-0.5 text-muted-foreground hover:bg-background/60 hover:text-destructive",
								title: "Delete file",
								"aria-label": "Delete file",
								children: /* @__PURE__ */ (void 0)(Trash2, { className: "h-3 w-3" }, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 277,
									columnNumber: 17
								}, this)
							}, void 0, false, {
								fileName: _jsxFileName$9,
								lineNumber: 267,
								columnNumber: 15
							}, this)
						]
					}, void 0, true, {
						fileName: _jsxFileName$9,
						lineNumber: 225,
						columnNumber: 13
					}, this)
				]
			}, void 0, true, {
				fileName: _jsxFileName$9,
				lineNumber: 179,
				columnNumber: 9
			}, this), movingFileId === file.id && /* @__PURE__ */ (void 0)("div", {
				style: { marginLeft: `${16 + depth * 12}px` },
				className: "flex items-center gap-1 rounded border border-border bg-background/80 px-1.5 py-1 text-[11px]",
				children: [
					/* @__PURE__ */ (void 0)("span", {
						className: "text-muted-foreground",
						children: "Move:"
					}, void 0, false, {
						fileName: _jsxFileName$9,
						lineNumber: 288,
						columnNumber: 13
					}, this),
					/* @__PURE__ */ (void 0)("select", {
						value: file.folderId,
						onChange: (e) => {
							onMoveFile(file.id, e.target.value);
							setMovingFileId(null);
						},
						className: "min-w-0 flex-1 bg-transparent text-foreground outline-none",
						children: folders.map((fld) => /* @__PURE__ */ (void 0)("option", {
							value: fld.id,
							className: "bg-popover text-popover-foreground",
							children: fld.name
						}, fld.id, false, {
							fileName: _jsxFileName$9,
							lineNumber: 298,
							columnNumber: 17
						}, this))
					}, void 0, false, {
						fileName: _jsxFileName$9,
						lineNumber: 289,
						columnNumber: 13
					}, this),
					/* @__PURE__ */ (void 0)("button", {
						type: "button",
						onClick: () => setMovingFileId(null),
						className: "text-muted-foreground hover:text-foreground",
						children: /* @__PURE__ */ (void 0)(X, { className: "h-3 w-3" }, void 0, false, {
							fileName: _jsxFileName$9,
							lineNumber: 308,
							columnNumber: 15
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$9,
						lineNumber: 303,
						columnNumber: 13
					}, this)
				]
			}, void 0, true, {
				fileName: _jsxFileName$9,
				lineNumber: 284,
				columnNumber: 11
			}, this)]
		}, file.id, true, {
			fileName: _jsxFileName$9,
			lineNumber: 178,
			columnNumber: 7
		}, this);
	};
	const renderFolderBranch = (parentId, depth = 0) => {
		const childFolders = folders.filter((f) => f.parentId === parentId);
		return childFolders.map((folder) => {
			const isExpanded = expandedFolderIds.includes(folder.id);
			const isActive = activeFolderId === folder.id;
			const isDragOver = dragOverFolderId === folder.id;
			const { filesCount, subfoldersCount } = getDirectFolderCounts(folders, files, folder.id);
			const childFiles = files.filter((f) => f.folderId === folder.id);
			const hasChildren = childFolders.length > 0 || subfoldersCount > 0 || childFiles.length > 0;
			const isRenaming = renamingId?.kind === "folder" && renamingId.id === folder.id;
			return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				className: "select-none",
				children: [
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						draggable: folder.id !== "kb-root" && !isRenaming,
						onDragStart: (e) => {
							if (folder.id === "kb-root") return;
							e.stopPropagation();
							const payload = {
								source: "kb-folder",
								folderId: folder.id
							};
							e.dataTransfer.effectAllowed = "move";
							e.dataTransfer.setData("application/x-sn-kb", JSON.stringify(payload));
							setActiveDrag(payload);
						},
						onDragEnd: () => {
							setActiveDrag(null);
							setDragOverFolderId(null);
						},
						onDragOver: (e) => {
							e.preventDefault();
							e.stopPropagation();
							setDragOverFolderId(folder.id);
						},
						onDragLeave: () => {
							if (dragOverFolderId === folder.id) setDragOverFolderId(null);
						},
						onDrop: (e) => handleFolderDrop(e, folder.id),
						style: { paddingLeft: `${4 + depth * 12}px` },
						onClick: () => onSelectFolder(folder.id),
						className: `group flex h-7 cursor-pointer items-center gap-1 rounded pr-1.5 text-xs transition-colors ${isDragOver ? "bg-primary/25 text-foreground ring-1 ring-primary" : isActive ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground" : "text-sidebar-foreground hover:bg-sidebar-accent/70"}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
								type: "button",
								onClick: (e) => {
									e.stopPropagation();
									onToggleExpandFolder(folder.id);
								},
								className: "flex h-4 w-4 shrink-0 items-center justify-center rounded text-muted-foreground hover:text-foreground",
								"aria-label": isExpanded ? "Collapse folder" : "Expand folder",
								children: hasChildren ? isExpanded ? /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(ChevronDown, { className: "h-3 w-3" }, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 373,
									columnNumber: 19
								}, this) : /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(ChevronRight, { className: "h-3 w-3" }, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 375,
									columnNumber: 19
								}, this) : /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { className: "h-3 w-3" }, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 378,
									columnNumber: 17
								}, this)
							}, void 0, false, {
								fileName: _jsxFileName$9,
								lineNumber: 362,
								columnNumber: 13
							}, this),
							isExpanded ? /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(FolderOpen, { className: "h-3.5 w-3.5 shrink-0 text-primary/85" }, void 0, false, {
								fileName: _jsxFileName$9,
								lineNumber: 383,
								columnNumber: 15
							}, this) : /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Folder, { className: "h-3.5 w-3.5 shrink-0 text-muted-foreground" }, void 0, false, {
								fileName: _jsxFileName$9,
								lineNumber: 385,
								columnNumber: 15
							}, this),
							isRenaming ? /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("form", {
								onSubmit: submitRename,
								onClick: (e) => e.stopPropagation(),
								className: "flex min-w-0 flex-1 items-center gap-1",
								children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("input", {
									autoFocus: true,
									value: renameVal,
									onChange: (e) => setRenameVal(e.target.value),
									onBlur: submitRename,
									onKeyDown: (e) => {
										if (e.key === "Escape") setRenamingId(null);
									},
									className: "min-w-0 flex-1 rounded border border-ring bg-background px-1 py-0.5 text-xs text-foreground outline-none"
								}, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 394,
									columnNumber: 17
								}, this)
							}, void 0, false, {
								fileName: _jsxFileName$9,
								lineNumber: 389,
								columnNumber: 15
							}, this) : /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
								className: "min-w-0 flex-1 truncate",
								children: folder.name
							}, void 0, false, {
								fileName: _jsxFileName$9,
								lineNumber: 406,
								columnNumber: 15
							}, this),
							!isRenaming && /* @__PURE__ */ (void 0)(import_jsx_dev_runtime.Fragment, { children: [/* @__PURE__ */ (void 0)("span", {
								className: "shrink-0 font-mono text-[10px] tabular-nums text-muted-foreground/80 group-hover:hidden",
								children: filesCount + subfoldersCount
							}, void 0, false, {
								fileName: _jsxFileName$9,
								lineNumber: 411,
								columnNumber: 17
							}, this), /* @__PURE__ */ (void 0)("div", {
								className: "hidden shrink-0 items-center gap-0.5 group-hover:flex",
								children: [/* @__PURE__ */ (void 0)("button", {
									type: "button",
									onClick: (e) => {
										e.stopPropagation();
										setCreatingInParent(folder.id);
										setNewFolderName("");
										if (!isExpanded) onToggleExpandFolder(folder.id);
									},
									className: "rounded p-0.5 text-muted-foreground hover:bg-background/60 hover:text-foreground",
									title: "New subfolder",
									"aria-label": "New subfolder",
									children: /* @__PURE__ */ (void 0)(Plus, { className: "h-3 w-3" }, void 0, false, {
										fileName: _jsxFileName$9,
										lineNumber: 427,
										columnNumber: 21
									}, this)
								}, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 415,
									columnNumber: 19
								}, this), folder.id !== "kb-root" && /* @__PURE__ */ (void 0)(import_jsx_dev_runtime.Fragment, { children: [/* @__PURE__ */ (void 0)("button", {
									type: "button",
									onClick: (e) => {
										e.stopPropagation();
										setRenamingId({
											kind: "folder",
											id: folder.id
										});
										setRenameVal(folder.name);
									},
									className: "rounded p-0.5 text-muted-foreground hover:bg-background/60 hover:text-foreground",
									title: "Rename folder",
									"aria-label": "Rename folder",
									children: /* @__PURE__ */ (void 0)(Pencil, { className: "h-3 w-3" }, void 0, false, {
										fileName: _jsxFileName$9,
										lineNumber: 442,
										columnNumber: 25
									}, this)
								}, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 431,
									columnNumber: 23
								}, this), /* @__PURE__ */ (void 0)("button", {
									type: "button",
									onClick: (e) => {
										e.stopPropagation();
										onDeleteFolder(folder.id);
									},
									className: "rounded p-0.5 text-muted-foreground hover:bg-background/60 hover:text-destructive",
									title: "Delete folder",
									"aria-label": "Delete folder",
									children: /* @__PURE__ */ (void 0)(Trash2, { className: "h-3 w-3" }, void 0, false, {
										fileName: _jsxFileName$9,
										lineNumber: 454,
										columnNumber: 25
									}, this)
								}, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 444,
									columnNumber: 23
								}, this)] }, void 0, true, {
									fileName: _jsxFileName$9,
									lineNumber: 430,
									columnNumber: 21
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$9,
								lineNumber: 414,
								columnNumber: 17
							}, this)] }, void 0, true, {
								fileName: _jsxFileName$9,
								lineNumber: 410,
								columnNumber: 15
							}, this)
						]
					}, void 0, true, {
						fileName: _jsxFileName$9,
						lineNumber: 329,
						columnNumber: 11
					}, this),
					creatingInParent === folder.id && /* @__PURE__ */ (void 0)("form", {
						onSubmit: submitCreateFolder,
						style: { paddingLeft: `${20 + depth * 12}px` },
						className: "my-1 flex items-center gap-1 pr-1.5",
						children: [
							/* @__PURE__ */ (void 0)("input", {
								autoFocus: true,
								value: newFolderName,
								onChange: (e) => setNewFolderName(e.target.value),
								onKeyDown: (e) => {
									if (e.key === "Escape") setCreatingInParent(null);
								},
								placeholder: "Folder name...",
								className: "min-w-0 flex-1 rounded border border-ring bg-background px-1.5 py-0.5 text-xs text-foreground outline-none"
							}, void 0, false, {
								fileName: _jsxFileName$9,
								lineNumber: 469,
								columnNumber: 15
							}, this),
							/* @__PURE__ */ (void 0)("button", {
								type: "submit",
								className: "rounded bg-primary p-1 text-primary-foreground hover:bg-primary/90",
								title: "Create",
								children: /* @__PURE__ */ (void 0)(Check, { className: "h-3 w-3" }, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 484,
									columnNumber: 17
								}, this)
							}, void 0, false, {
								fileName: _jsxFileName$9,
								lineNumber: 479,
								columnNumber: 15
							}, this),
							/* @__PURE__ */ (void 0)("button", {
								type: "button",
								onClick: () => setCreatingInParent(null),
								className: "rounded p-1 text-muted-foreground hover:text-foreground",
								title: "Cancel",
								children: /* @__PURE__ */ (void 0)(X, { className: "h-3 w-3" }, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 492,
									columnNumber: 17
								}, this)
							}, void 0, false, {
								fileName: _jsxFileName$9,
								lineNumber: 486,
								columnNumber: 15
							}, this)
						]
					}, void 0, true, {
						fileName: _jsxFileName$9,
						lineNumber: 464,
						columnNumber: 13
					}, this),
					isExpanded && /* @__PURE__ */ (void 0)("div", { children: [renderFolderBranch(folder.id, depth + 1), childFiles.map((file) => renderFileRow(file, depth + 1))] }, void 0, true, {
						fileName: _jsxFileName$9,
						lineNumber: 498,
						columnNumber: 13
					}, this)
				]
			}, folder.id, true, {
				fileName: _jsxFileName$9,
				lineNumber: 328,
				columnNumber: 9
			}, this);
		});
	};
	const searchMatchingFolders = query ? folders.filter((f) => f.name.toLowerCase().includes(query)) : [];
	const searchMatchingFiles = query ? files.filter((f) => f.name.toLowerCase().includes(query) || f.tags.some((t) => t.toLowerCase().includes(query))) : [];
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
		className: "mt-3 border-t border-sidebar-border pt-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				className: "flex items-center justify-between px-2 pb-1.5",
				children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
					className: "text-[11px] font-semibold uppercase tracking-wider text-muted-foreground",
					children: "Knowledge Base"
				}, void 0, false, {
					fileName: _jsxFileName$9,
					lineNumber: 523,
					columnNumber: 9
				}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "flex items-center gap-0.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
							type: "button",
							onClick: () => {
								onChangeTab("folders");
								setCreatingInParent(activeFolderId || "kb-root");
								setNewFolderName("");
							},
							className: "rounded p-1 text-muted-foreground hover:bg-sidebar-accent hover:text-foreground",
							title: "New folder",
							"aria-label": "Create knowledge base folder",
							children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(FolderPlus, { className: "h-3.5 w-3.5" }, void 0, false, {
								fileName: _jsxFileName$9,
								lineNumber: 538,
								columnNumber: 13
							}, this)
						}, void 0, false, {
							fileName: _jsxFileName$9,
							lineNumber: 527,
							columnNumber: 11
						}, this),
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
							type: "button",
							onClick: () => uploadInputRef.current?.click(),
							className: "rounded p-1 text-muted-foreground hover:bg-sidebar-accent hover:text-foreground",
							title: "Upload files to active folder",
							"aria-label": "Upload knowledge base files",
							children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Upload, { className: "h-3.5 w-3.5" }, void 0, false, {
								fileName: _jsxFileName$9,
								lineNumber: 547,
								columnNumber: 13
							}, this)
						}, void 0, false, {
							fileName: _jsxFileName$9,
							lineNumber: 540,
							columnNumber: 11
						}, this),
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("input", {
							ref: uploadInputRef,
							type: "file",
							multiple: true,
							accept: ".pdf,.doc,.docx,.md,.markdown,.txt,.text,image/*",
							className: "hidden",
							onChange: (e) => {
								const picked = Array.from(e.target.files ?? []);
								if (picked.length) onUploadFiles(picked, activeFolderId || "kb-root");
								e.target.value = "";
							}
						}, void 0, false, {
							fileName: _jsxFileName$9,
							lineNumber: 549,
							columnNumber: 11
						}, this)
					]
				}, void 0, true, {
					fileName: _jsxFileName$9,
					lineNumber: 526,
					columnNumber: 9
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$9,
				lineNumber: 522,
				columnNumber: 7
			}, this),
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				className: "px-2 pb-2",
				children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "flex items-center gap-1.5 rounded border border-sidebar-border bg-background/40 px-2 py-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Search, { className: "h-3 w-3 shrink-0 text-muted-foreground" }, void 0, false, {
							fileName: _jsxFileName$9,
							lineNumber: 567,
							columnNumber: 11
						}, this),
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("input", {
							value: search,
							onChange: (e) => setSearch(e.target.value),
							placeholder: "Search files & folders...",
							className: "min-w-0 flex-1 bg-transparent text-xs text-foreground outline-none placeholder:text-muted-foreground"
						}, void 0, false, {
							fileName: _jsxFileName$9,
							lineNumber: 568,
							columnNumber: 11
						}, this),
						search && /* @__PURE__ */ (void 0)("button", {
							type: "button",
							onClick: () => setSearch(""),
							className: "text-muted-foreground hover:text-foreground",
							children: /* @__PURE__ */ (void 0)(X, { className: "h-3 w-3" }, void 0, false, {
								fileName: _jsxFileName$9,
								lineNumber: 580,
								columnNumber: 15
							}, this)
						}, void 0, false, {
							fileName: _jsxFileName$9,
							lineNumber: 575,
							columnNumber: 13
						}, this)
					]
				}, void 0, true, {
					fileName: _jsxFileName$9,
					lineNumber: 566,
					columnNumber: 9
				}, this)
			}, void 0, false, {
				fileName: _jsxFileName$9,
				lineNumber: 565,
				columnNumber: 7
			}, this),
			!query && /* @__PURE__ */ (void 0)("div", {
				className: "mx-2 mb-2 grid grid-cols-2 rounded border border-sidebar-border bg-background/30 p-0.5 text-[11px]",
				children: [/* @__PURE__ */ (void 0)("button", {
					type: "button",
					onClick: () => {
						onChangeTab("folders");
						setActiveTag(null);
					},
					className: `rounded-sm py-1 font-medium transition-colors ${sidebarTab === "folders" ? "bg-sidebar-accent text-sidebar-accent-foreground" : "text-muted-foreground hover:text-foreground"}`,
					children: "Folders"
				}, void 0, false, {
					fileName: _jsxFileName$9,
					lineNumber: 589,
					columnNumber: 11
				}, this), /* @__PURE__ */ (void 0)("button", {
					type: "button",
					onClick: () => onChangeTab("tags"),
					className: `rounded-sm py-1 font-medium transition-colors ${sidebarTab === "tags" ? "bg-sidebar-accent text-sidebar-accent-foreground" : "text-muted-foreground hover:text-foreground"}`,
					children: "Tags"
				}, void 0, false, {
					fileName: _jsxFileName$9,
					lineNumber: 603,
					columnNumber: 11
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$9,
				lineNumber: 588,
				columnNumber: 9
			}, this),
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				className: "px-1",
				children: query ? /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "space-y-1",
					children: [
						searchMatchingFolders.map((fld) => /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							onClick: () => onSelectFolder(fld.id),
							className: "flex h-7 cursor-pointer items-center gap-1.5 rounded px-2 text-xs text-sidebar-foreground hover:bg-sidebar-accent",
							children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Folder, { className: "h-3.5 w-3.5 text-muted-foreground" }, void 0, false, {
								fileName: _jsxFileName$9,
								lineNumber: 627,
								columnNumber: 17
							}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
								className: "flex-1 truncate",
								children: fld.name
							}, void 0, false, {
								fileName: _jsxFileName$9,
								lineNumber: 628,
								columnNumber: 17
							}, this)]
						}, fld.id, true, {
							fileName: _jsxFileName$9,
							lineNumber: 622,
							columnNumber: 15
						}, this)),
						searchMatchingFiles.map((file) => renderFileRow(file, 0)),
						searchMatchingFolders.length === 0 && searchMatchingFiles.length === 0 && /* @__PURE__ */ (void 0)("p", {
							className: "px-2 py-2 text-xs text-muted-foreground",
							children: "No matching files or folders."
						}, void 0, false, {
							fileName: _jsxFileName$9,
							lineNumber: 633,
							columnNumber: 15
						}, this)
					]
				}, void 0, true, {
					fileName: _jsxFileName$9,
					lineNumber: 620,
					columnNumber: 11
				}, this) : sidebarTab === "folders" ? /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "space-y-0.5",
					children: renderFolderBranch(null, 0)
				}, void 0, false, {
					fileName: _jsxFileName$9,
					lineNumber: 639,
					columnNumber: 11
				}, this) : /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "space-y-1 px-1",
					children: [allTags.length === 0 && /* @__PURE__ */ (void 0)("p", {
						className: "px-2 py-2 text-xs text-muted-foreground",
						children: "No tags yet."
					}, void 0, false, {
						fileName: _jsxFileName$9,
						lineNumber: 643,
						columnNumber: 15
					}, this), allTags.map((tag) => {
						const taggedFiles = files.filter((f) => f.tags.includes(tag));
						const isOpen = activeTag === tag;
						return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", { children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
							type: "button",
							onClick: () => setActiveTag(isOpen ? null : tag),
							className: `flex h-7 w-full items-center gap-1.5 rounded px-2 text-xs transition-colors ${isOpen ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground" : "text-sidebar-foreground hover:bg-sidebar-accent/70"}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Tag, { className: "h-3 w-3 text-primary/80" }, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 659,
									columnNumber: 21
								}, this),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
									className: "flex-1 truncate text-left",
									children: tag
								}, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 660,
									columnNumber: 21
								}, this),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
									className: "font-mono text-[10px] tabular-nums text-muted-foreground",
									children: taggedFiles.length
								}, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 661,
									columnNumber: 21
								}, this)
							]
						}, void 0, true, {
							fileName: _jsxFileName$9,
							lineNumber: 650,
							columnNumber: 19
						}, this), isOpen && /* @__PURE__ */ (void 0)("div", {
							className: "mt-0.5 space-y-0.5",
							children: taggedFiles.map((file) => renderFileRow(file, 1))
						}, void 0, false, {
							fileName: _jsxFileName$9,
							lineNumber: 666,
							columnNumber: 21
						}, this)] }, tag, true, {
							fileName: _jsxFileName$9,
							lineNumber: 649,
							columnNumber: 17
						}, this);
					})]
				}, void 0, true, {
					fileName: _jsxFileName$9,
					lineNumber: 641,
					columnNumber: 11
				}, this)
			}, void 0, false, {
				fileName: _jsxFileName$9,
				lineNumber: 618,
				columnNumber: 7
			}, this)
		]
	}, void 0, true, {
		fileName: _jsxFileName$9,
		lineNumber: 520,
		columnNumber: 5
	}, this);
}
/**
* Ported AXISTRATUM preview engine helpers from AXISTRATUM_Wiki_Viewer_Toolbar_Fixed.html:
* - docxText: pure-browser ZIP + XML paragraph extractor
* - safeExternalUrl: http/https scheme validation
* - clampViewerWidth: split-pane width constraints matching #axDivider
* - loadPdfJs: dynamic browser-only pdfjs-dist loader (SSR-safe)
* - exportFileCopy: non-destructive Save Copy download helper
*/
function safeExternalUrl(url) {
	try {
		const parsed = new URL(url);
		return parsed.protocol === "http:" || parsed.protocol === "https:";
	} catch {
		return false;
	}
}
function clampViewerWidth(nextWidth, viewportWidth) {
	const maxW = Math.max(360, viewportWidth - 340);
	return Math.round(Math.min(maxW, Math.max(320, nextWidth)));
}
/**
* Ported directly from AXISTRATUM's `docxText(file)` implementation.
* Extracts text paragraphs from word/document.xml inside a .docx archive.
*/
async function docxText(fileOrBuffer) {
	const b = fileOrBuffer instanceof ArrayBuffer ? fileOrBuffer : await fileOrBuffer.arrayBuffer();
	const v = new DataView(b);
	const u = new Uint8Array(b);
	let end = -1;
	for (let i = b.byteLength - 22; i >= Math.max(0, b.byteLength - 65557); i--) if (v.getUint32(i, true) === 101010256) {
		end = i;
		break;
	}
	if (end < 0) throw new Error("Invalid ZIP");
	let pos = v.getUint32(end + 16, true);
	const count = v.getUint16(end + 10, true);
	const decoder = new TextDecoder();
	for (let i = 0; i < count; i++) {
		if (v.getUint32(pos, true) !== 33639248) break;
		const method = v.getUint16(pos + 10, true);
		const size = v.getUint32(pos + 20, true);
		const n = v.getUint16(pos + 28, true);
		const x = v.getUint16(pos + 30, true);
		const c = v.getUint16(pos + 32, true);
		const off = v.getUint32(pos + 42, true);
		if (decoder.decode(u.slice(pos + 46, pos + 46 + n)) === "word/document.xml") {
			const start = off + 30 + v.getUint16(off + 26, true) + v.getUint16(off + 28, true);
			const raw = u.slice(start, start + size);
			let xml = null;
			if (method === 0) xml = decoder.decode(raw);
			else if (method === 8) {
				if (typeof DecompressionStream === "undefined") throw new Error("Deflate decompression unavailable in this browser");
				xml = await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text();
			}
			if (!xml) throw new Error("Unsupported compression");
			const doc = new DOMParser().parseFromString(xml, "application/xml");
			return Array.from(doc.getElementsByTagNameNS("*", "p")).map((p) => Array.from(p.getElementsByTagNameNS("*", "t")).map((t) => t.textContent ?? "").join("")).join("\n");
		}
		pos += 46 + n + x + c;
	}
	throw new Error("Document XML missing");
}
var pdfLibPromise = null;
async function loadPdfJs() {
	if (typeof window === "undefined") throw new Error("PDF engine only runs in the browser");
	if (!pdfLibPromise) pdfLibPromise = (async () => {
		const [pdfjs, workerUrlMod] = await Promise.all([import("../_libs/pdfjs-dist.mjs").then((n) => n.t), import("./pdf.worker.min-BDqvoJpD.mjs")]);
		pdfjs.GlobalWorkerOptions.workerSrc = workerUrlMod.default;
		return pdfjs;
	})().catch((err) => {
		pdfLibPromise = null;
		throw err;
	});
	return pdfLibPromise;
}
function exportFileCopy(fileName, contentOrBlob, mimeType = "text/plain;charset=utf-8") {
	if (typeof window === "undefined") return;
	const blob = contentOrBlob instanceof Blob ? contentOrBlob : new Blob([contentOrBlob], { type: mimeType });
	const url = URL.createObjectURL(blob);
	const a = document.createElement("a");
	a.href = url;
	a.download = fileName;
	a.click();
	window.setTimeout(() => URL.revokeObjectURL(url), 3e3);
}
var _jsxFileName$8 = "/app/applet/src/components/MarkdownRenderer.tsx";
function sanitizeHref(href) {
	if (!href) return null;
	if (href.startsWith("#")) return href;
	return safeExternalUrl(href) ? href : null;
}
function renderInline(tokens, keyPrefix) {
	if (!tokens) return [];
	return tokens.map((tok, i) => {
		const key = `${keyPrefix}-${i}`;
		switch (tok.type) {
			case "text": {
				const t = tok;
				if ("tokens" in t && Array.isArray(t.tokens)) return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: renderInline(t.tokens, key) }, key, false, {
					fileName: _jsxFileName$8,
					lineNumber: 19,
					columnNumber: 18
				}, this);
				return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: t.text }, key, false, {
					fileName: _jsxFileName$8,
					lineNumber: 21,
					columnNumber: 16
				}, this);
			}
			case "escape": return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: tok.text }, key, false, {
				fileName: _jsxFileName$8,
				lineNumber: 24,
				columnNumber: 16
			}, this);
			case "strong": return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("strong", {
				className: "font-semibold text-foreground",
				children: renderInline(tok.tokens, key)
			}, key, false, {
				fileName: _jsxFileName$8,
				lineNumber: 27,
				columnNumber: 11
			}, this);
			case "em": return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("em", {
				className: "italic",
				children: renderInline(tok.tokens, key)
			}, key, false, {
				fileName: _jsxFileName$8,
				lineNumber: 33,
				columnNumber: 11
			}, this);
			case "del": return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("del", {
				className: "line-through opacity-75",
				children: renderInline(tok.tokens, key)
			}, key, false, {
				fileName: _jsxFileName$8,
				lineNumber: 39,
				columnNumber: 11
			}, this);
			case "codespan": return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("code", {
				className: "rounded bg-white/10 px-1.5 py-0.5 font-mono text-[0.86em] text-blue-200",
				children: tok.text
			}, key, false, {
				fileName: _jsxFileName$8,
				lineNumber: 45,
				columnNumber: 11
			}, this);
			case "br": return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("br", {}, key, false, {
				fileName: _jsxFileName$8,
				lineNumber: 53,
				columnNumber: 16
			}, this);
			case "link": {
				const link = tok;
				const safe = sanitizeHref(link.href);
				if (!safe) return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: renderInline(link.tokens, key) }, key, false, {
					fileName: _jsxFileName$8,
					lineNumber: 58,
					columnNumber: 18
				}, this);
				return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("a", {
					href: safe,
					target: safe.startsWith("#") ? void 0 : "_blank",
					rel: safe.startsWith("#") ? void 0 : "noopener noreferrer",
					className: "text-blue-400 underline underline-offset-2 hover:text-blue-300",
					children: renderInline(link.tokens, key)
				}, key, false, {
					fileName: _jsxFileName$8,
					lineNumber: 61,
					columnNumber: 11
				}, this);
			}
			case "image": {
				const img = tok;
				const safe = sanitizeHref(img.href);
				if (!safe) return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: [
					"[",
					img.text || "image",
					"]"
				] }, key, true, {
					fileName: _jsxFileName$8,
					lineNumber: 75,
					columnNumber: 27
				}, this);
				return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("img", {
					src: safe,
					alt: img.text || "",
					className: "my-2 max-h-80 rounded border border-border object-contain"
				}, key, false, {
					fileName: _jsxFileName$8,
					lineNumber: 77,
					columnNumber: 11
				}, this);
			}
			default: return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "raw" in tok ? String(tok.raw) : "" }, key, false, {
				fileName: _jsxFileName$8,
				lineNumber: 86,
				columnNumber: 16
			}, this);
		}
	});
}
function renderBlock(tok, idx) {
	const key = `md-${idx}`;
	switch (tok.type) {
		case "space": return null;
		case "hr": return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("hr", { className: "my-5 border-border" }, key, false, {
			fileName: _jsxFileName$8,
			lineNumber: 97,
			columnNumber: 14
		}, this);
		case "heading": {
			const h = tok;
			const content = renderInline(h.tokens, key);
			if (h.depth === 1) return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("h1", {
				className: "mt-5 mb-2.5 text-2xl font-bold tracking-tight text-foreground",
				children: content
			}, key, false, {
				fileName: _jsxFileName$8,
				lineNumber: 103,
				columnNumber: 11
			}, this);
			if (h.depth === 2) return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("h2", {
				className: "mt-5 mb-2 border-b border-border/70 pb-1.5 text-lg font-semibold text-foreground",
				children: content
			}, key, false, {
				fileName: _jsxFileName$8,
				lineNumber: 110,
				columnNumber: 11
			}, this);
			if (h.depth === 3) return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("h3", {
				className: "mt-4 mb-1.5 text-base font-semibold text-foreground",
				children: content
			}, key, false, {
				fileName: _jsxFileName$8,
				lineNumber: 120,
				columnNumber: 11
			}, this);
			return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("h4", {
				className: "mt-3 mb-1 text-sm font-semibold text-foreground",
				children: content
			}, key, false, {
				fileName: _jsxFileName$8,
				lineNumber: 126,
				columnNumber: 9
			}, this);
		}
		case "paragraph": return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
			className: "my-2.5 text-sm leading-7 text-foreground/90",
			children: renderInline(tok.tokens, key)
		}, key, false, {
			fileName: _jsxFileName$8,
			lineNumber: 133,
			columnNumber: 9
		}, this);
		case "blockquote": return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("blockquote", {
			className: "my-3 border-l-2 border-primary/80 bg-white/[0.03] px-3.5 py-2 text-sm text-muted-foreground",
			children: tok.tokens.map((child, ci) => renderBlock(child, idx * 100 + ci))
		}, key, false, {
			fileName: _jsxFileName$8,
			lineNumber: 139,
			columnNumber: 9
		}, this);
		case "code": {
			const c = tok;
			return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				className: "my-3 overflow-hidden rounded-md border border-border bg-[#111215]",
				children: [c.lang && /* @__PURE__ */ (void 0)("div", {
					className: "border-b border-border px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground",
					children: c.lang
				}, void 0, false, {
					fileName: _jsxFileName$8,
					lineNumber: 154,
					columnNumber: 13
				}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("pre", {
					className: "overflow-x-auto p-3 font-mono text-xs leading-relaxed text-neutral-200",
					children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("code", { children: c.text }, void 0, false, {
						fileName: _jsxFileName$8,
						lineNumber: 159,
						columnNumber: 13
					}, this)
				}, void 0, false, {
					fileName: _jsxFileName$8,
					lineNumber: 158,
					columnNumber: 11
				}, this)]
			}, key, true, {
				fileName: _jsxFileName$8,
				lineNumber: 149,
				columnNumber: 9
			}, this);
		}
		case "list": {
			const list = tok;
			const Tag = list.ordered ? "ol" : "ul";
			return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Tag, {
				className: `my-2.5 space-y-1 pl-5 text-sm leading-7 text-foreground/90 ${list.ordered ? "list-decimal" : "list-disc"}`,
				children: list.items.map((item, ii) => /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("li", {
					className: item.task ? "list-none -ml-4 flex gap-2" : "",
					children: [item.task && /* @__PURE__ */ (void 0)("input", {
						type: "checkbox",
						readOnly: true,
						checked: Boolean(item.checked),
						className: "mt-2 h-3.5 w-3.5 accent-primary"
					}, void 0, false, {
						fileName: _jsxFileName$8,
						lineNumber: 177,
						columnNumber: 17
					}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "min-w-0 flex-1",
						children: item.tokens.map((sub, si) => sub.type === "text" && "tokens" in sub && Array.isArray(sub.tokens) ? /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: renderInline(sub.tokens, `${key}-li-${ii}-${si}`) }, `${key}-li-${ii}-${si}`, false, {
							fileName: _jsxFileName$8,
							lineNumber: 187,
							columnNumber: 21
						}, this) : sub.type === "text" ? /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: sub.text }, `${key}-li-${ii}-${si}`, false, {
							fileName: _jsxFileName$8,
							lineNumber: 191,
							columnNumber: 21
						}, this) : renderBlock(sub, idx * 1e3 + ii * 10 + si))
					}, void 0, false, {
						fileName: _jsxFileName$8,
						lineNumber: 184,
						columnNumber: 15
					}, this)]
				}, `${key}-li-${ii}`, true, {
					fileName: _jsxFileName$8,
					lineNumber: 175,
					columnNumber: 13
				}, this))
			}, key, false, {
				fileName: _jsxFileName$8,
				lineNumber: 168,
				columnNumber: 9
			}, this);
		}
		case "table": {
			const tbl = tok;
			return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				className: "my-3 overflow-x-auto rounded border border-border",
				children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("table", {
					className: "w-full border-collapse text-left text-xs",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("thead", {
						className: "bg-white/[0.04]",
						children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("tr", { children: tbl.header.map((cell, ci) => /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("th", {
							className: "border-b border-border px-3 py-2 font-semibold",
							children: renderInline(cell.tokens, `${key}-th-${ci}`)
						}, `${key}-th-${ci}`, false, {
							fileName: _jsxFileName$8,
							lineNumber: 210,
							columnNumber: 19
						}, this)) }, void 0, false, {
							fileName: _jsxFileName$8,
							lineNumber: 208,
							columnNumber: 15
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$8,
						lineNumber: 207,
						columnNumber: 13
					}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("tbody", { children: tbl.rows.map((row, ri) => /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("tr", {
						className: "border-t border-border/60",
						children: row.map((cell, ci) => /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("td", {
							className: "px-3 py-2 text-foreground/90",
							children: renderInline(cell.tokens, `${key}-td-${ri}-${ci}`)
						}, `${key}-td-${ri}-${ci}`, false, {
							fileName: _jsxFileName$8,
							lineNumber: 223,
							columnNumber: 21
						}, this))
					}, `${key}-tr-${ri}`, false, {
						fileName: _jsxFileName$8,
						lineNumber: 221,
						columnNumber: 17
					}, this)) }, void 0, false, {
						fileName: _jsxFileName$8,
						lineNumber: 219,
						columnNumber: 13
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$8,
					lineNumber: 206,
					columnNumber: 11
				}, this)
			}, key, false, {
				fileName: _jsxFileName$8,
				lineNumber: 205,
				columnNumber: 9
			}, this);
		}
		case "html": return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("pre", {
			className: "my-2 overflow-x-auto rounded bg-white/5 p-2 font-mono text-xs text-muted-foreground",
			children: tok.text
		}, key, false, {
			fileName: _jsxFileName$8,
			lineNumber: 237,
			columnNumber: 9
		}, this);
		default: return null;
	}
}
function MarkdownRenderer({ markdown, className = "" }) {
	const tokens = O.lexer(markdown || "");
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
		className: `min-w-0 break-words ${className}`,
		children: tokens.map((tok, idx) => renderBlock(tok, idx))
	}, void 0, false, {
		fileName: _jsxFileName$8,
		lineNumber: 258,
		columnNumber: 5
	}, this);
}
var _jsxFileName$7 = "/app/applet/src/components/blocks/RichBlocks.tsx";
function ResizableFrame({ block, onPatch, minHeight = 140, allowHeight = true, children }) {
	const containerRef = (0, import_react.useRef)(null);
	const widthPct = block.widthPct ?? 100;
	const heightPx = block.heightPx;
	const startResize = (e, axes) => {
		e.preventDefault();
		e.stopPropagation();
		const el = containerRef.current;
		const parentEl = el?.parentElement;
		if (!el || !parentEl) return;
		const startX = e.clientX;
		const startY = e.clientY;
		const startW = el.getBoundingClientRect().width;
		const parentW = parentEl.getBoundingClientRect().width || 1;
		const startH = heightPx ?? el.getBoundingClientRect().height;
		const onMove = (ev) => {
			const nextPatch = {};
			if (axes.width) {
				const dx = ev.clientX - startX;
				nextPatch.widthPct = Math.round(Math.min(100, Math.max(30, (startW + dx) / parentW * 100)));
			}
			if (axes.height && allowHeight) {
				const dy = ev.clientY - startY;
				nextPatch.heightPx = Math.round(Math.min(720, Math.max(minHeight, startH + dy)));
			}
			onPatch(nextPatch);
		};
		const onUp = () => {
			window.removeEventListener("pointermove", onMove);
			window.removeEventListener("pointerup", onUp);
		};
		window.addEventListener("pointermove", onMove);
		window.addEventListener("pointerup", onUp);
	};
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
		ref: containerRef,
		style: { width: `${widthPct}%` },
		className: "group/frame relative max-w-full rounded-lg border border-border bg-card/80 transition-[border-color] hover:border-ring/50",
		children: [
			children,
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				role: "separator",
				"aria-orientation": "vertical",
				title: "Drag to resize width",
				onPointerDown: (e) => startResize(e, { width: true }),
				className: "absolute right-0 top-3 bottom-3 w-1.5 cursor-ew-resize rounded-full bg-transparent opacity-0 transition-opacity hover:bg-primary/60 group-hover/frame:opacity-100"
			}, void 0, false, {
				fileName: _jsxFileName$7,
				lineNumber: 126,
				columnNumber: 7
			}, this),
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				title: allowHeight ? "Drag to resize width & height" : "Drag to resize width",
				onPointerDown: (e) => startResize(e, {
					width: true,
					height: allowHeight
				}),
				className: "absolute right-1 bottom-1 flex h-4 w-4 cursor-nwse-resize items-center justify-center rounded text-muted-foreground opacity-0 transition-opacity hover:text-foreground group-hover/frame:opacity-100",
				children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Maximize2, { className: "h-2.5 w-2.5 rotate-90" }, void 0, false, {
					fileName: _jsxFileName$7,
					lineNumber: 140,
					columnNumber: 9
				}, this)
			}, void 0, false, {
				fileName: _jsxFileName$7,
				lineNumber: 135,
				columnNumber: 7
			}, this),
			widthPct < 100 && /* @__PURE__ */ (void 0)("span", {
				className: "pointer-events-none absolute top-1.5 right-2 rounded bg-background/80 px-1.5 py-0.5 text-[10px] text-muted-foreground opacity-0 group-hover/frame:opacity-100",
				children: [
					widthPct,
					"%",
					allowHeight && heightPx ? ` · ${heightPx}px` : ""
				]
			}, void 0, true, {
				fileName: _jsxFileName$7,
				lineNumber: 144,
				columnNumber: 9
			}, this)
		]
	}, void 0, true, {
		fileName: _jsxFileName$7,
		lineNumber: 118,
		columnNumber: 5
	}, this);
}
function ImageBlockView({ block, onPatch }) {
	const img = block.data?.image ?? {
		src: "",
		alt: "Study figure",
		caption: "",
		fit: "contain"
	};
	const [editingUrl, setEditingUrl] = (0, import_react.useState)(!img.src);
	const fileRef = (0, import_react.useRef)(null);
	const heightPx = block.heightPx ?? 260;
	const setImg = (patch) => onPatch({ data: {
		...block.data,
		image: {
			...img,
			...patch
		}
	} });
	const onFile = (file) => {
		if (!file) return;
		const reader = new FileReader();
		reader.onload = () => {
			if (typeof reader.result === "string") {
				setImg({
					src: reader.result,
					alt: file.name
				});
				setEditingUrl(false);
			}
		};
		reader.readAsDataURL(file);
	};
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(ResizableFrame, {
		block,
		onPatch,
		minHeight: 120,
		children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
			className: "p-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "mb-2 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
						className: "flex items-center gap-1.5 font-medium text-foreground/80",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(ImagePlus, { className: "h-3.5 w-3.5" }, void 0, false, {
							fileName: _jsxFileName$7,
							lineNumber: 184,
							columnNumber: 13
						}, this), " Image"]
					}, void 0, true, {
						fileName: _jsxFileName$7,
						lineNumber: 183,
						columnNumber: 11
					}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "flex items-center gap-1.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
								type: "button",
								onClick: () => setImg({ fit: img.fit === "contain" ? "cover" : "contain" }),
								className: "rounded border border-border px-2 py-0.5 hover:bg-accent",
								children: img.fit === "contain" ? "Fit" : "Fill"
							}, void 0, false, {
								fileName: _jsxFileName$7,
								lineNumber: 187,
								columnNumber: 13
							}, this),
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
								type: "button",
								onClick: () => fileRef.current?.click(),
								className: "flex items-center gap-1 rounded border border-border px-2 py-0.5 hover:bg-accent",
								children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Upload, { className: "h-3 w-3" }, void 0, false, {
									fileName: _jsxFileName$7,
									lineNumber: 199,
									columnNumber: 15
								}, this), " Upload"]
							}, void 0, true, {
								fileName: _jsxFileName$7,
								lineNumber: 194,
								columnNumber: 13
							}, this),
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
								type: "button",
								onClick: () => setEditingUrl((v) => !v),
								className: "rounded border border-border px-2 py-0.5 hover:bg-accent",
								children: editingUrl ? "Done" : "URL"
							}, void 0, false, {
								fileName: _jsxFileName$7,
								lineNumber: 201,
								columnNumber: 13
							}, this),
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("input", {
								ref: fileRef,
								type: "file",
								accept: "image/*",
								className: "hidden",
								onChange: (e) => onFile(e.target.files?.[0])
							}, void 0, false, {
								fileName: _jsxFileName$7,
								lineNumber: 208,
								columnNumber: 13
							}, this)
						]
					}, void 0, true, {
						fileName: _jsxFileName$7,
						lineNumber: 186,
						columnNumber: 11
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$7,
					lineNumber: 182,
					columnNumber: 9
				}, this),
				editingUrl && /* @__PURE__ */ (void 0)("div", {
					className: "mb-2 flex gap-2",
					children: /* @__PURE__ */ (void 0)("input", {
						type: "url",
						value: img.src,
						onChange: (e) => setImg({ src: e.target.value }),
						placeholder: "Paste image URL or upload an image file...",
						className: "flex-1 rounded border border-input bg-background/60 px-2.5 py-1.5 text-xs outline-none focus:border-ring"
					}, void 0, false, {
						fileName: _jsxFileName$7,
						lineNumber: 220,
						columnNumber: 13
					}, this)
				}, void 0, false, {
					fileName: _jsxFileName$7,
					lineNumber: 219,
					columnNumber: 11
				}, this),
				img.src ? /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					style: { height: `${heightPx}px` },
					className: "w-full overflow-hidden rounded bg-background/50",
					children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("img", {
						src: img.src,
						alt: img.alt || "Notebook image",
						className: `h-full w-full ${img.fit === "cover" ? "object-cover" : "object-contain"}`
					}, void 0, false, {
						fileName: _jsxFileName$7,
						lineNumber: 235,
						columnNumber: 13
					}, this)
				}, void 0, false, {
					fileName: _jsxFileName$7,
					lineNumber: 231,
					columnNumber: 11
				}, this) : /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
					type: "button",
					onClick: () => fileRef.current?.click(),
					className: "flex h-36 w-full flex-col items-center justify-center gap-2 rounded border border-dashed border-border text-xs text-muted-foreground hover:bg-accent/40",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(ImagePlus, { className: "h-6 w-6 opacity-60" }, void 0, false, {
						fileName: _jsxFileName$7,
						lineNumber: 247,
						columnNumber: 13
					}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "Click to upload an image or paste a URL above" }, void 0, false, {
						fileName: _jsxFileName$7,
						lineNumber: 248,
						columnNumber: 13
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$7,
					lineNumber: 242,
					columnNumber: 11
				}, this),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("input", {
					value: img.caption,
					onChange: (e) => setImg({ caption: e.target.value }),
					placeholder: "Add figure caption...",
					className: "mt-2 w-full bg-transparent text-xs text-muted-foreground outline-none placeholder:text-muted-foreground/60"
				}, void 0, false, {
					fileName: _jsxFileName$7,
					lineNumber: 252,
					columnNumber: 9
				}, this)
			]
		}, void 0, true, {
			fileName: _jsxFileName$7,
			lineNumber: 181,
			columnNumber: 7
		}, this)
	}, void 0, false, {
		fileName: _jsxFileName$7,
		lineNumber: 180,
		columnNumber: 5
	}, this);
}
function toEmbedUrl(url) {
	const trimmed = url.trim();
	if (!trimmed) return {
		kind: "empty",
		src: ""
	};
	const ytMatch = trimmed.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([A-Za-z0-9_-]{6,})/) ?? null;
	if (ytMatch?.[1]) return {
		kind: "iframe",
		src: `https://www.youtube.com/embed/${ytMatch[1]}`
	};
	const vimeoMatch = trimmed.match(/vimeo\.com\/(?:video\/)?(\d+)/);
	if (vimeoMatch?.[1]) return {
		kind: "iframe",
		src: `https://player.vimeo.com/video/${vimeoMatch[1]}`
	};
	return {
		kind: "video",
		src: trimmed
	};
}
function VideoBlockView({ block, onPatch }) {
	const vid = block.data?.video ?? {
		url: "",
		caption: ""
	};
	const [showInput, setShowInput] = (0, import_react.useState)(!vid.url);
	const heightPx = block.heightPx ?? 280;
	const resolved = toEmbedUrl(vid.url);
	const setVid = (patch) => onPatch({ data: {
		...block.data,
		video: {
			...vid,
			...patch
		}
	} });
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(ResizableFrame, {
		block,
		onPatch,
		minHeight: 160,
		children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
			className: "p-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "mb-2 flex items-center justify-between text-xs text-muted-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
						className: "flex items-center gap-1.5 font-medium text-foreground/80",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Film, { className: "h-3.5 w-3.5" }, void 0, false, {
							fileName: _jsxFileName$7,
							lineNumber: 295,
							columnNumber: 13
						}, this), " Video"]
					}, void 0, true, {
						fileName: _jsxFileName$7,
						lineNumber: 294,
						columnNumber: 11
					}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
						type: "button",
						onClick: () => setShowInput((v) => !v),
						className: "rounded border border-border px-2 py-0.5 hover:bg-accent",
						children: showInput ? "Done" : "Edit URL"
					}, void 0, false, {
						fileName: _jsxFileName$7,
						lineNumber: 297,
						columnNumber: 11
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$7,
					lineNumber: 293,
					columnNumber: 9
				}, this),
				showInput && /* @__PURE__ */ (void 0)("input", {
					type: "url",
					value: vid.url,
					onChange: (e) => setVid({ url: e.target.value }),
					placeholder: "Paste YouTube, Vimeo, or direct MP4/WebM video URL...",
					className: "mb-2 w-full rounded border border-input bg-background/60 px-2.5 py-1.5 text-xs outline-none focus:border-ring"
				}, void 0, false, {
					fileName: _jsxFileName$7,
					lineNumber: 307,
					columnNumber: 11
				}, this),
				resolved.kind === "iframe" && /* @__PURE__ */ (void 0)("iframe", {
					src: resolved.src,
					title: vid.caption || "Embedded video",
					style: { height: `${heightPx}px` },
					className: "w-full rounded border border-border bg-black",
					allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture",
					allowFullScreen: true
				}, void 0, false, {
					fileName: _jsxFileName$7,
					lineNumber: 317,
					columnNumber: 11
				}, this),
				resolved.kind === "video" && /* @__PURE__ */ (void 0)("video", {
					src: resolved.src,
					controls: true,
					style: { height: `${heightPx}px` },
					className: "w-full rounded bg-black object-contain"
				}, void 0, false, {
					fileName: _jsxFileName$7,
					lineNumber: 328,
					columnNumber: 11
				}, this),
				resolved.kind === "empty" && /* @__PURE__ */ (void 0)("div", {
					className: "flex h-36 items-center justify-center rounded border border-dashed border-border text-xs text-muted-foreground",
					children: "Paste a lecture or video URL above to embed"
				}, void 0, false, {
					fileName: _jsxFileName$7,
					lineNumber: 337,
					columnNumber: 11
				}, this),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("input", {
					value: vid.caption,
					onChange: (e) => setVid({ caption: e.target.value }),
					placeholder: "Add video notes or timestamp...",
					className: "mt-2 w-full bg-transparent text-xs text-muted-foreground outline-none placeholder:text-muted-foreground/60"
				}, void 0, false, {
					fileName: _jsxFileName$7,
					lineNumber: 342,
					columnNumber: 9
				}, this)
			]
		}, void 0, true, {
			fileName: _jsxFileName$7,
			lineNumber: 292,
			columnNumber: 7
		}, this)
	}, void 0, false, {
		fileName: _jsxFileName$7,
		lineNumber: 291,
		columnNumber: 5
	}, this);
}
function TableBlockView({ block, onPatch }) {
	const table = block.data?.table ?? {
		headers: ["Column 1", "Column 2"],
		rows: [["", ""]]
	};
	const setTable = (next) => onPatch({ data: {
		...block.data,
		table: next
	} });
	const updateHeader = (colIdx, val) => {
		const headers = [...table.headers];
		headers[colIdx] = val;
		setTable({
			...table,
			headers
		});
	};
	const updateCell = (rowIdx, colIdx, val) => {
		const rows = table.rows.map((r, ri) => ri === rowIdx ? r.map((c, ci) => ci === colIdx ? val : c) : r);
		setTable({
			...table,
			rows
		});
	};
	const addRow = () => setTable({
		...table,
		rows: [...table.rows, table.headers.map(() => "")]
	});
	const addCol = () => setTable({
		headers: [...table.headers, `Column ${table.headers.length + 1}`],
		rows: table.rows.map((r) => [...r, ""])
	});
	const removeRow = (rowIdx) => {
		if (table.rows.length <= 1) return;
		setTable({
			...table,
			rows: table.rows.filter((_, idx) => idx !== rowIdx)
		});
	};
	const removeCol = (colIdx) => {
		if (table.headers.length <= 1) return;
		setTable({
			headers: table.headers.filter((_, idx) => idx !== colIdx),
			rows: table.rows.map((r) => r.filter((_, idx) => idx !== colIdx))
		});
	};
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(ResizableFrame, {
		block,
		onPatch,
		allowHeight: false,
		children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
			className: "p-3",
			children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				className: "mb-2 flex items-center justify-between text-xs text-muted-foreground",
				children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
					className: "font-medium text-foreground/80",
					children: "Table"
				}, void 0, false, {
					fileName: _jsxFileName$7,
					lineNumber: 404,
					columnNumber: 11
				}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "flex items-center gap-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
						type: "button",
						onClick: addRow,
						className: "flex items-center gap-1 rounded border border-border px-2 py-0.5 hover:bg-accent",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Plus, { className: "h-3 w-3" }, void 0, false, {
							fileName: _jsxFileName$7,
							lineNumber: 411,
							columnNumber: 15
						}, this), " Row"]
					}, void 0, true, {
						fileName: _jsxFileName$7,
						lineNumber: 406,
						columnNumber: 13
					}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
						type: "button",
						onClick: addCol,
						className: "flex items-center gap-1 rounded border border-border px-2 py-0.5 hover:bg-accent",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Plus, { className: "h-3 w-3" }, void 0, false, {
							fileName: _jsxFileName$7,
							lineNumber: 418,
							columnNumber: 15
						}, this), " Col"]
					}, void 0, true, {
						fileName: _jsxFileName$7,
						lineNumber: 413,
						columnNumber: 13
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$7,
					lineNumber: 405,
					columnNumber: 11
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$7,
				lineNumber: 403,
				columnNumber: 9
			}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Table, { children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(TableRow, { children: [table.headers.map((h, ci) => /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(TableHead, {
				className: "group/col relative border border-border/60 p-1",
				children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "flex items-center gap-1",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("input", {
						value: h,
						onChange: (e) => updateHeader(ci, e.target.value),
						className: "w-full bg-transparent px-1.5 py-0.5 text-xs font-semibold text-foreground outline-none"
					}, void 0, false, {
						fileName: _jsxFileName$7,
						lineNumber: 429,
						columnNumber: 21
					}, this), table.headers.length > 1 && /* @__PURE__ */ (void 0)("button", {
						type: "button",
						onClick: () => removeCol(ci),
						title: "Remove column",
						className: "opacity-0 group-hover/col:opacity-100 text-muted-foreground hover:text-destructive",
						children: /* @__PURE__ */ (void 0)(Trash2, { className: "h-3 w-3" }, void 0, false, {
							fileName: _jsxFileName$7,
							lineNumber: 441,
							columnNumber: 25
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$7,
						lineNumber: 435,
						columnNumber: 23
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$7,
					lineNumber: 428,
					columnNumber: 19
				}, this)
			}, ci, false, {
				fileName: _jsxFileName$7,
				lineNumber: 427,
				columnNumber: 17
			}, this)), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(TableHead, { className: "w-7 border-none p-0" }, void 0, false, {
				fileName: _jsxFileName$7,
				lineNumber: 447,
				columnNumber: 15
			}, this)] }, void 0, true, {
				fileName: _jsxFileName$7,
				lineNumber: 425,
				columnNumber: 13
			}, this) }, void 0, false, {
				fileName: _jsxFileName$7,
				lineNumber: 424,
				columnNumber: 11
			}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(TableBody, { children: table.rows.map((row, ri) => /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(TableRow, {
				className: "group/row",
				children: [row.map((cell, ci) => /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(TableCell, {
					className: "border border-border/60 p-1",
					children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("input", {
						value: cell,
						onChange: (e) => updateCell(ri, ci, e.target.value),
						placeholder: "...",
						className: "w-full bg-transparent px-1.5 py-1 text-xs text-foreground outline-none placeholder:text-muted-foreground/40"
					}, void 0, false, {
						fileName: _jsxFileName$7,
						lineNumber: 455,
						columnNumber: 21
					}, this)
				}, ci, false, {
					fileName: _jsxFileName$7,
					lineNumber: 454,
					columnNumber: 19
				}, this)), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(TableCell, {
					className: "w-7 border-none p-1 text-center",
					children: table.rows.length > 1 && /* @__PURE__ */ (void 0)("button", {
						type: "button",
						onClick: () => removeRow(ri),
						title: "Remove row",
						className: "opacity-0 group-hover/row:opacity-100 text-muted-foreground hover:text-destructive",
						children: /* @__PURE__ */ (void 0)(Trash2, { className: "h-3 w-3" }, void 0, false, {
							fileName: _jsxFileName$7,
							lineNumber: 471,
							columnNumber: 23
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$7,
						lineNumber: 465,
						columnNumber: 21
					}, this)
				}, void 0, false, {
					fileName: _jsxFileName$7,
					lineNumber: 463,
					columnNumber: 17
				}, this)]
			}, ri, true, {
				fileName: _jsxFileName$7,
				lineNumber: 452,
				columnNumber: 15
			}, this)) }, void 0, false, {
				fileName: _jsxFileName$7,
				lineNumber: 450,
				columnNumber: 11
			}, this)] }, void 0, true, {
				fileName: _jsxFileName$7,
				lineNumber: 423,
				columnNumber: 9
			}, this)]
		}, void 0, true, {
			fileName: _jsxFileName$7,
			lineNumber: 402,
			columnNumber: 7
		}, this)
	}, void 0, false, {
		fileName: _jsxFileName$7,
		lineNumber: 401,
		columnNumber: 5
	}, this);
}
function ChartBlockView({ block, onPatch }) {
	const chart = block.data?.chart ?? {
		kind: "bar",
		title: "Chart",
		seriesLabel: "Value",
		items: [{
			label: "A",
			value: 10
		}, {
			label: "B",
			value: 20
		}]
	};
	const [editing, setEditing] = (0, import_react.useState)(false);
	const heightPx = block.heightPx ?? 240;
	const setChart = (patch) => onPatch({ data: {
		...block.data,
		chart: {
			...chart,
			...patch
		}
	} });
	const updateItem = (idx, patch) => {
		setChart({ items: chart.items.map((item, i) => i === idx ? {
			...item,
			...patch
		} : item) });
	};
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(ResizableFrame, {
		block,
		onPatch,
		minHeight: 180,
		children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
			className: "p-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "mb-2 flex flex-wrap items-center justify-between gap-2 text-xs",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("input", {
						value: chart.title,
						onChange: (e) => setChart({ title: e.target.value }),
						placeholder: "Chart title...",
						className: "min-w-0 flex-1 bg-transparent font-medium text-foreground outline-none"
					}, void 0, false, {
						fileName: _jsxFileName$7,
						lineNumber: 511,
						columnNumber: 11
					}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "flex items-center gap-1 text-muted-foreground",
						children: [[
							"bar",
							"line",
							"area"
						].map((k) => /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
							type: "button",
							onClick: () => setChart({ kind: k }),
							className: `rounded px-2 py-0.5 capitalize ${chart.kind === k ? "bg-primary text-primary-foreground" : "border border-border hover:bg-accent"}`,
							children: k
						}, k, false, {
							fileName: _jsxFileName$7,
							lineNumber: 519,
							columnNumber: 15
						}, this)), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
							type: "button",
							onClick: () => setEditing((v) => !v),
							className: "rounded border border-border px-2 py-0.5 hover:bg-accent",
							children: editing ? "Hide data" : "Edit data"
						}, void 0, false, {
							fileName: _jsxFileName$7,
							lineNumber: 532,
							columnNumber: 13
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$7,
						lineNumber: 517,
						columnNumber: 11
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$7,
					lineNumber: 510,
					columnNumber: 9
				}, this),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					style: { height: `${Math.max(140, heightPx - 44)}px` },
					className: "w-full min-w-0",
					children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(ResponsiveContainer, {
						width: "100%",
						height: "100%",
						children: chart.kind === "bar" ? /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(BarChart, {
							data: chart.items,
							children: [
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(CartesianGrid, {
									strokeDasharray: "3 3",
									stroke: "rgba(255,255,255,0.08)"
								}, void 0, false, {
									fileName: _jsxFileName$7,
									lineNumber: 546,
									columnNumber: 17
								}, this),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(XAxis, {
									dataKey: "label",
									tick: {
										fill: "#9ca3af",
										fontSize: 11
									}
								}, void 0, false, {
									fileName: _jsxFileName$7,
									lineNumber: 547,
									columnNumber: 17
								}, this),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(YAxis, { tick: {
									fill: "#9ca3af",
									fontSize: 11
								} }, void 0, false, {
									fileName: _jsxFileName$7,
									lineNumber: 548,
									columnNumber: 17
								}, this),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Tooltip, { contentStyle: {
									backgroundColor: "oklch(0.25 0 0)",
									borderColor: "rgba(255,255,255,0.12)",
									borderRadius: "6px",
									fontSize: "12px"
								} }, void 0, false, {
									fileName: _jsxFileName$7,
									lineNumber: 549,
									columnNumber: 17
								}, this),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Bar, {
									dataKey: "value",
									name: chart.seriesLabel,
									fill: "var(--chart-1)",
									radius: [
										4,
										4,
										0,
										0
									]
								}, void 0, false, {
									fileName: _jsxFileName$7,
									lineNumber: 557,
									columnNumber: 17
								}, this)
							]
						}, void 0, true, {
							fileName: _jsxFileName$7,
							lineNumber: 545,
							columnNumber: 15
						}, this) : chart.kind === "line" ? /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(LineChart, {
							data: chart.items,
							children: [
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(CartesianGrid, {
									strokeDasharray: "3 3",
									stroke: "rgba(255,255,255,0.08)"
								}, void 0, false, {
									fileName: _jsxFileName$7,
									lineNumber: 566,
									columnNumber: 17
								}, this),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(XAxis, {
									dataKey: "label",
									tick: {
										fill: "#9ca3af",
										fontSize: 11
									}
								}, void 0, false, {
									fileName: _jsxFileName$7,
									lineNumber: 567,
									columnNumber: 17
								}, this),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(YAxis, { tick: {
									fill: "#9ca3af",
									fontSize: 11
								} }, void 0, false, {
									fileName: _jsxFileName$7,
									lineNumber: 568,
									columnNumber: 17
								}, this),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Tooltip, { contentStyle: {
									backgroundColor: "oklch(0.25 0 0)",
									borderColor: "rgba(255,255,255,0.12)",
									borderRadius: "6px",
									fontSize: "12px"
								} }, void 0, false, {
									fileName: _jsxFileName$7,
									lineNumber: 569,
									columnNumber: 17
								}, this),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Line, {
									type: "monotone",
									dataKey: "value",
									name: chart.seriesLabel,
									stroke: "var(--chart-2)",
									strokeWidth: 2,
									dot: { r: 3 }
								}, void 0, false, {
									fileName: _jsxFileName$7,
									lineNumber: 577,
									columnNumber: 17
								}, this)
							]
						}, void 0, true, {
							fileName: _jsxFileName$7,
							lineNumber: 565,
							columnNumber: 15
						}, this) : /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(AreaChart, {
							data: chart.items,
							children: [
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(CartesianGrid, {
									strokeDasharray: "3 3",
									stroke: "rgba(255,255,255,0.08)"
								}, void 0, false, {
									fileName: _jsxFileName$7,
									lineNumber: 588,
									columnNumber: 17
								}, this),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(XAxis, {
									dataKey: "label",
									tick: {
										fill: "#9ca3af",
										fontSize: 11
									}
								}, void 0, false, {
									fileName: _jsxFileName$7,
									lineNumber: 589,
									columnNumber: 17
								}, this),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(YAxis, { tick: {
									fill: "#9ca3af",
									fontSize: 11
								} }, void 0, false, {
									fileName: _jsxFileName$7,
									lineNumber: 590,
									columnNumber: 17
								}, this),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Tooltip, { contentStyle: {
									backgroundColor: "oklch(0.25 0 0)",
									borderColor: "rgba(255,255,255,0.12)",
									borderRadius: "6px",
									fontSize: "12px"
								} }, void 0, false, {
									fileName: _jsxFileName$7,
									lineNumber: 591,
									columnNumber: 17
								}, this),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Area, {
									type: "monotone",
									dataKey: "value",
									name: chart.seriesLabel,
									stroke: "var(--chart-1)",
									fill: "var(--chart-1)",
									fillOpacity: .25
								}, void 0, false, {
									fileName: _jsxFileName$7,
									lineNumber: 599,
									columnNumber: 17
								}, this)
							]
						}, void 0, true, {
							fileName: _jsxFileName$7,
							lineNumber: 587,
							columnNumber: 15
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$7,
						lineNumber: 543,
						columnNumber: 11
					}, this)
				}, void 0, false, {
					fileName: _jsxFileName$7,
					lineNumber: 542,
					columnNumber: 9
				}, this),
				editing && /* @__PURE__ */ (void 0)("div", {
					className: "mt-3 space-y-1.5 border-t border-border pt-2 text-xs",
					children: [
						/* @__PURE__ */ (void 0)("div", {
							className: "flex items-center justify-between text-muted-foreground",
							children: [/* @__PURE__ */ (void 0)("span", { children: "Series label:" }, void 0, false, {
								fileName: _jsxFileName$7,
								lineNumber: 615,
								columnNumber: 15
							}, this), /* @__PURE__ */ (void 0)("input", {
								value: chart.seriesLabel,
								onChange: (e) => setChart({ seriesLabel: e.target.value }),
								className: "w-40 rounded border border-input bg-background/50 px-2 py-0.5 text-foreground outline-none"
							}, void 0, false, {
								fileName: _jsxFileName$7,
								lineNumber: 616,
								columnNumber: 15
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$7,
							lineNumber: 614,
							columnNumber: 13
						}, this),
						chart.items.map((item, idx) => /* @__PURE__ */ (void 0)("div", {
							className: "flex items-center gap-2",
							children: [
								/* @__PURE__ */ (void 0)("input", {
									value: item.label,
									onChange: (e) => updateItem(idx, { label: e.target.value }),
									placeholder: "Label",
									className: "flex-1 rounded border border-input bg-background/50 px-2 py-1 outline-none"
								}, void 0, false, {
									fileName: _jsxFileName$7,
									lineNumber: 624,
									columnNumber: 17
								}, this),
								/* @__PURE__ */ (void 0)("input", {
									type: "number",
									step: "any",
									value: item.value,
									onChange: (e) => updateItem(idx, { value: Number(e.target.value) || 0 }),
									className: "w-24 rounded border border-input bg-background/50 px-2 py-1 outline-none"
								}, void 0, false, {
									fileName: _jsxFileName$7,
									lineNumber: 630,
									columnNumber: 17
								}, this),
								/* @__PURE__ */ (void 0)("button", {
									type: "button",
									onClick: () => setChart({ items: chart.items.filter((_, i) => i !== idx) }),
									className: "rounded p-1 text-muted-foreground hover:text-destructive",
									children: /* @__PURE__ */ (void 0)(Trash2, { className: "h-3.5 w-3.5" }, void 0, false, {
										fileName: _jsxFileName$7,
										lineNumber: 642,
										columnNumber: 19
									}, this)
								}, void 0, false, {
									fileName: _jsxFileName$7,
									lineNumber: 637,
									columnNumber: 17
								}, this)
							]
						}, idx, true, {
							fileName: _jsxFileName$7,
							lineNumber: 623,
							columnNumber: 15
						}, this)),
						/* @__PURE__ */ (void 0)("button", {
							type: "button",
							onClick: () => setChart({ items: [...chart.items, {
								label: `Item ${chart.items.length + 1}`,
								value: 1
							}] }),
							className: "flex items-center gap-1 rounded border border-border px-2 py-1 text-muted-foreground hover:bg-accent",
							children: [/* @__PURE__ */ (void 0)(Plus, { className: "h-3 w-3" }, void 0, false, {
								fileName: _jsxFileName$7,
								lineNumber: 655,
								columnNumber: 15
							}, this), " Add point"]
						}, void 0, true, {
							fileName: _jsxFileName$7,
							lineNumber: 646,
							columnNumber: 13
						}, this)
					]
				}, void 0, true, {
					fileName: _jsxFileName$7,
					lineNumber: 613,
					columnNumber: 11
				}, this)
			]
		}, void 0, true, {
			fileName: _jsxFileName$7,
			lineNumber: 509,
			columnNumber: 7
		}, this)
	}, void 0, false, {
		fileName: _jsxFileName$7,
		lineNumber: 508,
		columnNumber: 5
	}, this);
}
function DiagramBlockView({ block, onPatch }) {
	const diag = block.data?.diagram ?? {
		title: "Diagram",
		nodes: [],
		edges: []
	};
	const [selectedId, setSelectedId] = (0, import_react.useState)(null);
	const [connectFrom, setConnectFrom] = (0, import_react.useState)(null);
	const svgRef = (0, import_react.useRef)(null);
	const heightPx = block.heightPx ?? 240;
	const setDiag = (patch) => onPatch({ data: {
		...block.data,
		diagram: {
			...diag,
			...patch
		}
	} });
	const addNode = () => {
		const idx = diag.nodes.length;
		const node = {
			id: newId(),
			label: `Node ${idx + 1}`,
			x: 70 + idx * 110 % 380,
			y: 65 + Math.floor(idx * 110 / 380) * 70
		};
		setDiag({ nodes: [...diag.nodes, node] });
		setSelectedId(node.id);
	};
	const startDragNode = (e, nodeId) => {
		e.stopPropagation();
		if (connectFrom) {
			if (connectFrom !== nodeId) {
				if (!diag.edges.some((ed) => ed.from === connectFrom && ed.to === nodeId || ed.from === nodeId && ed.to === connectFrom)) setDiag({ edges: [...diag.edges, {
					id: newId(),
					from: connectFrom,
					to: nodeId,
					label: ""
				}] });
			}
			setConnectFrom(null);
			return;
		}
		setSelectedId(nodeId);
		const svg = svgRef.current;
		const node = diag.nodes.find((n) => n.id === nodeId);
		if (!svg || !node) return;
		const rect = svg.getBoundingClientRect();
		const scaleX = 560 / (rect.width || 560);
		const scaleY = 220 / (rect.height || 220);
		const startX = e.clientX;
		const startY = e.clientY;
		const origX = node.x;
		const origY = node.y;
		const onMove = (ev) => {
			const nx = Math.round(Math.min(500, Math.max(55, origX + (ev.clientX - startX) * scaleX)));
			const ny = Math.round(Math.min(190, Math.max(30, origY + (ev.clientY - startY) * scaleY)));
			setDiag({ nodes: diag.nodes.map((n) => n.id === nodeId ? {
				...n,
				x: nx,
				y: ny
			} : n) });
		};
		const onUp = () => {
			window.removeEventListener("pointermove", onMove);
			window.removeEventListener("pointerup", onUp);
		};
		window.addEventListener("pointermove", onMove);
		window.addEventListener("pointerup", onUp);
	};
	const selectedNode = diag.nodes.find((n) => n.id === selectedId);
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(ResizableFrame, {
		block,
		onPatch,
		minHeight: 180,
		children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
			className: "p-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "mb-2 flex flex-wrap items-center justify-between gap-2 text-xs",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("input", {
						value: diag.title,
						onChange: (e) => setDiag({ title: e.target.value }),
						placeholder: "Diagram title...",
						className: "min-w-0 flex-1 bg-transparent font-medium text-foreground outline-none"
					}, void 0, false, {
						fileName: _jsxFileName$7,
						lineNumber: 745,
						columnNumber: 11
					}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "flex items-center gap-1.5 text-muted-foreground",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
							type: "button",
							onClick: addNode,
							className: "flex items-center gap-1 rounded border border-border px-2 py-0.5 hover:bg-accent",
							children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Plus, { className: "h-3 w-3" }, void 0, false, {
								fileName: _jsxFileName$7,
								lineNumber: 757,
								columnNumber: 15
							}, this), " Node"]
						}, void 0, true, {
							fileName: _jsxFileName$7,
							lineNumber: 752,
							columnNumber: 13
						}, this), selectedNode && /* @__PURE__ */ (void 0)(import_jsx_dev_runtime.Fragment, { children: [/* @__PURE__ */ (void 0)("button", {
							type: "button",
							onClick: () => setConnectFrom(connectFrom ? null : selectedNode.id),
							className: `rounded border px-2 py-0.5 ${connectFrom ? "border-primary bg-primary/20 text-primary" : "border-border hover:bg-accent"}`,
							children: connectFrom ? "Click target..." : "Connect"
						}, void 0, false, {
							fileName: _jsxFileName$7,
							lineNumber: 761,
							columnNumber: 17
						}, this), /* @__PURE__ */ (void 0)("button", {
							type: "button",
							onClick: () => {
								setDiag({
									nodes: diag.nodes.filter((n) => n.id !== selectedNode.id),
									edges: diag.edges.filter((ed) => ed.from !== selectedNode.id && ed.to !== selectedNode.id)
								});
								setSelectedId(null);
							},
							className: "rounded border border-border px-1.5 py-0.5 hover:text-destructive",
							children: /* @__PURE__ */ (void 0)(Trash2, { className: "h-3 w-3" }, void 0, false, {
								fileName: _jsxFileName$7,
								lineNumber: 785,
								columnNumber: 19
							}, this)
						}, void 0, false, {
							fileName: _jsxFileName$7,
							lineNumber: 772,
							columnNumber: 17
						}, this)] }, void 0, true, {
							fileName: _jsxFileName$7,
							lineNumber: 760,
							columnNumber: 15
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$7,
						lineNumber: 751,
						columnNumber: 11
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$7,
					lineNumber: 744,
					columnNumber: 9
				}, this),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("svg", {
					ref: svgRef,
					viewBox: "0 0 560 220",
					style: { height: `${Math.max(130, heightPx - 76)}px` },
					onClick: () => {
						setSelectedId(null);
						setConnectFrom(null);
					},
					className: "w-full rounded border border-border/70 bg-background/50 select-none",
					children: [
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("defs", { children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("marker", {
							id: `arrow-${block.id}`,
							viewBox: "0 0 10 10",
							refX: "8",
							refY: "5",
							markerWidth: "6",
							markerHeight: "6",
							orient: "auto-start-reverse",
							children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("path", {
								d: "M 0 1 L 10 5 L 0 9 z",
								fill: "currentColor",
								className: "text-muted-foreground"
							}, void 0, false, {
								fileName: _jsxFileName$7,
								lineNumber: 812,
								columnNumber: 15
							}, this)
						}, void 0, false, {
							fileName: _jsxFileName$7,
							lineNumber: 803,
							columnNumber: 13
						}, this) }, void 0, false, {
							fileName: _jsxFileName$7,
							lineNumber: 802,
							columnNumber: 11
						}, this),
						diag.edges.map((ed) => {
							const from = diag.nodes.find((n) => n.id === ed.from);
							const to = diag.nodes.find((n) => n.id === ed.to);
							if (!from || !to) return null;
							return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("g", { children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("line", {
								x1: from.x,
								y1: from.y,
								x2: to.x,
								y2: to.y,
								stroke: "rgba(255,255,255,0.3)",
								strokeWidth: 1.75,
								markerEnd: `url(#arrow-${block.id})`
							}, void 0, false, {
								fileName: _jsxFileName$7,
								lineNumber: 826,
								columnNumber: 17
							}, this), ed.label && /* @__PURE__ */ (void 0)("text", {
								x: (from.x + to.x) / 2,
								y: (from.y + to.y) / 2 - 6,
								textAnchor: "middle",
								className: "fill-muted-foreground text-[10px]",
								children: ed.label
							}, void 0, false, {
								fileName: _jsxFileName$7,
								lineNumber: 836,
								columnNumber: 19
							}, this)] }, ed.id, true, {
								fileName: _jsxFileName$7,
								lineNumber: 825,
								columnNumber: 15
							}, this);
						}),
						diag.nodes.map((node) => {
							const active = node.id === selectedId || node.id === connectFrom;
							return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("g", {
								transform: `translate(${node.x}, ${node.y})`,
								onPointerDown: (e) => startDragNode(e, node.id),
								className: "cursor-grab active:cursor-grabbing",
								children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("rect", {
									x: -52,
									y: -20,
									width: 104,
									height: 40,
									rx: 8,
									fill: "oklch(0.25 0 0)",
									stroke: active ? "oklch(0.62 0.15 250)" : "rgba(255,255,255,0.18)",
									strokeWidth: active ? 2 : 1
								}, void 0, false, {
									fileName: _jsxFileName$7,
									lineNumber: 858,
									columnNumber: 17
								}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("text", {
									textAnchor: "middle",
									dominantBaseline: "central",
									className: "fill-foreground text-[12px] font-medium",
									children: node.label.slice(0, 14)
								}, void 0, false, {
									fileName: _jsxFileName$7,
									lineNumber: 868,
									columnNumber: 17
								}, this)]
							}, node.id, true, {
								fileName: _jsxFileName$7,
								lineNumber: 852,
								columnNumber: 15
							}, this);
						})
					]
				}, void 0, true, {
					fileName: _jsxFileName$7,
					lineNumber: 792,
					columnNumber: 9
				}, this),
				selectedNode ? /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "mt-2 flex items-center gap-2 text-xs",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
						className: "text-muted-foreground",
						children: "Selected node:"
					}, void 0, false, {
						fileName: _jsxFileName$7,
						lineNumber: 882,
						columnNumber: 13
					}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("input", {
						value: selectedNode.label,
						onChange: (e) => setDiag({ nodes: diag.nodes.map((n) => n.id === selectedNode.id ? {
							...n,
							label: e.target.value
						} : n) }),
						className: "flex-1 rounded border border-input bg-background/50 px-2 py-0.5 text-foreground outline-none"
					}, void 0, false, {
						fileName: _jsxFileName$7,
						lineNumber: 883,
						columnNumber: 13
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$7,
					lineNumber: 881,
					columnNumber: 11
				}, this) : /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
					className: "mt-2 text-[11px] text-muted-foreground",
					children: "Drag nodes to rearrange, or click a node to rename or connect it."
				}, void 0, false, {
					fileName: _jsxFileName$7,
					lineNumber: 896,
					columnNumber: 11
				}, this)
			]
		}, void 0, true, {
			fileName: _jsxFileName$7,
			lineNumber: 743,
			columnNumber: 7
		}, this)
	}, void 0, false, {
		fileName: _jsxFileName$7,
		lineNumber: 742,
		columnNumber: 5
	}, this);
}
function formatEquation(expr) {
	return expr.replace(/\\alpha/g, "α").replace(/\\beta/g, "β").replace(/\\gamma/g, "γ").replace(/\\delta/g, "δ").replace(/\\Delta/g, "Δ").replace(/\\theta/g, "θ").replace(/\\lambda/g, "λ").replace(/\\mu/g, "μ").replace(/\\pi/g, "π").replace(/\\sigma/g, "σ").replace(/\\sum/g, "∑").replace(/\\int/g, "∫").replace(/\\sqrt/g, "√").replace(/\\pm/g, "±").replace(/\\leq/g, "≤").replace(/\\geq/g, "≥").replace(/\\neq/g, "≠").replace(/\\to/g, "→").replace(/\\cdot/g, "·").replace(/\\times/g, "×");
}
function EquationBlockView({ block, onPatch }) {
	const eq = block.data?.equation ?? {
		expression: "",
		label: ""
	};
	const [editing, setEditing] = (0, import_react.useState)(!eq.expression);
	const setEq = (patch) => onPatch({ data: {
		...block.data,
		equation: {
			...eq,
			...patch
		}
	} });
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(ResizableFrame, {
		block,
		onPatch,
		allowHeight: false,
		children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
			className: "p-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "mb-2 flex items-center justify-between text-xs text-muted-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
						className: "flex items-center gap-1.5 font-medium text-foreground/80",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Sigma, { className: "h-3.5 w-3.5" }, void 0, false, {
							fileName: _jsxFileName$7,
							lineNumber: 944,
							columnNumber: 13
						}, this), " Equation"]
					}, void 0, true, {
						fileName: _jsxFileName$7,
						lineNumber: 943,
						columnNumber: 11
					}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
						type: "button",
						onClick: () => setEditing((v) => !v),
						className: "rounded border border-border px-2 py-0.5 hover:bg-accent",
						children: editing ? "Preview" : "Edit"
					}, void 0, false, {
						fileName: _jsxFileName$7,
						lineNumber: 946,
						columnNumber: 11
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$7,
					lineNumber: 942,
					columnNumber: 9
				}, this),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					onClick: () => setEditing(true),
					className: "cursor-text rounded bg-background/50 px-4 py-4 text-center font-serif text-xl tracking-wide text-foreground",
					children: eq.expression ? formatEquation(eq.expression) : "Click to enter equation"
				}, void 0, false, {
					fileName: _jsxFileName$7,
					lineNumber: 955,
					columnNumber: 9
				}, this),
				editing && /* @__PURE__ */ (void 0)("div", {
					className: "mt-2 space-y-2 border-t border-border pt-2",
					children: [/* @__PURE__ */ (void 0)("input", {
						value: eq.expression,
						onChange: (e) => setEq({ expression: e.target.value }),
						placeholder: "e.g. E = mc^2 or \\\\int_0^1 x^2 dx",
						className: "w-full rounded border border-input bg-background/60 px-2.5 py-1.5 font-mono text-xs outline-none focus:border-ring"
					}, void 0, false, {
						fileName: _jsxFileName$7,
						lineNumber: 964,
						columnNumber: 13
					}, this), /* @__PURE__ */ (void 0)("div", {
						className: "flex flex-wrap gap-1",
						children: [
							"√",
							"∑",
							"∫",
							"π",
							"θ",
							"Δ",
							"±",
							"≤",
							"≥",
							"≠",
							"→",
							"^2"
						].map((sym) => /* @__PURE__ */ (void 0)("button", {
							type: "button",
							onClick: () => setEq({ expression: `${eq.expression}${sym}` }),
							className: "rounded border border-border px-2 py-0.5 text-xs hover:bg-accent",
							children: sym
						}, sym, false, {
							fileName: _jsxFileName$7,
							lineNumber: 972,
							columnNumber: 17
						}, this))
					}, void 0, false, {
						fileName: _jsxFileName$7,
						lineNumber: 970,
						columnNumber: 13
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$7,
					lineNumber: 963,
					columnNumber: 11
				}, this),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("input", {
					value: eq.label,
					onChange: (e) => setEq({ label: e.target.value }),
					placeholder: "Equation title or note...",
					className: "mt-2 w-full bg-transparent text-xs text-muted-foreground outline-none placeholder:text-muted-foreground/60"
				}, void 0, false, {
					fileName: _jsxFileName$7,
					lineNumber: 985,
					columnNumber: 9
				}, this)
			]
		}, void 0, true, {
			fileName: _jsxFileName$7,
			lineNumber: 941,
			columnNumber: 7
		}, this)
	}, void 0, false, {
		fileName: _jsxFileName$7,
		lineNumber: 940,
		columnNumber: 5
	}, this);
}
function HtmlBlockView({ block, onPatch }) {
	const htmlData = block.data?.html ?? {
		html: "",
		mode: "preview"
	};
	const heightPx = block.heightPx ?? 200;
	const setHtml = (patch) => onPatch({ data: {
		...block.data,
		html: {
			...htmlData,
			...patch
		}
	} });
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(ResizableFrame, {
		block,
		onPatch,
		minHeight: 120,
		children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
			className: "p-3",
			children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				className: "mb-2 flex items-center justify-between text-xs text-muted-foreground",
				children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
					className: "flex items-center gap-1.5 font-medium text-foreground/80",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(CodeXml, { className: "h-3.5 w-3.5" }, void 0, false, {
						fileName: _jsxFileName$7,
						lineNumber: 1009,
						columnNumber: 13
					}, this), " HTML Container"]
				}, void 0, true, {
					fileName: _jsxFileName$7,
					lineNumber: 1008,
					columnNumber: 11
				}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "flex items-center gap-1",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
						type: "button",
						onClick: () => setHtml({ mode: "preview" }),
						className: `flex items-center gap-1 rounded px-2 py-0.5 ${htmlData.mode === "preview" ? "bg-primary text-primary-foreground" : "border border-border hover:bg-accent"}`,
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Eye, { className: "h-3 w-3" }, void 0, false, {
							fileName: _jsxFileName$7,
							lineNumber: 1021,
							columnNumber: 15
						}, this), " Preview"]
					}, void 0, true, {
						fileName: _jsxFileName$7,
						lineNumber: 1012,
						columnNumber: 13
					}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
						type: "button",
						onClick: () => setHtml({ mode: "code" }),
						className: `flex items-center gap-1 rounded px-2 py-0.5 ${htmlData.mode === "code" ? "bg-primary text-primary-foreground" : "border border-border hover:bg-accent"}`,
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(CodeXml, { className: "h-3 w-3" }, void 0, false, {
							fileName: _jsxFileName$7,
							lineNumber: 1032,
							columnNumber: 15
						}, this), " HTML"]
					}, void 0, true, {
						fileName: _jsxFileName$7,
						lineNumber: 1023,
						columnNumber: 13
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$7,
					lineNumber: 1011,
					columnNumber: 11
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$7,
				lineNumber: 1007,
				columnNumber: 9
			}, this), htmlData.mode === "code" ? /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("textarea", {
				value: htmlData.html,
				onChange: (e) => setHtml({ html: e.target.value }),
				style: { height: `${heightPx}px` },
				className: "w-full resize-none rounded border border-input bg-background/60 p-2.5 font-mono text-xs text-foreground outline-none focus:border-ring"
			}, void 0, false, {
				fileName: _jsxFileName$7,
				lineNumber: 1038,
				columnNumber: 11
			}, this) : /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("iframe", {
				title: "HTML Container Preview",
				sandbox: "allow-scripts",
				srcDoc: `<!doctype html><html><body style="margin:0;background:transparent;">${htmlData.html}</body></html>`,
				style: { height: `${heightPx}px` },
				className: "w-full rounded border border-border/60 bg-background/30"
			}, void 0, false, {
				fileName: _jsxFileName$7,
				lineNumber: 1045,
				columnNumber: 11
			}, this)]
		}, void 0, true, {
			fileName: _jsxFileName$7,
			lineNumber: 1006,
			columnNumber: 7
		}, this)
	}, void 0, false, {
		fileName: _jsxFileName$7,
		lineNumber: 1005,
		columnNumber: 5
	}, this);
}
function InteractivePlaceholderView({ block, onPatch }) {
	const item = block.data?.interactive ?? {
		title: "Interactive Placeholder",
		kind: "simulation",
		description: "Placeholder for an interactive component.",
		notes: ""
	};
	const heightPx = block.heightPx ?? 200;
	const setItem = (patch) => onPatch({ data: {
		...block.data,
		interactive: {
			...item,
			...patch
		}
	} });
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(ResizableFrame, {
		block,
		onPatch,
		minHeight: 150,
		children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
			style: { minHeight: `${heightPx}px` },
			className: "flex flex-col justify-between p-4",
			children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "mb-2 flex flex-wrap items-center justify-between gap-2 text-xs",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
						className: "flex items-center gap-1.5 font-medium text-primary",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Sparkles, { className: "h-3.5 w-3.5" }, void 0, false, {
							fileName: _jsxFileName$7,
							lineNumber: 1077,
							columnNumber: 15
						}, this), " Interactive Component"]
					}, void 0, true, {
						fileName: _jsxFileName$7,
						lineNumber: 1076,
						columnNumber: 13
					}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("select", {
						value: item.kind,
						onChange: (e) => setItem({ kind: e.target.value }),
						className: "rounded border border-border bg-background/70 px-2 py-0.5 text-xs text-foreground outline-none",
						children: [
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("option", {
								value: "simulation",
								children: "Simulation"
							}, void 0, false, {
								fileName: _jsxFileName$7,
								lineNumber: 1084,
								columnNumber: 15
							}, this),
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("option", {
								value: "quiz",
								children: "Quiz Check"
							}, void 0, false, {
								fileName: _jsxFileName$7,
								lineNumber: 1085,
								columnNumber: 15
							}, this),
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("option", {
								value: "flashcard",
								children: "Flashcards"
							}, void 0, false, {
								fileName: _jsxFileName$7,
								lineNumber: 1086,
								columnNumber: 15
							}, this),
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("option", {
								value: "sandbox",
								children: "Interactive Lab"
							}, void 0, false, {
								fileName: _jsxFileName$7,
								lineNumber: 1087,
								columnNumber: 15
							}, this)
						]
					}, void 0, true, {
						fileName: _jsxFileName$7,
						lineNumber: 1079,
						columnNumber: 13
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$7,
					lineNumber: 1075,
					columnNumber: 11
				}, this),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("input", {
					value: item.title,
					onChange: (e) => setItem({ title: e.target.value }),
					placeholder: "Component title...",
					className: "w-full bg-transparent text-base font-semibold text-foreground outline-none"
				}, void 0, false, {
					fileName: _jsxFileName$7,
					lineNumber: 1090,
					columnNumber: 11
				}, this),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("textarea", {
					value: item.description,
					onChange: (e) => setItem({ description: e.target.value }),
					rows: 2,
					placeholder: "Describe what this interactive component will demonstrate...",
					className: "mt-1.5 w-full resize-none bg-transparent text-xs text-muted-foreground outline-none"
				}, void 0, false, {
					fileName: _jsxFileName$7,
					lineNumber: 1096,
					columnNumber: 11
				}, this)
			] }, void 0, true, {
				fileName: _jsxFileName$7,
				lineNumber: 1074,
				columnNumber: 9
			}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				className: "mt-3 rounded border border-dashed border-border bg-background/40 px-3 py-2 text-xs text-muted-foreground",
				children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("input", {
					value: item.notes,
					onChange: (e) => setItem({ notes: e.target.value }),
					placeholder: "Placeholder parameters, learning objectives, or notes...",
					className: "w-full bg-transparent outline-none"
				}, void 0, false, {
					fileName: _jsxFileName$7,
					lineNumber: 1106,
					columnNumber: 11
				}, this)
			}, void 0, false, {
				fileName: _jsxFileName$7,
				lineNumber: 1105,
				columnNumber: 9
			}, this)]
		}, void 0, true, {
			fileName: _jsxFileName$7,
			lineNumber: 1073,
			columnNumber: 7
		}, this)
	}, void 0, false, {
		fileName: _jsxFileName$7,
		lineNumber: 1072,
		columnNumber: 5
	}, this);
}
function ReferenceBlockView({ block, onPatch }) {
	const { files, folders, openFileInViewer } = useKnowledgeBaseContext();
	const refData = block.data?.reference ?? {
		kbFileId: "",
		displayMode: "card",
		note: ""
	};
	const file = files.find((f) => f.id === refData.kbFileId);
	const folderName = file ? folders.find((fld) => fld.id === file.folderId)?.name ?? "Knowledge Base" : "";
	const [imageUrl, setImageUrl] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (!file || file.kind !== "image" || refData.displayMode !== "preview") {
			setImageUrl(null);
			return;
		}
		let active = true;
		let objUrl = null;
		getKbBinary(file.id).then((blob) => {
			if (!active || !blob) return;
			objUrl = URL.createObjectURL(blob);
			setImageUrl(objUrl);
		});
		return () => {
			active = false;
			if (objUrl) URL.revokeObjectURL(objUrl);
		};
	}, [
		file?.id,
		file?.kind,
		file?.updatedAt,
		refData.displayMode
	]);
	const setRef = (patch) => onPatch({ data: {
		...block.data,
		reference: {
			...refData,
			...patch
		}
	} });
	if (!file) return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(ResizableFrame, {
		block,
		onPatch,
		allowHeight: false,
		children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
			className: "p-3 text-xs text-muted-foreground",
			children: "Referenced Knowledge Base document is unavailable or was removed."
		}, void 0, false, {
			fileName: _jsxFileName$7,
			lineNumber: 1156,
			columnNumber: 9
		}, this)
	}, void 0, false, {
		fileName: _jsxFileName$7,
		lineNumber: 1155,
		columnNumber: 7
	}, this);
	const liveText = (file.editedTextContent ?? file.textContent ?? "").trim();
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(ResizableFrame, {
		block,
		onPatch,
		allowHeight: false,
		children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
			className: "p-3 space-y-2",
			children: [
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "flex flex-wrap items-center justify-between gap-2 text-xs",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "flex min-w-0 items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(KbFileGlyph, {
							kind: file.kind,
							className: "h-4 w-4 shrink-0"
						}, void 0, false, {
							fileName: _jsxFileName$7,
							lineNumber: 1170,
							columnNumber: 13
						}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
							className: "truncate font-medium text-foreground",
							children: file.name
						}, void 0, false, {
							fileName: _jsxFileName$7,
							lineNumber: 1171,
							columnNumber: 13
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$7,
						lineNumber: 1169,
						columnNumber: 11
					}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "flex items-center gap-1 text-[11px]",
						children: [[
							[
								"card",
								"Card",
								BookOpen
							],
							[
								"citation",
								"Citation",
								Quote
							],
							[
								"link",
								"Link",
								Link2
							],
							[
								"preview",
								"Preview",
								FileText
							]
						].map(([mode, label, Icon]) => /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
							type: "button",
							onClick: () => setRef({ displayMode: mode }),
							className: `flex items-center gap-1 rounded px-1.5 py-0.5 ${refData.displayMode === mode ? "bg-primary/20 text-primary" : "text-muted-foreground hover:bg-accent hover:text-foreground"}`,
							title: `Display as ${label}`,
							children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Icon, { className: "h-3 w-3" }, void 0, false, {
								fileName: _jsxFileName$7,
								lineNumber: 1194,
								columnNumber: 17
							}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
								className: "hidden sm:inline",
								children: label
							}, void 0, false, {
								fileName: _jsxFileName$7,
								lineNumber: 1195,
								columnNumber: 17
							}, this)]
						}, mode, true, {
							fileName: _jsxFileName$7,
							lineNumber: 1183,
							columnNumber: 15
						}, this)), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
							type: "button",
							onClick: () => openFileInViewer(file.id),
							className: "ml-1 flex items-center gap-1 rounded border border-border px-2 py-0.5 text-foreground hover:bg-accent",
							title: "Open in Document Viewer",
							children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(ExternalLink, { className: "h-3 w-3" }, void 0, false, {
								fileName: _jsxFileName$7,
								lineNumber: 1204,
								columnNumber: 15
							}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "Open" }, void 0, false, {
								fileName: _jsxFileName$7,
								lineNumber: 1205,
								columnNumber: 15
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$7,
							lineNumber: 1198,
							columnNumber: 13
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$7,
						lineNumber: 1174,
						columnNumber: 11
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$7,
					lineNumber: 1168,
					columnNumber: 9
				}, this),
				refData.displayMode === "link" ? /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
					type: "button",
					onClick: () => openFileInViewer(file.id),
					className: "flex w-full items-center justify-between rounded border border-border/70 bg-background/50 px-3 py-2 text-left text-xs hover:border-primary/60 hover:bg-accent/40",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
						className: "truncate font-medium text-primary underline-offset-2 hover:underline",
						children: [
							folderName,
							" / ",
							file.name
						]
					}, void 0, true, {
						fileName: _jsxFileName$7,
						lineNumber: 1216,
						columnNumber: 13
					}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
						className: "shrink-0 font-mono text-[11px] tabular-nums text-muted-foreground",
						children: [
							file.ext,
							" · ",
							file.sizeLabel
						]
					}, void 0, true, {
						fileName: _jsxFileName$7,
						lineNumber: 1219,
						columnNumber: 13
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$7,
					lineNumber: 1211,
					columnNumber: 11
				}, this) : refData.displayMode === "citation" ? /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "border-l-2 border-primary/70 bg-background/40 px-3 py-2 text-xs leading-relaxed",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
						className: "font-medium text-foreground",
						children: [
							"[",
							file.name,
							"] — ",
							folderName,
							" (",
							file.ext,
							", ",
							file.sizeLabel,
							")",
							file.lastPdfPage && file.kind === "pdf" ? ` · p. ${file.lastPdfPage}` : ""
						]
					}, void 0, true, {
						fileName: _jsxFileName$7,
						lineNumber: 1225,
						columnNumber: 13
					}, this), liveText && /* @__PURE__ */ (void 0)("p", {
						className: "mt-1 line-clamp-3 text-muted-foreground",
						children: liveText
					}, void 0, false, {
						fileName: _jsxFileName$7,
						lineNumber: 1229,
						columnNumber: 26
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$7,
					lineNumber: 1224,
					columnNumber: 11
				}, this) : refData.displayMode === "preview" ? /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "max-h-72 overflow-y-auto rounded border border-border/70 bg-background/60 p-3 text-xs",
					children: file.kind === "image" && imageUrl ? /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("img", {
						src: imageUrl,
						alt: file.name,
						className: "mx-auto max-h-60 rounded object-contain"
					}, void 0, false, {
						fileName: _jsxFileName$7,
						lineNumber: 1234,
						columnNumber: 15
					}, this) : file.kind === "markdown" && liveText ? /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(MarkdownRenderer, { markdown: liveText }, void 0, false, {
						fileName: _jsxFileName$7,
						lineNumber: 1240,
						columnNumber: 15
					}, this) : liveText ? /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("pre", {
						className: "whitespace-pre-wrap break-words font-sans text-xs leading-relaxed text-foreground/90",
						children: liveText
					}, void 0, false, {
						fileName: _jsxFileName$7,
						lineNumber: 1242,
						columnNumber: 15
					}, this) : /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
						className: "text-muted-foreground",
						children: [
							"Click Open to view full ",
							file.ext,
							" document in the AXISTRATUM viewer."
						]
					}, void 0, true, {
						fileName: _jsxFileName$7,
						lineNumber: 1246,
						columnNumber: 15
					}, this)
				}, void 0, false, {
					fileName: _jsxFileName$7,
					lineNumber: 1232,
					columnNumber: 11
				}, this) : /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "rounded border border-border/70 bg-background/45 p-2.5 text-xs",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground tabular-nums",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: [
							folderName,
							" · ",
							file.ext,
							" · ",
							file.sizeLabel,
							file.tags.length ? ` · ${file.tags.join(", ")}` : ""
						] }, void 0, true, {
							fileName: _jsxFileName$7,
							lineNumber: 1254,
							columnNumber: 15
						}, this), file.lastPdfPage && file.kind === "pdf" && /* @__PURE__ */ (void 0)("span", { children: ["Last viewed p. ", file.lastPdfPage] }, void 0, true, {
							fileName: _jsxFileName$7,
							lineNumber: 1259,
							columnNumber: 17
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$7,
						lineNumber: 1253,
						columnNumber: 13
					}, this), liveText && /* @__PURE__ */ (void 0)("p", {
						className: "mt-1.5 line-clamp-3 leading-relaxed text-foreground/85",
						children: liveText
					}, void 0, false, {
						fileName: _jsxFileName$7,
						lineNumber: 1263,
						columnNumber: 15
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$7,
					lineNumber: 1252,
					columnNumber: 11
				}, this),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("input", {
					value: refData.note ?? "",
					onChange: (e) => setRef({ note: e.target.value }),
					placeholder: "Add annotation or citation note...",
					className: "w-full bg-transparent text-[11px] text-muted-foreground outline-none placeholder:text-muted-foreground/60"
				}, void 0, false, {
					fileName: _jsxFileName$7,
					lineNumber: 1268,
					columnNumber: 9
				}, this)
			]
		}, void 0, true, {
			fileName: _jsxFileName$7,
			lineNumber: 1167,
			columnNumber: 7
		}, this)
	}, void 0, false, {
		fileName: _jsxFileName$7,
		lineNumber: 1166,
		columnNumber: 5
	}, this);
}
function RichBlockRenderer({ block, onPatch }) {
	switch (block.type) {
		case "image": return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(ImageBlockView, {
			block,
			onPatch
		}, void 0, false, {
			fileName: _jsxFileName$7,
			lineNumber: 1283,
			columnNumber: 14
		}, this);
		case "video": return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(VideoBlockView, {
			block,
			onPatch
		}, void 0, false, {
			fileName: _jsxFileName$7,
			lineNumber: 1285,
			columnNumber: 14
		}, this);
		case "table": return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(TableBlockView, {
			block,
			onPatch
		}, void 0, false, {
			fileName: _jsxFileName$7,
			lineNumber: 1287,
			columnNumber: 14
		}, this);
		case "chart": return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(ChartBlockView, {
			block,
			onPatch
		}, void 0, false, {
			fileName: _jsxFileName$7,
			lineNumber: 1289,
			columnNumber: 14
		}, this);
		case "diagram": return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(DiagramBlockView, {
			block,
			onPatch
		}, void 0, false, {
			fileName: _jsxFileName$7,
			lineNumber: 1291,
			columnNumber: 14
		}, this);
		case "equation": return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(EquationBlockView, {
			block,
			onPatch
		}, void 0, false, {
			fileName: _jsxFileName$7,
			lineNumber: 1293,
			columnNumber: 14
		}, this);
		case "html": return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(HtmlBlockView, {
			block,
			onPatch
		}, void 0, false, {
			fileName: _jsxFileName$7,
			lineNumber: 1295,
			columnNumber: 14
		}, this);
		case "interactive": return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(InteractivePlaceholderView, {
			block,
			onPatch
		}, void 0, false, {
			fileName: _jsxFileName$7,
			lineNumber: 1297,
			columnNumber: 14
		}, this);
		case "reference": return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(ReferenceBlockView, {
			block,
			onPatch
		}, void 0, false, {
			fileName: _jsxFileName$7,
			lineNumber: 1299,
			columnNumber: 14
		}, this);
		default: return null;
	}
}
var _jsxFileName$6 = "/app/applet/src/components/DocumentColumnEditor.tsx";
var COMMANDS = [
	{
		type: "text",
		label: "Text",
		hint: "Plain paragraph",
		group: "Basic blocks"
	},
	{
		type: "h1",
		label: "Heading 1",
		hint: "Big section heading",
		group: "Basic blocks"
	},
	{
		type: "h2",
		label: "Heading 2",
		hint: "Medium heading",
		group: "Basic blocks"
	},
	{
		type: "h3",
		label: "Heading 3",
		hint: "Small heading",
		group: "Basic blocks"
	},
	{
		type: "todo",
		label: "To-do list",
		hint: "Track tasks",
		group: "Basic blocks"
	},
	{
		type: "bullet",
		label: "Bulleted list",
		hint: "Simple list",
		group: "Basic blocks"
	},
	{
		type: "quote",
		label: "Quote",
		hint: "Capture a quote",
		group: "Basic blocks"
	},
	{
		type: "table",
		label: "Table",
		hint: "Structured rows and columns",
		group: "Data & STEM"
	},
	{
		type: "chart",
		label: "Chart",
		hint: "Bar, line, or area chart",
		group: "Data & STEM"
	},
	{
		type: "diagram",
		label: "Diagram",
		hint: "Interactive node-link flow",
		group: "Data & STEM"
	},
	{
		type: "equation",
		label: "Equation",
		hint: "Formatted mathematical formula",
		group: "Data & STEM"
	},
	{
		type: "image",
		label: "Image",
		hint: "Upload or embed an image",
		group: "Media & Interactive"
	},
	{
		type: "video",
		label: "Video",
		hint: "YouTube, Vimeo, or video file",
		group: "Media & Interactive"
	},
	{
		type: "html",
		label: "HTML Container",
		hint: "Sandboxed HTML block",
		group: "Media & Interactive"
	},
	{
		type: "interactive",
		label: "Interactive Placeholder",
		hint: "Simulation, quiz, or lab card",
		group: "Media & Interactive"
	}
];
var styles = {
	text: "text-base leading-7",
	h1: "text-2xl font-bold mt-5 mb-1",
	h2: "text-xl font-semibold mt-4 mb-1",
	h3: "text-lg font-semibold mt-3",
	todo: "text-base leading-7",
	bullet: "text-base leading-7",
	quote: "text-base leading-7 border-l-[3px] border-foreground pl-3"
};
var matches = (c, f) => (c.label + " " + c.type).toLowerCase().replace(/[^a-z0-9 ]/g, "").includes(f.replace(/[^a-z0-9]/g, ""));
function DocumentColumnEditor({ columnId, blocks, onChange, onMoveBlock, onDropNewBlock, onDropKbFile, locked }) {
	const [menu, setMenu] = (0, import_react.useState)(null);
	const [dragging, setDragging] = (0, import_react.useState)(null);
	const [dropTargetId, setDropTargetId] = (0, import_react.useState)(null);
	const focusRef = (0, import_react.useRef)(null);
	const refs = (0, import_react.useRef)({});
	const list = blocks.length ? blocks : [createBlock("text")];
	(0, import_react.useEffect)(() => subscribeActiveDrag(setDragging), []);
	(0, import_react.useEffect)(() => {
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
	const setBlock = (id, patch) => {
		if (locked) return;
		onChange(list.map((b) => b.id === id ? {
			...b,
			...patch
		} : b));
	};
	const insertAfter = (i, nb) => {
		if (locked) return;
		const next = [...list];
		next.splice(i + 1, 0, nb);
		onChange(next);
		if (isTextBlock(nb.type)) focusRef.current = {
			id: nb.id,
			end: false
		};
	};
	const replaceBlockType = (targetId, type) => {
		if (locked) return;
		list.find((b) => b.id === targetId);
		const replacement = createBlock(type);
		if (isTextBlock(type)) {
			onChange(list.map((b) => b.id === targetId ? {
				...b,
				type,
				text: ""
			} : b));
			focusRef.current = {
				id: targetId,
				end: true
			};
		} else onChange(list.map((b) => b.id === targetId ? replacement : b));
	};
	const deleteBlock = (id, fallbackFocusId) => {
		if (locked) return;
		const next = list.filter((b) => b.id !== id);
		onChange(next.length ? next : [createBlock("text")]);
		if (fallbackFocusId) focusRef.current = {
			id: fallbackFocusId,
			end: true
		};
	};
	const onKey = (e, b, i) => {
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
			const carry = b.type === "todo" || b.type === "bullet" ? b.type : "text";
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
			focusRef.current = {
				id: list[i - 1].id,
				end: true
			};
			e.preventDefault();
		} else if (e.key === "ArrowDown" && i < list.length - 1) {
			focusRef.current = {
				id: list[i + 1].id,
				end: true
			};
			e.preventDefault();
		}
	};
	const onInput = (b, el) => {
		if (locked) return;
		const t = el.textContent ?? "";
		if (t.startsWith("/")) setMenu({
			blockId: b.id,
			filter: t.slice(1).toLowerCase()
		});
		else if (menu) setMenu(null);
		for (const [k, type] of [
			["# ", "h1"],
			["## ", "h2"],
			["### ", "h3"],
			["[] ", "todo"],
			["- ", "bullet"],
			["> ", "quote"]
		]) if (t === k) {
			el.textContent = "";
			setBlock(b.id, {
				type,
				text: ""
			});
			return;
		}
		setBlock(b.id, { text: t });
	};
	const handleDrop = (e, targetBlockId) => {
		if (locked) return;
		e.preventDefault();
		e.stopPropagation();
		setDropTargetId(null);
		let payload = getActiveDrag();
		if (!payload) {
			const kbRaw = e.dataTransfer.getData("application/x-sn-kb") || e.dataTransfer.getData("application/x-sn-component");
			if (kbRaw) try {
				payload = JSON.parse(kbRaw);
			} catch {
				payload = null;
			}
		}
		setActiveDrag(null);
		if (!payload) return;
		const rect = e.currentTarget.getBoundingClientRect();
		const pos = e.clientY < rect.top + rect.height / 2 ? "above" : "below";
		if (payload.source === "bay") onDropNewBlock(columnId, payload.blockType, targetBlockId, pos);
		else if (payload.source === "editor") onMoveBlock(payload.blockId, payload.sourceColumnId, columnId, targetBlockId, pos);
		else if (payload.source === "kb-file" && onDropKbFile) onDropKbFile(columnId, payload.fileId, targetBlockId, pos);
	};
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
		className: "space-y-1 py-1",
		children: [list.map((b, i) => {
			const isTargetAbove = dropTargetId?.id === b.id && dropTargetId.pos === "above";
			const isTargetBelow = dropTargetId?.id === b.id && dropTargetId.pos === "below";
			return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				onDragOver: (e) => {
					if (locked) return;
					e.preventDefault();
					e.stopPropagation();
					const rect = e.currentTarget.getBoundingClientRect();
					const pos = e.clientY < rect.top + rect.height / 2 ? "above" : "below";
					setDropTargetId({
						id: b.id,
						pos
					});
				},
				onDragLeave: () => setDropTargetId(null),
				onDrop: (e) => handleDrop(e, b.id),
				className: "group/block relative py-0.5",
				children: [
					isTargetAbove && /* @__PURE__ */ (void 0)("div", { className: "absolute -top-1 right-0 left-0 z-20 h-0.5 rounded-full bg-primary shadow" }, void 0, false, {
						fileName: _jsxFileName$6,
						lineNumber: 288,
						columnNumber: 15
					}, this),
					isTargetBelow && /* @__PURE__ */ (void 0)("div", { className: "absolute right-0 -bottom-1 left-0 z-20 h-0.5 rounded-full bg-primary shadow" }, void 0, false, {
						fileName: _jsxFileName$6,
						lineNumber: 291,
						columnNumber: 15
					}, this),
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "relative flex items-start gap-1.5",
						children: [
							!locked && /* @__PURE__ */ (void 0)("div", {
								className: "flex shrink-0 items-center gap-0.5 pt-1 opacity-0 transition-opacity group-hover/block:opacity-100",
								children: [/* @__PURE__ */ (void 0)("button", {
									type: "button",
									onClick: () => insertAfter(i, createBlock("text")),
									className: "rounded p-0.5 text-muted-foreground hover:bg-accent hover:text-foreground",
									title: "Insert block below",
									children: /* @__PURE__ */ (void 0)(Plus, { className: "h-3 w-3" }, void 0, false, {
										fileName: _jsxFileName$6,
										lineNumber: 303,
										columnNumber: 21
									}, this)
								}, void 0, false, {
									fileName: _jsxFileName$6,
									lineNumber: 297,
									columnNumber: 19
								}, this), /* @__PURE__ */ (void 0)("div", {
									draggable: true,
									onDragStart: (e) => {
										e.stopPropagation();
										const payload = {
											source: "editor",
											blockId: b.id,
											sourceColumnId: columnId
										};
										e.dataTransfer.effectAllowed = "move";
										e.dataTransfer.setData("application/x-sn-block", JSON.stringify(payload));
										setActiveDrag(payload);
									},
									onDragEnd: () => {
										setActiveDrag(null);
										setDropTargetId(null);
									},
									className: "cursor-grab rounded p-0.5 text-muted-foreground hover:bg-accent hover:text-foreground active:cursor-grabbing",
									title: "Drag block",
									children: /* @__PURE__ */ (void 0)(GripVertical, { className: "h-3 w-3" }, void 0, false, {
										fileName: _jsxFileName$6,
										lineNumber: 325,
										columnNumber: 21
									}, this)
								}, void 0, false, {
									fileName: _jsxFileName$6,
									lineNumber: 305,
									columnNumber: 19
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$6,
								lineNumber: 296,
								columnNumber: 17
							}, this),
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
								className: "min-w-0 flex-1",
								children: [isTextBlock(b.type) ? /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
									className: "flex items-start gap-2",
									children: [
										b.type === "todo" && /* @__PURE__ */ (void 0)("input", {
											type: "checkbox",
											checked: !!b.checked,
											disabled: locked,
											onChange: (e) => setBlock(b.id, { checked: e.target.checked }),
											className: "mt-2 h-3.5 w-3.5 accent-primary"
										}, void 0, false, {
											fileName: _jsxFileName$6,
											lineNumber: 334,
											columnNumber: 23
										}, this),
										b.type === "bullet" && /* @__PURE__ */ (void 0)("span", { className: "mt-[11px] h-1.5 w-1.5 shrink-0 rounded-full bg-foreground" }, void 0, false, {
											fileName: _jsxFileName$6,
											lineNumber: 343,
											columnNumber: 23
										}, this),
										/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
											ref: (el) => {
												refs.current[b.id] = el;
												if (el && document.activeElement !== el && el.textContent !== b.text) el.textContent = b.text;
											},
											contentEditable: !locked,
											suppressContentEditableWarning: true,
											"data-placeholder": i === 0 && list.length === 1 ? "Type '/' for commands..." : b.type.startsWith("h") ? "Heading" : b.type === "todo" ? "To-do" : "",
											onInput: (e) => onInput(b, e.currentTarget),
											onKeyDown: (e) => onKey(e, b, i),
											className: `min-w-0 flex-1 whitespace-pre-wrap break-words outline-none ${styles[b.type] ?? "text-base leading-7"} ${b.type === "todo" && b.checked ? "text-muted-foreground line-through" : ""}`
										}, void 0, false, {
											fileName: _jsxFileName$6,
											lineNumber: 345,
											columnNumber: 21
										}, this)
									]
								}, void 0, true, {
									fileName: _jsxFileName$6,
									lineNumber: 332,
									columnNumber: 19
								}, this) : /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(RichBlockRenderer, {
									block: b,
									onPatch: (patch) => setBlock(b.id, patch)
								}, void 0, false, {
									fileName: _jsxFileName$6,
									lineNumber: 371,
									columnNumber: 19
								}, this), menu?.blockId === b.id && !locked && /* @__PURE__ */ (void 0)("div", {
									className: "absolute left-0 top-full z-40 mt-1 max-h-72 w-64 overflow-y-auto rounded-lg border border-border bg-popover p-1 shadow-2xl",
									children: [
										"Basic blocks",
										"Data & STEM",
										"Media & Interactive"
									].map((group) => {
										const groupItems = COMMANDS.filter((c) => c.group === group && matches(c, menu.filter));
										if (!groupItems.length) return null;
										return /* @__PURE__ */ (void 0)("div", { children: [/* @__PURE__ */ (void 0)("p", {
											className: "px-2 py-1 text-[11px] text-muted-foreground",
											children: group
										}, void 0, false, {
											fileName: _jsxFileName$6,
											lineNumber: 384,
											columnNumber: 29
										}, this), groupItems.map((c) => /* @__PURE__ */ (void 0)("button", {
											type: "button",
											onMouseDown: (e) => {
												e.preventDefault();
												const el = refs.current[b.id];
												if (el) el.textContent = "";
												replaceBlockType(b.id, c.type);
												setMenu(null);
											},
											className: "flex w-full flex-col items-start rounded px-2 py-1.5 text-left hover:bg-accent",
											children: [/* @__PURE__ */ (void 0)("span", {
												className: "text-xs font-medium",
												children: c.label
											}, void 0, false, {
												fileName: _jsxFileName$6,
												lineNumber: 398,
												columnNumber: 33
											}, this), /* @__PURE__ */ (void 0)("span", {
												className: "text-[10px] text-muted-foreground",
												children: c.hint
											}, void 0, false, {
												fileName: _jsxFileName$6,
												lineNumber: 399,
												columnNumber: 33
											}, this)]
										}, c.type, true, {
											fileName: _jsxFileName$6,
											lineNumber: 386,
											columnNumber: 31
										}, this))] }, group, true, {
											fileName: _jsxFileName$6,
											lineNumber: 383,
											columnNumber: 27
										}, this);
									})
								}, void 0, false, {
									fileName: _jsxFileName$6,
									lineNumber: 375,
									columnNumber: 19
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$6,
								lineNumber: 330,
								columnNumber: 15
							}, this),
							!locked && !isTextBlock(b.type) && /* @__PURE__ */ (void 0)("div", {
								className: "flex shrink-0 items-center opacity-0 transition-opacity group-hover/block:opacity-100",
								children: /* @__PURE__ */ (void 0)("button", {
									type: "button",
									onClick: () => deleteBlock(b.id),
									className: "rounded p-1 text-muted-foreground hover:bg-accent hover:text-destructive",
									title: "Delete block",
									children: /* @__PURE__ */ (void 0)(Trash2, { className: "h-3 w-3" }, void 0, false, {
										fileName: _jsxFileName$6,
										lineNumber: 418,
										columnNumber: 21
									}, this)
								}, void 0, false, {
									fileName: _jsxFileName$6,
									lineNumber: 412,
									columnNumber: 19
								}, this)
							}, void 0, false, {
								fileName: _jsxFileName$6,
								lineNumber: 411,
								columnNumber: 17
							}, this)
						]
					}, void 0, true, {
						fileName: _jsxFileName$6,
						lineNumber: 294,
						columnNumber: 13
					}, this)
				]
			}, b.id, true, {
				fileName: _jsxFileName$6,
				lineNumber: 273,
				columnNumber: 11
			}, this);
		}), !locked && /* @__PURE__ */ (void 0)("div", {
			onDragOver: (e) => {
				e.preventDefault();
				e.stopPropagation();
			},
			onDrop: (e) => handleDrop(e, null),
			onClick: () => {
				const nb = createBlock("text");
				onChange([...list, nb]);
			},
			className: "mt-4 flex h-14 cursor-pointer items-center justify-center rounded-lg border border-dashed border-border/60 text-xs text-muted-foreground transition-colors hover:border-primary/50 hover:bg-accent/30",
			children: [/* @__PURE__ */ (void 0)(Plus, { className: "mr-1.5 h-3.5 w-3.5" }, void 0, false, {
				fileName: _jsxFileName$6,
				lineNumber: 440,
				columnNumber: 11
			}, this), " Click or drop blocks here"]
		}, void 0, true, {
			fileName: _jsxFileName$6,
			lineNumber: 428,
			columnNumber: 9
		}, this)]
	}, void 0, true, {
		fileName: _jsxFileName$6,
		lineNumber: 267,
		columnNumber: 5
	}, this);
}
var _jsxFileName$5 = "/app/applet/src/components/MultiColumnWorkspace.tsx";
function MultiColumnWorkspace({ columns, onChange, onAddColumn, onDeleteColumn, onDuplicateColumn, onToggleLockColumn, onEqualizeWidths, kbImageFileIds }) {
	const [focusedColId, setFocusedColId] = (0, import_react.useState)(null);
	const startResize = (e, leftColId, rightColId) => {
		e.preventDefault();
		e.stopPropagation();
		const leftCol = columns.find((c) => c.id === leftColId);
		const rightCol = columns.find((c) => c.id === rightColId);
		if (!leftCol || !rightCol) return;
		const startX = e.clientX;
		const startLeftW = leftCol.width;
		const startRightW = rightCol.width;
		const onMove = (ev) => {
			const dx = ev.clientX - startX;
			const nextLeft = Math.max(260, Math.min(800, startLeftW + dx));
			const nextRight = Math.max(260, Math.min(800, startRightW - dx));
			onChange(columns.map((c) => {
				if (c.id === leftColId) return {
					...c,
					width: nextLeft
				};
				if (c.id === rightColId) return {
					...c,
					width: nextRight
				};
				return c;
			}));
		};
		const onUp = () => {
			window.removeEventListener("pointermove", onMove);
			window.removeEventListener("pointerup", onUp);
		};
		window.addEventListener("pointermove", onMove);
		window.addEventListener("pointerup", onUp);
	};
	const moveColumnOrder = (index, direction) => {
		const targetIdx = index + direction;
		if (targetIdx < 0 || targetIdx >= columns.length) return;
		const next = [...columns];
		const temp = next[index];
		next[index] = next[targetIdx];
		next[targetIdx] = temp;
		onChange(next);
	};
	const updateColumnTitle = (id, title) => {
		onChange(columns.map((c) => c.id === id ? {
			...c,
			title
		} : c));
	};
	const handleMoveBlock = (blockId, fromColId, toColId, targetBlockId, position) => {
		let movedBlock = null;
		const stripped = columns.map((col) => {
			if (col.id === fromColId) {
				const nextBlocks = [];
				for (const b of col.blocks) if (b.id === blockId) movedBlock = b;
				else nextBlocks.push(b);
				return {
					...col,
					blocks: nextBlocks.length ? nextBlocks : [createPlaceholderText()]
				};
			}
			return col;
		});
		if (!movedBlock) return;
		const blockToInsert = movedBlock;
		onChange(stripped.map((col) => {
			if (col.id === toColId) {
				if (targetBlockId === null) return {
					...col,
					blocks: [...col.blocks, blockToInsert]
				};
				const nextBlocks = [];
				for (const b of col.blocks) if (b.id === targetBlockId) if (position === "above") nextBlocks.push(blockToInsert, b);
				else nextBlocks.push(b, blockToInsert);
				else nextBlocks.push(b);
				return {
					...col,
					blocks: nextBlocks
				};
			}
			return col;
		}));
	};
	const handleDropNewBlock = (columnId, blockType, targetBlockId, position) => {
		const newB = createBlock(blockType);
		onChange(columns.map((col) => {
			if (col.id === columnId) {
				if (targetBlockId === null) return {
					...col,
					blocks: [...col.blocks, newB]
				};
				const nextBlocks = [];
				for (const b of col.blocks) if (b.id === targetBlockId) if (position === "above") nextBlocks.push(newB, b);
				else nextBlocks.push(b, newB);
				else nextBlocks.push(b);
				return {
					...col,
					blocks: nextBlocks
				};
			}
			return col;
		}));
	};
	const handleDropKbFile = (columnId, fileId, targetBlockId, position) => {
		const isImg = kbImageFileIds?.has(fileId);
		const newB = createBlock("reference", {
			kbFileId: fileId,
			displayMode: isImg ? "preview" : "card"
		});
		onChange(columns.map((col) => {
			if (col.id === columnId) {
				if (targetBlockId === null) return {
					...col,
					blocks: [...col.blocks, newB]
				};
				const nextBlocks = [];
				for (const b of col.blocks) if (b.id === targetBlockId) if (position === "above") nextBlocks.push(newB, b);
				else nextBlocks.push(b, newB);
				else nextBlocks.push(b);
				return {
					...col,
					blocks: nextBlocks
				};
			}
			return col;
		}));
	};
	const activeColumns = focusedColId ? columns.filter((c) => c.id === focusedColId) : columns;
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
		className: "flex h-full w-full overflow-x-auto overflow-y-hidden bg-background px-6 py-6",
		children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
			className: "flex h-full min-w-max items-stretch gap-0",
			children: [activeColumns.map((col, idx) => {
				const globalIdx = columns.findIndex((c) => c.id === col.id);
				const isFocused = focusedColId === col.id;
				return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "flex h-full shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						style: { width: `${col.width}px` },
						className: `flex h-full flex-col rounded-xl border border-border/70 bg-card/40 shadow-sm transition-[border-color,box-shadow] hover:border-ring/40 ${col.locked ? "bg-card/20 opacity-95" : ""}`,
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "flex h-11 shrink-0 items-center justify-between border-b border-border/60 px-3 bg-secondary/30 rounded-t-xl",
							children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
								className: "flex min-w-0 flex-1 items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
									className: "text-[11px] font-semibold text-muted-foreground",
									children: ["#", globalIdx + 1]
								}, void 0, true, {
									fileName: _jsxFileName$5,
									lineNumber: 232,
									columnNumber: 21
								}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("input", {
									value: col.title,
									disabled: col.locked,
									onChange: (e) => updateColumnTitle(col.id, e.target.value),
									placeholder: "Column title...",
									className: "min-w-0 flex-1 bg-transparent text-xs font-semibold text-foreground outline-none placeholder:text-muted-foreground/60"
								}, void 0, false, {
									fileName: _jsxFileName$5,
									lineNumber: 235,
									columnNumber: 21
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$5,
								lineNumber: 231,
								columnNumber: 19
							}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
								className: "flex items-center gap-0.5 text-muted-foreground",
								children: [
									globalIdx > 0 && !focusedColId && /* @__PURE__ */ (void 0)("button", {
										type: "button",
										onClick: () => moveColumnOrder(globalIdx, -1),
										className: "rounded p-1 hover:bg-accent hover:text-foreground",
										title: "Move left",
										children: /* @__PURE__ */ (void 0)(ChevronLeft, { className: "h-3.5 w-3.5" }, void 0, false, {
											fileName: _jsxFileName$5,
											lineNumber: 252,
											columnNumber: 25
										}, this)
									}, void 0, false, {
										fileName: _jsxFileName$5,
										lineNumber: 246,
										columnNumber: 23
									}, this),
									globalIdx < columns.length - 1 && !focusedColId && /* @__PURE__ */ (void 0)("button", {
										type: "button",
										onClick: () => moveColumnOrder(globalIdx, 1),
										className: "rounded p-1 hover:bg-accent hover:text-foreground",
										title: "Move right",
										children: /* @__PURE__ */ (void 0)(ChevronRight, { className: "h-3.5 w-3.5" }, void 0, false, {
											fileName: _jsxFileName$5,
											lineNumber: 262,
											columnNumber: 25
										}, this)
									}, void 0, false, {
										fileName: _jsxFileName$5,
										lineNumber: 256,
										columnNumber: 23
									}, this),
									/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
										type: "button",
										onClick: () => onDuplicateColumn(col.id),
										className: "rounded p-1 hover:bg-accent hover:text-foreground",
										title: "Duplicate column",
										children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Copy, { className: "h-3.5 w-3.5" }, void 0, false, {
											fileName: _jsxFileName$5,
											lineNumber: 271,
											columnNumber: 23
										}, this)
									}, void 0, false, {
										fileName: _jsxFileName$5,
										lineNumber: 265,
										columnNumber: 21
									}, this),
									/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
										type: "button",
										onClick: () => onToggleLockColumn(col.id),
										className: `rounded p-1 hover:bg-accent ${col.locked ? "text-primary" : "hover:text-foreground"}`,
										title: col.locked ? "Unlock column" : "Lock column",
										children: col.locked ? /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Lock, { className: "h-3.5 w-3.5" }, void 0, false, {
											fileName: _jsxFileName$5,
											lineNumber: 282,
											columnNumber: 25
										}, this) : /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(LockOpen, { className: "h-3.5 w-3.5" }, void 0, false, {
											fileName: _jsxFileName$5,
											lineNumber: 284,
											columnNumber: 25
										}, this)
									}, void 0, false, {
										fileName: _jsxFileName$5,
										lineNumber: 273,
										columnNumber: 21
									}, this),
									/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
										type: "button",
										onClick: () => setFocusedColId(isFocused ? null : col.id),
										className: `rounded p-1 hover:bg-accent ${isFocused ? "text-primary bg-primary/20" : "hover:text-foreground"}`,
										title: isFocused ? "Exit focus mode" : "Focus column",
										children: isFocused ? /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Minimize2, { className: "h-3.5 w-3.5" }, void 0, false, {
											fileName: _jsxFileName$5,
											lineNumber: 296,
											columnNumber: 25
										}, this) : /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Maximize2, { className: "h-3.5 w-3.5" }, void 0, false, {
											fileName: _jsxFileName$5,
											lineNumber: 298,
											columnNumber: 25
										}, this)
									}, void 0, false, {
										fileName: _jsxFileName$5,
										lineNumber: 287,
										columnNumber: 21
									}, this),
									columns.length > 1 && !focusedColId && /* @__PURE__ */ (void 0)("button", {
										type: "button",
										onClick: () => onDeleteColumn(col.id),
										className: "rounded p-1 hover:bg-accent hover:text-destructive",
										title: "Delete column",
										children: /* @__PURE__ */ (void 0)(Trash2, { className: "h-3.5 w-3.5" }, void 0, false, {
											fileName: _jsxFileName$5,
											lineNumber: 308,
											columnNumber: 25
										}, this)
									}, void 0, false, {
										fileName: _jsxFileName$5,
										lineNumber: 302,
										columnNumber: 23
									}, this)
								]
							}, void 0, true, {
								fileName: _jsxFileName$5,
								lineNumber: 244,
								columnNumber: 19
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$5,
							lineNumber: 230,
							columnNumber: 17
						}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "flex-1 overflow-y-auto px-4 py-3",
							children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(DocumentColumnEditor, {
								columnId: col.id,
								blocks: col.blocks,
								locked: col.locked,
								onChange: (nextBlocks) => onChange(columns.map((c) => c.id === col.id ? {
									...c,
									blocks: nextBlocks
								} : c)),
								onMoveBlock: handleMoveBlock,
								onDropNewBlock: handleDropNewBlock,
								onDropKbFile: handleDropKbFile
							}, void 0, false, {
								fileName: _jsxFileName$5,
								lineNumber: 316,
								columnNumber: 19
							}, this)
						}, void 0, false, {
							fileName: _jsxFileName$5,
							lineNumber: 315,
							columnNumber: 17
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$5,
						lineNumber: 223,
						columnNumber: 15
					}, this), idx < activeColumns.length - 1 && !focusedColId && /* @__PURE__ */ (void 0)("div", {
						role: "separator",
						"aria-orientation": "vertical",
						title: "Drag to resize columns",
						onPointerDown: (e) => startResize(e, col.id, activeColumns[idx + 1].id),
						className: "group/div relative flex w-3 shrink-0 cursor-col-resize items-center justify-center select-none",
						children: /* @__PURE__ */ (void 0)("div", { className: "h-full w-px bg-border/80 transition-colors group-hover/div:w-1 group-hover/div:bg-primary" }, void 0, false, {
							fileName: _jsxFileName$5,
							lineNumber: 341,
							columnNumber: 19
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$5,
						lineNumber: 334,
						columnNumber: 17
					}, this)]
				}, col.id, true, {
					fileName: _jsxFileName$5,
					lineNumber: 221,
					columnNumber: 13
				}, this);
			}), !focusedColId && /* @__PURE__ */ (void 0)("div", {
				className: "flex items-start pl-4",
				children: /* @__PURE__ */ (void 0)("button", {
					type: "button",
					onClick: onAddColumn,
					className: "flex items-center gap-1.5 rounded-lg border border-dashed border-border/80 bg-card/20 px-4 py-3 text-xs font-medium text-muted-foreground transition-colors hover:border-primary hover:bg-accent/40 hover:text-foreground",
					children: [/* @__PURE__ */ (void 0)(Plus, { className: "h-4 w-4" }, void 0, false, {
						fileName: _jsxFileName$5,
						lineNumber: 355,
						columnNumber: 15
					}, this), " Add Column"]
				}, void 0, true, {
					fileName: _jsxFileName$5,
					lineNumber: 350,
					columnNumber: 13
				}, this)
			}, void 0, false, {
				fileName: _jsxFileName$5,
				lineNumber: 349,
				columnNumber: 11
			}, this)]
		}, void 0, true, {
			fileName: _jsxFileName$5,
			lineNumber: 215,
			columnNumber: 7
		}, this)
	}, void 0, false, {
		fileName: _jsxFileName$5,
		lineNumber: 214,
		columnNumber: 5
	}, this);
}
function createPlaceholderText() {
	return {
		id: Math.random().toString(36).slice(2, 10),
		type: "text",
		text: ""
	};
}
var _jsxFileName$4 = "/app/applet/src/components/AIAssistantPanel.tsx";
var QUICK_ACTIONS = [
	{
		label: "Explain selected text",
		badge: "Context",
		prompt: "Explain the selected text or concept in clear terms.",
		icon: CircleQuestionMark
	},
	{
		label: "Review my notes",
		prompt: "Review my notebook columns and check for clarity or gaps.",
		icon: BookOpen
	},
	{
		label: "Ask me questions",
		badge: "Quiz",
		prompt: "Test my understanding with 3 quiz questions based on this page.",
		icon: Sparkles
	},
	{
		label: "Summarize this page",
		prompt: "Provide a concise summary of the key takeaways on this page.",
		icon: FileText
	},
	{
		label: "Review mathematical expressions",
		prompt: "Check equations and formulas in this notebook for accuracy.",
		icon: Sigma
	},
	{
		label: "Generate study material",
		prompt: "Create flashcards or bullet study guides from these notes.",
		icon: Lightbulb
	},
	{
		label: "Suggest learning resources",
		prompt: "Recommend further readings and resources for this subject.",
		icon: BookOpen
	},
	{
		label: "Organize notebook content",
		prompt: "Suggest how to restructure or organize these columns.",
		icon: ListTree
	}
];
function AIAssistantPanel({ open, onClose, pageTitle, columns, sources = [], kbFiles = [], onInsertBlock, onNewColumn }) {
	const [position, setPosition] = (0, import_react.useState)({
		x: typeof window !== "undefined" ? window.innerWidth - 440 : 400,
		y: 90
	});
	const [size, setSize] = (0, import_react.useState)({
		width: 410,
		height: 600
	});
	const [minimized, setMinimized] = (0, import_react.useState)(false);
	const [maximized, setMaximized] = (0, import_react.useState)(false);
	const [messages, setMessages] = (0, import_react.useState)([]);
	const [inputVal, setInputVal] = (0, import_react.useState)("");
	const [selectedContext, setSelectedContext] = (0, import_react.useState)("Current Page");
	const [aiMode, setAiMode] = (0, import_react.useState)("Auto");
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [copiedId, setCopiedId] = (0, import_react.useState)(null);
	const windowRef = (0, import_react.useRef)(null);
	const startDrag = (e) => {
		if (e.target.closest("button") || maximized) return;
		e.preventDefault();
		const startX = e.clientX;
		const startY = e.clientY;
		const origX = position.x;
		const origY = position.y;
		const onMove = (ev) => {
			setPosition({
				x: Math.max(10, Math.min(window.innerWidth - 150, origX + (ev.clientX - startX))),
				y: Math.max(10, Math.min(window.innerHeight - 150, origY + (ev.clientY - startY)))
			});
		};
		const onUp = () => {
			window.removeEventListener("pointermove", onMove);
			window.removeEventListener("pointerup", onUp);
		};
		window.addEventListener("pointermove", onMove);
		window.addEventListener("pointerup", onUp);
	};
	const startResize = (e, direction) => {
		e.preventDefault();
		e.stopPropagation();
		const startX = e.clientX;
		const startY = e.clientY;
		const startW = size.width;
		const startH = size.height;
		const onMove = (ev) => {
			const dx = ev.clientX - startX;
			const dy = ev.clientY - startY;
			setSize({
				width: Math.max(320, Math.min(800, startW + dx)),
				height: Math.max(420, Math.min(900, startH + dy))
			});
		};
		const onUp = () => {
			window.removeEventListener("pointermove", onMove);
			window.removeEventListener("pointerup", onUp);
		};
		window.addEventListener("pointermove", onMove);
		window.addEventListener("pointerup", onUp);
	};
	const selectedSources = sources.filter((s) => s.selected).map((s) => {
		if (!s.kbFileId) return s;
		const kb = kbFiles.find((f) => f.id === s.kbFileId);
		if (!kb) return s;
		return {
			...s,
			title: kb.name,
			content: kb.editedTextContent ?? kb.textContent ?? s.content
		};
	});
	const handleSend = (textToSend) => {
		const text = textToSend || inputVal;
		if (!text.trim()) return;
		const userMsg = {
			id: Math.random().toString(36).slice(2, 8),
			sender: "user",
			text,
			timestamp: (/* @__PURE__ */ new Date()).toLocaleTimeString([], {
				hour: "2-digit",
				minute: "2-digit"
			})
		};
		setMessages((prev) => [...prev, userMsg]);
		if (!textToSend) setInputVal("");
		setLoading(true);
		setTimeout(() => {
			const sourceSummary = selectedSources.length > 0 ? ` and ${selectedSources.length} selected source${selectedSources.length === 1 ? "" : "s"} (${selectedSources.map((s) => s.title).join(", ")})` : "";
			const aiResponseText = `[Simulated AI Assistant]\nContext: ${selectedContext} · Mode: ${aiMode}\nBased on your notebook page "${pageTitle}", columns (${columns.map((c) => c.title).join(", ")})${sourceSummary}: Here is the breakdown regarding "${text}".\n\n1. Key concepts are well organized.\n2. You can insert this synthesized explanation directly into any column or create a new column study guide.`;
			const aiMsg = {
				id: Math.random().toString(36).slice(2, 8),
				sender: "ai",
				text: aiResponseText,
				timestamp: (/* @__PURE__ */ new Date()).toLocaleTimeString([], {
					hour: "2-digit",
					minute: "2-digit"
				})
			};
			setMessages((prev) => [...prev, aiMsg]);
			setLoading(false);
		}, 700);
	};
	if (!open) return null;
	if (minimized) {
		const minimizedTop = typeof window !== "undefined" ? window.innerHeight - 60 : 520;
		return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
			style: {
				left: `${position.x}px`,
				top: `${minimizedTop}px`
			},
			className: "fixed z-50 flex items-center gap-2 rounded-lg border border-border bg-sidebar px-4 py-2 text-xs font-medium text-sidebar-foreground shadow-2xl cursor-pointer",
			onClick: () => setMinimized(false),
			children: [
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Sparkles, { className: "h-4 w-4 text-primary" }, void 0, false, {
					fileName: _jsxFileName$4,
					lineNumber: 227,
					columnNumber: 9
				}, this),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: [
					"AI Assistant (",
					pageTitle,
					")"
				] }, void 0, true, {
					fileName: _jsxFileName$4,
					lineNumber: 228,
					columnNumber: 9
				}, this),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
					type: "button",
					onClick: (e) => {
						e.stopPropagation();
						onClose();
					},
					className: "ml-2 rounded p-0.5 hover:bg-sidebar-accent",
					children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(X, { className: "h-3 w-3" }, void 0, false, {
						fileName: _jsxFileName$4,
						lineNumber: 237,
						columnNumber: 11
					}, this)
				}, void 0, false, {
					fileName: _jsxFileName$4,
					lineNumber: 229,
					columnNumber: 9
				}, this)
			]
		}, void 0, true, {
			fileName: _jsxFileName$4,
			lineNumber: 222,
			columnNumber: 7
		}, this);
	}
	const currentBoxStyle = maximized ? {
		inset: "12px",
		width: "auto",
		height: "auto"
	} : {
		left: `${position.x}px`,
		top: `${position.y}px`,
		width: `${size.width}px`,
		height: `${size.height}px`
	};
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
		ref: windowRef,
		style: currentBoxStyle,
		className: "fixed z-50 flex flex-col rounded-xl border border-border bg-sidebar text-sidebar-foreground shadow-2xl overflow-hidden backdrop-blur-md",
		children: [
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				onPointerDown: startDrag,
				className: "flex h-11 shrink-0 items-center justify-between border-b border-sidebar-border px-3.5 bg-sidebar/90 cursor-grab active:cursor-grabbing select-none",
				children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "flex items-center gap-2 min-w-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "flex h-6 w-6 items-center justify-center rounded-full bg-primary/25 text-primary",
							children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Sparkles, { className: "h-3.5 w-3.5" }, void 0, false, {
								fileName: _jsxFileName$4,
								lineNumber: 265,
								columnNumber: 13
							}, this)
						}, void 0, false, {
							fileName: _jsxFileName$4,
							lineNumber: 264,
							columnNumber: 11
						}, this),
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
							className: "truncate text-xs font-medium text-sidebar-accent-foreground",
							children: "New AI chat"
						}, void 0, false, {
							fileName: _jsxFileName$4,
							lineNumber: 267,
							columnNumber: 11
						}, this),
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(ChevronDown, { className: "h-3 w-3 text-muted-foreground" }, void 0, false, {
							fileName: _jsxFileName$4,
							lineNumber: 270,
							columnNumber: 11
						}, this)
					]
				}, void 0, true, {
					fileName: _jsxFileName$4,
					lineNumber: 263,
					columnNumber: 9
				}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "flex items-center gap-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
							type: "button",
							onClick: () => setMessages([]),
							className: "rounded p-1 text-muted-foreground hover:bg-sidebar-accent hover:text-foreground",
							title: "New chat",
							children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Plus, { className: "h-3.5 w-3.5" }, void 0, false, {
								fileName: _jsxFileName$4,
								lineNumber: 280,
								columnNumber: 13
							}, this)
						}, void 0, false, {
							fileName: _jsxFileName$4,
							lineNumber: 274,
							columnNumber: 11
						}, this),
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
							type: "button",
							className: "rounded p-1 text-muted-foreground hover:bg-sidebar-accent hover:text-foreground",
							title: "Settings",
							children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Ellipsis, { className: "h-3.5 w-3.5" }, void 0, false, {
								fileName: _jsxFileName$4,
								lineNumber: 287,
								columnNumber: 13
							}, this)
						}, void 0, false, {
							fileName: _jsxFileName$4,
							lineNumber: 282,
							columnNumber: 11
						}, this),
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
							type: "button",
							onClick: () => setMinimized(true),
							className: "rounded p-1 text-muted-foreground hover:bg-sidebar-accent hover:text-foreground",
							title: "Minimize",
							children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Minus, { className: "h-3.5 w-3.5" }, void 0, false, {
								fileName: _jsxFileName$4,
								lineNumber: 295,
								columnNumber: 13
							}, this)
						}, void 0, false, {
							fileName: _jsxFileName$4,
							lineNumber: 289,
							columnNumber: 11
						}, this),
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
							type: "button",
							onClick: () => setMaximized(!maximized),
							className: "rounded p-1 text-muted-foreground hover:bg-sidebar-accent hover:text-foreground",
							title: maximized ? "Restore" : "Maximize",
							children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Maximize2, { className: "h-3 w-3" }, void 0, false, {
								fileName: _jsxFileName$4,
								lineNumber: 303,
								columnNumber: 13
							}, this)
						}, void 0, false, {
							fileName: _jsxFileName$4,
							lineNumber: 297,
							columnNumber: 11
						}, this),
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
							type: "button",
							onClick: onClose,
							className: "rounded p-1 text-muted-foreground hover:bg-sidebar-accent hover:text-destructive",
							title: "Close",
							children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(X, { className: "h-3.5 w-3.5" }, void 0, false, {
								fileName: _jsxFileName$4,
								lineNumber: 311,
								columnNumber: 13
							}, this)
						}, void 0, false, {
							fileName: _jsxFileName$4,
							lineNumber: 305,
							columnNumber: 11
						}, this)
					]
				}, void 0, true, {
					fileName: _jsxFileName$4,
					lineNumber: 273,
					columnNumber: 9
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$4,
				lineNumber: 259,
				columnNumber: 7
			}, this),
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				className: "flex flex-1 flex-col overflow-y-auto p-4 space-y-4",
				children: messages.length === 0 ? /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "flex flex-1 flex-col items-center justify-center text-center my-auto py-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary text-foreground shadow-inner",
							children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
								className: "text-2xl font-serif",
								children: "ℵ"
							}, void 0, false, {
								fileName: _jsxFileName$4,
								lineNumber: 321,
								columnNumber: 15
							}, this)
						}, void 0, false, {
							fileName: _jsxFileName$4,
							lineNumber: 320,
							columnNumber: 13
						}, this),
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("h2", {
							className: "text-base font-semibold text-foreground",
							children: "How can I help you today?"
						}, void 0, false, {
							fileName: _jsxFileName$4,
							lineNumber: 323,
							columnNumber: 13
						}, this),
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
							className: "mt-1 text-xs text-muted-foreground max-w-xs",
							children: "Select a quick action below or ask any question about your Student Notebook pages."
						}, void 0, false, {
							fileName: _jsxFileName$4,
							lineNumber: 324,
							columnNumber: 13
						}, this),
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "mt-5 grid w-full grid-cols-1 gap-2 text-left",
							children: QUICK_ACTIONS.map((qa) => {
								const Icon = qa.icon;
								return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
									type: "button",
									onClick: () => handleSend(qa.prompt),
									className: "flex items-center justify-between rounded-lg border border-sidebar-border bg-sidebar-accent/30 px-3 py-2 text-xs text-sidebar-accent-foreground transition-colors hover:border-ring/50 hover:bg-sidebar-accent",
									children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
										className: "flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Icon, { className: "h-3.5 w-3.5 text-primary" }, void 0, false, {
											fileName: _jsxFileName$4,
											lineNumber: 339,
											columnNumber: 23
										}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: qa.label }, void 0, false, {
											fileName: _jsxFileName$4,
											lineNumber: 340,
											columnNumber: 23
										}, this)]
									}, void 0, true, {
										fileName: _jsxFileName$4,
										lineNumber: 338,
										columnNumber: 21
									}, this), qa.badge && /* @__PURE__ */ (void 0)("span", {
										className: "rounded bg-primary/20 px-1.5 py-0.5 text-[10px] font-medium text-primary",
										children: qa.badge
									}, void 0, false, {
										fileName: _jsxFileName$4,
										lineNumber: 343,
										columnNumber: 23
									}, this)]
								}, qa.label, true, {
									fileName: _jsxFileName$4,
									lineNumber: 332,
									columnNumber: 19
								}, this);
							})
						}, void 0, false, {
							fileName: _jsxFileName$4,
							lineNumber: 328,
							columnNumber: 13
						}, this)
					]
				}, void 0, true, {
					fileName: _jsxFileName$4,
					lineNumber: 319,
					columnNumber: 11
				}, this) : /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "flex-1 space-y-3",
					children: [messages.map((m) => /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: `flex flex-col ${m.sender === "user" ? "items-end" : "items-start"}`,
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: `max-w-[88%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap ${m.sender === "user" ? "bg-primary text-primary-foreground font-medium" : "border border-sidebar-border bg-secondary/50 text-foreground"}`,
							children: m.text
						}, void 0, false, {
							fileName: _jsxFileName$4,
							lineNumber: 359,
							columnNumber: 17
						}, this), m.sender === "ai" && /* @__PURE__ */ (void 0)("div", {
							className: "mt-1.5 flex flex-wrap items-center gap-1.5 text-[10px] text-muted-foreground",
							children: [
								/* @__PURE__ */ (void 0)("button", {
									type: "button",
									onClick: () => {
										navigator.clipboard.writeText(m.text);
										setCopiedId(m.id);
										setTimeout(() => setCopiedId(null), 2e3);
									},
									className: "flex items-center gap-1 rounded border border-border px-2 py-0.5 hover:bg-accent hover:text-foreground",
									children: [copiedId === m.id ? /* @__PURE__ */ (void 0)(CircleCheck, { className: "h-3 w-3 text-green-400" }, void 0, false, {
										fileName: _jsxFileName$4,
										lineNumber: 381,
										columnNumber: 25
									}, this) : /* @__PURE__ */ (void 0)(Copy, { className: "h-3 w-3" }, void 0, false, {
										fileName: _jsxFileName$4,
										lineNumber: 383,
										columnNumber: 25
									}, this), /* @__PURE__ */ (void 0)("span", { children: copiedId === m.id ? "Copied" : "Copy" }, void 0, false, {
										fileName: _jsxFileName$4,
										lineNumber: 385,
										columnNumber: 23
									}, this)]
								}, void 0, true, {
									fileName: _jsxFileName$4,
									lineNumber: 371,
									columnNumber: 21
								}, this),
								/* @__PURE__ */ (void 0)("button", {
									type: "button",
									onClick: () => {
										const targetCol = columns[0];
										if (targetCol) onInsertBlock(targetCol.id, "text", m.text);
									},
									className: "flex items-center gap-1 rounded border border-border px-2 py-0.5 hover:bg-accent hover:text-foreground",
									title: "Insert into first active column",
									children: [/* @__PURE__ */ (void 0)(ArrowRight, { className: "h-3 w-3" }, void 0, false, {
										fileName: _jsxFileName$4,
										lineNumber: 399,
										columnNumber: 23
									}, this), /* @__PURE__ */ (void 0)("span", { children: "Insert into column" }, void 0, false, {
										fileName: _jsxFileName$4,
										lineNumber: 400,
										columnNumber: 23
									}, this)]
								}, void 0, true, {
									fileName: _jsxFileName$4,
									lineNumber: 388,
									columnNumber: 21
								}, this),
								/* @__PURE__ */ (void 0)("button", {
									type: "button",
									onClick: () => {
										onNewColumn("AI Study Summary", [{
											id: Math.random().toString(36).slice(2, 8),
											type: "text",
											text: m.text
										}]);
									},
									className: "flex items-center gap-1 rounded border border-border px-2 py-0.5 hover:bg-accent hover:text-foreground",
									title: "Create new column from AI response",
									children: [/* @__PURE__ */ (void 0)(Plus, { className: "h-3 w-3" }, void 0, false, {
										fileName: _jsxFileName$4,
										lineNumber: 417,
										columnNumber: 23
									}, this), /* @__PURE__ */ (void 0)("span", { children: "New column" }, void 0, false, {
										fileName: _jsxFileName$4,
										lineNumber: 418,
										columnNumber: 23
									}, this)]
								}, void 0, true, {
									fileName: _jsxFileName$4,
									lineNumber: 403,
									columnNumber: 21
								}, this)
							]
						}, void 0, true, {
							fileName: _jsxFileName$4,
							lineNumber: 370,
							columnNumber: 19
						}, this)]
					}, m.id, true, {
						fileName: _jsxFileName$4,
						lineNumber: 355,
						columnNumber: 15
					}, this)), loading && /* @__PURE__ */ (void 0)("div", {
						className: "flex items-center gap-2 text-xs text-muted-foreground py-2",
						children: [/* @__PURE__ */ (void 0)(Sparkles, { className: "h-3.5 w-3.5 animate-spin text-primary" }, void 0, false, {
							fileName: _jsxFileName$4,
							lineNumber: 426,
							columnNumber: 17
						}, this), /* @__PURE__ */ (void 0)("span", { children: "Thinking about your notebook..." }, void 0, false, {
							fileName: _jsxFileName$4,
							lineNumber: 427,
							columnNumber: 17
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$4,
						lineNumber: 425,
						columnNumber: 15
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$4,
					lineNumber: 353,
					columnNumber: 11
				}, this)
			}, void 0, false, {
				fileName: _jsxFileName$4,
				lineNumber: 317,
				columnNumber: 7
			}, this),
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				className: "px-3.5 py-1.5 bg-primary/10 border-t border-primary/20 text-[11px] text-primary flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "Student Notebook AI Assistant (Simulated)" }, void 0, false, {
					fileName: _jsxFileName$4,
					lineNumber: 436,
					columnNumber: 9
				}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
					className: "opacity-75 tabular-nums",
					children: [
						selectedSources.length,
						" source",
						selectedSources.length === 1 ? "" : "s",
						" active"
					]
				}, void 0, true, {
					fileName: _jsxFileName$4,
					lineNumber: 437,
					columnNumber: 9
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$4,
				lineNumber: 435,
				columnNumber: 7
			}, this),
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				className: "border-t border-sidebar-border bg-sidebar p-3",
				children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "rounded-xl border border-sidebar-border bg-background/50 p-2.5 focus-within:border-ring",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("textarea", {
						value: inputVal,
						onChange: (e) => setInputVal(e.target.value),
						onKeyDown: (e) => {
							if (e.key === "Enter" && !e.shiftKey) {
								e.preventDefault();
								handleSend();
							}
						},
						rows: 2,
						placeholder: "Ask AI assistant or type '/' for commands...",
						className: "w-full resize-none bg-transparent text-xs text-foreground outline-none placeholder:text-muted-foreground"
					}, void 0, false, {
						fileName: _jsxFileName$4,
						lineNumber: 445,
						columnNumber: 11
					}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "mt-2 flex items-center justify-between border-t border-border/40 pt-2 text-xs",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "flex items-center gap-2 text-muted-foreground",
							children: [
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
									type: "button",
									className: "flex items-center gap-1 rounded p-1 hover:bg-sidebar-accent hover:text-foreground",
									title: "Attach file or image",
									children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Paperclip, { className: "h-3.5 w-3.5" }, void 0, false, {
										fileName: _jsxFileName$4,
										lineNumber: 466,
										columnNumber: 17
									}, this)
								}, void 0, false, {
									fileName: _jsxFileName$4,
									lineNumber: 461,
									columnNumber: 15
								}, this),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("select", {
									value: selectedContext,
									onChange: (e) => setSelectedContext(e.target.value),
									className: "rounded border border-sidebar-border bg-sidebar px-2 py-0.5 text-[11px] text-foreground outline-none",
									children: [
										/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("option", {
											value: "Current Page",
											children: ["Page: ", pageTitle]
										}, void 0, true, {
											fileName: _jsxFileName$4,
											lineNumber: 474,
											columnNumber: 17
										}, this),
										/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("option", {
											value: "All Columns",
											children: [
												"All Columns (",
												columns.length,
												")"
											]
										}, void 0, true, {
											fileName: _jsxFileName$4,
											lineNumber: 475,
											columnNumber: 17
										}, this),
										/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("option", {
											value: "Selected Sources",
											children: [
												"Selected Sources (",
												selectedSources.length,
												")"
											]
										}, void 0, true, {
											fileName: _jsxFileName$4,
											lineNumber: 476,
											columnNumber: 17
										}, this),
										/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("option", {
											value: "Entire Notebook",
											children: "Entire Notebook"
										}, void 0, false, {
											fileName: _jsxFileName$4,
											lineNumber: 479,
											columnNumber: 17
										}, this)
									]
								}, void 0, true, {
									fileName: _jsxFileName$4,
									lineNumber: 469,
									columnNumber: 15
								}, this),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("select", {
									value: aiMode,
									onChange: (e) => setAiMode(e.target.value),
									className: "rounded border border-sidebar-border bg-sidebar px-2 py-0.5 text-[11px] text-foreground outline-none",
									children: [
										/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("option", {
											value: "Auto",
											children: "Auto"
										}, void 0, false, {
											fileName: _jsxFileName$4,
											lineNumber: 487,
											columnNumber: 17
										}, this),
										/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("option", {
											value: "Review",
											children: "Review for me"
										}, void 0, false, {
											fileName: _jsxFileName$4,
											lineNumber: 488,
											columnNumber: 17
										}, this),
										/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("option", {
											value: "Explain",
											children: "Explain deeply"
										}, void 0, false, {
											fileName: _jsxFileName$4,
											lineNumber: 489,
											columnNumber: 17
										}, this),
										/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("option", {
											value: "Quiz",
											children: "Generate quiz"
										}, void 0, false, {
											fileName: _jsxFileName$4,
											lineNumber: 490,
											columnNumber: 17
										}, this)
									]
								}, void 0, true, {
									fileName: _jsxFileName$4,
									lineNumber: 482,
									columnNumber: 15
								}, this)
							]
						}, void 0, true, {
							fileName: _jsxFileName$4,
							lineNumber: 460,
							columnNumber: 13
						}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
							type: "button",
							onClick: () => handleSend(),
							disabled: !inputVal.trim() && !loading,
							className: `flex h-7 w-7 items-center justify-center rounded-lg transition-colors ${inputVal.trim() ? "bg-primary text-primary-foreground hover:bg-primary/90" : "bg-muted text-muted-foreground cursor-not-allowed"}`,
							children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Send, { className: "h-3.5 w-3.5" }, void 0, false, {
								fileName: _jsxFileName$4,
								lineNumber: 504,
								columnNumber: 15
							}, this)
						}, void 0, false, {
							fileName: _jsxFileName$4,
							lineNumber: 494,
							columnNumber: 13
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$4,
						lineNumber: 459,
						columnNumber: 11
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$4,
					lineNumber: 444,
					columnNumber: 9
				}, this)
			}, void 0, false, {
				fileName: _jsxFileName$4,
				lineNumber: 443,
				columnNumber: 7
			}, this),
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				onPointerDown: (e) => startResize(e, "right"),
				className: "absolute right-0 top-0 bottom-0 w-1.5 cursor-ew-resize hover:bg-primary/50"
			}, void 0, false, {
				fileName: _jsxFileName$4,
				lineNumber: 511,
				columnNumber: 7
			}, this),
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				onPointerDown: (e) => startResize(e, "bottom"),
				className: "absolute left-0 right-0 bottom-0 h-1.5 cursor-ns-resize hover:bg-primary/50"
			}, void 0, false, {
				fileName: _jsxFileName$4,
				lineNumber: 515,
				columnNumber: 7
			}, this),
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				onPointerDown: (e) => startResize(e, "corner"),
				className: "absolute right-0 bottom-0 h-4 w-4 cursor-nwse-resize hover:bg-primary/50"
			}, void 0, false, {
				fileName: _jsxFileName$4,
				lineNumber: 519,
				columnNumber: 7
			}, this)
		]
	}, void 0, true, {
		fileName: _jsxFileName$4,
		lineNumber: 253,
		columnNumber: 5
	}, this);
}
var _jsxFileName$3 = "/app/applet/src/components/SourcePreviewModal.tsx";
function SourcePreviewModal({ source, onClose, columns, onInsertToColumn, kbFiles = [], onOpenInViewer }) {
	const [targetColId, setTargetColId] = (0, import_react.useState)(columns[0]?.id ?? "");
	const [copied, setCopied] = (0, import_react.useState)(false);
	if (!source) return null;
	const kbFile = source.kbFileId ? kbFiles.find((f) => f.id === source.kbFileId) : void 0;
	const resolvedTitle = kbFile ? kbFile.name : source.title;
	const resolvedContent = kbFile ? kbFile.editedTextContent ?? kbFile.textContent ?? `Linked Knowledge Base ${kbFile.ext} file (${kbFile.sizeLabel}). Open in Document Viewer to view full document.` : source.content;
	const resolvedUpdated = kbFile ? kbFile.updatedAt : source.updatedAt;
	const effectiveColId = columns.some((c) => c.id === targetColId) ? targetColId : columns[0]?.id ?? "";
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4 backdrop-blur-sm",
		children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
			className: "w-full max-w-lg space-y-4 rounded-2xl border border-border bg-card p-6 shadow-2xl",
			children: [
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "flex items-start justify-between border-b border-border pb-3",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", { children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
							className: "text-xl",
							children: source.kind === "pdf" ? "📕" : source.kind === "markdown" ? "📝" : "📄"
						}, void 0, false, {
							fileName: _jsxFileName$3,
							lineNumber: 44,
							columnNumber: 15
						}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("h2", {
							className: "text-base font-bold text-foreground",
							children: resolvedTitle
						}, void 0, false, {
							fileName: _jsxFileName$3,
							lineNumber: 47,
							columnNumber: 15
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$3,
						lineNumber: 43,
						columnNumber: 13
					}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
						className: "mt-1 text-xs text-muted-foreground",
						children: [
							"Category: ",
							kbFile ? "Knowledge Base" : source.category,
							" · Type:",
							" ",
							(kbFile ? kbFile.ext : source.kind).toUpperCase(),
							" · Updated:",
							" ",
							new Date(resolvedUpdated).toLocaleDateString()
						]
					}, void 0, true, {
						fileName: _jsxFileName$3,
						lineNumber: 49,
						columnNumber: 13
					}, this)] }, void 0, true, {
						fileName: _jsxFileName$3,
						lineNumber: 42,
						columnNumber: 11
					}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
						type: "button",
						onClick: onClose,
						className: "rounded p-1 text-muted-foreground hover:bg-accent hover:text-foreground",
						children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(X, { className: "h-4 w-4" }, void 0, false, {
							fileName: _jsxFileName$3,
							lineNumber: 60,
							columnNumber: 13
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$3,
						lineNumber: 55,
						columnNumber: 11
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$3,
					lineNumber: 41,
					columnNumber: 9
				}, this),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "max-h-72 overflow-y-auto whitespace-pre-wrap rounded-lg border border-border bg-background/60 p-3 text-xs leading-relaxed text-foreground",
					children: resolvedContent
				}, void 0, false, {
					fileName: _jsxFileName$3,
					lineNumber: 64,
					columnNumber: 9
				}, this),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
							className: "text-muted-foreground",
							children: "Insert into:"
						}, void 0, false, {
							fileName: _jsxFileName$3,
							lineNumber: 70,
							columnNumber: 13
						}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("select", {
							value: effectiveColId,
							onChange: (e) => setTargetColId(e.target.value),
							className: "rounded border border-input bg-background px-2.5 py-1 text-xs text-foreground outline-none",
							children: columns.map((col) => /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("option", {
								value: col.id,
								children: col.title
							}, col.id, false, {
								fileName: _jsxFileName$3,
								lineNumber: 77,
								columnNumber: 17
							}, this))
						}, void 0, false, {
							fileName: _jsxFileName$3,
							lineNumber: 71,
							columnNumber: 13
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$3,
						lineNumber: 69,
						columnNumber: 11
					}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "flex flex-wrap items-center gap-2",
						children: [
							kbFile && onOpenInViewer && /* @__PURE__ */ (void 0)("button", {
								type: "button",
								onClick: () => {
									onOpenInViewer(kbFile.id);
									onClose();
								},
								className: "flex items-center gap-1 rounded border border-border px-3 py-1.5 text-foreground hover:bg-accent",
								children: [/* @__PURE__ */ (void 0)(BookOpen, { className: "h-3.5 w-3.5 text-primary" }, void 0, false, {
									fileName: _jsxFileName$3,
									lineNumber: 94,
									columnNumber: 17
								}, this), /* @__PURE__ */ (void 0)("span", { children: "Open in Viewer" }, void 0, false, {
									fileName: _jsxFileName$3,
									lineNumber: 95,
									columnNumber: 17
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$3,
								lineNumber: 86,
								columnNumber: 15
							}, this),
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
								type: "button",
								onClick: () => {
									navigator.clipboard.writeText(resolvedContent);
									setCopied(true);
									setTimeout(() => setCopied(false), 2e3);
								},
								className: "flex items-center gap-1 rounded border border-border px-3 py-1.5 hover:bg-accent",
								children: [copied ? /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(CircleCheck, { className: "h-3.5 w-3.5 text-green-400" }, void 0, false, {
									fileName: _jsxFileName$3,
									lineNumber: 109,
									columnNumber: 17
								}, this) : /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Copy, { className: "h-3.5 w-3.5" }, void 0, false, {
									fileName: _jsxFileName$3,
									lineNumber: 111,
									columnNumber: 17
								}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: copied ? "Copied" : "Copy" }, void 0, false, {
									fileName: _jsxFileName$3,
									lineNumber: 113,
									columnNumber: 15
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$3,
								lineNumber: 99,
								columnNumber: 13
							}, this),
							kbFile && /* @__PURE__ */ (void 0)("button", {
								type: "button",
								onClick: () => {
									if (effectiveColId) {
										onInsertToColumn(effectiveColId, "reference", void 0, kbFile.id);
										onClose();
									}
								},
								className: "flex items-center gap-1 rounded border border-primary/40 bg-primary/15 px-3 py-1.5 font-medium text-primary hover:bg-primary/25",
								children: [/* @__PURE__ */ (void 0)(Link2, { className: "h-3.5 w-3.5" }, void 0, false, {
									fileName: _jsxFileName$3,
									lineNumber: 127,
									columnNumber: 17
								}, this), /* @__PURE__ */ (void 0)("span", { children: "Insert Reference" }, void 0, false, {
									fileName: _jsxFileName$3,
									lineNumber: 128,
									columnNumber: 17
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$3,
								lineNumber: 117,
								columnNumber: 15
							}, this),
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
								type: "button",
								onClick: () => {
									if (effectiveColId) {
										onInsertToColumn(effectiveColId, "text", `[Source: ${resolvedTitle}]\n${resolvedContent}`);
										onClose();
									}
								},
								className: "flex items-center gap-1 rounded bg-primary px-3 py-1.5 font-medium text-primary-foreground hover:bg-primary/90",
								children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(ArrowRight, { className: "h-3.5 w-3.5" }, void 0, false, {
									fileName: _jsxFileName$3,
									lineNumber: 146,
									columnNumber: 15
								}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "Insert Excerpt" }, void 0, false, {
									fileName: _jsxFileName$3,
									lineNumber: 147,
									columnNumber: 15
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$3,
								lineNumber: 132,
								columnNumber: 13
							}, this)
						]
					}, void 0, true, {
						fileName: _jsxFileName$3,
						lineNumber: 84,
						columnNumber: 11
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$3,
					lineNumber: 68,
					columnNumber: 9
				}, this)
			]
		}, void 0, true, {
			fileName: _jsxFileName$3,
			lineNumber: 40,
			columnNumber: 7
		}, this)
	}, void 0, false, {
		fileName: _jsxFileName$3,
		lineNumber: 39,
		columnNumber: 5
	}, this);
}
var _jsxFileName$2 = "/app/applet/src/components/KnowledgeBaseLibrary.tsx";
function FileImageThumbnail({ file }) {
	const [thumbUrl, setThumbUrl] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (file.kind !== "image") return;
		let active = true;
		let objectUrl = null;
		getKbBinary(file.id).then((blob) => {
			if (!active || !blob) return;
			objectUrl = URL.createObjectURL(blob);
			setThumbUrl(objectUrl);
		});
		return () => {
			active = false;
			if (objectUrl) URL.revokeObjectURL(objectUrl);
		};
	}, [
		file.id,
		file.kind,
		file.updatedAt
	]);
	if (file.kind === "image" && thumbUrl) return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("img", {
		src: thumbUrl,
		alt: file.name,
		className: "h-full w-full object-cover"
	}, void 0, false, {
		fileName: _jsxFileName$2,
		lineNumber: 51,
		columnNumber: 12
	}, this);
	const excerpt = (file.editedTextContent ?? file.textContent ?? "").trim();
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
		className: "flex h-full w-full flex-col justify-between bg-background/70 p-2.5 text-left",
		children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
			className: "flex items-center justify-between",
			children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(KbFileGlyph, {
				kind: file.kind,
				className: "h-4 w-4"
			}, void 0, false, {
				fileName: _jsxFileName$2,
				lineNumber: 59,
				columnNumber: 9
			}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
				className: "font-mono text-[10px] font-semibold tracking-wider text-muted-foreground",
				children: file.ext
			}, void 0, false, {
				fileName: _jsxFileName$2,
				lineNumber: 60,
				columnNumber: 9
			}, this)]
		}, void 0, true, {
			fileName: _jsxFileName$2,
			lineNumber: 58,
			columnNumber: 7
		}, this), excerpt ? /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
			className: "line-clamp-3 font-mono text-[10px] leading-relaxed text-muted-foreground/90",
			children: excerpt
		}, void 0, false, {
			fileName: _jsxFileName$2,
			lineNumber: 65,
			columnNumber: 9
		}, this) : /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
			className: "space-y-1.5 py-1",
			children: [
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", { className: "h-1.5 w-4/5 rounded-sm bg-white/10" }, void 0, false, {
					fileName: _jsxFileName$2,
					lineNumber: 70,
					columnNumber: 11
				}, this),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", { className: "h-1.5 w-3/5 rounded-sm bg-white/10" }, void 0, false, {
					fileName: _jsxFileName$2,
					lineNumber: 71,
					columnNumber: 11
				}, this),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", { className: "h-1.5 w-2/3 rounded-sm bg-white/10" }, void 0, false, {
					fileName: _jsxFileName$2,
					lineNumber: 72,
					columnNumber: 11
				}, this)
			]
		}, void 0, true, {
			fileName: _jsxFileName$2,
			lineNumber: 69,
			columnNumber: 9
		}, this)]
	}, void 0, true, {
		fileName: _jsxFileName$2,
		lineNumber: 57,
		columnNumber: 5
	}, this);
}
function KnowledgeBaseLibrary({ folders, files, activeFolderId, selectedFileId, recentlyOpenedIds, viewMode, linkedSourceFileIds, onChangeViewMode, onSelectFolder, onOpenFile, onCreateFolder, onRenameFolder, onDeleteFolder, onUploadFiles, onMoveFile, onRenameFile, onDeleteFile, onUpdateFileTags, onToggleSourceFile }) {
	const [search, setSearch] = (0, import_react.useState)("");
	const [activeTag, setActiveTag] = (0, import_react.useState)("");
	const [sortBy, setSortBy] = (0, import_react.useState)("name");
	const [sortDir, setSortDir] = (0, import_react.useState)("asc");
	const [creatingFolder, setCreatingFolder] = (0, import_react.useState)(false);
	const [newFolderName, setNewFolderName] = (0, import_react.useState)("");
	const [editingTagFileId, setEditingTagFileId] = (0, import_react.useState)(null);
	const [newTagText, setNewTagText] = (0, import_react.useState)("");
	const [renamingFileId, setRenamingFileId] = (0, import_react.useState)(null);
	const [renameText, setRenameText] = (0, import_react.useState)("");
	const [dropFolderId, setDropFolderId] = (0, import_react.useState)(null);
	const [dropZoneOver, setDropZoneOver] = (0, import_react.useState)(false);
	const uploadRef = (0, import_react.useRef)(null);
	const activeFolder = folders.find((f) => f.id === activeFolderId) ?? folders.find((f) => f.id === "kb-root") ?? folders[0];
	const breadcrumbs = getFolderBreadcrumbs(folders, activeFolderId);
	const allTags = (0, import_react.useMemo)(() => Array.from(new Set(files.flatMap((f) => f.tags))).sort(), [files]);
	const recentFiles = (0, import_react.useMemo)(() => recentlyOpenedIds.map((id) => files.find((f) => f.id === id)).filter((f) => Boolean(f)).slice(0, 6), [recentlyOpenedIds, files]);
	const childFolders = (0, import_react.useMemo)(() => {
		const q = search.trim().toLowerCase();
		if (activeTag) return [];
		if (q) return folders.filter((f) => f.id !== "kb-root" && f.name.toLowerCase().includes(q));
		return folders.filter((f) => f.parentId === activeFolderId);
	}, [
		folders,
		activeFolderId,
		activeTag,
		search
	]);
	const visibleFiles = (0, import_react.useMemo)(() => {
		const q = search.trim().toLowerCase();
		const filtered = files.filter((file) => {
			const inFolder = activeFolderId === "kb-root" ? true : file.folderId === activeFolderId;
			const matchesFolder = activeTag || q ? true : inFolder;
			const matchesTag = !activeTag || file.tags.includes(activeTag);
			const matchesQuery = !q || file.name.toLowerCase().includes(q) || file.tags.some((t) => t.toLowerCase().includes(q)) || (file.textContent ?? "").toLowerCase().includes(q);
			return matchesFolder && matchesTag && matchesQuery;
		});
		return [...!activeTag && !q && activeFolderId === "kb-root" ? filtered.filter((f) => f.folderId === KB_ROOT_ID) : filtered].sort((a, b) => {
			let cmp = 0;
			if (sortBy === "name") cmp = a.name.localeCompare(b.name);
			else if (sortBy === "updatedAt") cmp = a.updatedAt - b.updatedAt;
			else cmp = a.sizeBytes - b.sizeBytes;
			return cmp * (sortDir === "asc" ? 1 : -1);
		});
	}, [
		files,
		activeFolderId,
		activeTag,
		search,
		sortBy,
		sortDir
	]);
	const handleCreateFolder = (e) => {
		e.preventDefault();
		if (!newFolderName.trim()) return;
		onCreateFolder(newFolderName.trim(), activeFolderId || "kb-root");
		setNewFolderName("");
		setCreatingFolder(false);
	};
	const handleAddTag = (file) => {
		const tag = newTagText.trim();
		if (!tag) {
			setEditingTagFileId(null);
			return;
		}
		if (!file.tags.includes(tag)) onUpdateFileTags(file.id, [...file.tags, tag]);
		setNewTagText("");
		setEditingTagFileId(null);
	};
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
		className: "flex h-full flex-1 flex-col overflow-y-auto bg-background px-6 py-5 sm:px-8",
		onDragOver: (e) => {
			if (e.dataTransfer.types.includes("Files")) {
				e.preventDefault();
				setDropZoneOver(true);
			}
		},
		onDragLeave: () => setDropZoneOver(false),
		onDrop: (e) => {
			setDropZoneOver(false);
			if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
				e.preventDefault();
				onUploadFiles(Array.from(e.dataTransfer.files), activeFolderId || "kb-root");
			}
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				className: "flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4",
				children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "min-w-0 space-y-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("nav", {
							className: "flex flex-wrap items-center gap-1 text-xs text-muted-foreground",
							"aria-label": "Library breadcrumbs",
							children: [breadcrumbs.map((crumb, idx) => /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
								className: "inline-flex items-center gap-1",
								children: [idx > 0 && /* @__PURE__ */ (void 0)(ChevronRight, { className: "h-3.5 w-3.5" }, void 0, false, {
									fileName: _jsxFileName$2,
									lineNumber: 238,
									columnNumber: 29
								}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
									type: "button",
									onClick: () => {
										setActiveTag("");
										onSelectFolder(crumb.id);
									},
									className: `rounded px-1 py-0.5 transition-colors hover:bg-accent hover:text-foreground ${idx === breadcrumbs.length - 1 && !activeTag ? "font-medium text-foreground" : ""}`,
									children: crumb.name
								}, void 0, false, {
									fileName: _jsxFileName$2,
									lineNumber: 239,
									columnNumber: 17
								}, this)]
							}, crumb.id, true, {
								fileName: _jsxFileName$2,
								lineNumber: 237,
								columnNumber: 15
							}, this)), activeTag && /* @__PURE__ */ (void 0)("span", {
								className: "inline-flex items-center gap-1 text-foreground",
								children: [
									/* @__PURE__ */ (void 0)(ChevronRight, { className: "h-3.5 w-3.5 text-muted-foreground" }, void 0, false, {
										fileName: _jsxFileName$2,
										lineNumber: 257,
										columnNumber: 17
									}, this),
									/* @__PURE__ */ (void 0)("span", { children: ["Tag: ", activeTag] }, void 0, true, {
										fileName: _jsxFileName$2,
										lineNumber: 258,
										columnNumber: 17
									}, this),
									/* @__PURE__ */ (void 0)("button", {
										type: "button",
										onClick: () => setActiveTag(""),
										className: "ml-1 rounded p-0.5 text-muted-foreground hover:bg-accent hover:text-foreground",
										title: "Clear tag filter",
										children: /* @__PURE__ */ (void 0)(X, { className: "h-3 w-3" }, void 0, false, {
											fileName: _jsxFileName$2,
											lineNumber: 265,
											columnNumber: 19
										}, this)
									}, void 0, false, {
										fileName: _jsxFileName$2,
										lineNumber: 259,
										columnNumber: 17
									}, this)
								]
							}, void 0, true, {
								fileName: _jsxFileName$2,
								lineNumber: 256,
								columnNumber: 15
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$2,
							lineNumber: 232,
							columnNumber: 11
						}, this),
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("h1", {
							className: "text-2xl font-bold tracking-tight text-foreground",
							children: activeTag ? `Tag: ${activeTag}` : activeFolder?.name || "Knowledge Base"
						}, void 0, false, {
							fileName: _jsxFileName$2,
							lineNumber: 271,
							columnNumber: 11
						}, this),
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
							className: "text-xs text-muted-foreground tabular-nums",
							children: [
								childFolders.length,
								" ",
								childFolders.length === 1 ? "folder" : "folders",
								" ·",
								" ",
								visibleFiles.length,
								" ",
								visibleFiles.length === 1 ? "document" : "documents",
								" ·",
								" ",
								files.length,
								" total in Knowledge Base"
							]
						}, void 0, true, {
							fileName: _jsxFileName$2,
							lineNumber: 274,
							columnNumber: 11
						}, this)
					]
				}, void 0, true, {
					fileName: _jsxFileName$2,
					lineNumber: 231,
					columnNumber: 9
				}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "flex flex-wrap items-center gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("input", {
							ref: uploadRef,
							type: "file",
							multiple: true,
							accept: ".pdf,.doc,.docx,.md,.markdown,.txt,.text,image/*",
							className: "hidden",
							onChange: (e) => {
								const picked = Array.from(e.target.files ?? []);
								if (picked.length) onUploadFiles(picked, activeFolderId || "kb-root");
								e.target.value = "";
							}
						}, void 0, false, {
							fileName: _jsxFileName$2,
							lineNumber: 282,
							columnNumber: 11
						}, this),
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
							type: "button",
							onClick: () => setCreatingFolder((v) => !v),
							className: "flex items-center gap-1.5 whitespace-nowrap rounded-md border border-border bg-secondary/50 px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-accent",
							children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(FolderPlus, { className: "h-3.5 w-3.5" }, void 0, false, {
								fileName: _jsxFileName$2,
								lineNumber: 299,
								columnNumber: 13
							}, this), "New Folder"]
						}, void 0, true, {
							fileName: _jsxFileName$2,
							lineNumber: 294,
							columnNumber: 11
						}, this),
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
							type: "button",
							onClick: () => uploadRef.current?.click(),
							className: "flex items-center gap-1.5 whitespace-nowrap rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90",
							children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Upload, { className: "h-3.5 w-3.5" }, void 0, false, {
								fileName: _jsxFileName$2,
								lineNumber: 307,
								columnNumber: 13
							}, this), "Upload Files"]
						}, void 0, true, {
							fileName: _jsxFileName$2,
							lineNumber: 302,
							columnNumber: 11
						}, this)
					]
				}, void 0, true, {
					fileName: _jsxFileName$2,
					lineNumber: 281,
					columnNumber: 9
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$2,
				lineNumber: 230,
				columnNumber: 7
			}, this),
			creatingFolder && /* @__PURE__ */ (void 0)("form", {
				onSubmit: handleCreateFolder,
				className: "mt-4 flex flex-wrap items-center gap-2 rounded-md border border-border bg-card p-3",
				children: [
					/* @__PURE__ */ (void 0)(Folder, { className: "h-4 w-4 text-primary" }, void 0, false, {
						fileName: _jsxFileName$2,
						lineNumber: 319,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ (void 0)("input", {
						autoFocus: true,
						value: newFolderName,
						onChange: (e) => setNewFolderName(e.target.value),
						placeholder: `New folder inside ${activeFolder?.name ?? "Knowledge Base"}...`,
						className: "min-w-[200px] flex-1 bg-transparent text-xs text-foreground outline-none placeholder:text-muted-foreground"
					}, void 0, false, {
						fileName: _jsxFileName$2,
						lineNumber: 320,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ (void 0)("button", {
						type: "submit",
						className: "rounded bg-primary px-3 py-1 text-xs font-medium text-primary-foreground hover:bg-primary/90",
						children: "Create"
					}, void 0, false, {
						fileName: _jsxFileName$2,
						lineNumber: 327,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ (void 0)("button", {
						type: "button",
						onClick: () => setCreatingFolder(false),
						className: "rounded px-2.5 py-1 text-xs text-muted-foreground hover:bg-accent",
						children: "Cancel"
					}, void 0, false, {
						fileName: _jsxFileName$2,
						lineNumber: 333,
						columnNumber: 11
					}, this)
				]
			}, void 0, true, {
				fileName: _jsxFileName$2,
				lineNumber: 315,
				columnNumber: 9
			}, this),
			dropZoneOver && /* @__PURE__ */ (void 0)("div", {
				className: "mt-4 rounded-md border border-dashed border-primary bg-primary/10 px-4 py-3 text-center text-xs font-medium text-foreground",
				children: ["Drop files here to upload into ", activeFolder?.name ?? "Knowledge Base"]
			}, void 0, true, {
				fileName: _jsxFileName$2,
				lineNumber: 344,
				columnNumber: 9
			}, this),
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				className: "mt-4 flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "flex min-w-[220px] flex-1 items-center gap-2 rounded-md border border-border bg-card/60 px-2.5 py-1.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Search, { className: "h-3.5 w-3.5 text-muted-foreground" }, void 0, false, {
							fileName: _jsxFileName$2,
							lineNumber: 352,
							columnNumber: 11
						}, this),
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("input", {
							value: search,
							onChange: (e) => setSearch(e.target.value),
							placeholder: "Filter documents by name, tag, or content...",
							className: "w-full bg-transparent text-xs text-foreground outline-none placeholder:text-muted-foreground"
						}, void 0, false, {
							fileName: _jsxFileName$2,
							lineNumber: 353,
							columnNumber: 11
						}, this),
						search && /* @__PURE__ */ (void 0)("button", {
							type: "button",
							onClick: () => setSearch(""),
							className: "text-muted-foreground hover:text-foreground",
							children: /* @__PURE__ */ (void 0)(X, { className: "h-3.5 w-3.5" }, void 0, false, {
								fileName: _jsxFileName$2,
								lineNumber: 365,
								columnNumber: 15
							}, this)
						}, void 0, false, {
							fileName: _jsxFileName$2,
							lineNumber: 360,
							columnNumber: 13
						}, this)
					]
				}, void 0, true, {
					fileName: _jsxFileName$2,
					lineNumber: 351,
					columnNumber: 9
				}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "flex items-center gap-2 text-xs",
					children: [
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("select", {
							value: sortBy,
							onChange: (e) => setSortBy(e.target.value),
							className: "rounded-md border border-border bg-card px-2.5 py-1.5 text-xs text-foreground outline-none",
							"aria-label": "Sort documents",
							children: [
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("option", {
									value: "name",
									children: "Sort: Name"
								}, void 0, false, {
									fileName: _jsxFileName$2,
									lineNumber: 377,
									columnNumber: 13
								}, this),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("option", {
									value: "updatedAt",
									children: "Sort: Recent"
								}, void 0, false, {
									fileName: _jsxFileName$2,
									lineNumber: 378,
									columnNumber: 13
								}, this),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("option", {
									value: "sizeBytes",
									children: "Sort: Size"
								}, void 0, false, {
									fileName: _jsxFileName$2,
									lineNumber: 379,
									columnNumber: 13
								}, this)
							]
						}, void 0, true, {
							fileName: _jsxFileName$2,
							lineNumber: 371,
							columnNumber: 11
						}, this),
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
							type: "button",
							onClick: () => setSortDir((d) => d === "asc" ? "desc" : "asc"),
							className: "rounded-md border border-border bg-card p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground",
							title: "Reverse sort order",
							"aria-label": "Reverse sort order",
							children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(ArrowDownUp, { className: "h-3.5 w-3.5" }, void 0, false, {
								fileName: _jsxFileName$2,
								lineNumber: 388,
								columnNumber: 13
							}, this)
						}, void 0, false, {
							fileName: _jsxFileName$2,
							lineNumber: 381,
							columnNumber: 11
						}, this),
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "flex items-center rounded-md border border-border bg-card p-0.5",
							children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
								type: "button",
								onClick: () => onChangeViewMode("grid"),
								className: `rounded-sm p-1 ${viewMode === "grid" ? "bg-accent text-foreground" : "text-muted-foreground hover:text-foreground"}`,
								title: "Grid view",
								"aria-label": "Grid view",
								children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(LayoutGrid, { className: "h-3.5 w-3.5" }, void 0, false, {
									fileName: _jsxFileName$2,
									lineNumber: 403,
									columnNumber: 15
								}, this)
							}, void 0, false, {
								fileName: _jsxFileName$2,
								lineNumber: 392,
								columnNumber: 13
							}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
								type: "button",
								onClick: () => onChangeViewMode("list"),
								className: `rounded-sm p-1 ${viewMode === "list" ? "bg-accent text-foreground" : "text-muted-foreground hover:text-foreground"}`,
								title: "List view",
								"aria-label": "List view",
								children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(List, { className: "h-3.5 w-3.5" }, void 0, false, {
									fileName: _jsxFileName$2,
									lineNumber: 416,
									columnNumber: 15
								}, this)
							}, void 0, false, {
								fileName: _jsxFileName$2,
								lineNumber: 405,
								columnNumber: 13
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$2,
							lineNumber: 391,
							columnNumber: 11
						}, this)
					]
				}, void 0, true, {
					fileName: _jsxFileName$2,
					lineNumber: 370,
					columnNumber: 9
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$2,
				lineNumber: 350,
				columnNumber: 7
			}, this),
			allTags.length > 0 && /* @__PURE__ */ (void 0)("div", {
				className: "mt-3 flex flex-wrap items-center gap-1.5 text-xs",
				children: [
					/* @__PURE__ */ (void 0)("span", {
						className: "mr-1 flex items-center gap-1 text-[11px] text-muted-foreground",
						children: [/* @__PURE__ */ (void 0)(Tag, { className: "h-3 w-3" }, void 0, false, {
							fileName: _jsxFileName$2,
							lineNumber: 426,
							columnNumber: 13
						}, this), " Tags:"]
					}, void 0, true, {
						fileName: _jsxFileName$2,
						lineNumber: 425,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ (void 0)("button", {
						type: "button",
						onClick: () => setActiveTag(""),
						className: `rounded border px-2 py-0.5 text-[11px] transition-colors ${activeTag === "" ? "border-primary/60 bg-primary/15 text-foreground" : "border-border text-muted-foreground hover:bg-accent hover:text-foreground"}`,
						children: "All"
					}, void 0, false, {
						fileName: _jsxFileName$2,
						lineNumber: 428,
						columnNumber: 11
					}, this),
					allTags.map((tag) => /* @__PURE__ */ (void 0)("button", {
						type: "button",
						onClick: () => setActiveTag(activeTag === tag ? "" : tag),
						className: `rounded border px-2 py-0.5 text-[11px] transition-colors ${activeTag === tag ? "border-primary/60 bg-primary/15 text-foreground" : "border-border text-muted-foreground hover:bg-accent hover:text-foreground"}`,
						children: tag
					}, tag, false, {
						fileName: _jsxFileName$2,
						lineNumber: 440,
						columnNumber: 13
					}, this))
				]
			}, void 0, true, {
				fileName: _jsxFileName$2,
				lineNumber: 424,
				columnNumber: 9
			}, this),
			recentFiles.length > 0 && !search && !activeTag && /* @__PURE__ */ (void 0)("section", {
				className: "mt-6",
				children: [/* @__PURE__ */ (void 0)("div", {
					className: "mb-2.5 flex items-center gap-1.5 text-xs font-medium text-muted-foreground",
					children: [/* @__PURE__ */ (void 0)(Clock, { className: "h-3.5 w-3.5" }, void 0, false, {
						fileName: _jsxFileName$2,
						lineNumber: 460,
						columnNumber: 13
					}, this), /* @__PURE__ */ (void 0)("span", { children: "Recently Opened" }, void 0, false, {
						fileName: _jsxFileName$2,
						lineNumber: 461,
						columnNumber: 13
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$2,
					lineNumber: 459,
					columnNumber: 11
				}, this), /* @__PURE__ */ (void 0)("div", {
					className: "grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3",
					children: recentFiles.map((file) => /* @__PURE__ */ (void 0)("button", {
						type: "button",
						onClick: () => onOpenFile(file.id),
						className: `flex items-center gap-2.5 rounded-md border px-3 py-2 text-left transition-colors ${selectedFileId === file.id ? "border-primary/70 bg-primary/10" : "border-border bg-card/50 hover:border-ring/50 hover:bg-accent/50"}`,
						children: [/* @__PURE__ */ (void 0)(KbFileGlyph, {
							kind: file.kind,
							className: "h-4 w-4 shrink-0"
						}, void 0, false, {
							fileName: _jsxFileName$2,
							lineNumber: 475,
							columnNumber: 17
						}, this), /* @__PURE__ */ (void 0)("div", {
							className: "min-w-0 flex-1",
							children: [/* @__PURE__ */ (void 0)("p", {
								className: "truncate text-xs font-medium text-foreground",
								children: file.name
							}, void 0, false, {
								fileName: _jsxFileName$2,
								lineNumber: 477,
								columnNumber: 19
							}, this), /* @__PURE__ */ (void 0)("p", {
								className: "truncate text-[11px] text-muted-foreground tabular-nums",
								children: [
									file.ext,
									" · ",
									file.lastOpenedAt ? ago(file.lastOpenedAt) : "Opened"
								]
							}, void 0, true, {
								fileName: _jsxFileName$2,
								lineNumber: 478,
								columnNumber: 19
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$2,
							lineNumber: 476,
							columnNumber: 17
						}, this)]
					}, `recent-${file.id}`, true, {
						fileName: _jsxFileName$2,
						lineNumber: 465,
						columnNumber: 15
					}, this))
				}, void 0, false, {
					fileName: _jsxFileName$2,
					lineNumber: 463,
					columnNumber: 11
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$2,
				lineNumber: 458,
				columnNumber: 9
			}, this),
			childFolders.length > 0 && /* @__PURE__ */ (void 0)("section", {
				className: "mt-6",
				children: [/* @__PURE__ */ (void 0)("h2", {
					className: "mb-2.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground",
					children: "Folders"
				}, void 0, false, {
					fileName: _jsxFileName$2,
					lineNumber: 491,
					columnNumber: 11
				}, this), /* @__PURE__ */ (void 0)("div", {
					className: "grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4",
					children: childFolders.map((fld) => {
						const { filesCount, subfoldersCount } = getDirectFolderCounts(folders, files, fld.id);
						return /* @__PURE__ */ (void 0)("div", {
							onDragOver: (e) => {
								e.preventDefault();
								setDropFolderId(fld.id);
							},
							onDragLeave: () => {
								if (dropFolderId === fld.id) setDropFolderId(null);
							},
							onDrop: (e) => {
								e.preventDefault();
								setDropFolderId(null);
								const payload = getActiveDrag();
								setActiveDrag(null);
								if (payload?.source === "kb-file") onMoveFile(payload.fileId, fld.id);
							},
							onClick: () => onSelectFolder(fld.id),
							className: `group flex cursor-pointer flex-col justify-between rounded-md border p-3 transition-colors ${dropFolderId === fld.id ? "border-primary bg-primary/15" : "border-border bg-card/60 hover:border-ring/50 hover:bg-accent/40"}`,
							children: [/* @__PURE__ */ (void 0)("div", {
								className: "flex items-start justify-between gap-2",
								children: [/* @__PURE__ */ (void 0)(Folder, { className: "h-5 w-5 text-primary/85" }, void 0, false, {
									fileName: _jsxFileName$2,
									lineNumber: 525,
									columnNumber: 21
								}, this), /* @__PURE__ */ (void 0)("div", {
									className: "flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100",
									children: [/* @__PURE__ */ (void 0)("button", {
										type: "button",
										onClick: (e) => {
											e.stopPropagation();
											window.getSelection()?.toString();
											onRenameFolder(fld.id, fld.name + " *");
										},
										className: "hidden"
									}, void 0, false, {
										fileName: _jsxFileName$2,
										lineNumber: 527,
										columnNumber: 23
									}, this), /* @__PURE__ */ (void 0)("button", {
										type: "button",
										onClick: (e) => {
											e.stopPropagation();
											onDeleteFolder(fld.id);
										},
										className: "rounded p-1 text-muted-foreground hover:bg-background/70 hover:text-destructive",
										title: "Delete folder",
										children: /* @__PURE__ */ (void 0)(Trash2, { className: "h-3 w-3" }, void 0, false, {
											fileName: _jsxFileName$2,
											lineNumber: 546,
											columnNumber: 25
										}, this)
									}, void 0, false, {
										fileName: _jsxFileName$2,
										lineNumber: 537,
										columnNumber: 23
									}, this)]
								}, void 0, true, {
									fileName: _jsxFileName$2,
									lineNumber: 526,
									columnNumber: 21
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$2,
								lineNumber: 524,
								columnNumber: 19
							}, this), /* @__PURE__ */ (void 0)("div", {
								className: "mt-3",
								children: [/* @__PURE__ */ (void 0)("p", {
									className: "truncate text-sm font-medium text-foreground",
									children: fld.name
								}, void 0, false, {
									fileName: _jsxFileName$2,
									lineNumber: 551,
									columnNumber: 21
								}, this), /* @__PURE__ */ (void 0)("p", {
									className: "mt-0.5 text-[11px] text-muted-foreground tabular-nums",
									children: [
										filesCount,
										" ",
										filesCount === 1 ? "file" : "files",
										" · ",
										subfoldersCount,
										" ",
										subfoldersCount === 1 ? "subfolder" : "subfolders"
									]
								}, void 0, true, {
									fileName: _jsxFileName$2,
									lineNumber: 552,
									columnNumber: 21
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$2,
								lineNumber: 550,
								columnNumber: 19
							}, this)]
						}, fld.id, true, {
							fileName: _jsxFileName$2,
							lineNumber: 499,
							columnNumber: 17
						}, this);
					})
				}, void 0, false, {
					fileName: _jsxFileName$2,
					lineNumber: 494,
					columnNumber: 11
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$2,
				lineNumber: 490,
				columnNumber: 9
			}, this),
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("section", {
				className: "mt-6 pb-16",
				children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("h2", {
					className: "mb-2.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground",
					children: [
						"Documents (",
						visibleFiles.length,
						")"
					]
				}, void 0, true, {
					fileName: _jsxFileName$2,
					lineNumber: 566,
					columnNumber: 9
				}, this), visibleFiles.length === 0 ? /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "flex flex-col items-center justify-center rounded-md border border-dashed border-border bg-card/30 px-4 py-12 text-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Search, { className: "mb-2 h-6 w-6 text-muted-foreground/70" }, void 0, false, {
							fileName: _jsxFileName$2,
							lineNumber: 572,
							columnNumber: 13
						}, this),
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
							className: "text-sm font-medium text-foreground",
							children: "No documents in this view"
						}, void 0, false, {
							fileName: _jsxFileName$2,
							lineNumber: 573,
							columnNumber: 13
						}, this),
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
							className: "mt-1 text-xs text-muted-foreground",
							children: "Upload PDF, DOCX, Markdown, Text, or Image files to populate this folder."
						}, void 0, false, {
							fileName: _jsxFileName$2,
							lineNumber: 574,
							columnNumber: 13
						}, this),
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
							type: "button",
							onClick: () => uploadRef.current?.click(),
							className: "mt-4 flex items-center gap-1.5 rounded-md border border-border bg-secondary px-3 py-1.5 text-xs font-medium text-foreground hover:bg-accent",
							children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Upload, { className: "h-3.5 w-3.5" }, void 0, false, {
								fileName: _jsxFileName$2,
								lineNumber: 582,
								columnNumber: 15
							}, this), "Upload files"]
						}, void 0, true, {
							fileName: _jsxFileName$2,
							lineNumber: 577,
							columnNumber: 13
						}, this)
					]
				}, void 0, true, {
					fileName: _jsxFileName$2,
					lineNumber: 571,
					columnNumber: 11
				}, this) : viewMode === "grid" ? /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
					children: visibleFiles.map((file) => {
						const isSelected = selectedFileId === file.id;
						const isSource = linkedSourceFileIds.has(file.id);
						const folderName = folders.find((f) => f.id === file.folderId)?.name ?? "Root";
						return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							draggable: true,
							onDragStart: (e) => {
								const payload = {
									source: "kb-file",
									fileId: file.id
								};
								e.dataTransfer.effectAllowed = "copyMove";
								e.dataTransfer.setData("application/x-sn-kb", JSON.stringify(payload));
								e.dataTransfer.setData("text/plain", file.name);
								setActiveDrag(payload);
							},
							onDragEnd: () => setActiveDrag(null),
							onClick: () => onOpenFile(file.id),
							className: `group flex cursor-pointer flex-col overflow-hidden rounded-md border transition-colors ${isSelected ? "border-primary bg-primary/10" : "border-border bg-card/60 hover:border-ring/50 hover:bg-card"}`,
							children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
								className: "h-28 w-full overflow-hidden border-b border-border/70",
								children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(FileImageThumbnail, { file }, void 0, false, {
									fileName: _jsxFileName$2,
									lineNumber: 613,
									columnNumber: 21
								}, this)
							}, void 0, false, {
								fileName: _jsxFileName$2,
								lineNumber: 612,
								columnNumber: 19
							}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
								className: "flex flex-1 flex-col justify-between p-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", { children: [
										renamingFileId === file.id ? /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("form", {
											onSubmit: (e) => {
												e.preventDefault();
												if (renameText.trim()) onRenameFile(file.id, renameText.trim());
												setRenamingFileId(null);
											},
											onClick: (e) => e.stopPropagation(),
											children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("input", {
												autoFocus: true,
												value: renameText,
												onChange: (e) => setRenameText(e.target.value),
												onBlur: () => {
													if (renameText.trim()) onRenameFile(file.id, renameText.trim());
													setRenamingFileId(null);
												},
												className: "w-full rounded border border-ring bg-background px-1.5 py-0.5 text-xs text-foreground outline-none"
											}, void 0, false, {
												fileName: _jsxFileName$2,
												lineNumber: 627,
												columnNumber: 27
											}, this)
										}, void 0, false, {
											fileName: _jsxFileName$2,
											lineNumber: 619,
											columnNumber: 25
										}, this) : /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
											className: "truncate text-xs font-semibold text-foreground",
											children: file.name
										}, void 0, false, {
											fileName: _jsxFileName$2,
											lineNumber: 639,
											columnNumber: 25
										}, this),
										/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
											className: "mt-1 truncate text-[11px] text-muted-foreground tabular-nums",
											children: [
												file.ext,
												" · ",
												file.sizeLabel,
												" · ",
												folderName
											]
										}, void 0, true, {
											fileName: _jsxFileName$2,
											lineNumber: 643,
											columnNumber: 23
										}, this),
										/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
											className: "mt-1 truncate text-[11px] text-muted-foreground/80",
											children: file.tags.length > 0 ? file.tags.join(" · ") : "Untagged"
										}, void 0, false, {
											fileName: _jsxFileName$2,
											lineNumber: 646,
											columnNumber: 23
										}, this)
									] }, void 0, true, {
										fileName: _jsxFileName$2,
										lineNumber: 617,
										columnNumber: 21
									}, this),
									editingTagFileId === file.id && /* @__PURE__ */ (void 0)("form", {
										onSubmit: (e) => {
											e.preventDefault();
											handleAddTag(file);
										},
										onClick: (e) => e.stopPropagation(),
										className: "mt-2 flex items-center gap-1",
										children: [/* @__PURE__ */ (void 0)("input", {
											autoFocus: true,
											value: newTagText,
											onChange: (e) => setNewTagText(e.target.value),
											placeholder: "Add tag...",
											className: "min-w-0 flex-1 rounded border border-ring bg-background px-1.5 py-0.5 text-[11px] text-foreground outline-none"
										}, void 0, false, {
											fileName: _jsxFileName$2,
											lineNumber: 660,
											columnNumber: 25
										}, this), /* @__PURE__ */ (void 0)("button", {
											type: "submit",
											className: "rounded bg-primary px-1.5 py-0.5 text-[10px] text-primary-foreground",
											children: "Add"
										}, void 0, false, {
											fileName: _jsxFileName$2,
											lineNumber: 667,
											columnNumber: 25
										}, this)]
									}, void 0, true, {
										fileName: _jsxFileName$2,
										lineNumber: 652,
										columnNumber: 23
									}, this),
									/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
										className: "mt-2.5 flex items-center justify-between border-t border-border/50 pt-2 text-[11px] text-muted-foreground",
										onClick: (e) => e.stopPropagation(),
										children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
											type: "button",
											onClick: () => onToggleSourceFile(file.id),
											className: `flex items-center gap-1 rounded px-1.5 py-0.5 hover:bg-accent ${isSource ? "font-medium text-primary" : ""}`,
											title: isSource ? "Linked as AI Source" : "Use as Notebook Source",
											children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(BookMarked, { className: "h-3 w-3" }, void 0, false, {
												fileName: _jsxFileName$2,
												lineNumber: 688,
												columnNumber: 25
											}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: isSource ? "Source" : "Link" }, void 0, false, {
												fileName: _jsxFileName$2,
												lineNumber: 689,
												columnNumber: 25
											}, this)]
										}, void 0, true, {
											fileName: _jsxFileName$2,
											lineNumber: 680,
											columnNumber: 23
										}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
											className: "flex items-center gap-1",
											children: [
												/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
													type: "button",
													onClick: () => {
														setEditingTagFileId(editingTagFileId === file.id ? null : file.id);
														setNewTagText("");
													},
													className: "rounded p-1 hover:bg-accent hover:text-foreground",
													title: "Add tag",
													children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Plus, { className: "h-3 w-3" }, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 702,
														columnNumber: 27
													}, this)
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 693,
													columnNumber: 25
												}, this),
												/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
													type: "button",
													onClick: () => {
														setRenamingFileId(file.id);
														setRenameText(file.name);
													},
													className: "rounded p-1 hover:bg-accent hover:text-foreground",
													title: "Rename",
													children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Pencil, { className: "h-3 w-3" }, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 713,
														columnNumber: 27
													}, this)
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 704,
													columnNumber: 25
												}, this),
												/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
													type: "button",
													onClick: () => onDeleteFile(file.id),
													className: "rounded p-1 hover:bg-accent hover:text-destructive",
													title: "Delete",
													children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Trash2, { className: "h-3 w-3" }, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 721,
														columnNumber: 27
													}, this)
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 715,
													columnNumber: 25
												}, this)
											]
										}, void 0, true, {
											fileName: _jsxFileName$2,
											lineNumber: 692,
											columnNumber: 23
										}, this)]
									}, void 0, true, {
										fileName: _jsxFileName$2,
										lineNumber: 676,
										columnNumber: 21
									}, this)
								]
							}, void 0, true, {
								fileName: _jsxFileName$2,
								lineNumber: 616,
								columnNumber: 19
							}, this)]
						}, file.id, true, {
							fileName: _jsxFileName$2,
							lineNumber: 594,
							columnNumber: 17
						}, this);
					})
				}, void 0, false, {
					fileName: _jsxFileName$2,
					lineNumber: 587,
					columnNumber: 11
				}, this) : /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "overflow-x-auto rounded-md border border-border bg-card/50",
					children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("table", {
						className: "w-full border-collapse text-left text-xs",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("thead", {
							className: "border-b border-border bg-secondary/40 text-[11px] text-muted-foreground",
							children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("tr", { children: [
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("th", {
									className: "px-3 py-2.5 font-medium",
									children: "Name"
								}, void 0, false, {
									fileName: _jsxFileName$2,
									lineNumber: 735,
									columnNumber: 19
								}, this),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("th", {
									className: "px-3 py-2.5 font-medium",
									children: "Folder"
								}, void 0, false, {
									fileName: _jsxFileName$2,
									lineNumber: 736,
									columnNumber: 19
								}, this),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("th", {
									className: "px-3 py-2.5 font-medium",
									children: "Tags"
								}, void 0, false, {
									fileName: _jsxFileName$2,
									lineNumber: 737,
									columnNumber: 19
								}, this),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("th", {
									className: "px-3 py-2.5 font-medium text-right",
									children: "Size"
								}, void 0, false, {
									fileName: _jsxFileName$2,
									lineNumber: 738,
									columnNumber: 19
								}, this),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("th", {
									className: "px-3 py-2.5 font-medium text-right",
									children: "Updated"
								}, void 0, false, {
									fileName: _jsxFileName$2,
									lineNumber: 739,
									columnNumber: 19
								}, this),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("th", {
									className: "px-3 py-2.5 font-medium text-right",
									children: "Actions"
								}, void 0, false, {
									fileName: _jsxFileName$2,
									lineNumber: 740,
									columnNumber: 19
								}, this)
							] }, void 0, true, {
								fileName: _jsxFileName$2,
								lineNumber: 734,
								columnNumber: 17
							}, this)
						}, void 0, false, {
							fileName: _jsxFileName$2,
							lineNumber: 733,
							columnNumber: 15
						}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("tbody", { children: visibleFiles.map((file) => {
							const isSelected = selectedFileId === file.id;
							const isSource = linkedSourceFileIds.has(file.id);
							const folderName = folders.find((f) => f.id === file.folderId)?.name ?? "Root";
							return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("tr", {
								draggable: true,
								onDragStart: (e) => {
									const payload = {
										source: "kb-file",
										fileId: file.id
									};
									e.dataTransfer.effectAllowed = "copyMove";
									e.dataTransfer.setData("application/x-sn-kb", JSON.stringify(payload));
									e.dataTransfer.setData("text/plain", file.name);
									setActiveDrag(payload);
								},
								onDragEnd: () => setActiveDrag(null),
								onClick: () => onOpenFile(file.id),
								className: `cursor-pointer border-t border-border/60 transition-colors ${isSelected ? "bg-primary/15" : "hover:bg-accent/40"}`,
								children: [
									/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("td", {
										className: "px-3 py-2.5",
										children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
											className: "flex items-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(KbFileGlyph, {
												kind: file.kind,
												className: "h-4 w-4 shrink-0"
											}, void 0, false, {
												fileName: _jsxFileName$2,
												lineNumber: 768,
												columnNumber: 27
											}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
												className: "truncate font-medium text-foreground",
												children: file.name
											}, void 0, false, {
												fileName: _jsxFileName$2,
												lineNumber: 769,
												columnNumber: 27
											}, this)]
										}, void 0, true, {
											fileName: _jsxFileName$2,
											lineNumber: 767,
											columnNumber: 25
										}, this)
									}, void 0, false, {
										fileName: _jsxFileName$2,
										lineNumber: 766,
										columnNumber: 23
									}, this),
									/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("td", {
										className: "px-3 py-2.5 text-muted-foreground",
										children: folderName
									}, void 0, false, {
										fileName: _jsxFileName$2,
										lineNumber: 772,
										columnNumber: 23
									}, this),
									/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("td", {
										className: "px-3 py-2.5 text-muted-foreground",
										children: file.tags.join(" · ") || "—"
									}, void 0, false, {
										fileName: _jsxFileName$2,
										lineNumber: 773,
										columnNumber: 23
									}, this),
									/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("td", {
										className: "px-3 py-2.5 text-right font-mono tabular-nums text-muted-foreground",
										children: file.sizeLabel
									}, void 0, false, {
										fileName: _jsxFileName$2,
										lineNumber: 776,
										columnNumber: 23
									}, this),
									/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("td", {
										className: "px-3 py-2.5 text-right font-mono tabular-nums text-muted-foreground",
										children: new Date(file.updatedAt).toLocaleDateString()
									}, void 0, false, {
										fileName: _jsxFileName$2,
										lineNumber: 779,
										columnNumber: 23
									}, this),
									/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("td", {
										className: "px-3 py-2.5 text-right",
										onClick: (e) => e.stopPropagation(),
										children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
											className: "inline-flex items-center gap-1",
											children: [
												/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
													type: "button",
													onClick: () => onOpenFile(file.id),
													className: "rounded p-1 text-muted-foreground hover:bg-accent hover:text-foreground",
													title: "Open in viewer",
													children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Eye, { className: "h-3.5 w-3.5" }, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 790,
														columnNumber: 29
													}, this)
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 784,
													columnNumber: 27
												}, this),
												/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
													type: "button",
													onClick: () => onToggleSourceFile(file.id),
													className: `rounded p-1 hover:bg-accent ${isSource ? "text-primary" : "text-muted-foreground hover:text-foreground"}`,
													title: isSource ? "Linked as Source" : "Use as Source",
													children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(BookMarked, { className: "h-3.5 w-3.5" }, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 802,
														columnNumber: 29
													}, this)
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 792,
													columnNumber: 27
												}, this),
												/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
													type: "button",
													onClick: () => onDeleteFile(file.id),
													className: "rounded p-1 text-muted-foreground hover:bg-accent hover:text-destructive",
													title: "Delete",
													children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Trash2, { className: "h-3.5 w-3.5" }, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 810,
														columnNumber: 29
													}, this)
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 804,
													columnNumber: 27
												}, this)
											]
										}, void 0, true, {
											fileName: _jsxFileName$2,
											lineNumber: 783,
											columnNumber: 25
										}, this)
									}, void 0, false, {
										fileName: _jsxFileName$2,
										lineNumber: 782,
										columnNumber: 23
									}, this)
								]
							}, file.id, true, {
								fileName: _jsxFileName$2,
								lineNumber: 750,
								columnNumber: 21
							}, this);
						}) }, void 0, false, {
							fileName: _jsxFileName$2,
							lineNumber: 743,
							columnNumber: 15
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$2,
						lineNumber: 732,
						columnNumber: 13
					}, this)
				}, void 0, false, {
					fileName: _jsxFileName$2,
					lineNumber: 731,
					columnNumber: 11
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$2,
				lineNumber: 565,
				columnNumber: 7
			}, this)
		]
	}, void 0, true, {
		fileName: _jsxFileName$2,
		lineNumber: 212,
		columnNumber: 5
	}, this);
}
var _jsxFileName$1 = "/app/applet/src/components/DocumentViewerPanel.tsx";
function AxPdfRenderer({ file, onChangePdfPage, commonToolbarButtons }) {
	const stageRef = (0, import_react.useRef)(null);
	const canvasHostRef = (0, import_react.useRef)(null);
	const thumbsHostRef = (0, import_react.useRef)(null);
	const seqRef = (0, import_react.useRef)(0);
	const thumbBuiltRef = (0, import_react.useRef)(null);
	const [pdfDoc, setPdfDoc] = (0, import_react.useState)(null);
	const [page, setPage] = (0, import_react.useState)(file.lastPdfPage && file.lastPdfPage >= 1 ? file.lastPdfPage : 1);
	const [numPages, setNumPages] = (0, import_react.useState)(0);
	const [scale, setScale] = (0, import_react.useState)(1);
	const [fitToWidth, setFitToWidth] = (0, import_react.useState)(true);
	const [showThumbs, setShowThumbs] = (0, import_react.useState)(false);
	const [showLinks, setShowLinks] = (0, import_react.useState)(false);
	const [pdfLinks, setPdfLinks] = (0, import_react.useState)([]);
	const [linksLoading, setLinksLoading] = (0, import_react.useState)(false);
	const [searchInput, setSearchInput] = (0, import_react.useState)("");
	const [activeMatch, setActiveMatch] = (0, import_react.useState)("");
	const [statusText, setStatusText] = (0, import_react.useState)("Loading PDF engine…");
	const [fallbackUrl, setFallbackUrl] = (0, import_react.useState)(null);
	const [pageSize, setPageSize] = (0, import_react.useState)({
		w: 612,
		h: 792
	});
	const [linkOverlays, setLinkOverlays] = (0, import_react.useState)([]);
	const [matchOverlays, setMatchOverlays] = (0, import_react.useState)([]);
	const [stageWidthTick, setStageWidthTick] = (0, import_react.useState)(0);
	(0, import_react.useEffect)(() => {
		setPage(file.lastPdfPage && file.lastPdfPage >= 1 ? file.lastPdfPage : 1);
		setActiveMatch("");
		setSearchInput("");
		setShowLinks(false);
		setPdfLinks([]);
		thumbBuiltRef.current = null;
	}, [file.id]);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		let docInstance = null;
		let objectUrl = null;
		setPdfDoc(null);
		setFallbackUrl(null);
		setNumPages(0);
		setStatusText("Loading PDF document…");
		(async () => {
			const blob = await getKbBinary(file.id);
			if (cancelled) return;
			if (!blob) {
				setStatusText("PDF binary not found in local storage.");
				return;
			}
			try {
				const pdfjs = await loadPdfJs();
				if (cancelled) return;
				const buf = await blob.arrayBuffer();
				if (cancelled) return;
				docInstance = await pdfjs.getDocument({ data: new Uint8Array(buf) }).promise;
				if (cancelled) {
					await docInstance.destroy?.();
					return;
				}
				setPdfDoc(docInstance);
				setNumPages(docInstance.numPages);
				const clampedPage = Math.max(1, Math.min(docInstance.numPages, file.lastPdfPage || 1));
				setPage(clampedPage);
				setStatusText(`Loaded ${docInstance.numPages} page${docInstance.numPages === 1 ? "" : "s"}`);
			} catch (err) {
				if (cancelled) return;
				objectUrl = URL.createObjectURL(blob);
				setFallbackUrl(objectUrl);
				setStatusText(`Using browser PDF fallback (${err instanceof Error ? err.message : "engine unavailable"})`);
			}
		})();
		return () => {
			cancelled = true;
			if (docInstance) docInstance.destroy?.();
			if (objectUrl) URL.revokeObjectURL(objectUrl);
		};
	}, [file.id]);
	(0, import_react.useEffect)(() => {
		const stage = stageRef.current;
		if (!stage || typeof ResizeObserver === "undefined") return;
		const obs = new ResizeObserver(() => {
			setStageWidthTick((t) => t + 1);
		});
		obs.observe(stage);
		return () => obs.disconnect();
	}, []);
	(0, import_react.useEffect)(() => {
		if (!pdfDoc || !stageRef.current || !canvasHostRef.current) return;
		const seq = ++seqRef.current;
		let cancelled = false;
		(async () => {
			try {
				const pg = await pdfDoc.getPage(page);
				if (cancelled || seq !== seqRef.current) return;
				const base = pg.getViewport({ scale: 1 });
				const stageW = stageRef.current?.clientWidth ?? 560;
				const computedScale = fitToWidth ? Math.max(.25, (stageW - 32) / base.width) : scale;
				if (fitToWidth && Math.abs(computedScale - scale) > .005) setScale(computedScale);
				const vp = pg.getViewport({ scale: computedScale });
				const dpr = Math.min(window.devicePixelRatio || 1, 2);
				const canvas = document.createElement("canvas");
				canvas.width = Math.ceil(vp.width * dpr);
				canvas.height = Math.ceil(vp.height * dpr);
				canvas.style.width = `${vp.width}px`;
				canvas.style.height = `${vp.height}px`;
				const ctx = canvas.getContext("2d");
				if (!ctx) return;
				await pg.render({
					canvas,
					canvasContext: ctx,
					viewport: vp,
					transform: [
						dpr,
						0,
						0,
						dpr,
						0,
						0
					]
				}).promise;
				if (cancelled || seq !== seqRef.current) return;
				canvasHostRef.current?.replaceChildren(canvas);
				setPageSize({
					w: vp.width,
					h: vp.height
				});
				onChangePdfPage(file.id, page);
				setStatusText(`Page ${page} of ${pdfDoc.numPages} · ${fitToWidth ? "Fit to width" : "Manual zoom"}`);
				const anns = await pg.getAnnotations();
				if (cancelled || seq !== seqRef.current) return;
				const nextLinks = [];
				for (const a of anns) {
					if (!a.url || !safeExternalUrl(a.url) || !a.rect || a.rect.length < 4) continue;
					const p1 = vp.convertToViewportPoint(a.rect[0], a.rect[1]);
					const p2 = vp.convertToViewportPoint(a.rect[2], a.rect[3]);
					nextLinks.push({
						url: a.url,
						left: Math.min(p1[0], p2[0]),
						top: Math.min(p1[1], p2[1]),
						width: Math.abs(p2[0] - p1[0]),
						height: Math.abs(p2[1] - p1[1])
					});
				}
				setLinkOverlays(nextLinks);
				if (activeMatch) {
					const pdfjs = await loadPdfJs();
					const textContent = await pg.getTextContent();
					if (cancelled || seq !== seqRef.current) return;
					const nextMatches = [];
					for (const item of textContent.items) {
						if (!item.str || !item.str.toLowerCase().includes(activeMatch) || !item.transform) continue;
						const t = pdfjs.Util.transform(vp.transform, item.transform);
						nextMatches.push({
							left: t[4],
							top: t[5] - Math.abs(t[3]),
							width: (item.width ?? 24) * computedScale,
							height: Math.max(8, Math.abs(t[3]))
						});
					}
					setMatchOverlays(nextMatches);
				} else setMatchOverlays([]);
			} catch (err) {
				if (!cancelled && seq === seqRef.current) setStatusText(`Page rendering failed: ${err instanceof Error ? err.message : "unknown error"}`);
			}
		})();
		return () => {
			cancelled = true;
		};
	}, [
		pdfDoc,
		page,
		scale,
		fitToWidth,
		activeMatch,
		stageWidthTick,
		file.id
	]);
	(0, import_react.useEffect)(() => {
		if (!showThumbs || !pdfDoc || !thumbsHostRef.current) return;
		const key = `${file.id}-${pdfDoc.numPages}`;
		if (thumbBuiltRef.current === key) return;
		thumbBuiltRef.current = key;
		let cancelled = false;
		const host = thumbsHostRef.current;
		host.replaceChildren();
		(async () => {
			for (let i = 1; i <= pdfDoc.numPages && !cancelled; i++) {
				const btn = document.createElement("button");
				btn.type = "button";
				btn.dataset["page"] = String(i);
				btn.className = `w-full mb-2 p-1 rounded border text-[10px] text-center transition-colors ${i === page ? "border-primary bg-primary/20 text-foreground" : "border-border/70 bg-background/50 text-muted-foreground hover:border-foreground/40"}`;
				btn.onclick = () => goToPage(i);
				const label = document.createElement("div");
				label.textContent = String(i);
				label.className = "mt-1 font-mono tabular-nums";
				btn.append(label);
				host.append(btn);
				try {
					const p = await pdfDoc.getPage(i);
					if (cancelled) return;
					const v = p.getViewport({ scale: 1 });
					const vp = p.getViewport({ scale: 68 / v.width });
					const c = document.createElement("canvas");
					c.width = Math.ceil(vp.width);
					c.height = Math.ceil(vp.height);
					c.className = "w-full h-auto block rounded-sm bg-white";
					const ctx = c.getContext("2d");
					if (ctx) {
						await p.render({
							canvas: c,
							canvasContext: ctx,
							viewport: vp
						}).promise;
						btn.prepend(c);
					}
				} catch {}
			}
		})();
		return () => {
			cancelled = true;
		};
	}, [
		showThumbs,
		pdfDoc,
		file.id
	]);
	(0, import_react.useEffect)(() => {
		if (!thumbsHostRef.current) return;
		thumbsHostRef.current.querySelectorAll("button[data-page]").forEach((b) => {
			const pNum = Number(b.dataset["page"]);
			b.classList.toggle("border-primary", pNum === page);
			b.classList.toggle("bg-primary/20", pNum === page);
			b.classList.toggle("text-foreground", pNum === page);
		});
	}, [page]);
	const goToPage = (target) => {
		if (!pdfDoc) return;
		const clamped = Math.max(1, Math.min(pdfDoc.numPages, target));
		setPage(clamped);
		if (stageRef.current) stageRef.current.scrollTop = 0;
	};
	const scanPdfLinks = async () => {
		const next = !showLinks;
		setShowLinks(next);
		if (!next || !pdfDoc) return;
		setLinksLoading(true);
		const hits = [];
		for (let i = 1; i <= pdfDoc.numPages; i++) {
			const anns = await (await pdfDoc.getPage(i)).getAnnotations();
			for (const a of anns) if (a.url && safeExternalUrl(a.url)) hits.push({
				page: i,
				url: a.url
			});
		}
		setPdfLinks(hits);
		setLinksLoading(false);
	};
	const findInPdf = async () => {
		const needle = searchInput.trim().toLowerCase();
		setActiveMatch(needle);
		if (!needle || !pdfDoc) return;
		setStatusText("Searching PDF…");
		for (let j = 0; j < pdfDoc.numPages; j++) {
			const idx = (page - 1 + j) % pdfDoc.numPages + 1;
			if ((await (await pdfDoc.getPage(idx)).getTextContent()).items.map((x) => x.str ?? "").join(" ").toLowerCase().includes(needle)) {
				goToPage(idx);
				return;
			}
		}
		setStatusText("No text match found. Scanned PDFs may require OCR.");
	};
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
		className: "flex min-h-0 flex-1 flex-col bg-[#151619] text-neutral-100",
		children: [
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				className: "mx-1.5 mt-1.5 mb-2 flex shrink-0 items-center gap-1 overflow-x-auto whitespace-nowrap rounded-xl border border-neutral-600/70 bg-gradient-to-b from-[#3b3d42] to-[#24262b] px-2 py-1.5 text-[11px] shadow",
				children: [
					commonToolbarButtons,
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", { className: "mx-0.5 h-4 w-px shrink-0 bg-neutral-600" }, void 0, false, {
						fileName: _jsxFileName$1,
						lineNumber: 384,
						columnNumber: 9
					}, this),
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
						type: "button",
						disabled: !pdfDoc,
						onClick: () => setShowThumbs((v) => !v),
						className: `flex items-center gap-1 rounded-md border px-2 py-1 disabled:opacity-40 ${showThumbs ? "border-primary bg-primary/25 text-white" : "border-neutral-600 bg-neutral-700/60 hover:bg-neutral-600"}`,
						title: "Toggle page thumbnails",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(PanelLeft, { className: "h-3 w-3" }, void 0, false, {
							fileName: _jsxFileName$1,
							lineNumber: 397,
							columnNumber: 11
						}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "Pages" }, void 0, false, {
							fileName: _jsxFileName$1,
							lineNumber: 398,
							columnNumber: 11
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$1,
						lineNumber: 386,
						columnNumber: 9
					}, this),
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
						type: "button",
						disabled: !pdfDoc || page <= 1,
						onClick: () => goToPage(page - 1),
						className: "rounded-md border border-neutral-600 bg-neutral-700/60 px-1.5 py-1 hover:bg-neutral-600 disabled:opacity-40",
						title: "Previous page",
						children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(ChevronLeft, { className: "h-3.5 w-3.5" }, void 0, false, {
							fileName: _jsxFileName$1,
							lineNumber: 408,
							columnNumber: 11
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$1,
						lineNumber: 401,
						columnNumber: 9
					}, this),
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
						className: "px-1 font-mono tabular-nums text-neutral-200",
						children: numPages > 0 ? `${page} / ${numPages}` : "— / —"
					}, void 0, false, {
						fileName: _jsxFileName$1,
						lineNumber: 410,
						columnNumber: 9
					}, this),
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
						type: "button",
						disabled: !pdfDoc || page >= numPages,
						onClick: () => goToPage(page + 1),
						className: "rounded-md border border-neutral-600 bg-neutral-700/60 px-1.5 py-1 hover:bg-neutral-600 disabled:opacity-40",
						title: "Next page",
						children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(ChevronRight, { className: "h-3.5 w-3.5" }, void 0, false, {
							fileName: _jsxFileName$1,
							lineNumber: 420,
							columnNumber: 11
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$1,
						lineNumber: 413,
						columnNumber: 9
					}, this),
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
						type: "button",
						disabled: !pdfDoc,
						onClick: () => {
							setFitToWidth(false);
							setScale((s) => Math.max(.2, s / 1.2));
						},
						className: "rounded-md border border-neutral-600 bg-neutral-700/60 px-2 py-1 font-mono hover:bg-neutral-600 disabled:opacity-40",
						title: "Zoom out",
						children: "−"
					}, void 0, false, {
						fileName: _jsxFileName$1,
						lineNumber: 423,
						columnNumber: 9
					}, this),
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
						className: "min-w-[40px] text-center font-mono tabular-nums text-neutral-200",
						children: [Math.round(scale * 100), "%"]
					}, void 0, true, {
						fileName: _jsxFileName$1,
						lineNumber: 435,
						columnNumber: 9
					}, this),
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
						type: "button",
						disabled: !pdfDoc,
						onClick: () => {
							setFitToWidth(false);
							setScale((s) => Math.min(5, s * 1.2));
						},
						className: "rounded-md border border-neutral-600 bg-neutral-700/60 px-2 py-1 font-mono hover:bg-neutral-600 disabled:opacity-40",
						title: "Zoom in",
						children: "+"
					}, void 0, false, {
						fileName: _jsxFileName$1,
						lineNumber: 438,
						columnNumber: 9
					}, this),
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
						type: "button",
						disabled: !pdfDoc,
						onClick: () => setFitToWidth(true),
						className: `rounded-md border px-2 py-1 disabled:opacity-40 ${fitToWidth ? "border-primary bg-primary/25 text-white" : "border-neutral-600 bg-neutral-700/60 hover:bg-neutral-600"}`,
						children: "Fit"
					}, void 0, false, {
						fileName: _jsxFileName$1,
						lineNumber: 450,
						columnNumber: 9
					}, this),
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
						type: "button",
						disabled: !pdfDoc,
						onClick: () => void scanPdfLinks(),
						className: `flex items-center gap-1 rounded-md border px-2 py-1 disabled:opacity-40 ${showLinks ? "border-primary bg-primary/25 text-white" : "border-neutral-600 bg-neutral-700/60 hover:bg-neutral-600"}`,
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Link2, { className: "h-3 w-3" }, void 0, false, {
							fileName: _jsxFileName$1,
							lineNumber: 473,
							columnNumber: 11
						}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "PDF Links" }, void 0, false, {
							fileName: _jsxFileName$1,
							lineNumber: 474,
							columnNumber: 11
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$1,
						lineNumber: 463,
						columnNumber: 9
					}, this),
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "flex items-center gap-1 rounded-md border border-neutral-600 bg-[#292b30] px-2 py-0.5",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Search, { className: "h-3 w-3 text-neutral-400" }, void 0, false, {
							fileName: _jsxFileName$1,
							lineNumber: 478,
							columnNumber: 11
						}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("input", {
							type: "search",
							value: searchInput,
							onChange: (e) => setSearchInput(e.target.value),
							onKeyDown: (e) => {
								if (e.key === "Enter") findInPdf();
							},
							placeholder: "Find text…",
							"aria-label": "Find text in PDF",
							className: "w-24 bg-transparent text-[11px] text-neutral-100 outline-none placeholder:text-neutral-400"
						}, void 0, false, {
							fileName: _jsxFileName$1,
							lineNumber: 479,
							columnNumber: 11
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$1,
						lineNumber: 477,
						columnNumber: 9
					}, this),
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
						type: "button",
						disabled: !pdfDoc,
						onClick: () => void findInPdf(),
						className: "rounded-md border border-neutral-600 bg-neutral-700/60 px-2 py-1 hover:bg-neutral-600 disabled:opacity-40",
						children: "Find"
					}, void 0, false, {
						fileName: _jsxFileName$1,
						lineNumber: 491,
						columnNumber: 9
					}, this)
				]
			}, void 0, true, {
				fileName: _jsxFileName$1,
				lineNumber: 381,
				columnNumber: 7
			}, this),
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				className: "relative flex min-h-0 min-w-0 flex-1",
				children: [
					showThumbs && /* @__PURE__ */ (void 0)("nav", {
						ref: thumbsHostRef,
						"aria-label": "PDF page thumbnails",
						className: "w-24 shrink-0 overflow-y-auto border-r border-neutral-700 bg-[#202227] p-2"
					}, void 0, false, {
						fileName: _jsxFileName$1,
						lineNumber: 504,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						ref: stageRef,
						className: "min-w-0 flex-1 overflow-auto bg-[#151619] px-3 pt-2 pb-8 text-center",
						children: fallbackUrl ? /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("iframe", {
							title: file.name,
							src: `${fallbackUrl}#view=FitH`,
							className: "h-full min-h-[400px] w-full border-0 bg-white"
						}, void 0, false, {
							fileName: _jsxFileName$1,
							lineNumber: 516,
							columnNumber: 13
						}, this) : /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							style: {
								width: `${pageSize.w}px`,
								height: `${pageSize.h}px`
							},
							className: "relative inline-block bg-white align-top shadow-2xl",
							children: [
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", { ref: canvasHostRef }, void 0, false, {
									fileName: _jsxFileName$1,
									lineNumber: 526,
									columnNumber: 15
								}, this),
								linkOverlays.map((lnk, idx) => /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("a", {
									href: lnk.url,
									target: "_blank",
									rel: "noopener noreferrer",
									title: lnk.url,
									style: {
										left: `${lnk.left}px`,
										top: `${lnk.top}px`,
										width: `${lnk.width}px`,
										height: `${lnk.height}px`
									},
									className: "absolute border border-blue-500/40 bg-blue-500/10 hover:bg-blue-500/20"
								}, `link-${idx}`, false, {
									fileName: _jsxFileName$1,
									lineNumber: 528,
									columnNumber: 17
								}, this)),
								matchOverlays.map((m, idx) => /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
									style: {
										left: `${m.left}px`,
										top: `${m.top}px`,
										width: `${m.width}px`,
										height: `${m.height}px`
									},
									className: "pointer-events-none absolute bg-amber-300/45"
								}, `match-${idx}`, false, {
									fileName: _jsxFileName$1,
									lineNumber: 544,
									columnNumber: 17
								}, this))
							]
						}, void 0, true, {
							fileName: _jsxFileName$1,
							lineNumber: 522,
							columnNumber: 13
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$1,
						lineNumber: 511,
						columnNumber: 9
					}, this),
					showLinks && /* @__PURE__ */ (void 0)("aside", {
						className: "absolute top-0 right-0 bottom-0 z-10 w-72 overflow-y-auto border-l border-neutral-700 bg-[#202227] p-3 text-left text-xs shadow-2xl",
						children: [/* @__PURE__ */ (void 0)("div", {
							className: "mb-2 flex items-center justify-between border-b border-neutral-700 pb-2",
							children: [/* @__PURE__ */ (void 0)("span", {
								className: "font-semibold text-neutral-100",
								children: "Detected PDF Links"
							}, void 0, false, {
								fileName: _jsxFileName$1,
								lineNumber: 562,
								columnNumber: 15
							}, this), /* @__PURE__ */ (void 0)("button", {
								type: "button",
								onClick: () => setShowLinks(false),
								className: "rounded p-0.5 text-neutral-400 hover:text-white",
								children: /* @__PURE__ */ (void 0)(X, { className: "h-3.5 w-3.5" }, void 0, false, {
									fileName: _jsxFileName$1,
									lineNumber: 568,
									columnNumber: 17
								}, this)
							}, void 0, false, {
								fileName: _jsxFileName$1,
								lineNumber: 563,
								columnNumber: 15
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$1,
							lineNumber: 561,
							columnNumber: 13
						}, this), linksLoading ? /* @__PURE__ */ (void 0)("p", {
							className: "text-neutral-400",
							children: "Scanning PDF annotations…"
						}, void 0, false, {
							fileName: _jsxFileName$1,
							lineNumber: 572,
							columnNumber: 15
						}, this) : pdfLinks.length === 0 ? /* @__PURE__ */ (void 0)("p", {
							className: "text-neutral-400",
							children: "No external link annotations found."
						}, void 0, false, {
							fileName: _jsxFileName$1,
							lineNumber: 574,
							columnNumber: 15
						}, this) : /* @__PURE__ */ (void 0)("div", {
							className: "space-y-3",
							children: pdfLinks.map((hit, i) => /* @__PURE__ */ (void 0)("div", {
								className: "border-b border-neutral-700/70 pb-2.5",
								children: [/* @__PURE__ */ (void 0)("a", {
									href: hit.url,
									target: "_blank",
									rel: "noopener noreferrer",
									className: "flex items-start gap-1 break-all text-blue-400 underline hover:text-blue-300",
									children: [/* @__PURE__ */ (void 0)(ExternalLink, { className: "mt-0.5 h-3 w-3 shrink-0" }, void 0, false, {
										fileName: _jsxFileName$1,
										lineNumber: 585,
										columnNumber: 23
									}, this), /* @__PURE__ */ (void 0)("span", { children: [
										"Page ",
										hit.page,
										" · ",
										hit.url
									] }, void 0, true, {
										fileName: _jsxFileName$1,
										lineNumber: 586,
										columnNumber: 23
									}, this)]
								}, void 0, true, {
									fileName: _jsxFileName$1,
									lineNumber: 579,
									columnNumber: 21
								}, this), /* @__PURE__ */ (void 0)("button", {
									type: "button",
									onClick: () => goToPage(hit.page),
									className: "mt-1.5 rounded border border-neutral-600 bg-neutral-700/60 px-2 py-0.5 text-[11px] text-neutral-200 hover:bg-neutral-600",
									children: ["Go to page ", hit.page]
								}, void 0, true, {
									fileName: _jsxFileName$1,
									lineNumber: 590,
									columnNumber: 21
								}, this)]
							}, `${hit.url}-${i}`, true, {
								fileName: _jsxFileName$1,
								lineNumber: 578,
								columnNumber: 19
							}, this))
						}, void 0, false, {
							fileName: _jsxFileName$1,
							lineNumber: 576,
							columnNumber: 15
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$1,
						lineNumber: 560,
						columnNumber: 11
					}, this)
				]
			}, void 0, true, {
				fileName: _jsxFileName$1,
				lineNumber: 502,
				columnNumber: 7
			}, this),
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				role: "status",
				className: "shrink-0 border-t border-neutral-800 bg-[#202125] px-3 py-1.5 text-[11px] text-neutral-400",
				children: statusText
			}, void 0, false, {
				fileName: _jsxFileName$1,
				lineNumber: 606,
				columnNumber: 7
			}, this)
		]
	}, void 0, true, {
		fileName: _jsxFileName$1,
		lineNumber: 379,
		columnNumber: 5
	}, this);
}
function AxImageViewer({ file, commonToolbarButtons }) {
	const [imgUrl, setImgUrl] = (0, import_react.useState)(null);
	const [zoom, setZoom] = (0, import_react.useState)(100);
	const [fit, setFit] = (0, import_react.useState)(true);
	const [dims, setDims] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		let active = true;
		let objUrl = null;
		getKbBinary(file.id).then((blob) => {
			if (!active || !blob) return;
			objUrl = URL.createObjectURL(blob);
			setImgUrl(objUrl);
		});
		return () => {
			active = false;
			if (objUrl) URL.revokeObjectURL(objUrl);
		};
	}, [file.id, file.updatedAt]);
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
		className: "flex min-h-0 flex-1 flex-col bg-[#151619] text-neutral-100",
		children: [
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				className: "mx-1.5 mt-1.5 mb-2 flex shrink-0 items-center gap-1 overflow-x-auto whitespace-nowrap rounded-xl border border-neutral-600/70 bg-gradient-to-b from-[#3b3d42] to-[#24262b] px-2 py-1.5 text-[11px] shadow",
				children: [
					commonToolbarButtons,
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", { className: "mx-0.5 h-4 w-px shrink-0 bg-neutral-600" }, void 0, false, {
						fileName: _jsxFileName$1,
						lineNumber: 647,
						columnNumber: 9
					}, this),
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
						type: "button",
						onClick: () => {
							setFit(false);
							setZoom((z) => Math.max(20, z - 20));
						},
						className: "rounded-md border border-neutral-600 bg-neutral-700/60 px-2 py-1 font-mono hover:bg-neutral-600",
						children: "−"
					}, void 0, false, {
						fileName: _jsxFileName$1,
						lineNumber: 648,
						columnNumber: 9
					}, this),
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
						className: "min-w-[42px] text-center font-mono tabular-nums",
						children: fit ? "Fit" : `${zoom}%`
					}, void 0, false, {
						fileName: _jsxFileName$1,
						lineNumber: 658,
						columnNumber: 9
					}, this),
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
						type: "button",
						onClick: () => {
							setFit(false);
							setZoom((z) => Math.min(400, z + 20));
						},
						className: "rounded-md border border-neutral-600 bg-neutral-700/60 px-2 py-1 font-mono hover:bg-neutral-600",
						children: "+"
					}, void 0, false, {
						fileName: _jsxFileName$1,
						lineNumber: 661,
						columnNumber: 9
					}, this),
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
						type: "button",
						onClick: () => {
							setFit(true);
							setZoom(100);
						},
						className: `rounded-md border px-2 py-1 ${fit ? "border-primary bg-primary/25 text-white" : "border-neutral-600 bg-neutral-700/60 hover:bg-neutral-600"}`,
						children: "Fit"
					}, void 0, false, {
						fileName: _jsxFileName$1,
						lineNumber: 671,
						columnNumber: 9
					}, this)
				]
			}, void 0, true, {
				fileName: _jsxFileName$1,
				lineNumber: 645,
				columnNumber: 7
			}, this),
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				className: "flex min-h-0 flex-1 items-center justify-center overflow-auto p-6",
				children: imgUrl ? /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("img", {
					src: imgUrl,
					alt: file.name,
					onLoad: (e) => setDims({
						w: e.currentTarget.naturalWidth,
						h: e.currentTarget.naturalHeight
					}),
					style: fit ? void 0 : {
						width: `${zoom}%`,
						maxWidth: "none"
					},
					className: fit ? "max-h-full max-w-full rounded border border-neutral-700 object-contain" : "rounded border border-neutral-700"
				}, void 0, false, {
					fileName: _jsxFileName$1,
					lineNumber: 689,
					columnNumber: 11
				}, this) : /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
					className: "text-xs text-neutral-400",
					children: "Loading image asset…"
				}, void 0, false, {
					fileName: _jsxFileName$1,
					lineNumber: 706,
					columnNumber: 11
				}, this)
			}, void 0, false, {
				fileName: _jsxFileName$1,
				lineNumber: 687,
				columnNumber: 7
			}, this),
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				className: "shrink-0 border-t border-neutral-800 bg-[#202125] px-3 py-1.5 text-[11px] text-neutral-400 tabular-nums",
				children: [
					"Image viewer · ",
					file.ext,
					" · ",
					file.sizeLabel,
					dims ? ` · ${dims.w} × ${dims.h}px` : ""
				]
			}, void 0, true, {
				fileName: _jsxFileName$1,
				lineNumber: 710,
				columnNumber: 7
			}, this)
		]
	}, void 0, true, {
		fileName: _jsxFileName$1,
		lineNumber: 644,
		columnNumber: 5
	}, this);
}
function DocumentViewerPanel({ open, width, maximized, files, openFileIds, activeFileId, onResizeWidth, onToggleMaximize, onCloseViewer, onSelectOpenFile, onCloseOpenFile, onUploadFiles, onCreateTextNote, onSaveTextEdits, onChangePdfPage }) {
	const [libraryDrawerOpen, setLibraryDrawerOpen] = (0, import_react.useState)(false);
	const [newNoteMode, setNewNoteMode] = (0, import_react.useState)(false);
	const [newNoteName, setNewNoteName] = (0, import_react.useState)("study-note.md");
	const [textViewMode, setTextViewMode] = (0, import_react.useState)("rendered");
	const [docxExtracted, setDocxExtracted] = (0, import_react.useState)(null);
	const [statusNotice, setStatusNotice] = (0, import_react.useState)("");
	const [confirmCloseId, setConfirmCloseId] = (0, import_react.useState)(null);
	const fileInputRef = (0, import_react.useRef)(null);
	const openFiles = openFileIds.map((id) => files.find((f) => f.id === id)).filter((f) => Boolean(f));
	const activeFile = files.find((f) => f.id === activeFileId) ?? openFiles[0] ?? null;
	(0, import_react.useEffect)(() => {
		if (!activeFile) return;
		if (activeFile.kind === "markdown") setTextViewMode("rendered");
		else if (activeFile.kind === "text") setTextViewMode("edit");
		setDocxExtracted(null);
		setStatusNotice("");
		if (activeFile.kind === "docx") if (activeFile.textContent !== void 0) setDocxExtracted(activeFile.textContent);
		else getKbBinary(activeFile.id).then(async (blob) => {
			if (!blob) {
				setDocxExtracted("DOCX file binary unavailable.");
				return;
			}
			try {
				const text = await docxText(blob);
				setDocxExtracted(text || "(Empty DOCX document)");
			} catch (err) {
				setDocxExtracted(`DOCX preview unavailable: ${err instanceof Error ? err.message : "parse error"}`);
			}
		});
	}, [activeFile?.id]);
	(0, import_react.useEffect)(() => {
		if (!open) return;
		const onKey = (e) => {
			if (e.key === "Escape" && maximized) onToggleMaximize();
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [
		open,
		maximized,
		onToggleMaximize
	]);
	const startDividerResize = (0, import_react.useCallback)((e) => {
		e.preventDefault();
		const target = e.currentTarget;
		target.setPointerCapture(e.pointerId);
		const onMove = (ev) => {
			onResizeWidth(clampViewerWidth(window.innerWidth - ev.clientX, window.innerWidth));
		};
		const onUp = (ev) => {
			if (target.hasPointerCapture(ev.pointerId)) target.releasePointerCapture(ev.pointerId);
			window.removeEventListener("pointermove", onMove);
			window.removeEventListener("pointerup", onUp);
		};
		window.addEventListener("pointermove", onMove);
		window.addEventListener("pointerup", onUp);
	}, [onResizeWidth]);
	const handleSaveCopy = async () => {
		if (!activeFile) return;
		if (activeFile.kind === "markdown" || activeFile.kind === "text") {
			const content = activeFile.editedTextContent ?? activeFile.textContent ?? "";
			exportFileCopy(activeFile.editedTextContent !== void 0 && activeFile.editedTextContent !== activeFile.textContent ? activeFile.name.replace(/(\.[^.]+)$/, "-edited$1") : activeFile.name, content, activeFile.mimeType || "text/plain;charset=utf-8");
			setStatusNotice("Exported edited copy. Original record retained.");
			return;
		}
		const blob = await getKbBinary(activeFile.id);
		if (blob) {
			exportFileCopy(activeFile.name, blob, activeFile.mimeType);
			setStatusNotice("Original document copy downloaded.");
		} else if (activeFile.textContent) {
			exportFileCopy(`${activeFile.name}.txt`, activeFile.textContent);
			setStatusNotice("Extracted text copy downloaded.");
		}
	};
	if (!open) return null;
	const isDirty = Boolean(activeFile && activeFile.editedTextContent !== void 0 && activeFile.editedTextContent !== (activeFile.textContent ?? ""));
	const commonToolbarButtons = /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(import_jsx_dev_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
			type: "button",
			onClick: () => fileInputRef.current?.click(),
			className: "flex items-center gap-1 rounded-md border border-neutral-600 bg-neutral-700/60 px-2 py-1 hover:bg-neutral-600",
			title: "Open local files",
			children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(FolderUp, { className: "h-3 w-3" }, void 0, false, {
				fileName: _jsxFileName$1,
				lineNumber: 875,
				columnNumber: 9
			}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "Open" }, void 0, false, {
				fileName: _jsxFileName$1,
				lineNumber: 876,
				columnNumber: 9
			}, this)]
		}, void 0, true, {
			fileName: _jsxFileName$1,
			lineNumber: 869,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
			type: "button",
			onClick: () => setLibraryDrawerOpen((v) => !v),
			className: `flex items-center gap-1 rounded-md border px-2 py-1 ${libraryDrawerOpen ? "border-primary bg-primary/25 text-white" : "border-neutral-600 bg-neutral-700/60 hover:bg-neutral-600"}`,
			title: "Open files tray",
			children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Files, { className: "h-3 w-3" }, void 0, false, {
				fileName: _jsxFileName$1,
				lineNumber: 888,
				columnNumber: 9
			}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: [
				"Files (",
				openFiles.length,
				")"
			] }, void 0, true, {
				fileName: _jsxFileName$1,
				lineNumber: 889,
				columnNumber: 9
			}, this)]
		}, void 0, true, {
			fileName: _jsxFileName$1,
			lineNumber: 878,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
			type: "button",
			onClick: () => {
				setLibraryDrawerOpen(true);
				setNewNoteMode(true);
			},
			className: "flex items-center gap-1 rounded-md border border-neutral-600 bg-neutral-700/60 px-2 py-1 hover:bg-neutral-600",
			title: "New Markdown or text note",
			children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(FilePlusCorner, { className: "h-3 w-3" }, void 0, false, {
				fileName: _jsxFileName$1,
				lineNumber: 900,
				columnNumber: 9
			}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "New text" }, void 0, false, {
				fileName: _jsxFileName$1,
				lineNumber: 901,
				columnNumber: 9
			}, this)]
		}, void 0, true, {
			fileName: _jsxFileName$1,
			lineNumber: 891,
			columnNumber: 7
		}, this)
	] }, void 0, true, {
		fileName: _jsxFileName$1,
		lineNumber: 868,
		columnNumber: 5
	}, this);
	const currentTextValue = activeFile ? activeFile.editedTextContent ?? activeFile.textContent ?? "" : "";
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(import_jsx_dev_runtime.Fragment, { children: [!maximized && /* @__PURE__ */ (void 0)("div", {
		id: "axDivider",
		role: "separator",
		"aria-label": "Resize document viewer",
		"aria-orientation": "vertical",
		tabIndex: 0,
		onPointerDown: startDividerResize,
		onKeyDown: (e) => {
			if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
				e.preventDefault();
				onResizeWidth(clampViewerWidth(width + (e.key === "ArrowLeft" ? 30 : -30), window.innerWidth));
			}
		},
		className: "hidden w-1.5 shrink-0 cursor-col-resize touch-none bg-border/80 transition-colors hover:bg-primary focus:bg-primary focus:outline-none md:block",
		title: "Drag to resize document viewer"
	}, void 0, false, {
		fileName: _jsxFileName$1,
		lineNumber: 914,
		columnNumber: 9
	}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("section", {
		id: "axViewer",
		"aria-label": "Document viewer",
		style: maximized ? void 0 : { width: `${width}px` },
		className: maximized ? "fixed inset-0 z-40 flex flex-col bg-[#151619] text-neutral-100" : "fixed inset-0 z-40 flex shrink-0 flex-col border-l border-neutral-700 bg-[#151619] text-neutral-100 md:static md:z-auto",
		children: [
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("input", {
				ref: fileInputRef,
				type: "file",
				multiple: true,
				accept: ".pdf,.doc,.docx,.md,.markdown,.txt,.text,image/*",
				className: "hidden",
				onChange: (e) => {
					const picked = Array.from(e.target.files ?? []);
					if (picked.length) onUploadFiles(picked);
					e.target.value = "";
				}
			}, void 0, false, {
				fileName: _jsxFileName$1,
				lineNumber: 947,
				columnNumber: 9
			}, this),
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				className: "flex h-11 shrink-0 items-center gap-2 border-b border-neutral-700/80 bg-[#18191c] px-3 text-xs text-neutral-100",
				children: [
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "flex min-w-0 flex-1 items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
								className: "text-neutral-400",
								children: "▤"
							}, void 0, false, {
								fileName: _jsxFileName$1,
								lineNumber: 963,
								columnNumber: 13
							}, this),
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("strong", {
								className: "truncate font-semibold",
								children: activeFile ? `${activeFile.name}${isDirty ? " *" : ""}` : "Document viewer"
							}, void 0, false, {
								fileName: _jsxFileName$1,
								lineNumber: 964,
								columnNumber: 13
							}, this),
							activeFile && /* @__PURE__ */ (void 0)("span", {
								className: "hidden shrink-0 font-mono text-[10px] text-neutral-400 sm:inline",
								children: [
									activeFile.ext,
									" · ",
									activeFile.sizeLabel
								]
							}, void 0, true, {
								fileName: _jsxFileName$1,
								lineNumber: 968,
								columnNumber: 15
							}, this)
						]
					}, void 0, true, {
						fileName: _jsxFileName$1,
						lineNumber: 962,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
						type: "button",
						disabled: !activeFile,
						onClick: () => void handleSaveCopy(),
						title: "Save copy",
						"aria-label": "Save copy",
						className: "flex h-7 w-7 items-center justify-center rounded text-neutral-300 hover:bg-neutral-700 hover:text-white disabled:opacity-40",
						children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Download, { className: "h-3.5 w-3.5" }, void 0, false, {
							fileName: _jsxFileName$1,
							lineNumber: 982,
							columnNumber: 13
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$1,
						lineNumber: 974,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
						type: "button",
						onClick: onToggleMaximize,
						title: maximized ? "Restore split view" : "Maximize viewer",
						"aria-label": maximized ? "Restore split view" : "Maximize viewer",
						className: "flex h-7 w-7 items-center justify-center rounded text-neutral-300 hover:bg-neutral-700 hover:text-white",
						children: maximized ? /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Minimize2, { className: "h-3.5 w-3.5" }, void 0, false, {
							fileName: _jsxFileName$1,
							lineNumber: 992,
							columnNumber: 15
						}, this) : /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Maximize2, { className: "h-3.5 w-3.5" }, void 0, false, {
							fileName: _jsxFileName$1,
							lineNumber: 994,
							columnNumber: 15
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$1,
						lineNumber: 984,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
						type: "button",
						onClick: onCloseViewer,
						title: "Close viewer",
						"aria-label": "Close viewer",
						className: "flex h-7 w-7 items-center justify-center rounded text-neutral-300 hover:bg-neutral-700 hover:text-white",
						children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(X, { className: "h-4 w-4" }, void 0, false, {
							fileName: _jsxFileName$1,
							lineNumber: 1004,
							columnNumber: 13
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$1,
						lineNumber: 997,
						columnNumber: 11
					}, this)
				]
			}, void 0, true, {
				fileName: _jsxFileName$1,
				lineNumber: 961,
				columnNumber: 9
			}, this),
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				id: "axFilePane",
				className: "flex min-h-0 flex-1 flex-col",
				children: [
					openFiles.length > 0 && /* @__PURE__ */ (void 0)("div", {
						className: "flex shrink-0 items-center gap-1 overflow-x-auto border-b border-neutral-800 bg-[#1c1d21] px-2 py-1.5 text-[11px]",
						children: openFiles.map((of) => {
							const isActive = activeFile?.id === of.id;
							const ofDirty = of.editedTextContent !== void 0 && of.editedTextContent !== (of.textContent ?? "");
							return /* @__PURE__ */ (void 0)("div", {
								onClick: () => onSelectOpenFile(of.id),
								className: `flex max-w-[190px] shrink-0 cursor-pointer items-center gap-1.5 rounded border px-2 py-1 transition-colors ${isActive ? "border-primary/70 bg-[#2a2c32] text-white" : "border-neutral-700/70 bg-[#222429] text-neutral-300 hover:bg-[#2a2c32]"}`,
								children: [/* @__PURE__ */ (void 0)("span", {
									className: "truncate",
									children: [of.name, ofDirty ? " *" : ""]
								}, void 0, true, {
									fileName: _jsxFileName$1,
									lineNumber: 1028,
									columnNumber: 21
								}, this), /* @__PURE__ */ (void 0)("button", {
									type: "button",
									onClick: (e) => {
										e.stopPropagation();
										if (ofDirty) setConfirmCloseId(of.id);
										else onCloseOpenFile(of.id);
									},
									className: "rounded p-0.5 text-neutral-400 hover:bg-neutral-600 hover:text-white",
									"aria-label": `Close ${of.name}`,
									children: /* @__PURE__ */ (void 0)(X, { className: "h-2.5 w-2.5" }, void 0, false, {
										fileName: _jsxFileName$1,
										lineNumber: 1045,
										columnNumber: 23
									}, this)
								}, void 0, false, {
									fileName: _jsxFileName$1,
									lineNumber: 1032,
									columnNumber: 21
								}, this)]
							}, of.id, true, {
								fileName: _jsxFileName$1,
								lineNumber: 1019,
								columnNumber: 19
							}, this);
						})
					}, void 0, false, {
						fileName: _jsxFileName$1,
						lineNumber: 1012,
						columnNumber: 13
					}, this),
					confirmCloseId && /* @__PURE__ */ (void 0)("div", {
						className: "flex shrink-0 items-center justify-between gap-2 border-b border-amber-500/40 bg-amber-950/40 px-3 py-2 text-xs text-amber-200",
						children: [/* @__PURE__ */ (void 0)("span", { children: "This document has unsaved edits. Close anyway?" }, void 0, false, {
							fileName: _jsxFileName$1,
							lineNumber: 1056,
							columnNumber: 15
						}, this), /* @__PURE__ */ (void 0)("div", {
							className: "flex items-center gap-1.5",
							children: [/* @__PURE__ */ (void 0)("button", {
								type: "button",
								onClick: () => {
									onCloseOpenFile(confirmCloseId);
									setConfirmCloseId(null);
								},
								className: "rounded bg-amber-600 px-2.5 py-0.5 font-medium text-white hover:bg-amber-500",
								children: "Discard & Close"
							}, void 0, false, {
								fileName: _jsxFileName$1,
								lineNumber: 1058,
								columnNumber: 17
							}, this), /* @__PURE__ */ (void 0)("button", {
								type: "button",
								onClick: () => setConfirmCloseId(null),
								className: "rounded border border-neutral-600 px-2 py-0.5 text-neutral-200 hover:bg-neutral-700",
								children: "Keep editing"
							}, void 0, false, {
								fileName: _jsxFileName$1,
								lineNumber: 1068,
								columnNumber: 17
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$1,
							lineNumber: 1057,
							columnNumber: 15
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$1,
						lineNumber: 1055,
						columnNumber: 13
					}, this),
					libraryDrawerOpen && /* @__PURE__ */ (void 0)("div", {
						id: "axLibrary",
						className: "shrink-0 space-y-2 border-b border-neutral-700 bg-[#25262a] p-3 text-xs text-neutral-200",
						children: [
							/* @__PURE__ */ (void 0)("div", {
								onDragOver: (e) => e.preventDefault(),
								onDrop: (e) => {
									e.preventDefault();
									if (e.dataTransfer.files?.length) onUploadFiles(Array.from(e.dataTransfer.files));
								},
								onClick: () => fileInputRef.current?.click(),
								className: "cursor-pointer rounded border border-dashed border-neutral-500 bg-[#1e1f23] px-3 py-2 text-center text-neutral-300 hover:border-primary",
								children: "Drop PDF, DOC, DOCX, MD, TXT, or Image files here — or click to browse"
							}, void 0, false, {
								fileName: _jsxFileName$1,
								lineNumber: 1085,
								columnNumber: 15
							}, this),
							newNoteMode && /* @__PURE__ */ (void 0)("form", {
								onSubmit: (e) => {
									e.preventDefault();
									if (!newNoteName.trim()) return;
									onCreateTextNote(newNoteName.trim());
									setNewNoteMode(false);
									setLibraryDrawerOpen(false);
								},
								className: "flex items-center gap-1.5",
								children: [
									/* @__PURE__ */ (void 0)("input", {
										autoFocus: true,
										value: newNoteName,
										onChange: (e) => setNewNoteName(e.target.value),
										placeholder: "research-note.md",
										className: "min-w-0 flex-1 rounded border border-neutral-600 bg-[#151619] px-2 py-1 text-xs text-neutral-100 outline-none"
									}, void 0, false, {
										fileName: _jsxFileName$1,
										lineNumber: 1110,
										columnNumber: 19
									}, this),
									/* @__PURE__ */ (void 0)("button", {
										type: "submit",
										className: "rounded bg-primary px-2.5 py-1 font-medium text-primary-foreground",
										children: "Create"
									}, void 0, false, {
										fileName: _jsxFileName$1,
										lineNumber: 1117,
										columnNumber: 19
									}, this),
									/* @__PURE__ */ (void 0)("button", {
										type: "button",
										onClick: () => setNewNoteMode(false),
										className: "rounded border border-neutral-600 px-2 py-1 text-neutral-300",
										children: "Cancel"
									}, void 0, false, {
										fileName: _jsxFileName$1,
										lineNumber: 1123,
										columnNumber: 19
									}, this)
								]
							}, void 0, true, {
								fileName: _jsxFileName$1,
								lineNumber: 1100,
								columnNumber: 17
							}, this),
							/* @__PURE__ */ (void 0)("div", {
								className: "flex flex-wrap items-center justify-between gap-2 text-[11px] text-neutral-400",
								children: [/* @__PURE__ */ (void 0)("span", { children: "Files are stored in your Knowledge Base & IndexedDB." }, void 0, false, {
									fileName: _jsxFileName$1,
									lineNumber: 1134,
									columnNumber: 17
								}, this), /* @__PURE__ */ (void 0)("button", {
									type: "button",
									onClick: () => setLibraryDrawerOpen(false),
									className: "rounded border border-neutral-600 px-2 py-0.5 text-neutral-200 hover:bg-neutral-700",
									children: "Hide drawer"
								}, void 0, false, {
									fileName: _jsxFileName$1,
									lineNumber: 1135,
									columnNumber: 17
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$1,
								lineNumber: 1133,
								columnNumber: 15
							}, this)
						]
					}, void 0, true, {
						fileName: _jsxFileName$1,
						lineNumber: 1081,
						columnNumber: 13
					}, this),
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						id: "axPreview",
						className: "flex min-h-0 flex-1 flex-col overflow-hidden",
						children: !activeFile ? /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "flex min-h-0 flex-1 flex-col bg-[#151619]",
							children: [
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
									className: "mx-1.5 mt-1.5 mb-2 flex shrink-0 items-center gap-1 overflow-x-auto whitespace-nowrap rounded-xl border border-neutral-600/70 bg-gradient-to-b from-[#3b3d42] to-[#24262b] px-2 py-1.5 text-[11px] shadow",
									children: commonToolbarButtons
								}, void 0, false, {
									fileName: _jsxFileName$1,
									lineNumber: 1151,
									columnNumber: 17
								}, this),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
									className: "flex flex-1 flex-col items-center justify-center p-6 text-center",
									children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
										className: "flex aspect-[612/792] w-full max-w-[340px] flex-col items-center justify-center rounded border border-neutral-700 bg-[#1b1c20] p-6 text-neutral-400 shadow-lg",
										children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
											className: "text-sm font-medium text-neutral-200",
											children: "No document open"
										}, void 0, false, {
											fileName: _jsxFileName$1,
											lineNumber: 1156,
											columnNumber: 21
										}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
											className: "mt-1.5 text-xs text-neutral-400",
											children: "Click any file in the Knowledge Base tree or Library to preview PDF, DOCX, Markdown, Text, or Images."
										}, void 0, false, {
											fileName: _jsxFileName$1,
											lineNumber: 1157,
											columnNumber: 21
										}, this)]
									}, void 0, true, {
										fileName: _jsxFileName$1,
										lineNumber: 1155,
										columnNumber: 19
									}, this)
								}, void 0, false, {
									fileName: _jsxFileName$1,
									lineNumber: 1154,
									columnNumber: 17
								}, this),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
									className: "shrink-0 border-t border-neutral-800 bg-[#202125] px-3 py-1.5 text-[11px] text-neutral-400",
									children: "No file open"
								}, void 0, false, {
									fileName: _jsxFileName$1,
									lineNumber: 1163,
									columnNumber: 17
								}, this)
							]
						}, void 0, true, {
							fileName: _jsxFileName$1,
							lineNumber: 1150,
							columnNumber: 15
						}, this) : activeFile.kind === "pdf" ? /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(AxPdfRenderer, {
							file: activeFile,
							onChangePdfPage,
							commonToolbarButtons
						}, void 0, false, {
							fileName: _jsxFileName$1,
							lineNumber: 1168,
							columnNumber: 15
						}, this) : activeFile.kind === "image" ? /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(AxImageViewer, {
							file: activeFile,
							commonToolbarButtons
						}, void 0, false, {
							fileName: _jsxFileName$1,
							lineNumber: 1174,
							columnNumber: 15
						}, this) : activeFile.kind === "docx" || activeFile.kind === "doc" ? /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "flex min-h-0 flex-1 flex-col bg-[#151619]",
							children: [
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
									className: "mx-1.5 mt-1.5 mb-2 flex shrink-0 items-center gap-1 overflow-x-auto whitespace-nowrap rounded-xl border border-neutral-600/70 bg-gradient-to-b from-[#3b3d42] to-[#24262b] px-2 py-1.5 text-[11px] shadow",
									children: [
										commonToolbarButtons,
										/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", { className: "mx-0.5 h-4 w-px shrink-0 bg-neutral-600" }, void 0, false, {
											fileName: _jsxFileName$1,
											lineNumber: 1179,
											columnNumber: 19
										}, this),
										/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
											type: "button",
											onClick: () => void handleSaveCopy(),
											className: "rounded-md border border-neutral-600 bg-neutral-700/60 px-2 py-1 hover:bg-neutral-600",
											children: "Save original copy"
										}, void 0, false, {
											fileName: _jsxFileName$1,
											lineNumber: 1180,
											columnNumber: 19
										}, this)
									]
								}, void 0, true, {
									fileName: _jsxFileName$1,
									lineNumber: 1177,
									columnNumber: 17
								}, this),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
									className: "min-h-0 flex-1 overflow-y-auto p-6",
									children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("pre", {
										className: "mx-auto max-w-3xl whitespace-pre-wrap break-words rounded border border-neutral-700/80 bg-[#1b1c21] p-6 font-sans text-sm leading-7 text-neutral-200",
										children: activeFile.kind === "doc" ? "Legacy DOC binary preview is limited. Save copy to open in Word." : docxExtracted ?? "Extracting DOCX text…"
									}, void 0, false, {
										fileName: _jsxFileName$1,
										lineNumber: 1189,
										columnNumber: 19
									}, this)
								}, void 0, false, {
									fileName: _jsxFileName$1,
									lineNumber: 1188,
									columnNumber: 17
								}, this),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
									className: "shrink-0 border-t border-neutral-800 bg-[#202125] px-3 py-1.5 text-[11px] text-neutral-400",
									children: statusNotice || "DOCX text preview — formatting and images are not preserved. Save copy exports the original document."
								}, void 0, false, {
									fileName: _jsxFileName$1,
									lineNumber: 1195,
									columnNumber: 17
								}, this)
							]
						}, void 0, true, {
							fileName: _jsxFileName$1,
							lineNumber: 1176,
							columnNumber: 15
						}, this) : /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "flex min-h-0 flex-1 flex-col bg-[#151619]",
							children: [
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
									className: "mx-1.5 mt-1.5 mb-2 flex shrink-0 items-center gap-1 overflow-x-auto whitespace-nowrap rounded-xl border border-neutral-600/70 bg-gradient-to-b from-[#3b3d42] to-[#24262b] px-2 py-1.5 text-[11px] shadow",
									children: [
										commonToolbarButtons,
										/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", { className: "mx-0.5 h-4 w-px shrink-0 bg-neutral-600" }, void 0, false, {
											fileName: _jsxFileName$1,
											lineNumber: 1205,
											columnNumber: 19
										}, this),
										/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
											type: "button",
											onClick: () => setTextViewMode("edit"),
											className: `rounded-md border px-2 py-1 ${textViewMode === "edit" ? "border-primary bg-primary/25 text-white" : "border-neutral-600 bg-neutral-700/60 hover:bg-neutral-600"}`,
											children: "Edit"
										}, void 0, false, {
											fileName: _jsxFileName$1,
											lineNumber: 1207,
											columnNumber: 19
										}, this),
										activeFile.kind === "markdown" && /* @__PURE__ */ (void 0)("button", {
											type: "button",
											onClick: () => setTextViewMode("rendered"),
											className: `rounded-md border px-2 py-1 ${textViewMode === "rendered" ? "border-primary bg-primary/25 text-white" : "border-neutral-600 bg-neutral-700/60 hover:bg-neutral-600"}`,
											children: "Markdown Preview"
										}, void 0, false, {
											fileName: _jsxFileName$1,
											lineNumber: 1219,
											columnNumber: 21
										}, this),
										/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
											type: "button",
											onClick: () => setTextViewMode("raw"),
											className: `rounded-md border px-2 py-1 ${textViewMode === "raw" ? "border-primary bg-primary/25 text-white" : "border-neutral-600 bg-neutral-700/60 hover:bg-neutral-600"}`,
											children: "Raw Text"
										}, void 0, false, {
											fileName: _jsxFileName$1,
											lineNumber: 1231,
											columnNumber: 19
										}, this),
										isDirty && /* @__PURE__ */ (void 0)(import_jsx_dev_runtime.Fragment, { children: [/* @__PURE__ */ (void 0)("button", {
											type: "button",
											onClick: () => {
												onSaveTextEdits(activeFile.id, currentTextValue, true);
												setStatusNotice("Edits saved to Knowledge Base.");
											},
											className: "rounded-md border border-emerald-500/60 bg-emerald-700/50 px-2 py-1 text-emerald-100 hover:bg-emerald-700",
											children: "Save"
										}, void 0, false, {
											fileName: _jsxFileName$1,
											lineNumber: 1245,
											columnNumber: 23
										}, this), /* @__PURE__ */ (void 0)("button", {
											type: "button",
											onClick: () => void handleSaveCopy(),
											className: "rounded-md border border-neutral-600 bg-neutral-700/60 px-2 py-1 hover:bg-neutral-600",
											children: "Export copy"
										}, void 0, false, {
											fileName: _jsxFileName$1,
											lineNumber: 1255,
											columnNumber: 23
										}, this)] }, void 0, true, {
											fileName: _jsxFileName$1,
											lineNumber: 1244,
											columnNumber: 21
										}, this)
									]
								}, void 0, true, {
									fileName: _jsxFileName$1,
									lineNumber: 1203,
									columnNumber: 17
								}, this),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
									className: "min-h-0 flex-1 overflow-y-auto",
									children: textViewMode === "edit" ? /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("textarea", {
										"aria-label": "Document text editor",
										value: currentTextValue,
										onChange: (e) => onSaveTextEdits(activeFile.id, e.target.value, false),
										className: "h-full w-full resize-none bg-[#18191d] p-6 font-mono text-xs leading-6 text-neutral-100 outline-none"
									}, void 0, false, {
										fileName: _jsxFileName$1,
										lineNumber: 1268,
										columnNumber: 21
									}, this) : textViewMode === "rendered" && activeFile.kind === "markdown" ? /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
										className: "mx-auto max-w-3xl p-6",
										children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(MarkdownRenderer, { markdown: currentTextValue }, void 0, false, {
											fileName: _jsxFileName$1,
											lineNumber: 1276,
											columnNumber: 23
										}, this)
									}, void 0, false, {
										fileName: _jsxFileName$1,
										lineNumber: 1275,
										columnNumber: 21
									}, this) : /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("pre", {
										className: "mx-auto max-w-3xl whitespace-pre-wrap break-words p-6 font-mono text-xs leading-6 text-neutral-200",
										children: currentTextValue
									}, void 0, false, {
										fileName: _jsxFileName$1,
										lineNumber: 1279,
										columnNumber: 21
									}, this)
								}, void 0, false, {
									fileName: _jsxFileName$1,
									lineNumber: 1266,
									columnNumber: 17
								}, this),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
									className: "shrink-0 border-t border-neutral-800 bg-[#202125] px-3 py-1.5 text-[11px] text-neutral-400",
									children: statusNotice || (isDirty ? "Unsaved edits — Save to update record or Save Copy to export an edited copy (original preserved)." : activeFile.kind === "markdown" ? "Markdown viewer · Edit, Rendered preview, or export copy." : "Plain text preview · Edit or export copy.")
								}, void 0, false, {
									fileName: _jsxFileName$1,
									lineNumber: 1285,
									columnNumber: 17
								}, this)
							]
						}, void 0, true, {
							fileName: _jsxFileName$1,
							lineNumber: 1202,
							columnNumber: 15
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$1,
						lineNumber: 1147,
						columnNumber: 11
					}, this)
				]
			}, void 0, true, {
				fileName: _jsxFileName$1,
				lineNumber: 1009,
				columnNumber: 9
			}, this)
		]
	}, void 0, true, {
		fileName: _jsxFileName$1,
		lineNumber: 937,
		columnNumber: 7
	}, this)] }, void 0, true, {
		fileName: _jsxFileName$1,
		lineNumber: 911,
		columnNumber: 5
	}, this);
}
var _jsxFileName = "/app/applet/src/components/Workspace.tsx";
var STORE = "workspace-pages-v4";
var seed = () => [
	{
		id: newId(),
		title: "Getting started",
		icon: "📘",
		updated: Date.now(),
		layout: { columns: defaultColumns() }
	},
	{
		id: newId(),
		title: "Career launch system",
		icon: "🚀",
		updated: Date.now(),
		layout: { columns: [{
			id: newId(),
			title: "Career Strategy",
			width: 420,
			blocks: [
				createBlock("h1", { text: "Target Roles & Goals" }),
				createBlock("todo", { text: "Update resume with latest impact metrics" }),
				createBlock("todo", { text: "Draft portfolio case study" })
			]
		}, {
			id: newId(),
			title: "Pipeline & Tracker",
			width: 420,
			blocks: [createBlock("h2", { text: "Application Metrics" }), createBlock("chart")]
		}] }
	},
	{
		id: newId(),
		title: "Job tracker",
		icon: "📋",
		updated: Date.now(),
		layout: { columns: [{
			id: newId(),
			title: "Active Applications",
			width: 440,
			blocks: [createBlock("h1", { text: "Company Pipeline" }), createBlock("table")]
		}] }
	}
];
function Workspace() {
	const [pages, setPages] = (0, import_react.useState)([]);
	const [activeId, setActiveId] = (0, import_react.useState)("");
	const [open, setOpen] = (0, import_react.useState)(true);
	const [bayOpen, setBayOpen] = (0, import_react.useState)(true);
	const [bayWidth, setBayWidth] = (0, import_react.useState)(300);
	const [aiOpen, setAiOpen] = (0, import_react.useState)(false);
	const [previewSource, setPreviewSource] = (0, import_react.useState)(null);
	const [query, setQuery] = (0, import_react.useState)("");
	const [centerView, setCenterView] = (0, import_react.useState)("notebook");
	const [kbState, setKbState] = (0, import_react.useState)(() => createSeedKbState());
	const [kbHydrated, setKbHydrated] = (0, import_react.useState)(false);
	const searchRef = (0, import_react.useRef)(null);
	const [historyMap, setHistoryMap] = (0, import_react.useState)({});
	(0, import_react.useEffect)(() => {
		const raw = localStorage.getItem(STORE);
		let loaded = seed();
		if (raw) try {
			const parsed = JSON.parse(raw);
			if (Array.isArray(parsed) && parsed.length > 0) loaded = parsed.map((p) => ({
				...p,
				layout: normalizePageLayout(p),
				sources: normalizeSources(p),
				artifacts: normalizeArtifacts(p)
			}));
		} catch {
			loaded = seed();
		}
		setPages(loaded);
		setActiveId(loaded[0]?.id ?? "");
		const loadedKb = loadKbState();
		setKbState(loadedKb);
		setKbHydrated(true);
		ensureSeedBinaries(loadedKb.files);
		if (window.innerWidth < 768) {
			setOpen(false);
			setBayOpen(false);
		} else if (window.innerWidth < 1024) setBayOpen(false);
	}, []);
	(0, import_react.useEffect)(() => {
		if (pages.length) localStorage.setItem(STORE, JSON.stringify(pages));
	}, [pages]);
	(0, import_react.useEffect)(() => {
		if (kbHydrated) saveKbState(kbState);
	}, [kbState, kbHydrated]);
	(0, import_react.useEffect)(() => {
		const onKeyDown = (e) => {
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
	const columns = (page ? normalizePageLayout(page) : { columns: defaultColumns() }).columns;
	const sources = (0, import_react.useMemo)(() => page ? normalizeSources(page) : [], [page]);
	const artifacts = page ? normalizeArtifacts(page) : [];
	const pageHistory = historyMap[activeId] ?? {
		past: [],
		future: []
	};
	const kbImageFileIds = (0, import_react.useMemo)(() => new Set(kbState.files.filter((f) => f.kind === "image").map((f) => f.id)), [kbState.files]);
	const linkedSourceFileIds = (0, import_react.useMemo)(() => new Set(sources.map((s) => s.kbFileId).filter((id) => Boolean(id))), [sources]);
	const commitColumns = (nextColumns) => {
		if (!page) return;
		const currentCols = columns;
		setHistoryMap((prev) => ({
			...prev,
			[activeId]: {
				past: [...prev[activeId]?.past ?? [], currentCols].slice(-30),
				future: []
			}
		}));
		setPages((ps) => ps.map((p) => p.id === activeId ? {
			...p,
			updated: Date.now(),
			layout: { columns: nextColumns }
		} : p));
	};
	const updateSources = (nextSources) => {
		if (!page) return;
		setPages((ps) => ps.map((p) => p.id === activeId ? {
			...p,
			updated: Date.now(),
			sources: nextSources
		} : p));
	};
	const updateArtifacts = (nextArtifacts) => {
		if (!page) return;
		setPages((ps) => ps.map((p) => p.id === activeId ? {
			...p,
			updated: Date.now(),
			artifacts: nextArtifacts
		} : p));
	};
	const undo = () => {
		if (!page || pageHistory.past.length === 0) return;
		const previous = pageHistory.past[pageHistory.past.length - 1];
		const newPast = pageHistory.past.slice(0, -1);
		setHistoryMap((prev) => ({
			...prev,
			[activeId]: {
				past: newPast,
				future: [columns, ...prev[activeId]?.future ?? []]
			}
		}));
		setPages((ps) => ps.map((p) => p.id === activeId ? {
			...p,
			updated: Date.now(),
			layout: { columns: previous }
		} : p));
	};
	const redo = () => {
		if (!page || pageHistory.future.length === 0) return;
		const next = pageHistory.future[0];
		const newFuture = pageHistory.future.slice(1);
		setHistoryMap((prev) => ({
			...prev,
			[activeId]: {
				past: [...prev[activeId]?.past ?? [], columns],
				future: newFuture
			}
		}));
		setPages((ps) => ps.map((p) => p.id === activeId ? {
			...p,
			updated: Date.now(),
			layout: { columns: next }
		} : p));
	};
	const pick = (id) => {
		setActiveId(id);
		setCenterView("notebook");
		if (window.innerWidth < 768) setOpen(false);
	};
	const updatePage = (fn) => setPages((ps) => ps.map((p) => p.id === activeId ? {
		...fn(p),
		updated: Date.now()
	} : p));
	const newPage = () => {
		const p = {
			id: newId(),
			title: "",
			icon: "📄",
			updated: Date.now(),
			layout: { columns: defaultColumns() }
		};
		setPages((ps) => [p, ...ps]);
		setActiveId(p.id);
		setCenterView("notebook");
	};
	const deletePage = (id) => {
		setPages((ps) => {
			const next = ps.filter((p) => p.id !== id);
			if (id === activeId) setActiveId(next[0]?.id ?? "");
			return next.length ? next : seed();
		});
	};
	const addColumn = () => {
		const newCol = {
			id: newId(),
			title: `Document ${columns.length + 1}`,
			width: 400,
			blocks: [createBlock("text")]
		};
		commitColumns([...columns, newCol]);
	};
	const deleteColumn = (colId) => {
		if (columns.length <= 1) return;
		commitColumns(columns.filter((c) => c.id !== colId));
	};
	const duplicateColumn = (colId) => {
		const target = columns.find((c) => c.id === colId);
		if (!target) return;
		const duplicated = {
			...target,
			id: newId(),
			title: `${target.title} (Copy)`,
			blocks: target.blocks.map((b) => ({
				...b,
				id: newId()
			}))
		};
		const idx = columns.findIndex((c) => c.id === colId);
		const next = [...columns];
		next.splice(idx + 1, 0, duplicated);
		commitColumns(next);
	};
	const toggleLockColumn = (colId) => {
		commitColumns(columns.map((c) => c.id === colId ? {
			...c,
			locked: !c.locked
		} : c));
	};
	const equalizeWidths = () => {
		const equalW = 400;
		commitColumns(columns.map((c) => ({
			...c,
			width: equalW
		})));
	};
	const appendComponentToActivePage = (type) => {
		if (!columns[0]) return;
		const newB = createBlock(type);
		const next = columns.map((c, idx) => idx === 0 ? {
			...c,
			blocks: [...c.blocks, newB]
		} : c);
		commitColumns(next);
	};
	const handleAddNoteSource = () => {
		const item = {
			id: newId(),
			title: `Note ${sources.length + 1}`,
			kind: "note",
			content: "New personal note added to sources.",
			selected: true,
			category: "Personal Notes",
			updatedAt: Date.now()
		};
		updateSources([item, ...sources]);
	};
	const handleAiInsertBlock = (columnId, type, text, kbFileId) => {
		const newB = type === "reference" && kbFileId ? createBlock("reference", {
			kbFileId,
			displayMode: kbImageFileIds.has(kbFileId) ? "preview" : "card"
		}) : createBlock(type, text ? { text } : void 0);
		const next = columns.map((c) => c.id === columnId ? {
			...c,
			blocks: [...c.blocks, newB]
		} : c);
		commitColumns(next);
	};
	const handleAiNewColumn = (title, blocks) => {
		const newCol = {
			id: newId(),
			title,
			width: 420,
			blocks: blocks.length ? blocks : [createBlock("text")]
		};
		commitColumns([...columns, newCol]);
	};
	const handleOpenKbFile = (fileId) => {
		const now = Date.now();
		setKbState((prev) => {
			const target = prev.files.find((f) => f.id === fileId);
			if (!target) return prev;
			const nextOpen = prev.openFileIds.includes(fileId) ? prev.openFileIds : [...prev.openFileIds, fileId];
			const nextRecent = [fileId, ...prev.recentlyOpenedIds.filter((id) => id !== fileId)].slice(0, 12);
			return {
				...prev,
				selectedFileId: fileId,
				activeFolderId: target.folderId || prev.activeFolderId,
				openFileIds: nextOpen,
				activeViewerFileId: fileId,
				viewerOpen: true,
				recentlyOpenedIds: nextRecent,
				files: prev.files.map((f) => f.id === fileId ? {
					...f,
					lastOpenedAt: now
				} : f)
			};
		});
	};
	const handleToggleExpandFolder = (folderId) => {
		setKbState((prev) => {
			const exists = prev.expandedFolderIds.includes(folderId);
			return {
				...prev,
				expandedFolderIds: exists ? prev.expandedFolderIds.filter((id) => id !== folderId) : [...prev.expandedFolderIds, folderId]
			};
		});
	};
	const handleSelectKbFolder = (folderId) => {
		setKbState((prev) => ({
			...prev,
			activeFolderId: folderId,
			expandedFolderIds: prev.expandedFolderIds.includes(folderId) ? prev.expandedFolderIds : [...prev.expandedFolderIds, folderId]
		}));
	};
	const handleCreateKbFolder = (name, parentId) => {
		const folder = createKbFolder(name, parentId);
		setKbState((prev) => ({
			...prev,
			folders: [...prev.folders, folder],
			expandedFolderIds: Array.from(/* @__PURE__ */ new Set([
				...prev.expandedFolderIds,
				parentId,
				folder.id
			]))
		}));
	};
	const handleRenameKbFolder = (folderId, name) => {
		if (folderId === "kb-root" || !name.trim()) return;
		const now = Date.now();
		setKbState((prev) => ({
			...prev,
			folders: prev.folders.map((f) => f.id === folderId ? {
				...f,
				name: name.trim(),
				updatedAt: now
			} : f)
		}));
	};
	const handleDeleteKbFolder = (folderId) => {
		if (folderId === "kb-root") return;
		setKbState((prev) => {
			const removedFolderIds = new Set(prev.folders.filter((f) => f.id === folderId || isDescendantFolder(prev.folders, f.id, folderId)).map((f) => f.id));
			const removedFiles = prev.files.filter((f) => removedFolderIds.has(f.folderId));
			const removedFileIds = new Set(removedFiles.map((f) => f.id));
			for (const rf of removedFiles) deleteKbBinary(rf.id);
			const nextOpen = prev.openFileIds.filter((id) => !removedFileIds.has(id));
			const nextActiveViewer = prev.activeViewerFileId && removedFileIds.has(prev.activeViewerFileId) ? nextOpen[0] ?? null : prev.activeViewerFileId;
			return {
				...prev,
				folders: prev.folders.filter((f) => !removedFolderIds.has(f.id)),
				files: prev.files.filter((f) => !removedFileIds.has(f.id)),
				activeFolderId: removedFolderIds.has(prev.activeFolderId) ? KB_ROOT_ID : prev.activeFolderId,
				selectedFileId: prev.selectedFileId && removedFileIds.has(prev.selectedFileId) ? null : prev.selectedFileId,
				openFileIds: nextOpen,
				activeViewerFileId: nextActiveViewer,
				recentlyOpenedIds: prev.recentlyOpenedIds.filter((id) => !removedFileIds.has(id))
			};
		});
	};
	const handleMoveKbFolder = (folderId, targetParentId) => {
		if (folderId === "kb-root" || folderId === targetParentId) return;
		setKbState((prev) => {
			if (isDescendantFolder(prev.folders, targetParentId, folderId)) return prev;
			return {
				...prev,
				folders: prev.folders.map((f) => f.id === folderId ? {
					...f,
					parentId: targetParentId,
					updatedAt: Date.now()
				} : f),
				expandedFolderIds: prev.expandedFolderIds.includes(targetParentId) ? prev.expandedFolderIds : [...prev.expandedFolderIds, targetParentId]
			};
		});
	};
	const handleUploadKbFiles = async (fileList, targetFolderId, openFirst = false) => {
		if (!fileList.length) return;
		const now = Date.now();
		const createdFiles = [];
		for (const rawFile of fileList) {
			const id = `kb-${newId()}`;
			const kind = detectKbFileKind(rawFile.name, rawFile.type);
			const ext = getKbExt(rawFile.name);
			let textContent;
			if (kind === "markdown" || kind === "text" || kind === "other") try {
				textContent = await rawFile.text();
			} catch {
				textContent = "";
			}
			else if (kind === "docx") try {
				textContent = await docxText(rawFile);
			} catch {
				textContent = "";
			}
			const needsBinary = kind === "pdf" || kind === "docx" || kind === "doc" || kind === "image";
			if (needsBinary) await putKbBinary(id, rawFile);
			createdFiles.push({
				id,
				name: rawFile.name,
				kind,
				ext,
				mimeType: rawFile.type || "application/octet-stream",
				sizeBytes: rawFile.size,
				sizeLabel: formatKbSize(rawFile.size),
				folderId: targetFolderId || "kb-root",
				tags: [ext],
				addedBy: "You",
				createdAt: now,
				updatedAt: now,
				...kind === "pdf" ? { lastPdfPage: 1 } : {},
				...textContent !== void 0 ? { textContent } : {},
				hasBinary: needsBinary
			});
		}
		const firstId = createdFiles[0]?.id ?? null;
		setKbState((prev) => ({
			...prev,
			files: [...createdFiles, ...prev.files],
			expandedFolderIds: prev.expandedFolderIds.includes(targetFolderId) ? prev.expandedFolderIds : [...prev.expandedFolderIds, targetFolderId],
			selectedFileId: firstId ?? prev.selectedFileId,
			...openFirst && firstId ? {
				openFileIds: prev.openFileIds.includes(firstId) ? prev.openFileIds : [...prev.openFileIds, firstId],
				activeViewerFileId: firstId,
				viewerOpen: true,
				recentlyOpenedIds: [firstId, ...prev.recentlyOpenedIds.filter((id) => id !== firstId)].slice(0, 12)
			} : {}
		}));
	};
	const handleCreateKbTextNote = (fileName) => {
		const cleanName = fileName.includes(".") ? fileName.trim() : `${fileName.trim()}.md`;
		const kind = detectKbFileKind(cleanName);
		const ext = getKbExt(cleanName);
		const now = Date.now();
		const initialBody = kind === "markdown" ? `# ${cleanName.replace(/\.[^.]+$/, "")}\n\n` : "";
		const file = {
			id: `kb-${newId()}`,
			name: cleanName,
			kind: kind === "markdown" ? "markdown" : "text",
			ext,
			mimeType: kind === "markdown" ? "text/markdown" : "text/plain",
			sizeBytes: Math.max(1, new Blob([initialBody]).size),
			sizeLabel: formatKbSize(Math.max(1, new Blob([initialBody]).size)),
			folderId: kbState.activeFolderId || "kb-root",
			tags: ["Note"],
			addedBy: "You",
			createdAt: now,
			updatedAt: now,
			textContent: initialBody
		};
		setKbState((prev) => ({
			...prev,
			files: [file, ...prev.files],
			selectedFileId: file.id,
			openFileIds: [...prev.openFileIds, file.id],
			activeViewerFileId: file.id,
			viewerOpen: true,
			recentlyOpenedIds: [file.id, ...prev.recentlyOpenedIds].slice(0, 12)
		}));
	};
	const handleRenameKbFile = (fileId, name) => {
		if (!name.trim()) return;
		const trimmed = name.trim();
		const kind = detectKbFileKind(trimmed);
		const ext = getKbExt(trimmed);
		const now = Date.now();
		setKbState((prev) => ({
			...prev,
			files: prev.files.map((f) => f.id === fileId ? {
				...f,
				name: trimmed,
				ext,
				kind: f.hasBinary ? f.kind : kind,
				updatedAt: now
			} : f)
		}));
	};
	const handleMoveKbFile = (fileId, targetFolderId) => {
		setKbState((prev) => ({
			...prev,
			files: prev.files.map((f) => f.id === fileId ? {
				...f,
				folderId: targetFolderId,
				updatedAt: Date.now()
			} : f),
			expandedFolderIds: prev.expandedFolderIds.includes(targetFolderId) ? prev.expandedFolderIds : [...prev.expandedFolderIds, targetFolderId]
		}));
	};
	const handleDeleteKbFile = (fileId) => {
		deleteKbBinary(fileId);
		setKbState((prev) => {
			const nextOpen = prev.openFileIds.filter((id) => id !== fileId);
			const nextActiveViewer = prev.activeViewerFileId === fileId ? nextOpen[0] ?? null : prev.activeViewerFileId;
			return {
				...prev,
				files: prev.files.filter((f) => f.id !== fileId),
				selectedFileId: prev.selectedFileId === fileId ? null : prev.selectedFileId,
				openFileIds: nextOpen,
				activeViewerFileId: nextActiveViewer,
				recentlyOpenedIds: prev.recentlyOpenedIds.filter((id) => id !== fileId)
			};
		});
		if (sources.some((s) => s.kbFileId === fileId)) updateSources(sources.filter((s) => s.kbFileId !== fileId));
	};
	const handleUpdateKbFileTags = (fileId, tags) => {
		setKbState((prev) => ({
			...prev,
			files: prev.files.map((f) => f.id === fileId ? {
				...f,
				tags,
				updatedAt: Date.now()
			} : f)
		}));
	};
	const handleSaveKbTextEdits = (fileId, nextText, commitToMain) => {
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
						updatedAt: now
					};
				}
				return {
					...f,
					editedTextContent: nextText,
					updatedAt: now
				};
			})
		}));
	};
	const handleChangeKbPdfPage = (fileId, pageNum) => {
		setKbState((prev) => ({
			...prev,
			files: prev.files.map((f) => f.id === fileId ? {
				...f,
				lastPdfPage: pageNum
			} : f)
		}));
	};
	const handleCloseOpenViewerFile = (fileId) => {
		setKbState((prev) => {
			const nextOpen = prev.openFileIds.filter((id) => id !== fileId);
			const nextActive = prev.activeViewerFileId === fileId ? nextOpen[0] ?? null : prev.activeViewerFileId;
			return {
				...prev,
				openFileIds: nextOpen,
				activeViewerFileId: nextActive,
				files: prev.files.map((f) => {
					if (f.id !== fileId) return f;
					const { editedTextContent: _discard, ...rest } = f;
					return rest;
				})
			};
		});
	};
	const handleToggleKbSource = (fileId) => {
		if (!page) return;
		if (sources.find((s) => s.kbFileId === fileId)) {
			updateSources(sources.filter((s) => s.kbFileId !== fileId));
			return;
		}
		const kbFile = kbState.files.find((f) => f.id === fileId);
		if (!kbFile) return;
		const linked = {
			id: `src-${newId()}`,
			kbFileId: kbFile.id,
			title: kbFile.name,
			kind: {
				pdf: "pdf",
				docx: "word",
				doc: "word",
				markdown: "markdown",
				text: "text",
				image: "image",
				other: "text"
			}[kbFile.kind],
			content: "",
			selected: true,
			category: "Knowledge Base",
			updatedAt: kbFile.updatedAt
		};
		updateSources([linked, ...sources]);
	};
	const startLeftSidebarResize = (e) => {
		e.preventDefault();
		const startX = e.clientX;
		const startW = kbState.sidebarWidth;
		const onMove = (ev) => {
			const next = Math.round(Math.min(420, Math.max(220, startW + (ev.clientX - startX))));
			setKbState((prev) => ({
				...prev,
				sidebarWidth: next
			}));
		};
		const onUp = () => {
			window.removeEventListener("pointermove", onMove);
			window.removeEventListener("pointerup", onUp);
		};
		window.addEventListener("pointermove", onMove);
		window.addEventListener("pointerup", onUp);
	};
	const filtered = pages.filter((p) => (p.title || "Untitled").toLowerCase().includes(query.toLowerCase()));
	const favs = pages.filter((p) => p.fav);
	const totalBlocks = countAllBlocks(columns);
	const activeKbFolder = kbState.folders.find((f) => f.id === kbState.activeFolderId);
	const NavRow = ({ p }) => /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
		onClick: () => pick(p.id),
		className: `group flex h-7 cursor-pointer items-center gap-2 rounded-md px-2 text-sm transition-colors hover:bg-sidebar-accent ${centerView === "notebook" && p.id === activeId ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground" : ""}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
				className: "w-5 text-center text-sm",
				children: p.icon
			}, void 0, false, {
				fileName: _jsxFileName,
				lineNumber: 822,
				columnNumber: 7
			}, this),
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
				className: "flex-1 truncate",
				children: p.title || "Untitled"
			}, void 0, false, {
				fileName: _jsxFileName,
				lineNumber: 823,
				columnNumber: 7
			}, this),
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
				onClick: (e) => {
					e.stopPropagation();
					deletePage(p.id);
				},
				className: "text-muted-foreground opacity-0 hover:text-foreground group-hover:opacity-100",
				"aria-label": "Delete page",
				children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Trash2, { className: "h-3.5 w-3.5" }, void 0, false, {
					fileName: _jsxFileName,
					lineNumber: 832,
					columnNumber: 9
				}, this)
			}, void 0, false, {
				fileName: _jsxFileName,
				lineNumber: 824,
				columnNumber: 7
			}, this)
		]
	}, void 0, true, {
		fileName: _jsxFileName,
		lineNumber: 814,
		columnNumber: 5
	}, this);
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(KnowledgeBaseProvider, {
		files: kbState.files,
		folders: kbState.folders,
		openFileInViewer: handleOpenKbFile,
		children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
			className: "flex h-screen w-full overflow-hidden bg-background text-foreground",
			children: [
				open && /* @__PURE__ */ (void 0)("div", {
					onClick: () => setOpen(false),
					className: "fixed inset-0 z-30 bg-background/60 md:hidden"
				}, void 0, false, {
					fileName: _jsxFileName,
					lineNumber: 845,
					columnNumber: 11
				}, this),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("aside", {
					style: open ? { width: `${kbState.sidebarWidth}px` } : { width: "0px" },
					className: `fixed inset-y-0 left-0 z-40 flex shrink-0 flex-col bg-sidebar text-sidebar-foreground transition-[width] duration-150 md:static ${open ? "border-r border-sidebar-border" : "overflow-hidden border-r-0"}`,
					children: [
						open && /* @__PURE__ */ (void 0)("div", {
							role: "separator",
							"aria-orientation": "vertical",
							"aria-label": "Resize left navigation",
							title: "Drag to resize left sidebar",
							onPointerDown: startLeftSidebarResize,
							className: "absolute inset-y-0 -right-1 z-20 hidden w-2 cursor-col-resize transition-colors hover:bg-primary/50 md:block"
						}, void 0, false, {
							fileName: _jsxFileName,
							lineNumber: 859,
							columnNumber: 13
						}, this),
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "flex items-center gap-2 px-3 pt-3 pb-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
									className: "flex h-6 w-6 shrink-0 items-center justify-center rounded bg-primary text-xs font-bold text-primary-foreground",
									children: "J"
								}, void 0, false, {
									fileName: _jsxFileName,
									lineNumber: 870,
									columnNumber: 13
								}, this),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
									className: "flex-1 truncate text-sm font-medium text-sidebar-accent-foreground",
									children: "Jaime's Workspace"
								}, void 0, false, {
									fileName: _jsxFileName,
									lineNumber: 873,
									columnNumber: 13
								}, this),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
									onClick: () => setOpen(false),
									className: "rounded p-1 hover:bg-sidebar-accent",
									"aria-label": "Close sidebar",
									children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(PanelLeft, { className: "h-4 w-4" }, void 0, false, {
										fileName: _jsxFileName,
										lineNumber: 881,
										columnNumber: 15
									}, this)
								}, void 0, false, {
									fileName: _jsxFileName,
									lineNumber: 876,
									columnNumber: 13
								}, this),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
									onClick: newPage,
									className: "rounded p-1 hover:bg-sidebar-accent",
									"aria-label": "New page",
									children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Plus, { className: "h-4 w-4" }, void 0, false, {
										fileName: _jsxFileName,
										lineNumber: 888,
										columnNumber: 15
									}, this)
								}, void 0, false, {
									fileName: _jsxFileName,
									lineNumber: 883,
									columnNumber: 13
								}, this)
							]
						}, void 0, true, {
							fileName: _jsxFileName,
							lineNumber: 869,
							columnNumber: 11
						}, this),
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "px-2",
							children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
								className: "flex items-center gap-2 rounded-md border border-sidebar-border bg-background/40 px-2 py-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Search, { className: "h-3.5 w-3.5 text-muted-foreground" }, void 0, false, {
										fileName: _jsxFileName,
										lineNumber: 894,
										columnNumber: 15
									}, this),
									/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("input", {
										ref: searchRef,
										value: query,
										onChange: (e) => setQuery(e.target.value),
										placeholder: "Search",
										className: "w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
									}, void 0, false, {
										fileName: _jsxFileName,
										lineNumber: 895,
										columnNumber: 15
									}, this),
									/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("kbd", {
										className: "rounded bg-muted px-1 text-[10px] text-muted-foreground",
										children: "Ctrl+K"
									}, void 0, false, {
										fileName: _jsxFileName,
										lineNumber: 902,
										columnNumber: 15
									}, this)
								]
							}, void 0, true, {
								fileName: _jsxFileName,
								lineNumber: 893,
								columnNumber: 13
							}, this)
						}, void 0, false, {
							fileName: _jsxFileName,
							lineNumber: 892,
							columnNumber: 11
						}, this),
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("nav", {
							className: "mt-2 space-y-0.5 px-2 text-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
									onClick: () => setCenterView("notebook"),
									className: `flex h-7 cursor-pointer items-center gap-2 rounded-md px-2 hover:bg-sidebar-accent ${centerView === "notebook" ? "bg-sidebar-accent/70 font-medium text-sidebar-accent-foreground" : ""}`,
									children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(House, { className: "h-4 w-4" }, void 0, false, {
										fileName: _jsxFileName,
										lineNumber: 915,
										columnNumber: 15
									}, this), "Home"]
								}, void 0, true, {
									fileName: _jsxFileName,
									lineNumber: 907,
									columnNumber: 13
								}, this),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
									className: "flex h-7 cursor-pointer items-center gap-2 rounded-md px-2 hover:bg-sidebar-accent",
									children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Inbox, { className: "h-4 w-4" }, void 0, false, {
										fileName: _jsxFileName,
										lineNumber: 919,
										columnNumber: 15
									}, this), "Inbox"]
								}, void 0, true, {
									fileName: _jsxFileName,
									lineNumber: 918,
									columnNumber: 13
								}, this),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
									onClick: () => {
										setCenterView("library");
										if (typeof window !== "undefined" && window.innerWidth < 768) setOpen(false);
									},
									className: `flex h-7 cursor-pointer items-center gap-2 rounded-md px-2 hover:bg-sidebar-accent ${centerView === "library" ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground" : ""}`,
									children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Library, { className: "h-4 w-4" }, void 0, false, {
										fileName: _jsxFileName,
										lineNumber: 933,
										columnNumber: 15
									}, this), "Library"]
								}, void 0, true, {
									fileName: _jsxFileName,
									lineNumber: 922,
									columnNumber: 13
								}, this),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
									className: "flex h-7 cursor-pointer items-center gap-2 rounded-md px-2 hover:bg-sidebar-accent",
									children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Calendar, { className: "h-4 w-4" }, void 0, false, {
										fileName: _jsxFileName,
										lineNumber: 937,
										columnNumber: 15
									}, this), "Calendar"]
								}, void 0, true, {
									fileName: _jsxFileName,
									lineNumber: 936,
									columnNumber: 13
								}, this),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
									className: "flex h-7 cursor-pointer items-center gap-2 rounded-md px-2 hover:bg-sidebar-accent",
									children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Settings, { className: "h-4 w-4" }, void 0, false, {
										fileName: _jsxFileName,
										lineNumber: 941,
										columnNumber: 15
									}, this), "Settings"]
								}, void 0, true, {
									fileName: _jsxFileName,
									lineNumber: 940,
									columnNumber: 13
								}, this)
							]
						}, void 0, true, {
							fileName: _jsxFileName,
							lineNumber: 906,
							columnNumber: 11
						}, this),
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "mt-3 flex-1 overflow-y-auto px-2 pb-4",
							children: [
								favs.length > 0 && /* @__PURE__ */ (void 0)(import_jsx_dev_runtime.Fragment, { children: [
									/* @__PURE__ */ (void 0)("p", {
										className: "px-2 pb-1 text-xs font-medium text-muted-foreground",
										children: "Favorites"
									}, void 0, false, {
										fileName: _jsxFileName,
										lineNumber: 949,
										columnNumber: 17
									}, this),
									favs.map((p) => /* @__PURE__ */ (void 0)(NavRow, { p }, "f" + p.id, false, {
										fileName: _jsxFileName,
										lineNumber: 951,
										columnNumber: 19
									}, this)),
									/* @__PURE__ */ (void 0)("div", { className: "h-3" }, void 0, false, {
										fileName: _jsxFileName,
										lineNumber: 953,
										columnNumber: 17
									}, this)
								] }, void 0, true, {
									fileName: _jsxFileName,
									lineNumber: 948,
									columnNumber: 15
								}, this),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
									className: "flex items-center justify-between px-2 pb-1",
									children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
										className: "text-xs font-medium text-muted-foreground",
										children: "Private"
									}, void 0, false, {
										fileName: _jsxFileName,
										lineNumber: 958,
										columnNumber: 15
									}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
										onClick: newPage,
										className: "text-muted-foreground hover:text-foreground",
										"aria-label": "Add page",
										children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Plus, { className: "h-3.5 w-3.5" }, void 0, false, {
											fileName: _jsxFileName,
											lineNumber: 964,
											columnNumber: 17
										}, this)
									}, void 0, false, {
										fileName: _jsxFileName,
										lineNumber: 959,
										columnNumber: 15
									}, this)]
								}, void 0, true, {
									fileName: _jsxFileName,
									lineNumber: 957,
									columnNumber: 13
								}, this),
								filtered.map((p) => /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(NavRow, { p }, p.id, false, {
									fileName: _jsxFileName,
									lineNumber: 968,
									columnNumber: 15
								}, this)),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
									onClick: newPage,
									className: "mt-1 flex h-7 w-full items-center gap-2 rounded-md px-2 text-sm text-muted-foreground hover:bg-sidebar-accent",
									children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Plus, { className: "h-4 w-4" }, void 0, false, {
										fileName: _jsxFileName,
										lineNumber: 974,
										columnNumber: 15
									}, this), "New page"]
								}, void 0, true, {
									fileName: _jsxFileName,
									lineNumber: 970,
									columnNumber: 13
								}, this),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", { className: "my-3 border-t border-sidebar-border" }, void 0, false, {
									fileName: _jsxFileName,
									lineNumber: 978,
									columnNumber: 13
								}, this),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(KnowledgeBaseSidebar, {
									folders: kbState.folders,
									files: kbState.files,
									activeFolderId: kbState.activeFolderId,
									selectedFileId: kbState.selectedFileId,
									expandedFolderIds: kbState.expandedFolderIds,
									sidebarTab: kbState.sidebarTab,
									linkedSourceFileIds,
									onSelectFolder: handleSelectKbFolder,
									onToggleExpandFolder: handleToggleExpandFolder,
									onChangeTab: (tab) => setKbState((prev) => ({
										...prev,
										sidebarTab: tab
									})),
									onOpenFile: handleOpenKbFile,
									onCreateFolder: handleCreateKbFolder,
									onRenameFolder: handleRenameKbFolder,
									onDeleteFolder: handleDeleteKbFolder,
									onMoveFolder: handleMoveKbFolder,
									onUploadFiles: (list, folderId) => void handleUploadKbFiles(list, folderId, false),
									onRenameFile: handleRenameKbFile,
									onMoveFile: handleMoveKbFile,
									onDeleteFile: handleDeleteKbFile,
									onToggleSourceFile: handleToggleKbSource
								}, void 0, false, {
									fileName: _jsxFileName,
									lineNumber: 981,
									columnNumber: 13
								}, this)
							]
						}, void 0, true, {
							fileName: _jsxFileName,
							lineNumber: 946,
							columnNumber: 11
						}, this)
					]
				}, void 0, true, {
					fileName: _jsxFileName,
					lineNumber: 851,
					columnNumber: 9
				}, this),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("main", {
					className: "relative flex min-w-0 flex-1 flex-col",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("header", {
						className: "flex h-11 shrink-0 items-center gap-2 border-b border-border/40 px-3 text-sm",
						children: [
							!open && /* @__PURE__ */ (void 0)("button", {
								onClick: () => setOpen(true),
								className: "rounded p-1 hover:bg-accent",
								"aria-label": "Open sidebar",
								children: /* @__PURE__ */ (void 0)(PanelLeft, { className: "h-4 w-4" }, void 0, false, {
									fileName: _jsxFileName,
									lineNumber: 1014,
									columnNumber: 17
								}, this)
							}, void 0, false, {
								fileName: _jsxFileName,
								lineNumber: 1009,
								columnNumber: 15
							}, this),
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(ChevronLeft, { className: "h-4 w-4 text-muted-foreground" }, void 0, false, {
								fileName: _jsxFileName,
								lineNumber: 1017,
								columnNumber: 13
							}, this),
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(ChevronRight, { className: "h-4 w-4 text-muted-foreground" }, void 0, false, {
								fileName: _jsxFileName,
								lineNumber: 1018,
								columnNumber: 13
							}, this),
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
								className: "truncate font-medium",
								children: centerView === "library" ? `📚 Library · ${activeKbFolder?.name ?? "Knowledge Base"}` : `${page?.icon ?? "📄"} ${page?.title || "Untitled"}`
							}, void 0, false, {
								fileName: _jsxFileName,
								lineNumber: 1019,
								columnNumber: 13
							}, this),
							centerView === "notebook" && /* @__PURE__ */ (void 0)("span", {
								className: "flex items-center gap-1 text-muted-foreground",
								children: [/* @__PURE__ */ (void 0)(Lock, { className: "h-3 w-3" }, void 0, false, {
									fileName: _jsxFileName,
									lineNumber: 1026,
									columnNumber: 17
								}, this), "Private"]
							}, void 0, true, {
								fileName: _jsxFileName,
								lineNumber: 1025,
								columnNumber: 15
							}, this),
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", { className: "flex-1" }, void 0, false, {
								fileName: _jsxFileName,
								lineNumber: 1030,
								columnNumber: 13
							}, this),
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
								type: "button",
								onClick: () => setKbState((prev) => ({
									...prev,
									viewerOpen: !prev.viewerOpen
								})),
								className: `flex items-center gap-1.5 rounded px-2 py-1 text-xs transition-colors ${kbState.viewerOpen ? "bg-primary/20 font-medium text-primary" : "text-muted-foreground hover:bg-accent hover:text-foreground"}`,
								title: "Toggle AXISTRATUM Document Viewer",
								children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(BookOpen, { className: "h-3.5 w-3.5" }, void 0, false, {
									fileName: _jsxFileName,
									lineNumber: 1042,
									columnNumber: 15
								}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
									className: "hidden sm:inline",
									children: kbState.viewerOpen ? "Hide Viewer" : "Document Viewer"
								}, void 0, false, {
									fileName: _jsxFileName,
									lineNumber: 1043,
									columnNumber: 15
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName,
								lineNumber: 1032,
								columnNumber: 13
							}, this),
							centerView === "notebook" && page && /* @__PURE__ */ (void 0)("span", {
								className: "hidden text-muted-foreground sm:inline",
								children: ["Edited ", ago(page.updated)]
							}, void 0, true, {
								fileName: _jsxFileName,
								lineNumber: 1049,
								columnNumber: 15
							}, this),
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
								className: "flex items-center gap-1 rounded px-2 py-1 hover:bg-accent",
								children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Share2, { className: "h-3.5 w-3.5" }, void 0, false, {
									fileName: _jsxFileName,
									lineNumber: 1054,
									columnNumber: 15
								}, this), "Share"]
							}, void 0, true, {
								fileName: _jsxFileName,
								lineNumber: 1053,
								columnNumber: 13
							}, this),
							centerView === "notebook" && page && /* @__PURE__ */ (void 0)("button", {
								onClick: () => updatePage((p) => ({
									...p,
									fav: !p.fav
								})),
								className: "rounded p-1 hover:bg-accent",
								"aria-label": "Favorite",
								children: /* @__PURE__ */ (void 0)(Star, { className: `h-4 w-4 ${page.fav ? "fill-primary text-primary" : ""}` }, void 0, false, {
									fileName: _jsxFileName,
									lineNumber: 1063,
									columnNumber: 17
								}, this)
							}, void 0, false, {
								fileName: _jsxFileName,
								lineNumber: 1058,
								columnNumber: 15
							}, this),
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
								className: "rounded p-1 hover:bg-accent",
								"aria-label": "More",
								children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Ellipsis, { className: "h-4 w-4" }, void 0, false, {
									fileName: _jsxFileName,
									lineNumber: 1067,
									columnNumber: 15
								}, this)
							}, void 0, false, {
								fileName: _jsxFileName,
								lineNumber: 1066,
								columnNumber: 13
							}, this)
						]
					}, void 0, true, {
						fileName: _jsxFileName,
						lineNumber: 1007,
						columnNumber: 11
					}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "flex min-h-0 flex-1 overflow-hidden",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "relative flex min-w-0 flex-1 flex-col overflow-hidden",
							children: [centerView === "library" && /* @__PURE__ */ (void 0)(KnowledgeBaseLibrary, {
								folders: kbState.folders,
								files: kbState.files,
								activeFolderId: kbState.activeFolderId,
								selectedFileId: kbState.selectedFileId,
								recentlyOpenedIds: kbState.recentlyOpenedIds,
								viewMode: kbState.libraryViewMode,
								linkedSourceFileIds,
								onChangeViewMode: (mode) => setKbState((prev) => ({
									...prev,
									libraryViewMode: mode
								})),
								onSelectFolder: handleSelectKbFolder,
								onOpenFile: handleOpenKbFile,
								onCreateFolder: handleCreateKbFolder,
								onRenameFolder: handleRenameKbFolder,
								onDeleteFolder: handleDeleteKbFolder,
								onUploadFiles: (list, folderId) => void handleUploadKbFiles(list, folderId, false),
								onMoveFile: handleMoveKbFile,
								onRenameFile: handleRenameKbFile,
								onDeleteFile: handleDeleteKbFile,
								onUpdateFileTags: handleUpdateKbFileTags,
								onToggleSourceFile: handleToggleKbSource
							}, void 0, false, {
								fileName: _jsxFileName,
								lineNumber: 1075,
								columnNumber: 17
							}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
								className: centerView === "notebook" ? "flex min-h-0 flex-1 flex-col overflow-hidden" : "hidden",
								children: [
									page && /* @__PURE__ */ (void 0)("div", {
										className: "shrink-0 px-8 pt-6 pb-2 sm:px-10",
										children: /* @__PURE__ */ (void 0)("div", {
											className: "flex items-center gap-3",
											children: [/* @__PURE__ */ (void 0)("button", {
												onClick: () => {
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
														"🏀"
													];
													updatePage((p) => ({
														...p,
														icon: emojis[(emojis.indexOf(p.icon) + 1) % emojis.length] ?? "📄"
													}));
												},
												className: "rounded p-1 text-4xl leading-none hover:bg-accent",
												"aria-label": "Change icon",
												children: page.icon
											}, void 0, false, {
												fileName: _jsxFileName,
												lineNumber: 1113,
												columnNumber: 23
											}, this), /* @__PURE__ */ (void 0)("div", {
												contentEditable: true,
												suppressContentEditableWarning: true,
												"data-placeholder": "Untitled",
												className: "min-w-0 flex-1 text-3xl font-bold outline-none",
												onInput: (e) => {
													const title = e.currentTarget.textContent ?? "";
													updatePage((p) => ({
														...p,
														title
													}));
												},
												ref: (el) => {
													if (el && el.textContent !== page.title && document.activeElement !== el) el.textContent = page.title;
												}
											}, void 0, false, {
												fileName: _jsxFileName,
												lineNumber: 1137,
												columnNumber: 23
											}, this)]
										}, void 0, true, {
											fileName: _jsxFileName,
											lineNumber: 1112,
											columnNumber: 21
										}, this)
									}, void 0, false, {
										fileName: _jsxFileName,
										lineNumber: 1111,
										columnNumber: 19
									}, this),
									/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
										className: "flex-1 overflow-hidden pb-16",
										children: page && /* @__PURE__ */ (void 0)(MultiColumnWorkspace, {
											columns,
											onChange: commitColumns,
											onAddColumn: addColumn,
											onDeleteColumn: deleteColumn,
											onDuplicateColumn: duplicateColumn,
											onToggleLockColumn: toggleLockColumn,
											onEqualizeWidths: equalizeWidths,
											kbImageFileIds
										}, void 0, false, {
											fileName: _jsxFileName,
											lineNumber: 1162,
											columnNumber: 21
										}, this)
									}, void 0, false, {
										fileName: _jsxFileName,
										lineNumber: 1160,
										columnNumber: 17
									}, this),
									/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(FloatingToolbar, {
										blockCount: totalBlocks,
										columnCount: columns.length,
										bayOpen,
										onToggleBay: () => setBayOpen((v) => !v),
										onAddColumn: addColumn,
										onEqualizeWidths: equalizeWidths,
										canUndo: pageHistory.past.length > 0,
										canRedo: pageHistory.future.length > 0,
										onUndo: undo,
										onRedo: redo,
										aiOpen,
										onToggleAi: () => setAiOpen((v) => !v),
										viewerOpen: kbState.viewerOpen,
										onToggleViewer: () => setKbState((prev) => ({
											...prev,
											viewerOpen: !prev.viewerOpen
										}))
									}, void 0, false, {
										fileName: _jsxFileName,
										lineNumber: 1175,
										columnNumber: 17
									}, this)
								]
							}, void 0, true, {
								fileName: _jsxFileName,
								lineNumber: 1103,
								columnNumber: 15
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName,
							lineNumber: 1073,
							columnNumber: 13
						}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(DocumentViewerPanel, {
							open: kbState.viewerOpen,
							width: kbState.viewerWidth,
							maximized: kbState.viewerMaximized,
							files: kbState.files,
							openFileIds: kbState.openFileIds,
							activeFileId: kbState.activeViewerFileId,
							onResizeWidth: (nextW) => setKbState((prev) => ({
								...prev,
								viewerWidth: nextW
							})),
							onToggleMaximize: () => setKbState((prev) => ({
								...prev,
								viewerMaximized: !prev.viewerMaximized
							})),
							onCloseViewer: () => setKbState((prev) => ({
								...prev,
								viewerOpen: false,
								viewerMaximized: false
							})),
							onSelectOpenFile: (fileId) => setKbState((prev) => ({
								...prev,
								activeViewerFileId: fileId,
								selectedFileId: fileId
							})),
							onCloseOpenFile: handleCloseOpenViewerFile,
							onUploadFiles: (list) => void handleUploadKbFiles(list, kbState.activeFolderId || "kb-root", true),
							onCreateTextNote: handleCreateKbTextNote,
							onSaveTextEdits: handleSaveKbTextEdits,
							onChangePdfPage: handleChangeKbPdfPage
						}, void 0, false, {
							fileName: _jsxFileName,
							lineNumber: 1197,
							columnNumber: 13
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName,
						lineNumber: 1072,
						columnNumber: 11
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName,
					lineNumber: 1006,
					columnNumber: 9
				}, this),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(ComponentBay, {
					open: bayOpen,
					width: bayWidth,
					onResizeWidth: setBayWidth,
					onClose: () => setBayOpen(false),
					onInsert: appendComponentToActivePage,
					sources,
					onChangeSources: updateSources,
					onAddNote: handleAddNoteSource,
					onPreviewSource: setPreviewSource,
					artifacts,
					onChangeArtifacts: updateArtifacts,
					columns,
					onInsertArtifact: handleAiInsertBlock,
					kbFiles: kbState.files,
					onToggleKbSource: handleToggleKbSource,
					onOpenInViewer: handleOpenKbFile
				}, void 0, false, {
					fileName: _jsxFileName,
					lineNumber: 1233,
					columnNumber: 9
				}, this),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(AIAssistantPanel, {
					open: aiOpen,
					onClose: () => setAiOpen(false),
					pageTitle: page?.title || "Untitled",
					columns,
					sources,
					kbFiles: kbState.files,
					onInsertBlock: handleAiInsertBlock,
					onNewColumn: handleAiNewColumn
				}, void 0, false, {
					fileName: _jsxFileName,
					lineNumber: 1252,
					columnNumber: 9
				}, this),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(SourcePreviewModal, {
					source: previewSource,
					onClose: () => setPreviewSource(null),
					columns,
					onInsertToColumn: handleAiInsertBlock,
					kbFiles: kbState.files,
					onOpenInViewer: handleOpenKbFile
				}, void 0, false, {
					fileName: _jsxFileName,
					lineNumber: 1263,
					columnNumber: 9
				}, this)
			]
		}, void 0, true, {
			fileName: _jsxFileName,
			lineNumber: 843,
			columnNumber: 7
		}, this)
	}, void 0, false, {
		fileName: _jsxFileName,
		lineNumber: 838,
		columnNumber: 5
	}, this);
}
var SplitComponent = Workspace;
//#endregion
export { putKbBinary as a, SplitComponent as component, getKbBinary as i, buildMinimalPdfBlob as n, deleteKbBinary as r, buildMinimalDocxBlob as t };
