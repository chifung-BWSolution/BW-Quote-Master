import { useState, useRef } from "react";
import { createClient } from "@supabase/supabase-js";
import { motion, AnimatePresence } from "framer-motion";
import {
  Upload,
  FileText,
  CheckCircle2,
  Loader2,
  Edit3,
  Check,
  X,
  Trash2,
  Search,
  Filter,
  ChevronDown,
  ChevronRight,
  Tag,
  Save,
  RotateCcw,
  FileUp,
  Users,
  Plus,
} from "lucide-react";
import { WORK_CATEGORIES, PRICE_DATABASE, SUPPLIER_QUOTES } from "@/data/mockData";
import { cn } from "@/lib/utils";
import { getSuppliers } from "@/lib/settingsStorage";

// ─── Types ──────────────────────────────────────────────────────────────
type ParseStatus = "idle" | "uploading" | "parsing" | "review" | "done";

interface ParsedQuoteItem {
  id: string;
  originalName: string;
  name: string;
  nameEn: string;
  unit: string;
  price: number;
  quantity: number;
  categoryId: string;
  matchedDbId: string | null;
  matchConfidence: "high" | "medium" | "low" | "manual";
  tier: "low" | "mid" | "high" | "unknown";
  isEditing: boolean;
  confirmed: boolean;
}

// ─── Constants ──────────────────────────────────────────────────────────
const TIER_BADGE = {
  low: { label: "低價", color: "#00C2A8", bg: "rgba(0,194,168,0.12)", border: "rgba(0,194,168,0.3)" },
  mid: { label: "中價", color: "#d48a00", bg: "rgba(245,166,35,0.12)", border: "rgba(245,166,35,0.3)" },
  high: { label: "高價", color: "#FF5C5C", bg: "rgba(255,92,92,0.12)", border: "rgba(255,92,92,0.3)" },
  unknown: { label: "未知", color: "#8a96aa", bg: "rgba(138,150,170,0.1)", border: "rgba(138,150,170,0.3)" },
};

const CONFIDENCE_BADGE = {
  high: { label: "高匹配", color: "#00C2A8", bg: "rgba(0,194,168,0.1)" },
  medium: { label: "中匹配", color: "#d48a00", bg: "rgba(245,166,35,0.1)" },
  low: { label: "低匹配", color: "#FF5C5C", bg: "rgba(255,92,92,0.1)" },
  manual: { label: "手動", color: "#6C63FF", bg: "rgba(108,99,255,0.1)" },
};

// Supabase client
const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

function calculateTier(price: number, matchedDbId: string | null): "low" | "mid" | "high" | "unknown" {
  if (!matchedDbId) return "unknown";
  const dbItem = PRICE_DATABASE.find((d) => d.id === matchedDbId);
  if (!dbItem) return "unknown";
  const range = dbItem.highPrice - dbItem.lowPrice;
  if (range === 0) return "mid";
  const lowThreshold = dbItem.lowPrice + range * 0.33;
  const highThreshold = dbItem.lowPrice + range * 0.66;
  if (price <= lowThreshold) return "low";
  if (price >= highThreshold) return "high";
  return "mid";
}

export default function QuoteAnalysis() {
  const [parseStatus, setParseStatus] = useState<ParseStatus>("idle");
  const [isDragOver, setIsDragOver] = useState(false);
  const [fileName, setFileName] = useState("");
  const [parsedItems, setParsedItems] = useState<ParsedQuoteItem[]>([]);
  const [supplierName, setSupplierName] = useState("");
  const [selectedSupplierId, setSelectedSupplierId] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterTier, setFilterTier] = useState("all");
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());
  const [showExistingQuotes, setShowExistingQuotes] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);
  const [rawTextLength, setRawTextLength] = useState(0);
  const [rawText, setRawText] = useState<string>("");
  const [showRawText, setShowRawText] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const suppliers = getSuppliers();

  // ─── Handlers ────────────────────────────────────────────────────────
  const processFile = async (file: File) => {
    setFileName(file.name);
    setParseError(null);
    if (!supplierName) setSupplierName(file.name.replace(/\.(pdf|xlsx|csv)$/i, "").replace(/_/g, " "));
    setParseStatus("uploading");

    try {
      await new Promise(r => setTimeout(r, 600));
      setParseStatus("parsing");

      const formData = new FormData();
      formData.append("file", file);

      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
      const fnUrl = `${supabaseUrl}/functions/v1/supabase-functions-parse-quote-pdf`;

      const response = await fetch(fnUrl, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${supabaseKey}`,
          apikey: supabaseKey,
        },
        body: formData,
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`HTTP ${response.status}: ${errText}`);
      }

      const data = await response.json();
      if (!data?.success) throw new Error(data?.error || "解析失敗");

      setRawTextLength(data.rawTextLength || 0);
      setRawText(data.rawText || data.rawTextSample || "");
      setShowRawText(true);

      if (data.items && data.items.length > 0) {
        const items: ParsedQuoteItem[] = data.items.map((item: Omit<ParsedQuoteItem, "tier">) => ({
          ...item,
          tier: calculateTier(item.price, item.matchedDbId),
        }));
        setParsedItems(items);
        setExpandedCategories(new Set(WORK_CATEGORIES.map((c) => c.id)));
        setParseStatus("review");
      } else {
        setRawText(data.rawText || data.rawTextSample || "");
        setShowRawText(true);
        setParseError(`未能從文件中識別到報價行目。已提取 ${data.rawTextLength || 0} 個字符。請查看下方原始提取文字確認内容。`);
        setParseStatus("idle");
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "未知錯誤";
      setParseError(`解析失敗：${message}`);
      setParseStatus("idle");
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) processFile(files[0]);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) processFile(files[0]);
  };

  const handleReset = () => {
    setParseStatus("idle");
    setParsedItems([]);
    setFileName("");
    setSupplierName("");
    setSelectedSupplierId("");
    setSearchTerm("");
    setFilterCategory("all");
    setFilterTier("all");
    setParseError(null);
    setRawTextLength(0);
    setRawText("");
    setShowRawText(false);
  };

  const handleUpdateItem = (id: string, updates: Partial<ParsedQuoteItem>) => {
    setParsedItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const updated = { ...item, ...updates };
        if (updates.price !== undefined || updates.matchedDbId !== undefined) {
          updated.tier = calculateTier(
            updates.price ?? item.price,
            updates.matchedDbId !== undefined ? updates.matchedDbId : item.matchedDbId
          );
        }
        return updated;
      })
    );
  };

  const handleConfirmItem = (id: string) => {
    handleUpdateItem(id, { confirmed: true, isEditing: false });
  };

  const handleConfirmAll = () => {
    setParsedItems((prev) => prev.map((item) => ({ ...item, confirmed: true, isEditing: false })));
    setParseStatus("done");
  };

  const handleDeleteItem = (id: string) => {
    setParsedItems((prev) => prev.filter((item) => item.id !== id));
  };

  const toggleCategory = (catId: string) => {
    setExpandedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(catId)) next.delete(catId);
      else next.add(catId);
      return next;
    });
  };

  // ─── Filtered and grouped data ────────────────────────────────────────
  const filteredItems = parsedItems.filter((item) => {
    if (searchTerm && !item.name.includes(searchTerm) && !item.nameEn.toLowerCase().includes(searchTerm.toLowerCase()) && !item.originalName.includes(searchTerm)) return false;
    if (filterCategory !== "all" && item.categoryId !== filterCategory) return false;
    if (filterTier !== "all" && item.tier !== filterTier) return false;
    return true;
  });

  const groupedByCategory = WORK_CATEGORIES.map((cat) => ({
    ...cat,
    items: filteredItems.filter((item) => item.categoryId === cat.id),
  })).filter((g) => g.items.length > 0);

  const stats = {
    total: parsedItems.length,
    confirmed: parsedItems.filter((i) => i.confirmed).length,
    low: parsedItems.filter((i) => i.tier === "low").length,
    mid: parsedItems.filter((i) => i.tier === "mid").length,
    high: parsedItems.filter((i) => i.tier === "high").length,
    unknown: parsedItems.filter((i) => i.tier === "unknown").length,
    totalValue: parsedItems.reduce((sum, i) => sum + i.price * i.quantity, 0),
  };

  // ─── Render ────────────────────────────────────────────────────────
  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-[#F0F3F8]">
      {/* ──── Header Area ──── */}
      <div className="flex gap-4 p-6 border-b border-[#dde3ed] bg-white flex-shrink-0">
        {/* Upload Drop Zone */}
        <div
          className={cn(
            "flex-shrink-0 w-72 border-2 border-dashed rounded-xl flex flex-col items-center justify-center gap-3 p-5 cursor-pointer transition-all relative overflow-hidden",
            isDragOver
              ? "border-[#00C2A8] bg-[#00C2A8]/8"
              : parseStatus !== "idle"
              ? "border-[#00C2A8]/50 bg-[#00C2A8]/5"
              : "border-[#c0c8d8] hover:border-[#00C2A8]/60 bg-[#f8fafc]"
          )}
          onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={handleDrop}
          onClick={() => (parseStatus === "idle" || parseStatus === "review") && fileRef.current?.click()}
        >
          <input
            ref={fileRef}
            type="file"
            accept=".pdf,.xlsx,.xls,.csv,.png,.jpg,.jpeg,.webp"
            className="hidden"
            onChange={handleFileChange}
          />

          {parseStatus === "idle" && (
            <>
              <div className="w-12 h-12 rounded-full border-2 border-dashed border-[#c0c8d8] flex items-center justify-center">
                <Upload size={22} className="text-[#8a96aa]" />
              </div>
              <div className="text-center">
                <div className="text-sm font-semibold text-[#1a2035]">拖放供應商報價 PDF</div>
                <div className="text-xs text-[#8a96aa] mt-1">或點擊選擇文件</div>
              </div>
              <div className="text-xs text-[#b0b8c8] font-mono">PDF / Excel / CSV / 圖片</div>
            </>
          )}

          {parseStatus === "uploading" && (
            <>
              <Loader2 size={26} className="text-[#F5A623] animate-spin" />
              <div className="text-sm text-[#d48a00] font-medium">上載中...</div>
              <div className="text-xs text-[#8a96aa] font-mono truncate max-w-full">{fileName}</div>
            </>
          )}

          {parseStatus === "parsing" && (
            <>
              <Loader2 size={26} className="text-[#00C2A8] animate-spin" />
              <div className="text-sm text-[#00C2A8] font-medium">Claude OCR 解析中...</div>
              <div className="text-xs text-[#8a96aa]">Claude Sonnet 正在識別文字内容</div>
            </>
          )}

          {(parseStatus === "review" || parseStatus === "done") && (
            <>
              <CheckCircle2 size={26} className="text-[#00C2A8]" />
              <div className="text-sm font-semibold text-[#00C2A8]">
                {parseStatus === "done" ? "已確認完成" : "解析完成 — 待審核"}
              </div>
              <div className="text-xs text-[#5a6785] text-center font-mono">
                {stats.total} 個項目 · ${stats.totalValue.toLocaleString()}
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); handleReset(); }}
                className="flex items-center gap-1 text-xs text-[#8a96aa] hover:text-[#FF5C5C] transition-colors mt-1"
              >
                <RotateCcw size={11} /> 重置
              </button>
            </>
          )}
        </div>

        {/* Stats & Supplier Info */}
        {parseStatus !== "idle" && parsedItems.length > 0 ? (
          <div className="flex-1 flex flex-col gap-3">
            {/* Supplier header */}
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-[#1a2035]" style={{ fontFamily: "Syne, sans-serif" }}>
                  供應商報價分析
                </h3>
                <div className="flex items-center gap-2 mt-1 flex-wrap">
                  <FileText size={13} className="text-[#00C2A8]" />
                  <span className="text-sm text-[#5a6785]">{fileName}</span>
                  <span className="text-xs text-[#8a96aa]">·</span>
                  {/* Supplier dropdown */}
                  <select
                    value={selectedSupplierId}
                    onChange={(e) => {
                      setSelectedSupplierId(e.target.value);
                      const s = suppliers.find((s) => s.id === e.target.value);
                      if (s) setSupplierName(s.nameCn);
                    }}
                    className="text-sm bg-[#f8fafc] border border-[#dde3ed] rounded-lg px-2 py-1 text-[#1a2035] focus:outline-none focus:border-[#00C2A8] transition-colors"
                  >
                    <option value="">— 選擇供應商 —</option>
                    {suppliers.map((s) => (
                      <option key={s.id} value={s.id}>{s.nameCn}</option>
                    ))}
                  </select>
                  <span className="text-xs text-[#8a96aa]">或</span>
                  <input
                    value={supplierName}
                    onChange={(e) => { setSupplierName(e.target.value); setSelectedSupplierId(""); }}
                    className="text-sm font-medium text-[#1a2035] bg-transparent border-b border-dashed border-[#c0c8d8] focus:border-[#00C2A8] focus:outline-none px-1 py-0.5 w-40"
                    placeholder="手動輸入名稱"
                  />
                </div>
              </div>
              <div className="flex items-center gap-2">
                {parseStatus === "review" && (
                  <button
                    onClick={handleConfirmAll}
                    className="flex items-center gap-2 px-4 py-2 bg-[#00C2A8] text-white rounded-lg text-sm font-semibold hover:bg-[#00a992] transition-all"
                  >
                    <Save size={14} />
                    確認全部並儲存
                  </button>
                )}
                <button
                  onClick={() => setShowExistingQuotes(!showExistingQuotes)}
                  className="flex items-center gap-2 px-3 py-2 border border-[#dde3ed] rounded-lg text-sm text-[#5a6785] hover:border-[#00C2A8]/40 hover:text-[#00C2A8] transition-all bg-white"
                >
                  <FileUp size={13} />
                  已有報價 ({SUPPLIER_QUOTES.length})
                </button>
              </div>
            </div>

            {/* Tier stat cards */}
            <div className="grid grid-cols-5 gap-3">
              <div className="bg-[#f8fafc] rounded-xl p-3 border border-[#dde3ed]">
                <div className="text-xs text-[#8a96aa]">總項目</div>
                <div className="text-xl font-bold font-mono text-[#1a2035]">{stats.total}</div>
                <div className="text-xs text-[#00C2A8] font-mono">{stats.confirmed} 已確認</div>
              </div>
              <div className="bg-[#f8fafc] rounded-xl p-3 border border-[#dde3ed]">
                <div className="flex items-center gap-1 text-xs" style={{ color: TIER_BADGE.low.color }}>
                  <Tag size={10} /> 低價
                </div>
                <div className="text-xl font-bold font-mono" style={{ color: TIER_BADGE.low.color }}>{stats.low}</div>
                <div className="text-xs text-[#8a96aa]">項目</div>
              </div>
              <div className="bg-[#f8fafc] rounded-xl p-3 border border-[#dde3ed]">
                <div className="flex items-center gap-1 text-xs" style={{ color: TIER_BADGE.mid.color }}>
                  <Tag size={10} /> 中價
                </div>
                <div className="text-xl font-bold font-mono" style={{ color: TIER_BADGE.mid.color }}>{stats.mid}</div>
                <div className="text-xs text-[#8a96aa]">項目</div>
              </div>
              <div className="bg-[#f8fafc] rounded-xl p-3 border border-[#dde3ed]">
                <div className="flex items-center gap-1 text-xs" style={{ color: TIER_BADGE.high.color }}>
                  <Tag size={10} /> 高價
                </div>
                <div className="text-xl font-bold font-mono" style={{ color: TIER_BADGE.high.color }}>{stats.high}</div>
                <div className="text-xs text-[#8a96aa]">項目</div>
              </div>
              <div className="bg-[#f8fafc] rounded-xl p-3 border border-[#dde3ed]">
                <div className="text-xs text-[#8a96aa]">報價總額</div>
                <div className="text-lg font-bold font-mono text-[#1a2035]">${stats.totalValue.toLocaleString()}</div>
                <div className="text-xs text-[#8a96aa]">HKD</div>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col justify-center">
            <h3 className="text-base font-bold text-[#1a2035] mb-2" style={{ fontFamily: "Syne, sans-serif" }}>
              供應商報價分析
            </h3>
            <p className="text-sm text-[#8a96aa] mb-4">
              上載供應商報價 PDF，系統將自動識別項目、匹配工程分類，並分析價格的高中低水平。
            </p>
            {/* Supplier pre-select */}
            <div className="flex items-center gap-3 mb-4">
              <Users size={14} className="text-[#8a96aa]" />
              <select
                value={selectedSupplierId}
                onChange={(e) => {
                  setSelectedSupplierId(e.target.value);
                  const s = suppliers.find((s) => s.id === e.target.value);
                  if (s) setSupplierName(s.nameCn);
                }}
                className="text-sm bg-[#f8fafc] border border-[#dde3ed] rounded-lg px-3 py-1.5 text-[#1a2035] focus:outline-none focus:border-[#00C2A8] transition-colors min-w-[200px]"
              >
                <option value="">— 先選擇供應商（選填）—</option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>{s.nameCn}</option>
                ))}
              </select>
              {selectedSupplierId && (
                <span className="text-xs text-[#00C2A8] font-medium">✓ {supplierName}</span>
              )}
            </div>
            <div className="flex items-center gap-4">
              {Object.entries(TIER_BADGE).filter(([k]) => k !== "unknown").map(([key, val]) => (
                <span
                  key={key}
                  className="text-xs px-3 py-1.5 rounded-full font-mono border"
                  style={{ color: val.color, background: val.bg, borderColor: val.border }}
                >
                  {val.label}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Existing quotes dropdown */}
      <AnimatePresence>
        {showExistingQuotes && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-b border-[#dde3ed] bg-white"
          >
            <div className="p-4 grid grid-cols-3 gap-3">
              {SUPPLIER_QUOTES.map((q) => {
                const statusColors = {
                  confirmed: { text: "#00C2A8", bg: "rgba(0,194,168,0.1)", label: "已確認" },
                  pending: { text: "#d48a00", bg: "rgba(245,166,35,0.1)", label: "待確認" },
                  review: { text: "#FF5C5C", bg: "rgba(255,92,92,0.1)", label: "需審查" },
                };
                const st = statusColors[q.status];
                return (
                  <div key={q.id} className="p-3 rounded-xl border border-[#dde3ed] bg-[#f8fafc]">
                    <div className="flex items-start justify-between mb-2">
                      <FileText size={14} className="text-[#00C2A8]" />
                      <span className="text-xs px-2 py-0.5 rounded-full font-mono" style={{ color: st.text, background: st.bg }}>
                        {st.label}
                      </span>
                    </div>
                    <div className="text-sm font-semibold text-[#1a2035] mb-1">{q.supplier}</div>
                    <div className="text-xs text-[#8a96aa] font-mono">{q.uploadDate} · {q.items.length} 個項目</div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ──── Raw Extracted Text Panel ──── */}
      <AnimatePresence>
        {showRawText && rawText && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden border-b border-[#dde3ed] bg-[#0F1117] flex-shrink-0"
          >
            <div className="px-6 py-3 flex items-center justify-between border-b border-[#ffffff10]">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-[#00C2A8] animate-pulse" />
                <span className="text-xs font-mono text-[#00C2A8] font-semibold tracking-wider uppercase">
                  Claude OCR 提取文字
                </span>
                <span className="text-xs font-mono text-[#ffffff30] ml-2">
                  {rawTextLength.toLocaleString()} 字符
                </span>
              </div>
              <button
                onClick={() => setShowRawText(false)}
                className="text-xs text-[#ffffff40] hover:text-[#ffffff80] transition-colors flex items-center gap-1"
              >
                <X size={12} /> 收起
              </button>
            </div>
            <div className="px-6 py-4 max-h-64 overflow-y-auto">
              <pre className="text-xs font-mono text-[#a0aec0] leading-relaxed whitespace-pre-wrap break-words">
                {rawText}
              </pre>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toggle raw text button when hidden */}
      {!showRawText && rawText && (
        <div className="flex-shrink-0 px-6 py-2 bg-[#0F1117] border-b border-[#ffffff10]">
          <button
            onClick={() => setShowRawText(true)}
            className="flex items-center gap-2 text-xs text-[#00C2A8]/60 hover:text-[#00C2A8] transition-colors font-mono"
          >
            <ChevronRight size={12} /> 顯示 Claude 提取的原始文字 ({rawTextLength.toLocaleString()} 字符)
          </button>
        </div>
      )}

      {/* ──── Main Content: Parsed Items ──── */}
      {parsedItems.length > 0 && (
        <div className="flex-1 overflow-auto">
          {/* Filter bar */}
          <div className="sticky top-0 z-10 bg-[#F0F3F8] px-6 py-3 flex items-center gap-3 border-b border-[#dde3ed]">
            <div className="flex items-center gap-2 bg-white border border-[#dde3ed] rounded-lg px-3 py-2 flex-1 max-w-sm">
              <Search size={14} className="text-[#8a96aa]" />
              <input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="搜索項目名稱..."
                className="text-sm text-[#1a2035] bg-transparent focus:outline-none flex-1 placeholder:text-[#b0b8c8]"
              />
            </div>

            <div className="flex items-center gap-2">
              <Filter size={13} className="text-[#8a96aa]" />
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="text-sm bg-white border border-[#dde3ed] rounded-lg px-3 py-2 text-[#2a3448] focus:outline-none focus:border-[#00C2A8] font-mono appearance-none pr-8"
              >
                <option value="all">全部分類</option>
                {WORK_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              <select
                value={filterTier}
                onChange={(e) => setFilterTier(e.target.value)}
                className="text-sm bg-white border border-[#dde3ed] rounded-lg px-3 py-2 text-[#2a3448] focus:outline-none focus:border-[#00C2A8] font-mono appearance-none pr-8"
              >
                <option value="all">全部價位</option>
                <option value="low">低價</option>
                <option value="mid">中價</option>
                <option value="high">高價</option>
                <option value="unknown">未知</option>
              </select>
            </div>

            <div className="ml-auto text-sm text-[#8a96aa] font-mono">
              顯示 {filteredItems.length} / {parsedItems.length} 項
            </div>
          </div>

          {/* Category accordion with items */}
          <div className="p-6 space-y-4">
            {groupedByCategory.map((group) => (
              <motion.div
                key={group.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white border border-[#dde3ed] rounded-xl overflow-hidden shadow-sm"
              >
                {/* Category header */}
                <button
                  onClick={() => toggleCategory(group.id)}
                  className="w-full flex items-center justify-between px-5 py-3.5 hover:bg-[#f8fafc] transition-colors"
                >
                  <div className="flex items-center gap-3">
                    {expandedCategories.has(group.id) ? (
                      <ChevronDown size={16} className="text-[#00C2A8]" />
                    ) : (
                      <ChevronRight size={16} className="text-[#8a96aa]" />
                    )}
                    <span className="text-sm font-bold text-[#1a2035]" style={{ fontFamily: "Syne, sans-serif" }}>
                      {group.name}
                    </span>
                    <span className="text-xs text-[#8a96aa]">{group.nameEn}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono text-[#5a6785] bg-[#f0f3f8] px-2.5 py-1 rounded-full border border-[#dde3ed]">
                      {group.items.length} 項
                    </span>
                    {(["low", "mid", "high"] as const).map((tier) => {
                      const count = group.items.filter((i) => i.tier === tier).length;
                      if (count === 0) return null;
                      return (
                        <span
                          key={tier}
                          className="text-xs font-mono px-2 py-0.5 rounded-full"
                          style={{ color: TIER_BADGE[tier].color, background: TIER_BADGE[tier].bg }}
                        >
                          {TIER_BADGE[tier].label} {count}
                        </span>
                      );
                    })}
                  </div>
                </button>

                {/* Items table */}
                <AnimatePresence>
                  {expandedCategories.has(group.id) && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <table className="w-full">
                        <thead>
                          <tr className="bg-[#f8fafc] border-t border-b border-[#dde3ed]">
                            <th className="text-left text-xs text-[#8a96aa] font-mono px-5 py-2.5 w-8"></th>
                            <th className="text-left text-xs text-[#8a96aa] font-mono px-3 py-2.5">原始名稱</th>
                            <th className="text-left text-xs text-[#8a96aa] font-mono px-3 py-2.5">配對項目</th>
                            <th className="text-center text-xs text-[#8a96aa] font-mono px-3 py-2.5">匹配度</th>
                            <th className="text-left text-xs text-[#8a96aa] font-mono px-3 py-2.5">單位</th>
                            <th className="text-right text-xs text-[#8a96aa] font-mono px-3 py-2.5">數量</th>
                            <th className="text-right text-xs text-[#8a96aa] font-mono px-3 py-2.5">報價單價</th>
                            <th className="text-right text-xs text-[#8a96aa] font-mono px-3 py-2.5">資料庫範圍</th>
                            <th className="text-center text-xs text-[#8a96aa] font-mono px-3 py-2.5">價位</th>
                            <th className="text-right text-xs text-[#8a96aa] font-mono px-3 py-2.5">小計</th>
                            <th className="text-center text-xs text-[#8a96aa] font-mono px-4 py-2.5">操作</th>
                          </tr>
                        </thead>
                        <tbody>
                          {group.items.map((item, idx) => (
                            <ItemRow
                              key={item.id}
                              item={item}
                              idx={idx}
                              onUpdate={handleUpdateItem}
                              onConfirm={handleConfirmItem}
                              onDelete={handleDeleteItem}
                            />
                          ))}
                        </tbody>
                      </table>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}

            {filteredItems.length === 0 && (
              <div className="text-center py-12 text-[#8a96aa]">
                <Search size={32} className="mx-auto mb-3 opacity-40" />
                <div className="text-sm">沒有找到匹配的項目</div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Idle state */}
      {parsedItems.length === 0 && parseStatus === "idle" && (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center max-w-md">
            {parseError ? (
              <>
                <div className="w-16 h-16 rounded-2xl bg-[#FF5C5C]/10 flex items-center justify-center mx-auto mb-4">
                  <X size={28} className="text-[#FF5C5C]" />
                </div>
                <h3 className="text-lg font-bold text-[#1a2035] mb-2" style={{ fontFamily: "Syne, sans-serif" }}>
                  解析失敗
                </h3>
                <p className="text-sm text-[#FF5C5C] leading-relaxed mb-4 bg-[#FF5C5C]/5 border border-[#FF5C5C]/20 rounded-xl p-4">
                  {parseError}
                </p>
                <button
                  onClick={() => { setParseError(null); fileRef.current?.click(); }}
                  className="flex items-center gap-2 px-4 py-2 bg-[#00C2A8] text-white rounded-lg text-sm font-semibold hover:bg-[#00a992] transition-all mx-auto"
                >
                  <RotateCcw size={14} /> 重新上載
                </button>
              </>
            ) : (
              <>
                <div className="w-16 h-16 rounded-2xl bg-[#00C2A8]/10 flex items-center justify-center mx-auto mb-4">
                  <FileText size={28} className="text-[#00C2A8]" />
                </div>
                <h3 className="text-lg font-bold text-[#1a2035] mb-2" style={{ fontFamily: "Syne, sans-serif" }}>
                  上載報價單開始分析
                </h3>
                <p className="text-sm text-[#8a96aa] leading-relaxed">
                  系統使用 <span className="text-[#00C2A8] font-semibold">Claude Sonnet</span> OCR 讀取報價單中的全部文字内容，自動識別項目名稱、單位、單價，配對至 13 個標準工程分類，
                  並根據單價資料庫判斷每個項目屬於低價、中價或高價水平。
                </p>
                <p className="text-xs text-[#b0b8c8] mt-3">
                  支援：PDF（文字版 / 掃描版）、圖片（PNG / JPG）、Excel、CSV
                </p>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Item Row Component ─────────────────────────────────────────────────
function ItemRow({
  item,
  idx,
  onUpdate,
  onConfirm,
  onDelete,
}: {
  item: ParsedQuoteItem;
  idx: number;
  onUpdate: (id: string, updates: Partial<ParsedQuoteItem>) => void;
  onConfirm: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(item.name);
  const [editUnit, setEditUnit] = useState(item.unit);
  const [editPrice, setEditPrice] = useState(String(item.price));
  const [editQty, setEditQty] = useState(String(item.quantity));
  const [editCategory, setEditCategory] = useState(item.categoryId);

  const dbItem = item.matchedDbId ? PRICE_DATABASE.find((d) => d.id === item.matchedDbId) : null;
  const tierStyle = TIER_BADGE[item.tier];
  const confStyle = CONFIDENCE_BADGE[item.matchConfidence];

  const handleStartEdit = () => {
    setIsEditing(true);
    setEditName(item.name);
    setEditUnit(item.unit);
    setEditPrice(String(item.price));
    setEditQty(String(item.quantity));
    setEditCategory(item.categoryId);
  };

  const handleSaveEdit = () => {
    onUpdate(item.id, {
      name: editName,
      unit: editUnit,
      price: parseFloat(editPrice) || item.price,
      quantity: parseFloat(editQty) || item.quantity,
      categoryId: editCategory,
      matchConfidence: "manual",
    });
    setIsEditing(false);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
  };

  const subtotal = item.price * item.quantity;

  return (
    <motion.tr
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: idx * 0.03 }}
      className={cn(
        "border-b border-[#dde3ed]/60 transition-colors",
        item.confirmed ? "bg-[#00C2A8]/5" : "hover:bg-[#f8fafc]",
        isEditing && "bg-[#f0f3ff]"
      )}
    >
      {/* Confirmed indicator */}
      <td className="px-5 py-3">
        {item.confirmed ? (
          <CheckCircle2 size={14} className="text-[#00C2A8]" />
        ) : (
          <div className="w-3.5 h-3.5 rounded-full border-2 border-[#c0c8d8]" />
        )}
      </td>

      {/* Original name */}
      <td className="px-3 py-3">
        <div className="text-xs text-[#8a96aa] font-mono truncate max-w-[160px]" title={item.originalName}>
          {item.originalName}
        </div>
      </td>

      {/* Matched name (editable) */}
      <td className="px-3 py-3">
        {isEditing ? (
          <div className="space-y-1">
            <input
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="w-full text-sm bg-white border border-[#00C2A8]/40 rounded-lg px-2 py-1 text-[#1a2035] focus:outline-none focus:ring-1 focus:ring-[#00C2A8]"
            />
            <select
              value={editCategory}
              onChange={(e) => setEditCategory(e.target.value)}
              className="w-full text-xs bg-white border border-[#dde3ed] rounded-lg px-2 py-1 text-[#5a6785] focus:outline-none"
            >
              {WORK_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
        ) : (
          <div>
            <div className="text-sm text-[#1a2035] font-medium">{item.name}</div>
            <div className="text-xs text-[#8a96aa]">{item.nameEn}</div>
          </div>
        )}
      </td>

      {/* Match confidence */}
      <td className="px-3 py-3 text-center">
        <span
          className="text-xs px-2 py-0.5 rounded-full font-mono inline-block"
          style={{ color: confStyle.color, background: confStyle.bg }}
        >
          {confStyle.label}
        </span>
      </td>

      {/* Unit (editable) */}
      <td className="px-3 py-3">
        {isEditing ? (
          <input
            value={editUnit}
            onChange={(e) => setEditUnit(e.target.value)}
            className="w-20 text-sm font-mono bg-white border border-[#dde3ed] rounded-lg px-2 py-1 text-[#1a2035] focus:outline-none focus:border-[#00C2A8]"
          />
        ) : (
          <span className="text-sm font-mono text-[#5a6785]">{item.unit}</span>
        )}
      </td>

      {/* Quantity (editable) */}
      <td className="px-3 py-3 text-right">
        {isEditing ? (
          <input
            value={editQty}
            onChange={(e) => setEditQty(e.target.value)}
            className="w-20 text-sm text-right font-mono bg-white border border-[#dde3ed] rounded-lg px-2 py-1 text-[#1a2035] focus:outline-none focus:border-[#00C2A8]"
          />
        ) : (
          <span className="text-sm font-mono text-[#1a2035]">{item.quantity.toLocaleString()}</span>
        )}
      </td>

      {/* Price (editable) */}
      <td className="px-3 py-3 text-right">
        {isEditing ? (
          <input
            value={editPrice}
            onChange={(e) => setEditPrice(e.target.value)}
            className="w-28 text-sm text-right font-mono bg-white border border-[#00C2A8]/40 rounded-lg px-2 py-1 text-[#1a2035] focus:outline-none focus:ring-1 focus:ring-[#00C2A8]"
          />
        ) : (
          <span className="text-sm font-mono font-semibold" style={{ color: tierStyle.color }}>
            ${item.price.toLocaleString()}
          </span>
        )}
      </td>

      {/* DB range */}
      <td className="px-3 py-3 text-right">
        {dbItem ? (
          <div className="text-xs font-mono text-[#8a96aa]">
            <span style={{ color: TIER_BADGE.low.color }}>${dbItem.lowPrice.toLocaleString()}</span>
            <span className="mx-1 text-[#c0c8d8]">~</span>
            <span style={{ color: TIER_BADGE.high.color }}>${dbItem.highPrice.toLocaleString()}</span>
          </div>
        ) : (
          <span className="text-xs text-[#c0c8d8]">無資料</span>
        )}
      </td>

      {/* Tier badge */}
      <td className="px-3 py-3 text-center">
        <span
          className="text-xs px-2.5 py-1 rounded-full font-mono border inline-block"
          style={{ color: tierStyle.color, background: tierStyle.bg, borderColor: tierStyle.border }}
        >
          {tierStyle.label}
        </span>
      </td>

      {/* Subtotal */}
      <td className="px-3 py-3 text-right">
        <span className="text-sm font-mono text-[#1a2035] font-semibold">
          ${subtotal.toLocaleString()}
        </span>
      </td>

      {/* Actions */}
      <td className="px-4 py-3">
        <div className="flex items-center justify-center gap-1">
          {isEditing ? (
            <>
              <button
                onClick={handleSaveEdit}
                className="w-7 h-7 rounded-lg bg-[#00C2A8]/15 flex items-center justify-center text-[#00C2A8] hover:bg-[#00C2A8]/25 transition-colors"
                title="儲存"
              >
                <Check size={13} />
              </button>
              <button
                onClick={handleCancelEdit}
                className="w-7 h-7 rounded-lg bg-[#FF5C5C]/10 flex items-center justify-center text-[#FF5C5C] hover:bg-[#FF5C5C]/20 transition-colors"
                title="取消"
              >
                <X size={13} />
              </button>
            </>
          ) : (
            <>
              {!item.confirmed && (
                <button
                  onClick={() => onConfirm(item.id)}
                  className="w-7 h-7 rounded-lg bg-[#00C2A8]/10 flex items-center justify-center text-[#00C2A8] hover:bg-[#00C2A8]/20 transition-colors"
                  title="確認"
                >
                  <CheckCircle2 size={13} />
                </button>
              )}
              <button
                onClick={handleStartEdit}
                className="w-7 h-7 rounded-lg bg-[#f0f3f8] flex items-center justify-center text-[#5a6785] hover:bg-[#dde3ed] transition-colors"
                title="編輯"
              >
                <Edit3 size={12} />
              </button>
              <button
                onClick={() => onDelete(item.id)}
                className="w-7 h-7 rounded-lg bg-[#f0f3f8] flex items-center justify-center text-[#8a96aa] hover:text-[#FF5C5C] hover:bg-[#FF5C5C]/10 transition-colors"
                title="刪除"
              >
                <Trash2 size={12} />
              </button>
            </>
          )}
        </div>
      </td>
    </motion.tr>
  );
}
