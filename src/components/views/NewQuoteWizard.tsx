import React, { useState, useMemo, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronRight,
  ChevronLeft,
  Check,
  Search,
  Plus,
  Minus,
  Trash2,
  FileDown,
  FileText,
  Building2,
  User,
  Phone,
  Mail,
  MapPin,
  Hash,
  Calendar,
  X,
  CheckSquare,
  Square,
  ChevronDown,
  ChevronUp,
  Printer,
} from "lucide-react";
import { PROJECT_TYPES, WORK_CATEGORIES, PRICE_DATABASE, type PriceItem } from "@/data/mockData";
import { cn } from "@/lib/utils";

// ── Types ─────────────────────────────────────────────────────────────────────

type PriceTier = "low" | "mid" | "high";

interface SelectedItem {
  item: PriceItem;
  quantity: number;
  tier: PriceTier;
}

interface ClientInfo {
  company: string;
  contact: string;
  phone: string;
  email: string;
  address: string;
}

interface ProjectInfo {
  name: string;
  ref: string;
  date: string;
  validity: string;
  notes: string;
}

// ── Step definitions ───────────────────────────────────────────────────────────

const STEPS = [
  { id: 1, label: "項目類型", labelEn: "Project Type" },
  { id: 2, label: "選擇工程項目", labelEn: "Select Items" },
  { id: 3, label: "數量及單價", labelEn: "Qty & Price" },
  { id: 4, label: "客戶資料", labelEn: "Client Info" },
  { id: 5, label: "預覽報價單", labelEn: "Preview" },
];

// ── Helpers ───────────────────────────────────────────────────────────────────

const fmt = (n: number) =>
  n.toLocaleString("zh-HK", { style: "currency", currency: "HKD", maximumFractionDigits: 0 });

const tierLabel: Record<PriceTier, string> = { low: "低", mid: "中", high: "高" };
const tierColor: Record<PriceTier, string> = {
  low: "bg-teal-500/20 text-teal-300 border-teal-500/40",
  mid: "bg-amber-500/20 text-amber-300 border-amber-500/40",
  high: "bg-red-500/20 text-red-400 border-red-500/40",
};
const tierPriceFn = (item: PriceItem, tier: PriceTier) =>
  tier === "low" ? item.lowPrice : tier === "mid" ? item.midPrice : item.highPrice;

// ── Main Component ─────────────────────────────────────────────────────────────

export default function NewQuoteWizard() {
  const [step, setStep] = useState(1);
  const [projectType, setProjectType] = useState<string>("");
  const [projectSearch, setProjectSearch] = useState("");
  const [selectedItems, setSelectedItems] = useState<SelectedItem[]>([]);
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set(["1"]));
  const [itemSearch, setItemSearch] = useState("");
  const [defaultTier, setDefaultTier] = useState<PriceTier>("mid");
  const [discount, setDiscount] = useState<number>(0);
  const [clientInfo, setClientInfo] = useState<ClientInfo>({
    company: "", contact: "", phone: "", email: "", address: "",
  });
  const [projectInfo, setProjectInfo] = useState<ProjectInfo>({
    name: "", ref: `QM-${Date.now().toString().slice(-6)}`, date: new Date().toISOString().slice(0, 10),
    validity: "30", notes: "",
  });
  const printRef = useRef<HTMLDivElement>(null);
  const [quoteLanguage, setQuoteLanguage] = useState<"zh" | "en" | "bilingual">("zh");

  // ── Derived ──────────────────────────────────────────────────────────────────

  const filteredProjectTypes = useMemo(
    () => PROJECT_TYPES.filter((t) => t.includes(projectSearch)),
    [projectSearch]
  );

  const filteredItems = useMemo(() => {
    if (!itemSearch) return PRICE_DATABASE;
    return PRICE_DATABASE.filter(
      (i) => i.name.includes(itemSearch) || i.nameEn.toLowerCase().includes(itemSearch.toLowerCase())
    );
  }, [itemSearch]);

  const selectedIds = useMemo(() => new Set(selectedItems.map((s) => s.item.id)), [selectedItems]);

  const subtotal = useMemo(
    () => selectedItems.reduce((acc, s) => acc + s.quantity * tierPriceFn(s.item, s.tier), 0),
    [selectedItems]
  );
  const discountAmt = Math.round(subtotal * (discount / 100));
  const total = subtotal - discountAmt;

  // ── Handlers ──────────────────────────────────────────────────────────────────

  function toggleItem(item: PriceItem) {
    if (selectedIds.has(item.id)) {
      setSelectedItems((prev) => prev.filter((s) => s.item.id !== item.id));
    } else {
      setSelectedItems((prev) => [...prev, { item, quantity: 1, tier: defaultTier }]);
    }
  }

  function updateQty(id: string, qty: number) {
    setSelectedItems((prev) =>
      prev.map((s) => (s.item.id === id ? { ...s, quantity: Math.max(0, qty) } : s))
    );
  }

  function updateTier(id: string, tier: PriceTier) {
    setSelectedItems((prev) => prev.map((s) => (s.item.id === id ? { ...s, tier } : s)));
  }

  function removeItem(id: string) {
    setSelectedItems((prev) => prev.filter((s) => s.item.id !== id));
  }

  function toggleCategory(catId: string) {
    setExpandedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(catId)) next.delete(catId);
      else next.add(catId);
      return next;
    });
  }

  function handlePrint() {
    window.print();
  }

  const canProceed = () => {
    if (step === 1) return !!projectType;
    if (step === 2) return selectedItems.length > 0;
    if (step === 3) return selectedItems.length > 0 && selectedItems.every((s) => s.quantity > 0);
    if (step === 4) return true; // client info is optional or valid
    return true;
  };

  // ── Render helpers ─────────────────────────────────────────────────────────────

  const StepIndicator = () => (
    <div className="flex items-center gap-0 mb-8">
      {STEPS.map((s, i) => (
        <div key={s.id} className="flex items-center">
          <button
            onClick={() => s.id < step && setStep(s.id)}
            className={cn(
              "flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-all border",
              step === s.id
                ? "bg-[#00C2A8] text-[#0F1117] border-[#00C2A8]"
                : s.id < step
                ? "bg-[#00C2A8]/10 text-[#00C2A8] border-[#00C2A8]/40 cursor-pointer hover:bg-[#00C2A8]/20"
                : "bg-[#1A1E2A] text-slate-500 border-slate-700 cursor-default"
            )}
          >
            <span className={cn(
              "w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold",
              step === s.id ? "bg-[#0F1117]/30" : s.id < step ? "bg-[#00C2A8]/30" : "bg-slate-700"
            )}>
              {s.id < step ? <Check size={10} /> : s.id}
            </span>
            <span className="hidden sm:inline">{s.label}</span>
          </button>
          {i < STEPS.length - 1 && (
            <div className={cn("w-6 h-px mx-0.5", s.id < step ? "bg-[#00C2A8]/40" : "bg-slate-700")} />
          )}
        </div>
      ))}
    </div>
  );

  // ── STEP 1: Project Type ───────────────────────────────────────────────────────
  const renderStep1 = () => (
    <div>
      <h2 className="font-['Syne'] text-xl font-bold text-white mb-1">選擇項目類型</h2>
      <p className="text-slate-400 text-sm mb-5 font-['IBM_Plex_Sans']">請選擇本次報價的工程類型</p>
      <div className="relative mb-4">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
        <input
          value={projectSearch}
          onChange={(e) => setProjectSearch(e.target.value)}
          placeholder="搜尋項目類型…"
          className="w-full bg-[#0F1117] border border-slate-700 rounded-lg pl-9 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#00C2A8] font-['IBM_Plex_Sans']"
        />
      </div>
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2 max-h-[420px] overflow-y-auto pr-1">
        {filteredProjectTypes.map((type) => (
          <motion.button
            key={type}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setProjectType(type)}
            className={cn(
              "rounded-xl border px-3 py-3 text-sm font-medium text-center transition-all font-['IBM_Plex_Sans']",
              projectType === type
                ? "bg-[#00C2A8]/20 border-[#00C2A8] text-[#00C2A8] shadow-[0_0_12px_rgba(0,194,168,0.25)]"
                : "bg-[#0F1117] border-slate-700 text-slate-300 hover:border-slate-500"
            )}
          >
            {projectType === type && <Check size={12} className="mx-auto mb-1" />}
            {type}
          </motion.button>
        ))}
      </div>
      {projectType && (
        <div className="mt-4 flex items-center gap-2 text-[#00C2A8] text-sm font-['IBM_Plex_Sans']">
          <Check size={14} />
          已選擇：<span className="font-semibold">{projectType}</span>
        </div>
      )}
    </div>
  );

  // ── STEP 2: Select Items ───────────────────────────────────────────────────────
  const renderStep2 = () => (
    <div className="flex gap-4 h-[500px]">
      {/* Left: Category+Item browser */}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="flex items-center gap-3 mb-3">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              value={itemSearch}
              onChange={(e) => setItemSearch(e.target.value)}
              placeholder="搜尋報價項目…"
              className="w-full bg-[#0F1117] border border-slate-700 rounded-lg pl-9 pr-4 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#00C2A8] font-['IBM_Plex_Sans']"
            />
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-['IBM_Plex_Sans']">
            預設報價:
            {(["low", "mid", "high"] as PriceTier[]).map((t) => (
              <button
                key={t}
                onClick={() => setDefaultTier(t)}
                className={cn(
                  "px-2 py-0.5 rounded-full border text-xs",
                  defaultTier === t ? tierColor[t] : "border-slate-700 text-slate-500"
                )}
              >
                {tierLabel[t]}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto space-y-2 pr-1">
          {itemSearch ? (
            <div className="space-y-1">
              {filteredItems.map((item) => (
                <ItemRow key={item.id} item={item} />
              ))}
              {filteredItems.length === 0 && (
                <p className="text-slate-500 text-sm text-center py-8 font-['IBM_Plex_Sans']">找不到相關項目</p>
              )}
            </div>
          ) : (
            WORK_CATEGORIES.map((cat) => {
              const catItems = PRICE_DATABASE.filter((i) => i.categoryId === cat.id);
              if (catItems.length === 0) return null;
              const expanded = expandedCategories.has(cat.id);
              const selectedCount = catItems.filter((i) => selectedIds.has(i.id)).length;
              return (
                <div key={cat.id} className="border border-slate-700/60 rounded-xl overflow-hidden">
                  <button
                    onClick={() => toggleCategory(cat.id)}
                    className="w-full flex items-center justify-between px-4 py-3 bg-[#1A1E2A] hover:bg-[#1E2438] transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-white font-['IBM_Plex_Sans']">{cat.name}</span>
                      <span className="text-xs text-slate-500 font-['IBM_Plex_Sans']">{cat.nameEn}</span>
                      {selectedCount > 0 && (
                        <span className="ml-1 bg-[#00C2A8]/20 text-[#00C2A8] text-xs px-2 py-0.5 rounded-full border border-[#00C2A8]/40">
                          {selectedCount}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-500">{catItems.length} 項</span>
                      {expanded ? <ChevronUp size={14} className="text-slate-400" /> : <ChevronDown size={14} className="text-slate-400" />}
                    </div>
                  </button>
                  {expanded && (
                    <div className="bg-[#0F1117] divide-y divide-slate-800/50">
                      {catItems.map((item) => (
                        <ItemRow key={item.id} item={item} />
                      ))}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Right: Selected basket */}
      <div className="w-56 flex flex-col bg-[#0F1117] border border-slate-700/60 rounded-xl p-3">
        <div className="text-xs font-semibold text-slate-300 mb-2 font-['IBM_Plex_Sans']">
          已選項目 ({selectedItems.length})
        </div>
        <div className="flex-1 overflow-y-auto space-y-1">
          {selectedItems.length === 0 && (
            <p className="text-slate-600 text-xs text-center pt-8 font-['IBM_Plex_Sans']">點選左側項目加入</p>
          )}
          {selectedItems.map((s) => (
            <div key={s.item.id} className="flex items-start gap-1.5 group">
              <div className="flex-1 min-w-0">
                <p className="text-xs text-slate-300 truncate font-['IBM_Plex_Sans']">{s.item.name}</p>
                <span className={cn("text-[10px] px-1.5 py-0.5 rounded-full border", tierColor[s.tier])}>
                  {tierLabel[s.tier]}
                </span>
              </div>
              <button onClick={() => removeItem(s.item.id)} className="opacity-0 group-hover:opacity-100 text-red-400 mt-0.5">
                <X size={12} />
              </button>
            </div>
          ))}
        </div>
        {selectedItems.length > 0 && (
          <div className="pt-2 border-t border-slate-700/60 mt-2">
            <p className="text-[10px] text-slate-500 font-['IBM_Plex_Sans']">預計金額範圍</p>
            <p className="text-xs text-[#00C2A8] font-['IBM_Plex_Mono'] font-semibold">
              {fmt(subtotal)}
            </p>
          </div>
        )}
      </div>
    </div>
  );

  function ItemRow({ item }: { item: PriceItem }) {
    const selected = selectedIds.has(item.id);
    return (
      <motion.button
        layout
        onClick={() => toggleItem(item)}
        className={cn(
          "w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors",
          selected ? "bg-[#00C2A8]/8" : "hover:bg-[#1A1E2A]/60"
        )}
      >
        <div className={cn("w-4 h-4 rounded border flex items-center justify-center flex-shrink-0",
          selected ? "bg-[#00C2A8] border-[#00C2A8]" : "border-slate-600"
        )}>
          {selected && <Check size={10} className="text-[#0F1117]" />}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm text-white truncate font-['IBM_Plex_Sans']">{item.name}</p>
          <p className="text-[11px] text-slate-500 font-['IBM_Plex_Sans']">{item.nameEn}</p>
        </div>
        <div className="text-right flex-shrink-0">
          <p className="text-xs text-slate-400 font-['IBM_Plex_Mono']">{item.unit}</p>
          <p className="text-xs text-amber-400 font-['IBM_Plex_Mono']">
            {fmt(item.midPrice)}
          </p>
        </div>
      </motion.button>
    );
  }

  // ── STEP 3: Qty & Price ────────────────────────────────────────────────────────
  const renderStep3 = () => (
    <div className="flex flex-col h-[500px]">
      <div className="flex items-center gap-4 mb-4">
        <h2 className="font-['Syne'] text-xl font-bold text-white">輸入數量及確認單價</h2>
        <div className="ml-auto flex items-center gap-2 text-xs text-slate-400 font-['IBM_Plex_Sans']">
          折扣 %:
          <input
            type="number"
            min={0}
            max={99}
            value={discount}
            onChange={(e) => setDiscount(Number(e.target.value))}
            className="w-14 bg-[#0F1117] border border-slate-700 rounded px-2 py-1 text-white text-xs text-center focus:outline-none focus:border-[#00C2A8] font-['IBM_Plex_Mono']"
          />
        </div>
      </div>

      {/* Table header */}
      <div className="grid grid-cols-[2fr_1fr_1fr_1fr_1fr] gap-2 px-4 py-2 bg-[#1A1E2A] rounded-t-lg border border-slate-700/60 border-b-0">
        {["項目", "單位", "報價等級", "數量", "小計"].map((h) => (
          <span key={h} className="text-[11px] text-slate-500 uppercase font-['IBM_Plex_Sans'] font-semibold">{h}</span>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto border border-slate-700/60 border-t-0 rounded-b-lg">
        {selectedItems.map((s, idx) => {
          const lineTotal = s.quantity * tierPriceFn(s.item, s.tier);
          return (
            <div
              key={s.item.id}
              className={cn(
                "grid grid-cols-[2fr_1fr_1fr_1fr_1fr] gap-2 px-4 py-3 items-center border-b border-slate-800/50 last:border-b-0 transition-colors",
                idx % 2 === 0 ? "bg-[#0F1117]" : "bg-[#111520]"
              )}
            >
              {/* Item name */}
              <div>
                <p className="text-sm text-white font-['IBM_Plex_Sans']">{s.item.name}</p>
                <p className="text-[11px] text-slate-500 font-['IBM_Plex_Sans']">{s.item.nameEn}</p>
              </div>

              {/* Unit */}
              <span className="text-xs text-slate-400 font-['IBM_Plex_Mono']">{s.item.unit}</span>

              {/* Tier selector */}
              <div className="flex gap-1">
                {(["low", "mid", "high"] as PriceTier[]).map((t) => (
                  <button
                    key={t}
                    onClick={() => updateTier(s.item.id, t)}
                    className={cn(
                      "flex-1 text-[10px] py-0.5 rounded border transition-all",
                      s.tier === t ? tierColor[t] : "border-slate-700 text-slate-600 hover:border-slate-500"
                    )}
                  >
                    {tierLabel[t]}
                    {s.tier === t && (
                      <span className="block font-['IBM_Plex_Mono'] text-[9px]">
                        {fmt(tierPriceFn(s.item, t))}
                      </span>
                    )}
                  </button>
                ))}
              </div>

              {/* Qty */}
              <div className="flex items-center gap-1">
                <button
                  onClick={() => updateQty(s.item.id, s.quantity - 1)}
                  className="w-6 h-6 rounded bg-slate-800 text-slate-400 hover:bg-slate-700 flex items-center justify-center"
                >
                  <Minus size={10} />
                </button>
                <input
                  type="number"
                  value={s.quantity}
                  onChange={(e) => updateQty(s.item.id, Number(e.target.value))}
                  className="w-14 text-center bg-[#0F1117] border border-slate-700 rounded px-1 py-0.5 text-sm text-white font-['IBM_Plex_Mono'] focus:outline-none focus:border-[#00C2A8]"
                />
                <button
                  onClick={() => updateQty(s.item.id, s.quantity + 1)}
                  className="w-6 h-6 rounded bg-slate-800 text-slate-400 hover:bg-slate-700 flex items-center justify-center"
                >
                  <Plus size={10} />
                </button>
              </div>

              {/* Subtotal */}
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-white font-['IBM_Plex_Mono']">
                  {fmt(lineTotal)}
                </span>
                <button onClick={() => removeItem(s.item.id)} className="text-red-500/50 hover:text-red-400">
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Summary */}
      <div className="mt-4 border border-slate-700/60 rounded-xl bg-[#1A1E2A] p-4 grid grid-cols-3 gap-4">
        <div>
          <p className="text-xs text-slate-500 font-['IBM_Plex_Sans']">小計</p>
          <p className="text-lg font-bold text-white font-['IBM_Plex_Mono']">{fmt(subtotal)}</p>
        </div>
        {discount > 0 && (
          <div>
            <p className="text-xs text-slate-500 font-['IBM_Plex_Sans']">折扣 ({discount}%)</p>
            <p className="text-lg font-bold text-red-400 font-['IBM_Plex_Mono']">-{fmt(discountAmt)}</p>
          </div>
        )}
        <div className={cn("col-span-1", discount === 0 ? "col-span-2" : "")}>
          <p className="text-xs text-slate-500 font-['IBM_Plex_Sans']">工程總額</p>
          <p className="text-2xl font-bold text-[#00C2A8] font-['IBM_Plex_Mono']">{fmt(total)}</p>
        </div>
      </div>
    </div>
  );

  // ── STEP 4: Client Info ────────────────────────────────────────────────────────
  const renderStep4 = () => (
    <div>
      <h2 className="font-['Syne'] text-xl font-bold text-white mb-5">客戶及工程資料</h2>

      {/* Quote Language Selector */}
      <div className="mb-6">
        <p className="text-xs text-slate-400 uppercase font-semibold mb-3 font-['IBM_Plex_Sans']">報價單語言</p>
        <div className="flex gap-2">
          {[
            { value: "zh", label: "中文", sublabel: "Chinese Only" },
            { value: "en", label: "English", sublabel: "English Only" },
            { value: "bilingual", label: "中英對照", sublabel: "Bilingual" },
          ].map(({ value, label, sublabel }) => (
            <button
              key={value}
              onClick={() => setQuoteLanguage(value as "zh" | "en" | "bilingual")}
              className={cn(
                "flex flex-col items-center px-5 py-2.5 rounded-lg border text-sm font-['IBM_Plex_Sans'] transition-all",
                quoteLanguage === value
                  ? "bg-[#00C2A8]/15 border-[#00C2A8] text-[#00C2A8]"
                  : "bg-[#0F1117] border-slate-700 text-slate-400 hover:border-slate-500 hover:text-slate-300"
              )}
            >
              <span className="font-semibold">{label}</span>
              <span className="text-[10px] opacity-70">{sublabel}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Client */}
        <div>
          <p className="text-xs text-slate-400 uppercase font-semibold mb-3 font-['IBM_Plex_Sans']">客戶資料</p>
          <div className="space-y-3">
            {[
              { key: "company", label: "公司名稱", icon: Building2, placeholder: "例: ABC Design Ltd" },
              { key: "contact", label: "聯絡人", icon: User, placeholder: "例: 陳先生" },
              { key: "phone", label: "電話", icon: Phone, placeholder: "例: 9123 4567" },
              { key: "email", label: "電郵", icon: Mail, placeholder: "例: info@abc.com" },
              { key: "address", label: "地址", icon: MapPin, placeholder: "例: 香港中環干諾道中…" },
            ].map(({ key, label, icon: Icon, placeholder }) => (
              <div key={key} className="relative">
                <Icon size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
                <input
                  value={clientInfo[key as keyof ClientInfo] || ""}
                  onChange={(e) => setClientInfo((p) => ({ ...p, [key]: e.target.value }))}
                  placeholder={placeholder}
                  className="w-full bg-[#0F1117] border border-slate-700 rounded-lg pl-9 pr-4 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-[#00C2A8] font-['IBM_Plex_Sans']"
                />
                <label className="absolute -top-2.5 left-3 bg-[#0F1117] px-1 text-[10px] text-slate-500 font-['IBM_Plex_Sans']">
                  {label}
                </label>
              </div>
            ))}
          </div>
        </div>

        {/* Project */}
        <div>
          <p className="text-xs text-slate-400 uppercase font-semibold mb-3 font-['IBM_Plex_Sans']">工程資料</p>
          <div className="space-y-3">
            {[
              { key: "name", label: "工程名稱", icon: FileText, placeholder: "例: 中環辦公室翻新工程" },
              { key: "ref", label: "報價編號", icon: Hash, placeholder: "QM-XXXXXX" },
              { key: "date", label: "報價日期", icon: Calendar, placeholder: "", type: "date" },
              { key: "validity", label: "有效期（天）", icon: Calendar, placeholder: "30" },
            ].map(({ key, label, icon: Icon, placeholder, type }) => (
              <div key={key} className="relative">
                <Icon size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
                <input
                  type={type || "text"}
                  value={projectInfo[key as keyof ProjectInfo] || ""}
                  onChange={(e) => setProjectInfo((p) => ({ ...p, [key]: e.target.value }))}
                  placeholder={placeholder}
                  className="w-full bg-[#0F1117] border border-slate-700 rounded-lg pl-9 pr-4 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-[#00C2A8] font-['IBM_Plex_Sans']"
                />
                <label className="absolute -top-2.5 left-3 bg-[#0F1117] px-1 text-[10px] text-slate-500 font-['IBM_Plex_Sans']">
                  {label}
                </label>
              </div>
            ))}
              <div className="relative mt-3">
                <textarea
                  value={projectInfo.notes}
                  onChange={(e) => setProjectInfo((p) => ({ ...p, notes: e.target.value }))}
                  placeholder="備注/特別條款…"
                  rows={3}
                  className="w-full bg-[#0F1117] border border-slate-700 rounded-lg px-4 pt-4 pb-2 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-[#00C2A8] font-['IBM_Plex_Sans'] resize-none"
                />
                <label className="absolute -top-2.5 left-3 bg-[#0F1117] px-1 text-[10px] text-slate-500 font-['IBM_Plex_Sans']">
                  備注 / T&C
                </label>
              </div>
          </div>
        </div>
      </div>
    </div>
  );

  // ── STEP 5: Preview ────────────────────────────────────────────────────────────
  const renderStep5 = () => {
    // Group items by category
    const grouped = WORK_CATEGORIES.map((cat) => ({
      cat,
      items: selectedItems.filter((s) => s.item.categoryId === cat.id),
    })).filter((g) => g.items.length > 0);

    return (
      <div className="flex flex-col h-full overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-['Syne'] text-xl font-bold text-white">報價單預覽</h2>
          <div className="flex gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-sm font-['IBM_Plex_Sans'] transition-colors"
            >
              <Printer size={14} />
              列印
            </button>
            <button
              onClick={handlePrint}
              className="flex items-center gap-2 px-4 py-2 bg-[#00C2A8] hover:bg-[#00C2A8]/90 text-[#0F1117] rounded-lg text-sm font-bold font-['IBM_Plex_Sans'] transition-colors"
            >
              <FileDown size={14} />
              輸出 PDF
            </button>
          </div>
        </div>

        {/* Quote document */}
        <div
          ref={printRef}
          id="quote-print-area"
          className="flex-1 overflow-y-auto bg-white rounded-xl shadow-2xl p-8 text-[#0F1117] font-['IBM_Plex_Sans'] print:shadow-none print:rounded-none"
        >
          {/* Header */}
          <div className="flex justify-between items-start mb-8 pb-6 border-b-2 border-[#0F1117]">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-gray-100 rounded-lg border border-gray-200 flex items-center justify-center text-gray-400 text-xs text-center leading-tight">
                Company<br />Logo
              </div>
              <div>
                <h1 className="text-2xl font-black font-['Syne'] tracking-tight text-[#0F1117]">QuoteMaster</h1>
                <p className="text-sm text-gray-500">工程報價管理系統</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold font-['Syne'] text-[#0F1117]">
                {quoteLanguage === "en" ? "QUOTATION" : "報 價 單"}
              </p>
              <p className="text-sm text-gray-500 font-['IBM_Plex_Mono']">
                {quoteLanguage === "zh" ? "QUOTATION" : quoteLanguage === "en" ? "工程報價" : "QUOTATION · 工程報價"}
              </p>
            </div>
          </div>

          {/* Meta info */}
          <div className="grid grid-cols-2 gap-8 mb-8">
            <div>
              <p className="text-[10px] uppercase font-bold text-gray-400 mb-2 tracking-widest">
                {quoteLanguage === "en" ? "CLIENT DETAILS" : quoteLanguage === "zh" ? "客戶資料" : "客戶資料 · CLIENT"}
              </p>
              <p className="font-bold text-base">{clientInfo.company || "—"}</p>
              <p className="text-sm text-gray-600">{clientInfo.contact}</p>
              <p className="text-sm text-gray-600">{clientInfo.phone}</p>
              <p className="text-sm text-gray-600">{clientInfo.email}</p>
              <p className="text-sm text-gray-600">{clientInfo.address}</p>
            </div>
            <div className="text-right">
              <div className="inline-grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                <span className="text-gray-400">{quoteLanguage === "en" ? "Quote No." : quoteLanguage === "zh" ? "報價編號" : "報價編號 / Quote No."}</span>
                <span className="font-['IBM_Plex_Mono'] font-semibold">{projectInfo.ref}</span>
                <span className="text-gray-400">{quoteLanguage === "en" ? "Project" : quoteLanguage === "zh" ? "工程名稱" : "工程名稱 / Project"}</span>
                <span className="font-semibold">{projectInfo.name || "—"}</span>
                <span className="text-gray-400">{quoteLanguage === "en" ? "Type" : quoteLanguage === "zh" ? "項目類型" : "項目類型 / Type"}</span>
                <span className="font-semibold">{projectType}</span>
                <span className="text-gray-400">{quoteLanguage === "en" ? "Date" : quoteLanguage === "zh" ? "報價日期" : "報價日期 / Date"}</span>
                <span className="font-['IBM_Plex_Mono']">{projectInfo.date}</span>
                <span className="text-gray-400">{quoteLanguage === "en" ? "Valid for" : quoteLanguage === "zh" ? "有效期" : "有效期 / Valid for"}</span>
                <span className="font-['IBM_Plex_Mono']">{projectInfo.validity} {quoteLanguage === "en" ? "days" : "天"}</span>
              </div>
            </div>
          </div>

          {/* Items table */}
          <table className="w-full text-sm mb-6">
            <thead>
              <tr className="bg-[#0F1117] text-white">
                <th className="text-left py-2 px-3 font-semibold text-xs uppercase tracking-wide rounded-tl-lg w-8">#</th>
                <th className="text-left py-2 px-3 font-semibold text-xs uppercase tracking-wide">
                  {quoteLanguage === "en" ? "Description" : quoteLanguage === "zh" ? "工程項目" : "工程項目 / Description"}
                </th>
                <th className="text-center py-2 px-3 font-semibold text-xs uppercase tracking-wide w-16">
                  {quoteLanguage === "en" ? "Unit" : quoteLanguage === "zh" ? "單位" : "Unit 單位"}
                </th>
                <th className="text-center py-2 px-3 font-semibold text-xs uppercase tracking-wide w-20">
                  {quoteLanguage === "en" ? "Qty" : quoteLanguage === "zh" ? "數量" : "Qty 數量"}
                </th>
                <th className="text-right py-2 px-3 font-semibold text-xs uppercase tracking-wide w-28">
                  {quoteLanguage === "en" ? "Unit Price" : quoteLanguage === "zh" ? "單價 (HKD)" : "單價 / Unit Price"}
                </th>
                <th className="text-right py-2 px-3 font-semibold text-xs uppercase tracking-wide rounded-tr-lg w-32">
                  {quoteLanguage === "en" ? "Amount" : quoteLanguage === "zh" ? "小計 (HKD)" : "小計 / Amount"}
                </th>
              </tr>
            </thead>
            <tbody>
              {grouped.map(({ cat, items }) => (
                <React.Fragment key={`group-${cat.id}`}>
                  <tr className="bg-gray-100">
                    <td colSpan={6} className="py-1.5 px-3 font-bold text-xs uppercase tracking-wider text-gray-600">
                      {quoteLanguage === "en" ? cat.nameEn : quoteLanguage === "zh" ? cat.name : `${cat.name} — ${cat.nameEn}`}
                    </td>
                  </tr>
                  {items.map((s, i) => (
                    <tr key={s.item.id} className={i % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                      <td className="py-2 px-3 text-gray-400 font-['IBM_Plex_Mono'] text-xs">{i + 1}</td>
                      <td className="py-2 px-3">
                        {quoteLanguage === "zh" && <p className="font-medium">{s.item.name}</p>}
                        {quoteLanguage === "en" && <p className="font-medium">{s.item.nameEn}</p>}
                        {quoteLanguage === "bilingual" && (
                          <>
                            <p className="font-medium">{s.item.name}</p>
                            <p className="text-xs text-gray-400">{s.item.nameEn}</p>
                          </>
                        )}
                      </td>
                      <td className="py-2 px-3 text-center text-gray-600 font-['IBM_Plex_Mono']">{s.item.unit}</td>
                      <td className="py-2 px-3 text-center font-['IBM_Plex_Mono'] font-semibold">{s.quantity}</td>
                      <td className="py-2 px-3 text-right font-['IBM_Plex_Mono']">
                        {tierPriceFn(s.item, s.tier).toLocaleString()}
                      </td>
                      <td className="py-2 px-3 text-right font-['IBM_Plex_Mono'] font-semibold">
                        {(s.quantity * tierPriceFn(s.item, s.tier)).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </React.Fragment>
              ))}
            </tbody>
          </table>

          {/* Totals */}
          <div className="flex justify-end">
            <div className="w-64">
              <div className="flex justify-between py-1.5 border-b border-gray-200 text-sm">
                <span className="text-gray-500">{quoteLanguage === "en" ? "Subtotal" : quoteLanguage === "zh" ? "小計" : "小計 / Subtotal"}</span>
                <span className="font-['IBM_Plex_Mono'] font-semibold">HKD {subtotal.toLocaleString()}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between py-1.5 border-b border-gray-200 text-sm">
                  <span className="text-gray-500">{quoteLanguage === "en" ? `Discount (${discount}%)` : quoteLanguage === "zh" ? `折扣 (${discount}%)` : `折扣 / Discount (${discount}%)`}</span>
                  <span className="font-['IBM_Plex_Mono'] text-red-600">-HKD {discountAmt.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between py-2.5 bg-[#0F1117] text-white px-3 rounded-lg mt-1">
                <span className="font-bold">{quoteLanguage === "en" ? "Total" : quoteLanguage === "zh" ? "工程總額" : "工程總額 / Total"}</span>
                <span className="font-['IBM_Plex_Mono'] font-bold text-lg">HKD {total.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Notes */}
          {projectInfo.notes && (
            <div className="mt-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
              <p className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-1">備注 / 條款及細則 (T&C)</p>
              <p className="text-sm text-gray-700 whitespace-pre-wrap">{projectInfo.notes}</p>
            </div>
          )}

          {/* Footer */}
          <div className="mt-8 pt-6 border-t border-gray-200 text-xs text-gray-400 flex justify-between">
            <p>本報價單由 QuoteMaster PMS 自動生成 · 如有查詢請聯絡我們</p>
            <p className="font-['IBM_Plex_Mono']">有效期至 {projectInfo.validity} 天</p>
          </div>
        </div>
      </div>
    );
  };

  // ── Main render ────────────────────────────────────────────────────────────────
  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-[#0F1117] h-full">
      {/* Print styles */}
      <style>{`
        @media print {
          body * { visibility: hidden; }
          #quote-print-area, #quote-print-area * { visibility: visible; }
          #quote-print-area { position: fixed; inset: 0; overflow: visible; background: white; padding: 24px; }
        }
      `}</style>

      {/* Top bar */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800/60 bg-[#0F1117]">
        <div className="flex items-center gap-3">
          <FileText size={18} className="text-[#00C2A8]" />
          <span className="font-['Syne'] font-bold text-white text-lg">新建報價單</span>
          {projectType && (
            <span className="text-xs bg-[#00C2A8]/10 text-[#00C2A8] border border-[#00C2A8]/30 px-2 py-0.5 rounded-full font-['IBM_Plex_Sans']">
              {projectType}
            </span>
          )}
        </div>
        <div className="text-xs text-slate-500 font-['IBM_Plex_Sans']">
          {selectedItems.length > 0 && (
            <span className="text-[#00C2A8] font-semibold">{selectedItems.length} 項 · {fmt(total)}</span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden p-6 relative">
        <StepIndicator />

        {step === 1 && renderStep1()}
        {step === 2 && renderStep2()}
        {step === 3 && renderStep3()}
        {step === 4 && renderStep4()}
        {step === 5 && renderStep5()}
      </div>

      {/* Bottom navigation */}
      {step < 5 && (
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-800/60 bg-[#0F1117] shrink-0">
          <button
            onClick={() => setStep((s) => s - 1)}
            disabled={step === 1}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-['IBM_Plex_Sans'] transition-all border",
              step === 1
                ? "border-slate-800 text-slate-700 cursor-default"
                : "border-slate-700 text-slate-300 hover:border-slate-500 hover:text-white"
            )}
          >
            <ChevronLeft size={16} />
            上一步
          </button>

          <div className="flex items-center gap-1">
            {STEPS.map((s) => (
              <div
                key={s.id}
                className={cn(
                  "w-2 h-2 rounded-full transition-all",
                  step === s.id ? "bg-[#00C2A8] w-4" : s.id < step ? "bg-[#00C2A8]/40" : "bg-slate-700"
                )}
              />
            ))}
          </div>

          <button
            onClick={() => {
              if (canProceed()) setStep((s) => s + 1);
            }}
            disabled={!canProceed()}
            className={cn(
              "flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-bold font-['IBM_Plex_Sans'] transition-all",
              !canProceed()
                ? "bg-slate-800 text-slate-600 cursor-not-allowed"
                : "bg-[#00C2A8] text-[#0F1117] hover:bg-[#00C2A8]/90 shadow-[0_0_16px_rgba(0,194,168,0.3)]"
            )}
          >
            {step === 4 ? "預覽報價單" : "下一步"}
            <ChevronRight size={16} />
          </button>
        </div>
      )}
      
      {step === 5 && (
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-800/60 bg-[#0F1117] shrink-0">
          <button
            onClick={() => setStep(4)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-['IBM_Plex_Sans'] transition-all border border-slate-700 text-slate-300 hover:border-slate-500 hover:text-white"
          >
            <ChevronLeft size={16} />
            返回修改
          </button>
          
          <button
            onClick={() => alert("Quote Saved!")}
            className="flex items-center gap-2 px-6 py-2 rounded-lg text-sm font-bold font-['IBM_Plex_Sans'] transition-all bg-[#00C2A8] text-[#0F1117] hover:bg-[#00C2A8]/90 shadow-[0_0_16px_rgba(0,194,168,0.3)]"
          >
            儲存報價單
            <Check size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
