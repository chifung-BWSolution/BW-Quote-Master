import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Upload,
  FileText,
  CheckCircle2,
  Loader2,
  AlertTriangle,
  TrendingDown,
  TrendingUp,
  Minus,
  ChevronDown,
  ChevronRight,
  Tag,
  Building2,
  RotateCcw,
  Info,
  Eye,
  Filter,
  Search,
  Users,
} from "lucide-react";
import { WORK_CATEGORIES, PRICE_DATABASE } from "@/data/mockData";
import { cn } from "@/lib/utils";
import { getSuppliers } from "@/lib/settingsStorage";

// ─── Types ──────────────────────────────────────────────────────────────────
type ParseStatus = "idle" | "uploading" | "parsing" | "result";

type PriceTier = "low" | "mid" | "high" | "unknown";

interface TestQuoteItem {
  id: string;
  originalName: string;
  mappedName: string;
  unit: string;
  unitPrice: number;
  qty: number;
  totalPrice: number;
  categoryId: string;
  matchedDbId: string | null;
  tier: PriceTier;
  lowPrice: number;
  midPrice: number;
  highPrice: number;
  variance: number; // % vs mid price
}

// ─── Simulated quote items with varying prices ───────────────────────────────
const SIMULATED_ITEMS: Omit<TestQuoteItem, "tier" | "lowPrice" | "midPrice" | "highPrice" | "variance">[] = [
  { id: "t-1", originalName: "石膏板間隔牆 100mm", mappedName: "石膏板間隔 100mm", unit: "sq.ft.", unitPrice: 58, qty: 1200, totalPrice: 69600, categoryId: "3", matchedDbId: "3-2" },
  { id: "t-2", originalName: "石膏板天花 + 油漆", mappedName: "石膏板假天花連油漆", unit: "sq.ft.", unitPrice: 52, qty: 900, totalPrice: 46800, categoryId: "6", matchedDbId: "6-1" },
  { id: "t-3", originalName: "拆除間隔牆", mappedName: "拆除現有間隔牆", unit: "sq.ft.", unitPrice: 22, qty: 600, totalPrice: 13200, categoryId: "2", matchedDbId: "2-1" },
  { id: "t-4", originalName: "SPC木地板", mappedName: "木地板 (SPC)", unit: "sq.ft.", unitPrice: 28, qty: 1500, totalPrice: 42000, categoryId: "7", matchedDbId: "7-2" },
  { id: "t-5", originalName: "600x600地磚", mappedName: "地磚 (600x600)", unit: "sq.ft.", unitPrice: 68, qty: 800, totalPrice: 54400, categoryId: "7", matchedDbId: "7-1" },
  { id: "t-6", originalName: "LED 6寸筒燈", mappedName: "LED筒燈 (供應及安裝)", unit: "個", unitPrice: 420, qty: 80, totalPrice: 33600, categoryId: "9", matchedDbId: "9-2" },
  { id: "t-7", originalName: "電源蘇位 13A", mappedName: "電源插座", unit: "個", unitPrice: 210, qty: 40, totalPrice: 8400, categoryId: "9", matchedDbId: "9-3" },
  { id: "t-8", originalName: "VRV冷氣系統", mappedName: "VRV系統", unit: "全場", unitPrice: 145000, qty: 1, totalPrice: 145000, categoryId: "13", matchedDbId: "13-3" },
  { id: "t-9", originalName: "廢料清理", mappedName: "廢料處理", unit: "項", unitPrice: 4200, qty: 1, totalPrice: 4200, categoryId: "1", matchedDbId: "1-2" },
  { id: "t-10", originalName: "地盤保護圍板", mappedName: "地盤圍板及保護", unit: "項", unitPrice: 14000, qty: 1, totalPrice: 14000, categoryId: "1", matchedDbId: "1-1" },
  { id: "t-11", originalName: "玻璃間隔 (有框)", mappedName: "玻璃間隔 (框架)", unit: "sq.ft.", unitPrice: 195, qty: 200, totalPrice: 39000, categoryId: "3", matchedDbId: "3-3" },
  { id: "t-12", originalName: "天花嵌入冷氣 2匹", mappedName: "天花嵌入式冷氣 (2匹)", unit: "台", unitPrice: 11500, qty: 3, totalPrice: 34500, categoryId: "13", matchedDbId: "13-2" },
];

function calcTier(price: number, low: number, mid: number, high: number): PriceTier {
  if (price <= low * 1.05) return "low";
  if (price >= high * 0.95) return "high";
  if (price <= mid * 1.1) return "mid";
  if (price < high * 0.95) return "mid";
  return "high";
}

function calcVariance(price: number, mid: number): number {
  if (mid === 0) return 0;
  return Math.round(((price - mid) / mid) * 100);
}

function buildItems(): TestQuoteItem[] {
  return SIMULATED_ITEMS.map((item) => {
    const db = PRICE_DATABASE.find((d) => d.id === item.matchedDbId);
    const low = db?.lowPrice ?? 0;
    const mid = db?.midPrice ?? 0;
    const high = db?.highPrice ?? 0;
    return {
      ...item,
      lowPrice: low,
      midPrice: mid,
      highPrice: high,
      tier: db ? calcTier(item.unitPrice, low, mid, high) : "unknown",
      variance: db ? calcVariance(item.unitPrice, mid) : 0,
    };
  });
}

const TIER_META = {
  low: { label: "低於市場", color: "#00C2A8", bg: "rgba(0,194,168,0.10)", border: "rgba(0,194,168,0.3)", icon: TrendingDown },
  mid: { label: "市場合理", color: "#d48a00", bg: "rgba(245,166,35,0.10)", border: "rgba(245,166,35,0.3)", icon: Minus },
  high: { label: "高於市場", color: "#FF5C5C", bg: "rgba(255,92,92,0.10)", border: "rgba(255,92,92,0.3)", icon: TrendingUp },
  unknown: { label: "無參考價", color: "#8a96aa", bg: "rgba(138,150,170,0.08)", border: "rgba(138,150,170,0.25)", icon: Info },
};

// ─── Main Component ──────────────────────────────────────────────────────────
export default function QuoteTest() {
  const [parseStatus, setParseStatus] = useState<ParseStatus>("idle");
  const [isDragOver, setIsDragOver] = useState(false);
  const [fileName, setFileName] = useState("");
  const [supplierName, setSupplierName] = useState("");
  const [selectedSupplierId, setSelectedSupplierId] = useState("");
  const [items, setItems] = useState<TestQuoteItem[]>([]);
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());
  const [filterTier, setFilterTier] = useState<PriceTier | "all">("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [showDetails, setShowDetails] = useState<Set<string>>(new Set());
  const fileRef = useRef<HTMLInputElement>(null);
  const suppliers = getSuppliers();

  // ─── Handlers ────────────────────────────────────────────────────────
  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) startParse(file.name);
  }, []);

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) startParse(file.name);
  }, []);

  const startParse = (name: string) => {
    setFileName(name);
    setSupplierName(name.replace(".pdf", "").replace(/_/g, " "));
    setParseStatus("uploading");
    setTimeout(() => setParseStatus("parsing"), 900);
    setTimeout(() => {
      const built = buildItems();
      setItems(built);
      setExpandedCategories(new Set(WORK_CATEGORIES.map((c) => c.id)));
      setParseStatus("result");
    }, 2500);
  };

  const handleReset = () => {
    setParseStatus("idle");
    setItems([]);
    setFileName("");
    setSupplierName("");
    setSelectedSupplierId("");
    setFilterTier("all");
    setSearchTerm("");
  };

  const toggleCategory = (id: string) => {
    setExpandedCategories((prev) => {
      const n = new Set(prev);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
  };

  const toggleDetails = (id: string) => {
    setShowDetails((prev) => {
      const n = new Set(prev);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
  };

  // ─── Derived stats ────────────────────────────────────────────────────
  const filtered = items.filter((item) => {
    if (filterTier !== "all" && item.tier !== filterTier) return false;
    if (searchTerm && !item.mappedName.includes(searchTerm) && !item.originalName.includes(searchTerm)) return false;
    return true;
  });

  const grouped = WORK_CATEGORIES.map((cat) => ({
    ...cat,
    items: filtered.filter((i) => i.categoryId === cat.id),
  })).filter((g) => g.items.length > 0);

  const stats = {
    total: items.length,
    low: items.filter((i) => i.tier === "low").length,
    mid: items.filter((i) => i.tier === "mid").length,
    high: items.filter((i) => i.tier === "high").length,
    totalValue: items.reduce((s, i) => s + i.totalPrice, 0),
    highValue: items.filter((i) => i.tier === "high").reduce((s, i) => s + i.totalPrice, 0),
    overallVerdict: (() => {
      const h = items.filter((i) => i.tier === "high").length;
      const l = items.filter((i) => i.tier === "low").length;
      const pct = items.length ? (h / items.length) * 100 : 0;
      if (pct > 40) return { label: "偏貴", color: "#FF5C5C", bg: "rgba(255,92,92,0.1)" };
      if (pct < 20 && l > h) return { label: "具競爭力", color: "#00C2A8", bg: "rgba(0,194,168,0.1)" };
      return { label: "市場合理", color: "#d48a00", bg: "rgba(245,166,35,0.1)" };
    })(),
  };

  // ─── Render ────────────────────────────────────────────────────────────
  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-[#F0F3F8]">

      {/* Upload bar / status */}
      <div className="flex-shrink-0 bg-white border-b border-[#dde3ed] px-6 py-4 flex gap-4 items-start">
        {/* Drop zone */}
        <div
          className={cn(
            "flex-shrink-0 w-64 border-2 border-dashed rounded-xl flex flex-col items-center justify-center gap-2 p-5 cursor-pointer transition-all",
            isDragOver ? "border-[#00C2A8] bg-[#00C2A8]/8" :
            parseStatus !== "idle" ? "border-[#00C2A8]/50 bg-[#00C2A8]/5" :
            "border-[#c0c8d8] hover:border-[#00C2A8]/60 bg-[#f8fafc]"
          )}
          onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={handleDrop}
          onClick={() => parseStatus === "idle" && fileRef.current?.click()}
        >
          <input ref={fileRef} type="file" accept=".pdf,.xlsx,.csv" className="hidden" onChange={handleFileChange} />
          {parseStatus === "idle" && (
            <>
              <div className="w-10 h-10 rounded-full border-2 border-dashed border-[#c0c8d8] flex items-center justify-center">
                <Upload size={18} className="text-[#8a96aa]" />
              </div>
              <div className="text-center">
                <div className="text-sm font-semibold text-[#1a2035]">上載供應商報價</div>
                <div className="text-xs text-[#8a96aa] mt-0.5">拖放或點擊選擇文件</div>
              </div>
              <div className="text-[10px] text-[#b0b8c8] font-mono">PDF / Excel / CSV</div>
            </>
          )}
          {parseStatus === "uploading" && (
            <>
              <Loader2 size={22} className="text-[#F5A623] animate-spin" />
              <div className="text-sm text-[#d48a00] font-medium">上載中...</div>
            </>
          )}
          {parseStatus === "parsing" && (
            <>
              <Loader2 size={22} className="text-[#00C2A8] animate-spin" />
              <div className="text-sm text-[#00C2A8] font-medium">分析報價...</div>
              <div className="text-xs text-[#8a96aa]">對比標準單價資料庫</div>
            </>
          )}
          {parseStatus === "result" && (
            <>
              <CheckCircle2 size={22} className="text-[#00C2A8]" />
              <div className="text-sm font-semibold text-[#00C2A8]">分析完成</div>
              <button
                onClick={(e) => { e.stopPropagation(); handleReset(); }}
                className="flex items-center gap-1 text-xs text-[#8a96aa] hover:text-[#FF5C5C] transition-colors"
              >
                <RotateCcw size={11} /> 重置
              </button>
            </>
          )}
        </div>

        {/* Supplier selection + info */}
        <div className="flex-1 space-y-3">
          <div>
            <h2 className="text-lg font-bold text-[#1a2035]" style={{ fontFamily: "Syne, sans-serif" }}>
              報價合理性測試
            </h2>
            <p className="text-sm text-[#5a6785] mt-0.5">
              上載供應商報價文件，系統自動對比標準單價資料庫，識別高價項目
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Supplier dropdown */}
            <div className="flex items-center gap-2">
              <Users size={14} className="text-[#8a96aa]" />
              <select
                value={selectedSupplierId}
                onChange={(e) => {
                  setSelectedSupplierId(e.target.value);
                  const s = suppliers.find((s) => s.id === e.target.value);
                  if (s) setSupplierName(s.nameCn);
                }}
                className="text-sm bg-white border border-[#dde3ed] rounded-lg px-3 py-1.5 text-[#1a2035] focus:outline-none focus:border-[#00C2A8] transition-colors min-w-[200px]"
              >
                <option value="">— 選擇已登記供應商 —</option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>{s.nameCn}</option>
                ))}
              </select>
            </div>

            <span className="text-[#dde3ed]">或</span>

            {/* Manual supplier name */}
            <input
              value={supplierName}
              onChange={(e) => { setSupplierName(e.target.value); setSelectedSupplierId(""); }}
              placeholder="手動輸入供應商名稱"
              className="text-sm bg-white border border-[#dde3ed] rounded-lg px-3 py-1.5 text-[#1a2035] focus:outline-none focus:border-[#00C2A8] transition-colors placeholder-[#b0b8c8] w-52"
            />

            {parseStatus === "idle" && (
              <button
                onClick={() => fileRef.current?.click()}
                className="flex items-center gap-2 px-4 py-2 bg-[#1a2035] text-white rounded-lg text-sm font-semibold hover:bg-[#0f1520] transition-all"
              >
                <Upload size={14} /> 選擇報價文件
              </button>
            )}
          </div>

          {fileName && (
            <div className="flex items-center gap-2 text-xs text-[#5a6785]">
              <FileText size={12} className="text-[#00C2A8]" />
              <span className="font-mono">{fileName}</span>
              {supplierName && <><span className="text-[#c0c8d8]">·</span><span className="font-medium text-[#1a2035]">{supplierName}</span></>}
            </div>
          )}
        </div>
      </div>

      {/* Results */}
      {parseStatus === "result" && (
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Overall verdict banner */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl border p-4 flex items-center justify-between"
            style={{ background: stats.overallVerdict.bg, borderColor: stats.overallVerdict.color + "40" }}
          >
            <div className="flex items-center gap-3">
              {stats.overallVerdict.label === "偏貴" ? (
                <AlertTriangle size={20} style={{ color: stats.overallVerdict.color }} />
              ) : stats.overallVerdict.label === "具競爭力" ? (
                <TrendingDown size={20} style={{ color: stats.overallVerdict.color }} />
              ) : (
                <CheckCircle2 size={20} style={{ color: stats.overallVerdict.color }} />
              )}
              <div>
                <div className="text-sm font-bold" style={{ color: stats.overallVerdict.color }}>
                  整體評估：{stats.overallVerdict.label}
                </div>
                <div className="text-xs text-[#5a6785] mt-0.5">
                  {supplierName || "此供應商"} 的報價中，{stats.high} 個項目高於市場水平，佔總額 HK${stats.highValue.toLocaleString()}
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-[#8a96aa]">報價總額</div>
              <div className="text-xl font-bold font-mono text-[#1a2035]">HK${stats.totalValue.toLocaleString()}</div>
            </div>
          </motion.div>

          {/* KPI row */}
          <div className="grid grid-cols-4 gap-3">
            {(["all", "low", "mid", "high"] as const).map((tier) => {
              const count = tier === "all" ? stats.total : stats[tier];
              const meta = tier === "all"
                ? { label: "全部項目", color: "#1a2035", bg: "#fff", border: "#dde3ed" }
                : { label: TIER_META[tier].label, color: TIER_META[tier].color, bg: TIER_META[tier].bg, border: TIER_META[tier].border };
              const isActive = filterTier === tier;
              return (
                <motion.button
                  key={tier}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setFilterTier(tier)}
                  className="rounded-xl p-4 border text-left transition-all"
                  style={{
                    background: isActive ? meta.bg : "#fff",
                    borderColor: isActive ? meta.color + "60" : "#dde3ed",
                    boxShadow: isActive ? `0 0 0 2px ${meta.color}30` : "none",
                  }}
                >
                  <div className="text-xs mb-1" style={{ color: isActive ? meta.color : "#8a96aa" }}>{meta.label}</div>
                  <div className="text-2xl font-bold font-mono" style={{ color: meta.color }}>{count}</div>
                  <div className="text-xs text-[#8a96aa] mt-0.5">項目</div>
                </motion.button>
              );
            })}
          </div>

          {/* Filters */}
          <div className="flex items-center gap-3">
            <div className="relative flex-1 max-w-xs">
              <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8a96aa]" />
              <input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="搜尋項目..."
                className="w-full text-sm bg-white border border-[#dde3ed] rounded-lg pl-9 pr-4 py-2 focus:outline-none focus:border-[#00C2A8] transition-colors placeholder-[#b0b8c8]"
              />
            </div>
            <div className="flex items-center gap-1.5 text-xs text-[#8a96aa]">
              <Filter size={12} />
              <span>顯示 {filtered.length} / {items.length} 項目</span>
            </div>
          </div>

          {/* Grouped items */}
          <div className="space-y-3">
            {grouped.map((group) => (
              <div key={group.id} className="bg-white border border-[#dde3ed] rounded-xl overflow-hidden shadow-sm">
                {/* Category header */}
                <button
                  onClick={() => toggleCategory(group.id)}
                  className="w-full flex items-center justify-between px-5 py-3.5 hover:bg-[#f8fafc] transition-colors border-b border-[#f0f3f8]"
                >
                  <div className="flex items-center gap-3">
                    {expandedCategories.has(group.id) ? <ChevronDown size={15} className="text-[#8a96aa]" /> : <ChevronRight size={15} className="text-[#8a96aa]" />}
                    <span className="text-sm font-bold text-[#1a2035]">{group.name}</span>
                    <span className="text-xs text-[#8a96aa]">{group.nameEn}</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-[#f0f3f8] text-[#5a6785] font-mono">{group.items.length}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {group.items.filter((i) => i.tier === "high").length > 0 && (
                      <span className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full" style={{ background: TIER_META.high.bg, color: TIER_META.high.color }}>
                        <AlertTriangle size={10} /> {group.items.filter((i) => i.tier === "high").length} 高價
                      </span>
                    )}
                    <span className="text-xs font-mono text-[#5a6785]">
                      HK${group.items.reduce((s, i) => s + i.totalPrice, 0).toLocaleString()}
                    </span>
                  </div>
                </button>

                {/* Items */}
                {expandedCategories.has(group.id) && (
                  <div>
                    {/* Table header */}
                    <div className="grid grid-cols-[2fr,1fr,1fr,1fr,1fr,1.5fr,1fr] gap-3 px-5 py-2 border-b border-[#f0f3f8] bg-[#fafbfc]">
                      {["項目名稱", "原始名稱", "單位", "單價", "數量", "評估", "操作"].map((h) => (
                        <div key={h} className="text-[11px] font-semibold text-[#8a96aa] uppercase tracking-wide">{h}</div>
                      ))}
                    </div>

                    {group.items.map((item) => {
                      const meta = TIER_META[item.tier];
                      const TierIcon = meta.icon;
                      const isOpen = showDetails.has(item.id);
                      return (
                        <div key={item.id}>
                          <div className={cn(
                            "grid grid-cols-[2fr,1fr,1fr,1fr,1fr,1.5fr,1fr] gap-3 px-5 py-3 border-b border-[#f7f8fa] transition-colors",
                            item.tier === "high" ? "bg-[#FF5C5C]/3" : "hover:bg-[#f8fafc]"
                          )}>
                            <div className="text-sm font-medium text-[#1a2035] truncate">{item.mappedName}</div>
                            <div className="text-xs text-[#8a96aa] font-mono truncate">{item.originalName}</div>
                            <div className="text-sm font-mono text-[#5a6785]">{item.unit}</div>
                            <div className="text-sm font-mono font-bold text-[#1a2035]">${item.unitPrice.toLocaleString()}</div>
                            <div className="text-sm font-mono text-[#5a6785]">{item.qty.toLocaleString()}</div>

                            {/* Tier badge + variance */}
                            <div className="flex items-center gap-2">
                              <span
                                className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border"
                                style={{ background: meta.bg, color: meta.color, borderColor: meta.border }}
                              >
                                <TierIcon size={10} /> {meta.label}
                              </span>
                              {item.tier !== "unknown" && (
                                <span className={cn("text-xs font-mono font-bold", item.variance > 0 ? "text-[#FF5C5C]" : "text-[#00C2A8]")}>
                                  {item.variance > 0 ? "+" : ""}{item.variance}%
                                </span>
                              )}
                            </div>

                            <button
                              onClick={() => toggleDetails(item.id)}
                              className="flex items-center gap-1 text-xs text-[#8a96aa] hover:text-[#00C2A8] transition-colors"
                            >
                              <Eye size={12} /> {isOpen ? "收起" : "詳情"}
                            </button>
                          </div>

                          {/* Detail row */}
                          <AnimatePresence>
                            {isOpen && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                className="overflow-hidden bg-[#f8fafc] border-b border-[#f0f3f8]"
                              >
                                <div className="px-5 py-3 flex items-center gap-6">
                                  <div className="text-xs text-[#8a96aa]">標準參考價 (HKD/{item.unit})</div>
                                  {/* Price bar */}
                                  <div className="flex-1 flex items-center gap-3">
                                    <div className="flex items-center gap-1">
                                      <span className="text-[10px] text-[#8a96aa]">低</span>
                                      <span className="text-sm font-mono font-bold" style={{ color: TIER_META.low.color }}>${item.lowPrice.toLocaleString()}</span>
                                    </div>
                                    <div className="flex-1 h-2 rounded-full bg-[#e8edf5] relative overflow-hidden">
                                      {/* Range bar */}
                                      <div
                                        className="absolute top-0 bottom-0 rounded-full"
                                        style={{
                                          left: "0%",
                                          width: "100%",
                                          background: "linear-gradient(to right, rgba(0,194,168,0.3), rgba(245,166,35,0.3), rgba(255,92,92,0.4))",
                                        }}
                                      />
                                      {/* Marker for this quote's price */}
                                      {item.highPrice > item.lowPrice && (
                                        <div
                                          className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full border-2 border-white shadow"
                                          style={{
                                            left: `${Math.max(0, Math.min(100, ((item.unitPrice - item.lowPrice) / (item.highPrice - item.lowPrice)) * 100))}%`,
                                            background: meta.color,
                                            transform: "translate(-50%, -50%)",
                                          }}
                                        />
                                      )}
                                    </div>
                                    <div className="flex items-center gap-1">
                                      <span className="text-[10px] text-[#8a96aa]">高</span>
                                      <span className="text-sm font-mono font-bold" style={{ color: TIER_META.high.color }}>${item.highPrice.toLocaleString()}</span>
                                    </div>
                                  </div>
                                  <div className="text-xs text-[#5a6785]">
                                    中價：<span className="font-mono font-bold text-[#d48a00]">${item.midPrice.toLocaleString()}</span>
                                  </div>
                                  <div className="text-xs text-[#5a6785]">
                                    此報價：<span className="font-mono font-bold" style={{ color: meta.color }}>${item.unitPrice.toLocaleString()}</span>
                                  </div>
                                  <div className="text-xs text-[#5a6785]">
                                    分項金額：<span className="font-mono font-bold text-[#1a2035]">HK${item.totalPrice.toLocaleString()}</span>
                                  </div>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty state */}
      {parseStatus === "idle" && (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-12 gap-6">
          <div className="w-20 h-20 rounded-2xl bg-[#00C2A8]/10 flex items-center justify-center border-2 border-dashed border-[#00C2A8]/30">
            <FileText size={36} className="text-[#00C2A8]/60" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-[#1a2035] mb-2" style={{ fontFamily: "Syne, sans-serif" }}>
              報價合理性測試
            </h3>
            <p className="text-sm text-[#5a6785] max-w-md leading-relaxed">
              上載供應商的報價文件，系統自動對比標準單價資料庫中的低/中/高價參考，快速識別哪些項目報價偏高或具競爭力。
            </p>
          </div>
          <div className="flex items-center gap-6 text-xs text-[#8a96aa]">
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-[#00C2A8]/40"></span>低於市場</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-[#F5A623]/40"></span>市場合理</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-[#FF5C5C]/40"></span>高於市場</span>
          </div>
          <button
            onClick={() => fileRef.current?.click()}
            className="flex items-center gap-2 px-6 py-3 bg-[#00C2A8] text-white rounded-xl text-sm font-semibold hover:bg-[#00a992] transition-all shadow-lg shadow-[#00C2A8]/20"
          >
            <Upload size={16} /> 上載供應商報價
          </button>
        </div>
      )}
    </div>
  );
}
