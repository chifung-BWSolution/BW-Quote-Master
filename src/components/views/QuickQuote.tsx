import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  ChevronUp,
  Plus,
  Minus,
  FileDown,
  FileSpreadsheet,
  Check,
  Zap,
  Search,
  Trash2,
  Edit3,
  Eye,
  ToggleLeft,
  ToggleRight,
  Tag,
  Percent,
  Copy,
  FileText,
  Settings2,
  X,
  AlertTriangle,
  Building2,
  User,
  Phone,
  MapPin,
  Hash,
  Calendar,
} from "lucide-react";
import {
  TEMPLATE_SECTIONS,
  DEFAULT_TERMS,
  DEFAULT_PAYMENT_SCHEDULE,
  DEFAULT_CLIENT_INFO,
  DEFAULT_PROJECT_INFO,
  type QuoteSection,
  type QuoteLineItem,
  type QuoteTerms,
  type PaymentSchedule,
  type QuoteCompanyInfo,
  type QuoteProjectInfo,
  type QuoteDiscount,
} from "@/data/quoteTemplateData";
import { PRICE_DATABASE, WORK_CATEGORIES, PROJECT_TYPES } from "@/data/mockData";
import { cn } from "@/lib/utils";

type Tier = "low" | "mid" | "high";

interface QuoteItem {
  id: string;
  name: string;
  unit: string;
  qty: number;
  unitPrice: number;
  total: number;
  categoryId: string;
  tier: Tier;
}

const TIER_CONFIG: Record<Tier, { label: string; color: string; bg: string }> = {
  low: { label: "低價", color: "#00C2A8", bg: "rgba(0,194,168,0.12)" },
  mid: { label: "中價", color: "#F5A623", bg: "rgba(245,166,35,0.12)" },
  high: { label: "高價", color: "#FF5C5C", bg: "rgba(255,92,92,0.12)" },
};

type ViewMode = "edit" | "preview";
type Tab = "items" | "info" | "terms" | "payment";

let _nextId = 5000;
const nextId = () => String(++_nextId);

export default function QuickQuote() {
  const [step, setStep] = useState(1);
  const [selectedType, setSelectedType] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [searchItem, setSearchItem] = useState("");
  const [selectedTier, setSelectedTier] = useState<Tier>("mid");
  const [quoteItems, setQuoteItems] = useState<QuoteItem[]>([]);
  const [markupPct, setMarkupPct] = useState(22);
  const [exportPulse, setExportPulse] = useState<string | null>(null);

  const availableItems = useMemo(() => {
    if (selectedCategories.length === 0) return [];
    return PRICE_DATABASE.filter(
      (p) =>
        selectedCategories.includes(p.categoryId) &&
        (p.name.includes(searchItem) || p.nameEn.toLowerCase().includes(searchItem.toLowerCase()))
    );
  }, [selectedCategories, searchItem]);

  const addItem = (item: typeof PRICE_DATABASE[0]) => {
    const price =
      selectedTier === "low" ? item.lowPrice : selectedTier === "mid" ? item.midPrice : item.highPrice;
    const existing = quoteItems.find((q) => q.id === item.id + "-" + selectedTier);
    if (existing) return;
    setQuoteItems((prev) => [
      ...prev,
      {
        id: item.id + "-" + selectedTier,
        name: item.name,
        unit: item.unit,
        qty: 1,
        unitPrice: price,
        total: price,
        categoryId: item.categoryId,
        tier: selectedTier,
      },
    ]);
  };

  const updateQty = (id: string, delta: number) => {
    setQuoteItems((prev) =>
      prev
        .map((q) =>
          q.id === id
            ? { ...q, qty: Math.max(0, q.qty + delta), total: Math.max(0, q.qty + delta) * q.unitPrice }
            : q
        )
        .filter((q) => q.qty > 0)
    );
  };

  const setQty = (id: string, val: string) => {
    const num = parseFloat(val) || 0;
    setQuoteItems((prev) =>
      prev.map((q) =>
        q.id === id ? { ...q, qty: num, total: num * q.unitPrice } : q
      )
    );
  };

  const subtotal = quoteItems.reduce((sum, q) => sum + q.total, 0);
  const sellingPrice = Math.round(subtotal * (1 + markupPct / 100));

  const handleExport = (type: string) => {
    setExportPulse(type);
    setTimeout(() => setExportPulse(null), 600);
  };

  const catName = (catId: string) =>
    WORK_CATEGORIES.find((c) => c.id === catId)?.name || catId;

  const STEPS = ["選擇工程類型", "選擇工程分類", "選擇項目", "確認報價"];

  return (
    <div className="flex-1 flex overflow-hidden bg-[#F0F3F8]">
      {/* Left: Steps */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Step indicators */}
        <div className="px-6 py-4 border-b border-[#dde3ed] flex items-center gap-0 bg-white">
          {STEPS.map((label, i) => {
            const stepNum = i + 1;
            const isDone = step > stepNum;
            const isActive = step === stepNum;
            return (
              <div key={stepNum} className="flex items-center">
                <button
                  onClick={() => isDone && setStep(stepNum)}
                  className={cn(
                    "flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all",
                    isActive ? "bg-[#00C2A8]/10" : "",
                    isDone ? "cursor-pointer" : "cursor-default"
                  )}
                >
                  <span
                    className={cn(
                      "w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold font-mono flex-shrink-0 border",
                      isActive
                        ? "bg-[#00C2A8] text-white border-[#00C2A8]"
                        : isDone
                        ? "bg-[#00C2A8]/15 text-[#00C2A8] border-[#00C2A8]/40"
                        : "bg-transparent text-[#8a96aa] border-[#dde3ed]"
                    )}
                  >
                    {isDone ? <Check size={10} /> : stepNum}
                  </span>
                  <span
                    className={cn(
                      "text-sm hidden sm:block",
                      isActive ? "text-[#1a2035] font-semibold" : isDone ? "text-[#00C2A8]" : "text-[#8a96aa]"
                    )}
                  >
                    {label}
                  </span>
                </button>
                {i < STEPS.length - 1 && (
                  <ChevronRight size={14} className="text-[#c0c8d8] mx-1" />
                )}
              </div>
            );
          })}
        </div>

        {/* Step content */}
        <div className="flex-1 overflow-y-auto p-6">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <h3 className="text-lg font-bold text-[#1a2035] mb-4" style={{ fontFamily: 'Syne, sans-serif' }}>
                  Step 1 — 選擇工程類型
                </h3>
                <div className="grid grid-cols-4 gap-2">
                  {PROJECT_TYPES.map((type) => (
                    <button
                      key={type}
                      onClick={() => { setSelectedType(type); setStep(2); }}
                      className={cn(
                        "px-3 py-2.5 rounded-lg border text-sm transition-all text-left",
                        selectedType === type
                          ? "bg-[#00C2A8] text-white border-[#00C2A8] font-semibold"
                          : "bg-white text-[#5a6785] border-[#dde3ed] hover:border-[#00C2A8]/50 hover:text-[#1a2035] shadow-sm"
                      )}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-[#1a2035]" style={{ fontFamily: 'Syne, sans-serif' }}>
                    Step 2 — 選擇工程分類
                  </h3>
                  <span className="text-sm text-[#8a96aa]">{selectedType}</span>
                </div>

                {/* Tier selector */}
                <div className="flex items-center gap-3 mb-5">
                  <span className="text-sm text-[#5a6785]">價格層級：</span>
                  {(Object.keys(TIER_CONFIG) as Tier[]).map((tier) => {
                    const cfg = TIER_CONFIG[tier];
                    return (
                      <button
                        key={tier}
                        onClick={() => setSelectedTier(tier)}
                        className={cn(
                          "flex items-center gap-2 px-3 py-2 rounded-lg border text-sm font-medium transition-all",
                          selectedTier === tier
                            ? "font-semibold"
                            : "bg-white text-[#5a6785] border-[#dde3ed] hover:border-opacity-60 shadow-sm"
                        )}
                        style={
                          selectedTier === tier
                            ? { background: cfg.bg, color: cfg.color, borderColor: cfg.border }
                            : {}
                        }
                      >
                        {cfg.label}
                        <span className="text-xs opacity-70">(加價 {cfg.markup})</span>
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {WORK_CATEGORIES.map((cat) => {
                    const isSelected = selectedCategories.includes(cat.id);
                    const itemCount = PRICE_DATABASE.filter((p) => p.categoryId === cat.id).length;
                    return (
                      <button
                        key={cat.id}
                        onClick={() =>
                          setSelectedCategories((prev) =>
                            isSelected ? prev.filter((c) => c !== cat.id) : [...prev, cat.id]
                          )
                        }
                        className={cn(
                          "flex items-center justify-between px-4 py-3 rounded-xl border text-left transition-all shadow-sm",
                          isSelected
                            ? "bg-[#00C2A8]/8 border-[#00C2A8]/40 text-[#1a2035]"
                            : "bg-white border-[#dde3ed] text-[#5a6785] hover:border-[#00C2A8]/30"
                        )}
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className={cn(
                              "w-5 h-5 rounded border flex items-center justify-center flex-shrink-0",
                              isSelected
                                ? "bg-[#00C2A8] border-[#00C2A8]"
                                : "border-[#c0c8d8]"
                            )}
                          >
                            {isSelected && <Check size={10} className="text-white" />}
                          </span>
                          <span className="text-sm font-medium">{cat.name}</span>
                        </div>
                        <span className={cn(
                          "text-xs font-mono",
                          isSelected ? "text-[#00C2A8]" : "text-[#8a96aa]"
                        )}>
                          {itemCount}項
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between mt-4">
                  <button
                    onClick={() => setStep(1)}
                    className="flex items-center gap-2 px-4 py-2 border border-[#dde3ed] rounded-lg text-sm text-[#5a6785] hover:border-[#8a96aa] transition-all bg-white"
                  >
                    <ChevronLeft size={14} />
                    上一步
                  </button>
                  <button
                    onClick={() => selectedCategories.length > 0 && setStep(3)}
                    disabled={selectedCategories.length === 0}
                    className="flex items-center gap-2 px-5 py-2 bg-[#00C2A8] rounded-lg text-sm font-semibold text-white disabled:opacity-40 hover:bg-[#00a992] transition-all"
                  >
                    下一步 ({selectedCategories.length} 分類)
                    <ChevronRight size={14} />
                  </button>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-[#1a2035]" style={{ fontFamily: 'Syne, sans-serif' }}>
                    Step 3 — 選擇工程項目
                  </h3>
                  <div className="relative">
                    <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8a96aa]" />
                    <input
                      type="text"
                      value={searchItem}
                      onChange={(e) => setSearchItem(e.target.value)}
                      placeholder="搜尋項目..."
                      className="bg-white border border-[#dde3ed] rounded-lg text-sm pl-9 pr-3 py-2 text-[#2a3448] focus:outline-none focus:border-[#00C2A8] w-52 font-mono shadow-sm"
                    />
                  </div>
                </div>

                <div className="border border-[#dde3ed] rounded-xl overflow-hidden mb-4 bg-white shadow-sm">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-[#f8fafc] border-b border-[#dde3ed]">
                        <th className="text-left text-xs text-[#8a96aa] font-mono px-4 py-2.5">項目名稱</th>
                        <th className="text-left text-xs text-[#8a96aa] font-mono px-3 py-2.5">分類</th>
                        <th className="text-left text-xs text-[#8a96aa] font-mono px-3 py-2.5">單位</th>
                        <th className="text-right text-xs font-mono px-3 py-2.5"
                          style={{ color: TIER_CONFIG[selectedTier].color }}>
                          {TIER_CONFIG[selectedTier].label}
                        </th>
                        <th className="px-3 py-2.5"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {availableItems.map((item) => {
                        const price =
                          selectedTier === "low" ? item.lowPrice : selectedTier === "mid" ? item.midPrice : item.highPrice;
                        const isAdded = quoteItems.some((q) => q.id === item.id + "-" + selectedTier);
                        const tc = TIER_CONFIG[selectedTier];
                        return (
                          <tr key={item.id} className="border-b border-[#dde3ed]/70 hover:bg-[#f8fafc] transition-colors">
                            <td className="px-4 py-2.5">
                              <div className="text-sm text-[#1a2035]">{item.name}</div>
                            </td>
                            <td className="px-3 py-2.5">
                              <span className="text-xs text-[#8a96aa]">{catName(item.categoryId)}</span>
                            </td>
                            <td className="px-3 py-2.5">
                              <span className="text-sm font-mono text-[#8a96aa]">{item.unit}</span>
                            </td>
                            <td className="px-3 py-2.5 text-right">
                              <span className="text-sm font-mono" style={{ color: tc.color }}>
                                ${price.toLocaleString()}
                              </span>
                            </td>
                            <td className="px-3 py-2.5">
                              <button
                                onClick={() => addItem(item)}
                                disabled={isAdded}
                                className={cn(
                                  "w-7 h-7 rounded-lg flex items-center justify-center transition-all",
                                  isAdded
                                    ? "bg-[#00C2A8]/15 text-[#00C2A8] cursor-default"
                                    : "bg-[#f0f3f8] border border-[#dde3ed] text-[#8a96aa] hover:border-[#00C2A8]/50 hover:text-[#00C2A8]"
                                )}
                              >
                                {isAdded ? <Check size={11} /> : <Plus size={11} />}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                  {availableItems.length === 0 && (
                    <div className="text-center py-10 text-[#8a96aa] text-sm">
                      此分類暫無項目
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between">
                  <button
                    onClick={() => setStep(2)}
                    className="flex items-center gap-2 px-4 py-2 border border-[#dde3ed] rounded-lg text-sm text-[#5a6785] hover:border-[#8a96aa] transition-all bg-white"
                  >
                    <ChevronLeft size={14} />
                    上一步
                  </button>
                  <button
                    onClick={() => quoteItems.length > 0 && setStep(4)}
                    disabled={quoteItems.length === 0}
                    className="flex items-center gap-2 px-5 py-2 bg-[#00C2A8] rounded-lg text-sm font-semibold text-white disabled:opacity-40 hover:bg-[#00a992] transition-all"
                  >
                    確認報價 ({quoteItems.length} 項)
                    <ChevronRight size={14} />
                  </button>
                </div>
              </motion.div>
            )}

            {step === 4 && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <h3 className="text-lg font-bold text-[#1a2035] mb-4" style={{ fontFamily: 'Syne, sans-serif' }}>
                  Step 4 — 報價確認 & 數量輸入
                </h3>

                <div className="border border-[#dde3ed] rounded-xl overflow-hidden mb-4 bg-white shadow-sm">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-[#f8fafc] border-b border-[#dde3ed]">
                        <th className="text-left text-xs text-[#8a96aa] font-mono px-4 py-2.5">項目名稱</th>
                        <th className="text-left text-xs text-[#8a96aa] font-mono px-3 py-2.5">單位</th>
                        <th className="text-left text-xs text-[#8a96aa] font-mono px-3 py-2.5">層級</th>
                        <th className="text-right text-xs text-[#8a96aa] font-mono px-3 py-2.5">單價</th>
                        <th className="text-center text-xs text-[#8a96aa] font-mono px-3 py-2.5">數量</th>
                        <th className="text-right text-xs text-[#8a96aa] font-mono px-3 py-2.5">合計</th>
                      </tr>
                    </thead>
                    <tbody>
                      {quoteItems.map((item) => {
                        const tc = TIER_CONFIG[item.tier];
                        return (
                          <tr key={item.id} className="border-b border-[#dde3ed]/70 hover:bg-[#f8fafc]">
                            <td className="px-4 py-2.5 text-sm text-[#1a2035] font-medium">{item.name}</td>
                            <td className="px-3 py-2.5 text-sm font-mono text-[#8a96aa]">{item.unit}</td>
                            <td className="px-3 py-2.5">
                              <span className="text-xs px-2 py-0.5 rounded-full font-mono" style={{ color: tc.color, background: tc.bg }}>
                                {tc.label}
                              </span>
                            </td>
                            <td className="px-3 py-2.5 text-right text-sm font-mono text-[#5a6785]">
                              ${item.unitPrice.toLocaleString()}
                            </td>
                            <td className="px-3 py-2.5">
                              <div className="flex items-center justify-center gap-1">
                                <button
                                  onClick={() => updateQty(item.id, -1)}
                                  className="w-6 h-6 rounded-lg bg-[#f0f3f8] border border-[#dde3ed] flex items-center justify-center text-[#8a96aa] hover:text-[#1a2035]"
                                >
                                  <Minus size={9} />
                                </button>
                                <input
                                  type="number"
                                  value={item.qty}
                                  onChange={(e) => setQty(item.id, e.target.value)}
                                  className="w-16 text-center text-sm font-mono bg-white border border-[#dde3ed] rounded-lg py-1 text-[#1a2035] focus:outline-none focus:border-[#00C2A8]"
                                />
                                <button
                                  onClick={() => updateQty(item.id, 1)}
                                  className="w-6 h-6 rounded-lg bg-[#f0f3f8] border border-[#dde3ed] flex items-center justify-center text-[#8a96aa] hover:text-[#1a2035]"
                                >
                                  <Plus size={9} />
                                </button>
                              </div>
                            </td>
                            <td className="px-3 py-2.5 text-right">
                              <span className="text-sm font-mono text-[#1a2035] font-semibold">
                                ${item.total.toLocaleString()}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <button
                  onClick={() => setStep(3)}
                  className="flex items-center gap-2 px-4 py-2 border border-[#dde3ed] rounded-lg text-sm text-[#5a6785] hover:border-[#8a96aa] transition-all bg-white"
                >
                  <ChevronLeft size={14} />
                  返回選項
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Right: Live Summary */}
      <div className="w-72 border-l border-[#dde3ed] flex flex-col bg-white shadow-sm">
        <div className="p-4 border-b border-[#dde3ed]">
          <div className="flex items-center gap-2 mb-1">
            <Zap size={15} className="text-[#00C2A8]" />
            <h3 className="text-base font-semibold text-[#1a2035]" style={{ fontFamily: 'Syne, sans-serif' }}>
              即時成本概覽
            </h3>
          </div>
          <p className="text-xs text-[#8a96aa]">Live Cost Summary</p>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {/* Project info */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-sm">
              <span className="text-[#8a96aa]">工程類型</span>
              <span className="text-[#2a3448] font-mono">{selectedType || "—"}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-[#8a96aa]">已選分類</span>
              <span className="text-[#2a3448] font-mono">{selectedCategories.length} 個</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-[#8a96aa]">工程項目</span>
              <span className="text-[#2a3448] font-mono">{quoteItems.length} 項</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-[#8a96aa]">價格層級</span>
              <span
                className="font-mono text-xs px-2 py-0.5 rounded-full"
                style={{ color: TIER_CONFIG[selectedTier].color, background: TIER_CONFIG[selectedTier].bg }}
              >
                {TIER_CONFIG[selectedTier].label}
              </span>
            </div>
          </div>

          <div className="border-t border-[#dde3ed] pt-3 space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm text-[#5a6785]">成本合計</span>
              <span className="text-lg font-bold font-mono text-[#1a2035]">
                ${subtotal.toLocaleString()}
              </span>
            </div>

            {/* Markup slider */}
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-[#5a6785]">加價率</span>
                <span className="text-[#d48a00] font-mono font-semibold">{markupPct}%</span>
              </div>
              <input
                type="range"
                min={5}
                max={60}
                value={markupPct}
                onChange={(e) => setMarkupPct(Number(e.target.value))}
                className="w-full accent-[#F5A623] h-1"
              />
              <div className="flex justify-between text-xs text-[#b0b8c8] mt-1 font-mono">
                <span>5%</span>
                <span>60%</span>
              </div>
            </div>

            <div className="bg-[#00C2A8]/8 border border-[#00C2A8]/25 rounded-xl p-3">
              <div className="text-xs text-[#5a6785] mb-1">建議售價</div>
              <div className="text-xl font-bold font-mono text-[#00C2A8]">
                ${sellingPrice.toLocaleString()}
              </div>
              <div className="text-xs text-[#00C2A8]/70 mt-1 font-mono">
                +{markupPct}% markup applied
              </div>
            </div>
          </div>

          {/* Item breakdown */}
          {quoteItems.length > 0 && (
            <div className="border-t border-[#dde3ed] pt-3">
              <div className="text-xs text-[#8a96aa] mb-2 font-mono">ITEM BREAKDOWN</div>
              <div className="space-y-1.5">
                {quoteItems.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span className="text-[#5a6785] truncate flex-1 mr-2">{item.name}</span>
                    <span className="text-[#2a3448] font-mono flex-shrink-0">
                      ${item.total.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Export bar */}
        <div className="p-4 border-t border-[#dde3ed] space-y-2">
          <motion.button
            onClick={() => handleExport("pdf")}
            animate={exportPulse === "pdf" ? { scale: [1, 0.95, 1] } : {}}
            disabled={quoteItems.length === 0}
            className="w-full flex items-center justify-center gap-2 py-2.5 bg-[#00C2A8] rounded-lg text-sm font-semibold text-white disabled:opacity-40 hover:bg-[#00a992] transition-all"
          >
            <FileDown size={14} />
            匯出 PDF 報價
          </motion.button>
          <motion.button
            onClick={() => handleExport("excel")}
            animate={exportPulse === "excel" ? { scale: [1, 0.95, 1] } : {}}
            disabled={quoteItems.length === 0}
            className="w-full flex items-center justify-center gap-2 py-2.5 bg-[#f0f3f8] border border-[#dde3ed] rounded-lg text-sm text-[#5a6785] disabled:opacity-40 hover:border-[#d48a00]/50 hover:text-[#d48a00] transition-all"
          >
            <FileSpreadsheet size={14} />
            匯出 Excel 報價
          </motion.button>
        </div>
      </div>
    </div>
  );
}
