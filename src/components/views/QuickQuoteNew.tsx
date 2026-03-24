import { useState, useMemo, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronDown,
  ChevronUp,
  Plus,
  FileDown,
  FileSpreadsheet,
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
  Check,
  PlusCircle,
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
import { cn } from "@/lib/utils";

// ── Types ────────────────────────────────
type ViewMode = "edit" | "preview";
type Tab = "items" | "info" | "terms" | "payment";

interface SavedQuote {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  sections: QuoteSection[];
  terms: QuoteTerms[];
  paymentSchedule: PaymentSchedule[];
  clientInfo: QuoteCompanyInfo;
  projectInfo: QuoteProjectInfo;
  discount: QuoteDiscount | null;
}

// ── Storage helpers ───────────────────────
const QUOTES_KEY = "qm_quick_quotes";
const ACTIVE_KEY = "qm_active_quote_id";

function loadQuotes(): SavedQuote[] {
  try {
    const raw = localStorage.getItem(QUOTES_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return [];
}

function persistQuotes(quotes: SavedQuote[]) {
  localStorage.setItem(QUOTES_KEY, JSON.stringify(quotes));
}

function makeNewQuote(name: string): SavedQuote {
  return {
    id: `quote-${Date.now()}`,
    name,
    createdAt: new Date().toISOString().split("T")[0],
    updatedAt: new Date().toISOString().split("T")[0],
    sections: JSON.parse(JSON.stringify(TEMPLATE_SECTIONS)),
    terms: JSON.parse(JSON.stringify(DEFAULT_TERMS)),
    paymentSchedule: JSON.parse(JSON.stringify(DEFAULT_PAYMENT_SCHEDULE)),
    clientInfo: JSON.parse(JSON.stringify(DEFAULT_CLIENT_INFO)),
    projectInfo: JSON.parse(JSON.stringify(DEFAULT_PROJECT_INFO)),
    discount: null,
  };
}

function nextQuoteName(quotes: SavedQuote[]): string {
  const nums = quotes
    .map((q) => {
      const m = q.name.match(/^報價 #(\d+)$/);
      return m ? parseInt(m[1], 10) : 0;
    })
    .filter((n) => n > 0);
  const next = nums.length > 0 ? Math.max(...nums) + 1 : 1;
  return `報價 #${String(next).padStart(3, "0")}`;
}

let _nextId = 5000;
const nextId = () => String(++_nextId);

// ── Quote Selector Dropdown ───────────────
function QuoteSelector({
  quotes,
  activeId,
  onSelect,
  onNew,
  onRename,
  onDelete,
}: {
  quotes: SavedQuote[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onNew: () => void;
  onRename: (id: string, name: string) => void;
  onDelete: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameVal, setRenameVal] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const active = quotes.find((q) => q.id === activeId);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((p) => !p)}
        className="flex items-center gap-2 px-3 py-2 bg-[#f0f3f8] border border-[#dde3ed] rounded-lg text-sm text-[#2a3448] hover:border-[#00C2A8]/50 transition-all min-w-[180px] max-w-[240px]"
      >
        <FileText size={13} className="text-[#00C2A8] flex-shrink-0" />
        <span className="flex-1 truncate font-medium text-left">{active?.name ?? "選擇報價"}</span>
        <ChevronDown size={13} className={cn("text-[#8a96aa] transition-transform flex-shrink-0", open && "rotate-180")} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
            className="absolute left-0 top-full mt-1 w-72 bg-white border border-[#dde3ed] rounded-xl shadow-xl z-50 overflow-hidden"
          >
            <div className="p-2 border-b border-[#dde3ed]">
              <button
                onClick={() => { onNew(); setOpen(false); }}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-[#00C2A8] hover:bg-[#00C2A8]/8 transition-all font-semibold"
              >
                <PlusCircle size={14} /> 新建報價
              </button>
            </div>
            <div className="max-h-64 overflow-y-auto">
              {quotes.length === 0 && (
                <div className="px-4 py-6 text-center text-sm text-[#8a96aa]">尚無已儲存報價</div>
              )}
              {quotes.map((q) => (
                <div
                  key={q.id}
                  className={cn(
                    "flex items-center gap-2 px-3 py-2 group hover:bg-[#f8fafc] transition-all",
                    q.id === activeId && "bg-[#00C2A8]/8"
                  )}
                >
                  {renamingId === q.id ? (
                    <input
                      autoFocus
                      value={renameVal}
                      onChange={(e) => setRenameVal(e.target.value)}
                      onBlur={() => { if (renameVal.trim()) onRename(q.id, renameVal.trim()); setRenamingId(null); }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") { if (renameVal.trim()) onRename(q.id, renameVal.trim()); setRenamingId(null); }
                        if (e.key === "Escape") setRenamingId(null);
                      }}
                      className="flex-1 text-sm bg-white border border-[#00C2A8] rounded px-2 py-1 focus:outline-none"
                      onClick={(e) => e.stopPropagation()}
                    />
                  ) : (
                    <button
                      className="flex-1 text-left min-w-0"
                      onClick={() => { onSelect(q.id); setOpen(false); }}
                    >
                      <div className="flex items-center gap-1.5">
                        {q.id === activeId && <Check size={11} className="text-[#00C2A8] flex-shrink-0" />}
                        <span className={cn("text-sm truncate", q.id === activeId ? "text-[#00C2A8] font-semibold" : "text-[#2a3448]")}>{q.name}</span>
                      </div>
                      <div className="text-[10px] text-[#b0b8c8] font-mono">{q.updatedAt}</div>
                    </button>
                  )}
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                    <button
                      onClick={(e) => { e.stopPropagation(); setRenamingId(q.id); setRenameVal(q.name); }}
                      className="p-1 rounded hover:bg-[#f0f3f8] text-[#8a96aa] hover:text-[#5a6785]"
                      title="重命名"
                    >
                      <Edit3 size={11} />
                    </button>
                    {quotes.length > 1 && (
                      <button
                        onClick={(e) => { e.stopPropagation(); onDelete(q.id); }}
                        className="p-1 rounded hover:bg-[#FF5C5C]/10 text-[#8a96aa] hover:text-[#FF5C5C]"
                        title="刪除"
                      >
                        <Trash2 size={11} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Main Component ────────────────────────
export default function QuickQuote() {
  // ── Multi-quote state ─────────────────
  const [quotes, setQuotes] = useState<SavedQuote[]>(() => {
    const loaded = loadQuotes();
    if (loaded.length > 0) return loaded;
    const initial = makeNewQuote("報價 #001");
    persistQuotes([initial]);
    return [initial];
  });

  const [activeQuoteId, setActiveQuoteId] = useState<string>(() => {
    const stored = localStorage.getItem(ACTIVE_KEY);
    const loaded = loadQuotes();
    if (stored && loaded.find((q) => q.id === stored)) return stored;
    return loaded[0]?.id ?? quotes[0]?.id;
  });

  // Persist active ID
  useEffect(() => {
    localStorage.setItem(ACTIVE_KEY, activeQuoteId);
  }, [activeQuoteId]);

  // ── Per-quote data (derived from active quote) ─
  const activeQuote = quotes.find((q) => q.id === activeQuoteId) ?? quotes[0];

  const sections = activeQuote?.sections ?? [];
  const terms = activeQuote?.terms ?? [];
  const paymentSchedule = activeQuote?.paymentSchedule ?? [];
  const clientInfo = activeQuote?.clientInfo ?? DEFAULT_CLIENT_INFO;
  const projectInfo = activeQuote?.projectInfo ?? DEFAULT_PROJECT_INFO;
  const discount = activeQuote?.discount ?? null;

  // ── Update helper – mutates the active quote and persists ─
  function updateActiveQuote(patch: Partial<Omit<SavedQuote, "id" | "name" | "createdAt">>) {
    const now = new Date().toISOString().split("T")[0];
    setQuotes((prev) => {
      const next = prev.map((q) =>
        q.id === activeQuoteId ? { ...q, ...patch, updatedAt: now } : q
      );
      persistQuotes(next);
      return next;
    });
  }

  const setSections = (updater: QuoteSection[] | ((p: QuoteSection[]) => QuoteSection[])) => {
    const next = typeof updater === "function" ? updater(sections) : updater;
    updateActiveQuote({ sections: next });
  };
  const setTerms = (updater: QuoteTerms[] | ((p: QuoteTerms[]) => QuoteTerms[])) => {
    const next = typeof updater === "function" ? updater(terms) : updater;
    updateActiveQuote({ terms: next });
  };
  const setPaymentSchedule = (updater: PaymentSchedule[] | ((p: PaymentSchedule[]) => PaymentSchedule[])) => {
    const next = typeof updater === "function" ? updater(paymentSchedule) : updater;
    updateActiveQuote({ paymentSchedule: next });
  };
  const setClientInfo = (info: QuoteCompanyInfo) => updateActiveQuote({ clientInfo: info });
  const setProjectInfo = (info: QuoteProjectInfo) => updateActiveQuote({ projectInfo: info });
  const setDiscount = (d: QuoteDiscount | null) => updateActiveQuote({ discount: d });

  // ── Quote management actions ──────────────
  const handleNewQuote = () => {
    const name = nextQuoteName(quotes);
    const q = makeNewQuote(name);
    setQuotes((prev) => {
      const next = [...prev, q];
      persistQuotes(next);
      return next;
    });
    setActiveQuoteId(q.id);
  };

  const handleRenameQuote = (id: string, name: string) => {
    setQuotes((prev) => {
      const next = prev.map((q) => (q.id === id ? { ...q, name } : q));
      persistQuotes(next);
      return next;
    });
  };

  const handleDeleteQuote = (id: string) => {
    setQuotes((prev) => {
      const next = prev.filter((q) => q.id !== id);
      persistQuotes(next);
      if (activeQuoteId === id && next.length > 0) setActiveQuoteId(next[0].id);
      return next;
    });
  };

  // ── UI state (local only, not persisted per-quote) ──
  const [viewMode, setViewMode] = useState<ViewMode>("edit");
  const [activeTab, setActiveTab] = useState<Tab>("items");
  const [editingCell, setEditingCell] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [showAddSection, setShowAddSection] = useState(false);
  const [newSectionTitle, setNewSectionTitle] = useState("");
  const [editingTerm, setEditingTerm] = useState<string | null>(null);
  const [exportPulse, setExportPulse] = useState<string | null>(null);
  const [showDiscountPanel, setShowDiscountPanel] = useState(false);

  // Calculations
  const sectionTotals = useMemo(() => {
    const map: Record<string, number> = {};
    sections.forEach((sec) => {
      map[sec.id] = sec.items.reduce((sum, item) => {
        if (item.isTBC || item.isFree) return sum;
        return sum + item.total;
      }, 0);
    });
    return map;
  }, [sections]);

  const buildCostTotal = useMemo(
    () => Object.values(sectionTotals).reduce((a, b) => a + b, 0),
    [sectionTotals]
  );

  const discountAmount = useMemo(() => {
    if (!discount) return 0;
    return discount.type === "percentage"
      ? Math.round((buildCostTotal * discount.value) / 100)
      : discount.value;
  }, [discount, buildCostTotal]);

  const grandTotal = buildCostTotal - discountAmount;

  const totalItems = useMemo(
    () => sections.reduce((sum, sec) => sum + sec.items.length, 0),
    [sections]
  );

  // Section ops
  const toggleSectionExpand = (id: string) =>
    setSections((p) => p.map((s) => (s.id === id ? { ...s, isExpanded: !s.isExpanded } : s)));

  const toggleSectionOptional = (id: string) =>
    setSections((p) => p.map((s) => (s.id === id ? { ...s, isOptional: !s.isOptional } : s)));

  const deleteSection = (id: string) =>
    setSections((p) => p.filter((s) => s.id !== id));

  const addSection = () => {
    if (!newSectionTitle.trim()) return;
    setSections((p) => [
      ...p,
      { id: "sec-" + nextId(), title: newSectionTitle.trim(), isOptional: false, isExpanded: true, items: [] },
    ]);
    setNewSectionTitle("");
    setShowAddSection(false);
  };

  const duplicateSection = (id: string) => {
    setSections((p) => {
      const idx = p.findIndex((s) => s.id === id);
      if (idx < 0) return p;
      const orig = p[idx];
      const copy: QuoteSection = {
        ...JSON.parse(JSON.stringify(orig)),
        id: "sec-" + nextId(),
        title: orig.title + " (Copy)",
        items: orig.items.map((item: QuoteLineItem) => ({ ...item, id: nextId() })),
      };
      const next = [...p];
      next.splice(idx + 1, 0, copy);
      return next;
    });
  };

  // Item ops
  const updateItem = (secId: string, itemId: string, updates: Partial<QuoteLineItem>) => {
    setSections((p) =>
      p.map((sec) => {
        if (sec.id !== secId) return sec;
        return {
          ...sec,
          items: sec.items.map((item) => {
            if (item.id !== itemId) return item;
            const u = { ...item, ...updates };
            if ("unitPrice" in updates || "qty" in updates) u.total = u.unitPrice * u.qty;
            return u;
          }),
        };
      })
    );
  };

  const deleteItem = (secId: string, itemId: string) =>
    setSections((p) =>
      p.map((sec) =>
        sec.id !== secId ? sec : { ...sec, items: sec.items.filter((i) => i.id !== itemId) }
      )
    );

  const addItem = (secId: string) => {
    setSections((p) =>
      p.map((sec) => {
        if (sec.id !== secId) return sec;
        const codes = sec.items.map((i) => i.itemCode);
        const last = codes[codes.length - 1] || "";
        let nextCode = /^[a-y]$/.test(last)
          ? String.fromCharCode(last.charCodeAt(0) + 1)
          : String(sec.items.length + 1);
        return {
          ...sec,
          items: [
            ...sec.items,
            { id: nextId(), itemCode: nextCode, description: "New item", unitPrice: 0, qty: 1, unit: "nr", total: 0 },
          ],
        };
      })
    );
  };

  // Term ops
  const updateTerm = (id: string, updates: Partial<QuoteTerms>) =>
    setTerms((p) => p.map((t) => (t.id === id ? { ...t, ...updates } : t)));
  const addTerm = () =>
    setTerms((p) => [...p, { id: "t-" + nextId(), title: "New Term", content: "Enter terms here..." }]);
  const deleteTerm = (id: string) => setTerms((p) => p.filter((t) => t.id !== id));

  const handleExport = (type: string) => {
    setExportPulse(type);
    setTimeout(() => setExportPulse(null), 600);
  };

  const filteredSections = useMemo(() => {
    if (!searchQuery.trim()) return sections;
    return sections.map((sec) => ({
      ...sec,
      items: sec.items.filter(
        (item) =>
          item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.itemCode.toLowerCase().includes(searchQuery.toLowerCase())
      ),
    }));
  }, [sections, searchQuery]);

  const TABS: { id: Tab; label: string; icon: typeof FileText }[] = [
    { id: "items", label: "工程項目", icon: FileText },
    { id: "info", label: "客戶/專案", icon: Building2 },
    { id: "terms", label: "條款細則", icon: Settings2 },
    { id: "payment", label: "付款安排", icon: Tag },
  ];

  return (
    <div className="flex-1 flex overflow-hidden bg-[#F0F3F8]">
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Toolbar */}
        <div className="px-5 py-3 border-b border-[#dde3ed] flex items-center justify-between bg-white">
          <div className="flex items-center gap-3">
            {/* Quote selector */}
            <QuoteSelector
              quotes={quotes}
              activeId={activeQuoteId}
              onSelect={(id) => { setActiveQuoteId(id); setViewMode("edit"); setActiveTab("items"); }}
              onNew={handleNewQuote}
              onRename={handleRenameQuote}
              onDelete={handleDeleteQuote}
            />
            <div className="w-px h-5 bg-[#dde3ed]" />
            {TABS.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all",
                    activeTab === tab.id
                      ? "bg-[#00C2A8]/10 text-[#00C2A8] font-semibold"
                      : "text-[#5a6785] hover:bg-[#f0f3f8]"
                  )}
                >
                  <Icon size={14} />
                  {tab.label}
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-2">
            {activeTab === "items" && (
              <div className="relative">
                <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8a96aa]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="搜尋項目..."
                  className="bg-[#f0f3f8] border border-[#dde3ed] rounded-lg text-sm pl-9 pr-3 py-2 text-[#2a3448] focus:outline-none focus:border-[#00C2A8] w-44 font-mono shadow-sm"
                />
              </div>
            )}
            <div className="flex items-center gap-1 ml-2 border-l border-[#dde3ed] pl-2">
              <button
                onClick={() => setViewMode("edit")}
                className={cn(
                  "flex items-center gap-1 px-3 py-2 rounded-lg text-sm transition-all",
                  viewMode === "edit" ? "bg-[#00C2A8]/10 text-[#00C2A8] font-semibold" : "text-[#8a96aa] hover:text-[#5a6785]"
                )}
              >
                <Edit3 size={13} /> 編輯
              </button>
              <button
                onClick={() => setViewMode("preview")}
                className={cn(
                  "flex items-center gap-1 px-3 py-2 rounded-lg text-sm transition-all",
                  viewMode === "preview" ? "bg-[#00C2A8]/10 text-[#00C2A8] font-semibold" : "text-[#8a96aa] hover:text-[#5a6785]"
                )}
              >
                <Eye size={13} /> 預覽
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5">
          {viewMode === "edit" ? (
            <AnimatePresence mode="wait">
              {activeTab === "items" && (
                <motion.div key="items" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-4">
                  {filteredSections.map((section, sIdx) => (
                    <SectionEditor
                      key={section.id}
                      section={section}
                      sectionIndex={sIdx + 1}
                      sectionTotal={sectionTotals[section.id] || 0}
                      onToggleExpand={() => toggleSectionExpand(section.id)}
                      onToggleOptional={() => toggleSectionOptional(section.id)}
                      onDelete={() => deleteSection(section.id)}
                      onDuplicate={() => duplicateSection(section.id)}
                      onUpdateItem={(itemId, updates) => updateItem(section.id, itemId, updates)}
                      onDeleteItem={(itemId) => deleteItem(section.id, itemId)}
                      onAddItem={() => addItem(section.id)}
                      editingCell={editingCell}
                      setEditingCell={setEditingCell}
                      onUpdateSectionTitle={(title) =>
                        setSections((p) => p.map((s) => (s.id === section.id ? { ...s, title } : s)))
                      }
                    />
                  ))}
                  {showAddSection ? (
                    <div className="bg-white rounded-xl border border-dashed border-[#00C2A8]/50 p-4 flex items-center gap-3">
                      <input
                        type="text"
                        value={newSectionTitle}
                        onChange={(e) => setNewSectionTitle(e.target.value)}
                        placeholder="輸入新分類名稱..."
                        className="flex-1 bg-[#f0f3f8] border border-[#dde3ed] rounded-lg text-sm px-3 py-2 text-[#2a3448] focus:outline-none focus:border-[#00C2A8]"
                        autoFocus
                        onKeyDown={(e) => e.key === "Enter" && addSection()}
                      />
                      <button onClick={addSection} className="px-4 py-2 bg-[#00C2A8] rounded-lg text-sm font-semibold text-white hover:bg-[#00a992]">新增</button>
                      <button onClick={() => setShowAddSection(false)} className="p-2 text-[#8a96aa] hover:text-[#FF5C5C]"><X size={16} /></button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setShowAddSection(true)}
                      className="w-full py-3 border-2 border-dashed border-[#dde3ed] rounded-xl text-sm text-[#8a96aa] hover:text-[#00C2A8] hover:border-[#00C2A8]/40 transition-all flex items-center justify-center gap-2"
                    >
                      <Plus size={14} /> 新增工程分類
                    </button>
                  )}
                </motion.div>
              )}
              {activeTab === "info" && (
                <motion.div key="info" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
                  <InfoEditor clientInfo={clientInfo} projectInfo={projectInfo} onUpdateClient={setClientInfo} onUpdateProject={setProjectInfo} />
                </motion.div>
              )}
              {activeTab === "terms" && (
                <motion.div key="terms" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-4">
                  {terms.map((term, idx) => (
                    <TermEditor
                      key={term.id}
                      term={term}
                      index={idx}
                      isEditing={editingTerm === term.id}
                      onEdit={() => setEditingTerm(editingTerm === term.id ? null : term.id)}
                      onUpdate={(updates) => updateTerm(term.id, updates)}
                      onDelete={() => deleteTerm(term.id)}
                    />
                  ))}
                  <button onClick={addTerm} className="w-full py-3 border-2 border-dashed border-[#dde3ed] rounded-xl text-sm text-[#8a96aa] hover:text-[#00C2A8] hover:border-[#00C2A8]/40 transition-all flex items-center justify-center gap-2">
                    <Plus size={14} /> 新增條款
                  </button>
                </motion.div>
              )}
              {activeTab === "payment" && (
                <motion.div key="payment" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
                  <PaymentEditor schedule={paymentSchedule} grandTotal={grandTotal} onUpdate={setPaymentSchedule} />
                </motion.div>
              )}
            </AnimatePresence>
          ) : (
            <QuotePreview
              sections={sections}
              sectionTotals={sectionTotals}
              buildCostTotal={buildCostTotal}
              discount={discount}
              discountAmount={discountAmount}
              grandTotal={grandTotal}
              clientInfo={clientInfo}
              projectInfo={projectInfo}
              terms={terms}
              paymentSchedule={paymentSchedule}
            />
          )}
        </div>
      </div>

      {/* Right sidebar */}
      <div className="w-72 border-l border-[#dde3ed] flex flex-col bg-white shadow-sm flex-shrink-0">
        <div className="p-4 border-b border-[#dde3ed]">
          <div className="flex items-center gap-2 mb-1">
            <Zap size={15} className="text-[#00C2A8]" />
            <h3 className="text-base font-semibold text-[#1a2035]" style={{ fontFamily: "Syne, sans-serif" }}>報價概覽</h3>
          </div>
          <p className="text-xs text-[#00C2A8] font-semibold truncate">{activeQuote?.name}</p>
          <p className="text-xs text-[#8a96aa] font-mono">{projectInfo.quoteNumber}</p>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          <div className="space-y-1.5">
            <SummaryRow label="客戶" value={clientInfo.name || "—"} />
            <SummaryRow label="日期" value={projectInfo.date} />
            <SummaryRow label="分類數" value={String(sections.length)} />
            <SummaryRow label="工程項目" value={`${totalItems} 項`} />
          </div>
          <div className="border-t border-[#dde3ed] pt-3 space-y-2">
            <div className="text-xs text-[#8a96aa] font-mono mb-2">SECTION BREAKDOWN</div>
            {sections.map((sec) => (
              <div key={sec.id} className="flex justify-between text-sm">
                <span className={cn("truncate flex-1 mr-2", sec.isOptional ? "text-[#b0b8c8]" : "text-[#5a6785]")}>{sec.title}</span>
                <span className="text-[#2a3448] font-mono flex-shrink-0 text-xs">${(sectionTotals[sec.id] || 0).toLocaleString()}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-[#dde3ed] pt-3 space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm text-[#5a6785]">成本合計</span>
              <span className="text-lg font-bold font-mono text-[#1a2035]">${buildCostTotal.toLocaleString()}</span>
            </div>
            {discount && (
              <div className="flex justify-between items-center">
                <span className="text-sm text-[#FF5C5C]">折扣 {discount.type === "percentage" ? `(${discount.value}%)` : ""}</span>
                <span className="text-sm font-mono text-[#FF5C5C]">-${discountAmount.toLocaleString()}</span>
              </div>
            )}
            <div className="bg-[#00C2A8]/8 border border-[#00C2A8]/25 rounded-xl p-3">
              <div className="text-xs text-[#5a6785] mb-1">最終報價</div>
              <div className="text-xl font-bold font-mono text-[#00C2A8]">${grandTotal.toLocaleString()}</div>
              {discount && <div className="text-xs text-[#FF5C5C]/70 mt-1 font-mono">{discount.label}</div>}
            </div>
            <button
              onClick={() => setShowDiscountPanel(!showDiscountPanel)}
              className="w-full flex items-center justify-center gap-2 py-2 border border-dashed border-[#F5A623]/50 rounded-lg text-sm text-[#F5A623] hover:bg-[#F5A623]/5 transition-all"
            >
              <Percent size={13} /> {discount ? "修改折扣" : "添加折扣"}
            </button>
            {showDiscountPanel && (
              <DiscountPanel
                discount={discount}
                onApply={(d) => { setDiscount(d); setShowDiscountPanel(false); }}
                onRemove={() => { setDiscount(null); setShowDiscountPanel(false); }}
              />
            )}
          </div>
        </div>
        <div className="p-4 border-t border-[#dde3ed] space-y-2">
          <motion.button
            onClick={() => handleExport("pdf")}
            animate={exportPulse === "pdf" ? { scale: [1, 0.95, 1] } : {}}
            className="w-full flex items-center justify-center gap-2 py-2.5 bg-[#00C2A8] rounded-lg text-sm font-semibold text-white hover:bg-[#00a992] transition-all"
          >
            <FileDown size={14} /> 匯出 PDF 報價
          </motion.button>
          <motion.button
            onClick={() => handleExport("excel")}
            animate={exportPulse === "excel" ? { scale: [1, 0.95, 1] } : {}}
            className="w-full flex items-center justify-center gap-2 py-2.5 bg-[#f0f3f8] border border-[#dde3ed] rounded-lg text-sm text-[#5a6785] hover:border-[#d48a00]/50 hover:text-[#d48a00] transition-all"
          >
            <FileSpreadsheet size={14} /> 匯出 Excel 報價
          </motion.button>
        </div>
      </div>
    </div>
  );
}

// ── Helpers ─────────────────────────────
function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-[#8a96aa]">{label}</span>
      <span className="text-[#2a3448] font-mono text-xs truncate max-w-[140px]">{value}</span>
    </div>
  );
}

// ── Section Editor ──────────────────────
function SectionEditor({
  section, sectionIndex, sectionTotal,
  onToggleExpand, onToggleOptional, onDelete, onDuplicate,
  onUpdateItem, onDeleteItem, onAddItem,
  editingCell, setEditingCell, onUpdateSectionTitle,
}: {
  section: QuoteSection; sectionIndex: number; sectionTotal: number;
  onToggleExpand: () => void; onToggleOptional: () => void; onDelete: () => void; onDuplicate: () => void;
  onUpdateItem: (itemId: string, updates: Partial<QuoteLineItem>) => void;
  onDeleteItem: (itemId: string) => void; onAddItem: () => void;
  editingCell: string | null; setEditingCell: (id: string | null) => void;
  onUpdateSectionTitle: (title: string) => void;
}) {
  const [editTitle, setEditTitle] = useState(false);
  const [titleVal, setTitleVal] = useState(section.title);

  return (
    <div className={cn("bg-white rounded-xl border overflow-hidden shadow-sm", section.isOptional ? "border-[#F5A623]/30" : "border-[#dde3ed]")}>
      <div
        className={cn("flex items-center justify-between px-4 py-3 border-b cursor-pointer select-none", section.isOptional ? "bg-[#F5A623]/5 border-[#F5A623]/20" : "bg-[#f8fafc] border-[#dde3ed]")}
        onClick={onToggleExpand}
      >
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <span className="w-7 h-7 rounded-lg bg-[#00C2A8]/10 flex items-center justify-center text-xs font-bold font-mono text-[#00C2A8] flex-shrink-0">{sectionIndex}</span>
          {editTitle ? (
            <input
              type="text" value={titleVal} onChange={(e) => setTitleVal(e.target.value)}
              onBlur={() => { onUpdateSectionTitle(titleVal); setEditTitle(false); }}
              onKeyDown={(e) => { if (e.key === "Enter") { onUpdateSectionTitle(titleVal); setEditTitle(false); } }}
              onClick={(e) => e.stopPropagation()}
              className="flex-1 bg-white border border-[#00C2A8] rounded px-2 py-1 text-sm font-semibold text-[#1a2035] focus:outline-none"
              autoFocus
            />
          ) : (
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-sm font-semibold text-[#1a2035] truncate" style={{ fontFamily: "Syne, sans-serif" }}>{section.title}</span>
              {section.titleEn && <span className="text-xs text-[#8a96aa] hidden lg:block">({section.titleEn})</span>}
              {section.isOptional && <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#F5A623]/15 text-[#F5A623] font-mono font-semibold flex-shrink-0">OPTIONAL</span>}
            </div>
          )}
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <span className="text-sm font-mono font-semibold text-[#1a2035]">${sectionTotal.toLocaleString()}</span>
          <span className="text-xs font-mono text-[#8a96aa]">({section.items.length}項)</span>
          <div className="flex items-center gap-0.5 ml-2 border-l border-[#dde3ed] pl-2" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => { setEditTitle(!editTitle); setTitleVal(section.title); }} className="p-1.5 rounded hover:bg-[#f0f3f8] text-[#8a96aa] hover:text-[#5a6785]" title="編輯標題"><Edit3 size={12} /></button>
            <button onClick={() => onToggleOptional()} className="p-1.5 rounded hover:bg-[#f0f3f8] text-[#8a96aa] hover:text-[#F5A623]" title="選擇性">
              {section.isOptional ? <ToggleRight size={14} className="text-[#F5A623]" /> : <ToggleLeft size={14} />}
            </button>
            <button onClick={() => onDuplicate()} className="p-1.5 rounded hover:bg-[#f0f3f8] text-[#8a96aa] hover:text-[#5a6785]" title="複製"><Copy size={12} /></button>
            <button onClick={() => onDelete()} className="p-1.5 rounded hover:bg-[#FF5C5C]/10 text-[#8a96aa] hover:text-[#FF5C5C]" title="刪除"><Trash2 size={12} /></button>
          </div>
          {section.isExpanded ? <ChevronUp size={16} className="text-[#8a96aa]" /> : <ChevronDown size={16} className="text-[#8a96aa]" />}
        </div>
      </div>
      <AnimatePresence>
        {section.isExpanded && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }}>
            <table className="w-full">
              <thead>
                <tr className="bg-[#f8fafc]/50 border-b border-[#dde3ed]">
                  <th className="text-left text-[10px] text-[#8a96aa] font-mono px-4 py-2 w-10">#</th>
                  <th className="text-left text-[10px] text-[#8a96aa] font-mono px-2 py-2">Description</th>
                  <th className="text-right text-[10px] text-[#8a96aa] font-mono px-2 py-2 w-24">Unit Price</th>
                  <th className="text-center text-[10px] text-[#8a96aa] font-mono px-2 py-2 w-20">Qty</th>
                  <th className="text-center text-[10px] text-[#8a96aa] font-mono px-2 py-2 w-16">Unit</th>
                  <th className="text-right text-[10px] text-[#8a96aa] font-mono px-2 py-2 w-28">Total HK$</th>
                  <th className="w-10 px-2 py-2"></th>
                </tr>
              </thead>
              <tbody>
                {section.items.map((item) => (
                  <ItemRow key={item.id} item={item} sectionId={section.id} editingCell={editingCell} setEditingCell={setEditingCell}
                    onUpdate={(updates) => onUpdateItem(item.id, updates)} onDelete={() => onDeleteItem(item.id)} />
                ))}
              </tbody>
            </table>
            <div className="px-4 py-2 border-t border-[#dde3ed]/50">
              <button onClick={onAddItem} className="flex items-center gap-1.5 text-xs text-[#8a96aa] hover:text-[#00C2A8] transition-all">
                <Plus size={12} /> 新增項目
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Item Row ────────────────────────────
function ItemRow({
  item, sectionId, editingCell, setEditingCell, onUpdate, onDelete,
}: {
  item: QuoteLineItem; sectionId: string; editingCell: string | null; setEditingCell: (id: string | null) => void;
  onUpdate: (updates: Partial<QuoteLineItem>) => void; onDelete: () => void;
}) {
  const cellId = (field: string) => `${sectionId}-${item.id}-${field}`;
  const isEd = (field: string) => editingCell === cellId(field);

  const EditCell = ({ field, value, type = "text", align = "left", cls = "", display, mono = false }: {
    field: keyof QuoteLineItem; value: string | number; type?: string; align?: string; cls?: string; display?: string; mono?: boolean;
  }) => {
    const [v, setV] = useState(String(value));
    const blur = () => {
      setEditingCell(null);
      const nv = type === "number" ? parseFloat(v) || 0 : v;
      if (nv !== value) onUpdate({ [field]: nv });
    };
    if (isEd(field)) {
      return (
        <input type={type} value={v} onChange={(e) => setV(e.target.value)} onBlur={blur} onKeyDown={(e) => e.key === "Enter" && blur()}
          className={cn("w-full bg-[#00C2A8]/5 border border-[#00C2A8] rounded px-1.5 py-1 text-sm focus:outline-none",
            align === "right" && "text-right", align === "center" && "text-center", mono && "font-mono", cls)}
          autoFocus />
      );
    }
    return (
      <span onClick={() => { setEditingCell(cellId(field)); setV(String(value)); }}
        className={cn("cursor-pointer hover:bg-[#00C2A8]/5 rounded px-1.5 py-1 inline-block transition-colors text-sm",
          align === "right" && "text-right", mono && "font-mono", cls)}
        title="點擊編輯">
        {display || String(value)}
      </span>
    );
  };

  return (
    <tr className={cn("border-b border-[#dde3ed]/50 hover:bg-[#f8fafc] transition-colors group", (item.isTBC || item.isFree) && "opacity-60")}>
      <td className="px-4 py-2"><span className="text-xs font-mono text-[#8a96aa]">{item.itemCode}</span></td>
      <td className="px-2 py-2">
        <div className="flex items-center gap-1">
          <EditCell field="description" value={item.description} cls="text-[#1a2035] flex-1" />
          {item.isFree && <span className="text-[9px] px-1 py-0.5 rounded bg-[#00C2A8]/10 text-[#00C2A8] font-mono flex-shrink-0">FREE</span>}
          {item.isTBC && <span className="text-[9px] px-1 py-0.5 rounded bg-[#F5A623]/10 text-[#F5A623] font-mono flex-shrink-0">TBC</span>}
        </div>
        {item.note && <div className="text-[10px] text-[#F5A623] italic mt-0.5 ml-1.5">⚠ {item.note}</div>}
      </td>
      <td className="px-2 py-2 text-right">
        {!item.isFree && !item.isTBC ? (
          <EditCell field="unitPrice" value={item.unitPrice} type="number" align="right" mono display={`$${item.unitPrice.toLocaleString()}`} cls="text-[#5a6785]" />
        ) : <span className="text-xs text-[#b0b8c8] font-mono">—</span>}
      </td>
      <td className="px-2 py-2 text-center"><EditCell field="qty" value={item.qty} type="number" align="center" mono cls="text-[#5a6785]" /></td>
      <td className="px-2 py-2 text-center"><EditCell field="unit" value={item.unit} align="center" mono cls="text-[#8a96aa]" /></td>
      <td className="px-2 py-2 text-right">
        {item.isFree ? <span className="text-sm font-mono text-[#00C2A8]">Free</span>
         : item.isTBC ? <span className="text-sm font-mono text-[#F5A623]">TBC</span>
         : item.note === "by NSC" ? <span className="text-sm font-mono text-[#8a96aa]">by NSC</span>
         : <span className="text-sm font-mono font-semibold text-[#1a2035]">${item.total.toLocaleString()}</span>}
      </td>
      <td className="px-2 py-2">
        <button onClick={onDelete} className="p-1 rounded opacity-0 group-hover:opacity-100 hover:bg-[#FF5C5C]/10 text-[#c0c8d8] hover:text-[#FF5C5C] transition-all">
          <Trash2 size={11} />
        </button>
      </td>
    </tr>
  );
}

// ── Info Editor ─────────────────────────
function InfoEditor({ clientInfo, projectInfo, onUpdateClient, onUpdateProject }: {
  clientInfo: QuoteCompanyInfo; projectInfo: QuoteProjectInfo;
  onUpdateClient: (i: QuoteCompanyInfo) => void; onUpdateProject: (i: QuoteProjectInfo) => void;
}) {
  const Field = ({ icon: Icon, label, value, onChange }: { icon: typeof Building2; label: string; value: string; onChange: (v: string) => void }) => (
    <div className="flex items-center gap-3">
      <div className="w-8 h-8 rounded-lg bg-[#f0f3f8] flex items-center justify-center flex-shrink-0"><Icon size={14} className="text-[#8a96aa]" /></div>
      <div className="flex-1">
        <label className="text-[10px] text-[#8a96aa] font-mono uppercase">{label}</label>
        <input type="text" value={value} onChange={(e) => onChange(e.target.value)}
          className="w-full bg-transparent border-b border-[#dde3ed] text-sm text-[#1a2035] py-1 focus:outline-none focus:border-[#00C2A8] transition-colors" />
      </div>
    </div>
  );

  return (
    <div className="grid grid-cols-2 gap-5">
      <div className="bg-white rounded-xl border border-[#dde3ed] p-5 shadow-sm">
        <h4 className="text-sm font-semibold text-[#1a2035] mb-4 flex items-center gap-2" style={{ fontFamily: "Syne, sans-serif" }}>
          <Building2 size={15} className="text-[#00C2A8]" /> 客戶資料
        </h4>
        <div className="space-y-4">
          <Field icon={Building2} label="Company Name" value={clientInfo.name} onChange={(v) => onUpdateClient({ ...clientInfo, name: v })} />
          <Field icon={MapPin} label="Address" value={clientInfo.address} onChange={(v) => onUpdateClient({ ...clientInfo, address: v })} />
          <Field icon={User} label="Attention" value={clientInfo.attn} onChange={(v) => onUpdateClient({ ...clientInfo, attn: v })} />
          <Field icon={Phone} label="Tel" value={clientInfo.tel} onChange={(v) => onUpdateClient({ ...clientInfo, tel: v })} />
        </div>
      </div>
      <div className="bg-white rounded-xl border border-[#dde3ed] p-5 shadow-sm">
        <h4 className="text-sm font-semibold text-[#1a2035] mb-4 flex items-center gap-2" style={{ fontFamily: "Syne, sans-serif" }}>
          <FileText size={15} className="text-[#00C2A8]" /> 專案資料
        </h4>
        <div className="space-y-4">
          <Field icon={Hash} label="Quote Number" value={projectInfo.quoteNumber} onChange={(v) => onUpdateProject({ ...projectInfo, quoteNumber: v })} />
          <Field icon={Calendar} label="Date" value={projectInfo.date} onChange={(v) => onUpdateProject({ ...projectInfo, date: v })} />
          <Field icon={User} label="Project Manager" value={projectInfo.projectManager} onChange={(v) => onUpdateProject({ ...projectInfo, projectManager: v })} />
          <Field icon={Phone} label="PM Tel" value={projectInfo.pmTel} onChange={(v) => onUpdateProject({ ...projectInfo, pmTel: v })} />
          <Field icon={MapPin} label="Project Address" value={projectInfo.projectAddress} onChange={(v) => onUpdateProject({ ...projectInfo, projectAddress: v })} />
          <Field icon={FileText} label="Project Title" value={projectInfo.projectTitle} onChange={(v) => onUpdateProject({ ...projectInfo, projectTitle: v })} />
          <Field icon={FileText} label="Project Subtitle" value={projectInfo.projectSubtitle} onChange={(v) => onUpdateProject({ ...projectInfo, projectSubtitle: v })} />
        </div>
      </div>
    </div>
  );
}

// ── Term Editor ─────────────────────────
function TermEditor({ term, index, isEditing, onEdit, onUpdate, onDelete }: {
  term: QuoteTerms; index: number; isEditing: boolean;
  onEdit: () => void; onUpdate: (u: Partial<QuoteTerms>) => void; onDelete: () => void;
}) {
  return (
    <div className="bg-white rounded-xl border border-[#dde3ed] overflow-hidden shadow-sm">
      <div className="flex items-center justify-between px-4 py-3 bg-[#f8fafc] border-b border-[#dde3ed]">
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded bg-[#00C2A8]/10 flex items-center justify-center text-xs font-bold font-mono text-[#00C2A8]">{index + 1}</span>
          {isEditing ? (
            <input type="text" value={term.title} onChange={(e) => onUpdate({ title: e.target.value })}
              className="bg-white border border-[#00C2A8] rounded px-2 py-1 text-sm font-semibold text-[#1a2035] focus:outline-none" />
          ) : (
            <span className="text-sm font-semibold text-[#1a2035]">{term.title}</span>
          )}
        </div>
        <div className="flex items-center gap-1">
          <button onClick={onEdit} className="p-1.5 rounded hover:bg-[#f0f3f8] text-[#8a96aa] hover:text-[#00C2A8]"><Edit3 size={12} /></button>
          <button onClick={onDelete} className="p-1.5 rounded hover:bg-[#FF5C5C]/10 text-[#8a96aa] hover:text-[#FF5C5C]"><Trash2 size={12} /></button>
        </div>
      </div>
      {isEditing ? (
        <textarea value={term.content} onChange={(e) => onUpdate({ content: e.target.value })}
          className="w-full p-4 text-sm text-[#5a6785] leading-relaxed focus:outline-none resize-y min-h-[120px] bg-white" />
      ) : (
        <div className="p-4 text-sm text-[#5a6785] leading-relaxed whitespace-pre-wrap max-h-32 overflow-y-auto">{term.content}</div>
      )}
    </div>
  );
}

// ── Payment Editor ──────────────────────
function PaymentEditor({ schedule, grandTotal, onUpdate }: {
  schedule: PaymentSchedule[]; grandTotal: number; onUpdate: (s: PaymentSchedule[]) => void;
}) {
  const up = (id: string, u: Partial<PaymentSchedule>) =>
    onUpdate(schedule.map((p) => {
      if (p.id !== id) return p;
      const n = { ...p, ...u };
      n.amount = Math.round((grandTotal * n.percentage) / 100);
      return n;
    }));
  const totalPct = schedule.reduce((s, p) => s + p.percentage, 0);

  return (
    <div className="bg-white rounded-xl border border-[#dde3ed] p-5 shadow-sm space-y-4">
      <h4 className="text-sm font-semibold text-[#1a2035] flex items-center gap-2" style={{ fontFamily: "Syne, sans-serif" }}>
        <Tag size={15} className="text-[#00C2A8]" /> 付款安排
      </h4>
      <div className="text-sm text-[#8a96aa] font-mono">Grand Total: <span className="text-[#1a2035] font-semibold">${grandTotal.toLocaleString()}</span></div>
      {schedule.map((item) => (
        <div key={item.id} className="border border-[#dde3ed] rounded-lg p-3 space-y-2">
          <textarea value={item.description} onChange={(e) => up(item.id, { description: e.target.value })}
            className="w-full text-sm text-[#5a6785] bg-transparent border-b border-[#dde3ed] pb-1 focus:outline-none focus:border-[#00C2A8] resize-none" rows={2} />
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <label className="text-xs text-[#8a96aa]">百分比:</label>
              <input type="number" value={item.percentage} onChange={(e) => up(item.id, { percentage: parseFloat(e.target.value) || 0 })}
                className="w-16 text-center text-sm font-mono bg-[#f0f3f8] border border-[#dde3ed] rounded py-1 text-[#1a2035] focus:outline-none focus:border-[#00C2A8]" />
              <span className="text-xs text-[#8a96aa]">%</span>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs text-[#8a96aa]">金額:</label>
              <span className="text-sm font-mono font-semibold text-[#00C2A8]">${Math.round((grandTotal * item.percentage) / 100).toLocaleString()}</span>
            </div>
          </div>
        </div>
      ))}
      {totalPct !== 100 && (
        <div className="flex items-center gap-2 text-xs text-[#FF5C5C] bg-[#FF5C5C]/5 rounded-lg px-3 py-2">
          <AlertTriangle size={12} /> 付款百分比合計為 {totalPct}%，不等於 100%
        </div>
      )}
      <button onClick={() => onUpdate([...schedule, { id: "p-" + nextId(), description: "Additional payment", percentage: 0, amount: 0 }])}
        className="w-full py-2 border-2 border-dashed border-[#dde3ed] rounded-lg text-xs text-[#8a96aa] hover:text-[#00C2A8] hover:border-[#00C2A8]/40 transition-all flex items-center justify-center gap-1">
        <Plus size={12} /> 新增付款階段
      </button>
    </div>
  );
}

// ── Discount Panel ──────────────────────
function DiscountPanel({ discount, onApply, onRemove }: {
  discount: QuoteDiscount | null; onApply: (d: QuoteDiscount) => void; onRemove: () => void;
}) {
  const [type, setType] = useState<"percentage" | "fixed">(discount?.type || "percentage");
  const [value, setValue] = useState(discount?.value || 0);
  const [label, setLabel] = useState(discount?.label || "VIP special offer");

  return (
    <div className="bg-[#f8fafc] rounded-lg border border-[#dde3ed] p-3 space-y-2">
      <div className="flex items-center gap-2">
        <button onClick={() => setType("percentage")} className={cn("flex-1 py-1.5 rounded text-xs font-medium transition-all",
          type === "percentage" ? "bg-[#F5A623]/15 text-[#F5A623] border border-[#F5A623]/30" : "bg-white border border-[#dde3ed] text-[#8a96aa]")}>百分比 %</button>
        <button onClick={() => setType("fixed")} className={cn("flex-1 py-1.5 rounded text-xs font-medium transition-all",
          type === "fixed" ? "bg-[#F5A623]/15 text-[#F5A623] border border-[#F5A623]/30" : "bg-white border border-[#dde3ed] text-[#8a96aa]")}>固定金額 $</button>
      </div>
      <input type="text" value={label} onChange={(e) => setLabel(e.target.value)} placeholder="折扣原因..."
        className="w-full text-xs bg-white border border-[#dde3ed] rounded px-2 py-1.5 text-[#5a6785] focus:outline-none focus:border-[#00C2A8]" />
      <input type="number" value={value} onChange={(e) => setValue(parseFloat(e.target.value) || 0)}
        className="w-full text-sm font-mono bg-white border border-[#dde3ed] rounded px-2 py-1.5 text-[#1a2035] focus:outline-none focus:border-[#00C2A8]" />
      <div className="flex gap-2">
        <button onClick={() => onApply({ type, value, label })} className="flex-1 py-1.5 bg-[#F5A623] rounded text-xs font-semibold text-white hover:bg-[#d48a00] transition-all">套用折扣</button>
        {discount && <button onClick={onRemove} className="py-1.5 px-3 bg-[#FF5C5C]/10 rounded text-xs text-[#FF5C5C] hover:bg-[#FF5C5C]/20 transition-all">移除</button>}
      </div>
    </div>
  );
}

// ── Quote Preview ───────────────────────
function QuotePreview({
  sections, sectionTotals, buildCostTotal, discount, discountAmount, grandTotal,
  clientInfo, projectInfo, terms, paymentSchedule,
}: {
  sections: QuoteSection[]; sectionTotals: Record<string, number>; buildCostTotal: number;
  discount: QuoteDiscount | null; discountAmount: number; grandTotal: number;
  clientInfo: QuoteCompanyInfo; projectInfo: QuoteProjectInfo; terms: QuoteTerms[]; paymentSchedule: PaymentSchedule[];
}) {
  return (
    <div className="max-w-[900px] mx-auto">
      <div className="bg-white rounded-xl border border-[#dde3ed] shadow-lg overflow-hidden">
        {/* Header */}
        <div className="px-8 pt-8 pb-5 border-b border-[#dde3ed]">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-[#1a2035]" style={{ fontFamily: "Syne, sans-serif" }}>BW | INTERIORS</h1>
              <p className="text-[10px] text-[#8a96aa] tracking-widest">SINCE 2009</p>
            </div>
            <h2 className="text-lg font-bold text-[#1a2035]" style={{ fontFamily: "Syne, sans-serif" }}>HK Office Design</h2>
          </div>
          <div className="grid grid-cols-2 gap-6 text-xs">
            <div className="space-y-1">
              <div><span className="text-[#8a96aa]">Company:</span> <span className="text-[#1a2035] font-medium">{clientInfo.name}</span></div>
              <div><span className="text-[#8a96aa]">Address:</span> <span className="text-[#5a6785]">{clientInfo.address}</span></div>
              <div><span className="text-[#8a96aa]">Attn:</span> <span className="text-[#1a2035]">{clientInfo.attn}</span></div>
              <div><span className="text-[#8a96aa]">Tel:</span> <span className="text-[#5a6785] font-mono">{clientInfo.tel}</span></div>
            </div>
            <div className="space-y-1 text-right">
              <div><span className="text-[#8a96aa]">Quo #:</span> <span className="text-[#1a2035] font-mono font-semibold">{projectInfo.quoteNumber}</span></div>
              <div><span className="text-[#8a96aa]">Date:</span> <span className="text-[#5a6785] font-mono">{projectInfo.date}</span></div>
              <div><span className="text-[#8a96aa]">Tel:</span> <span className="text-[#5a6785] font-mono">{projectInfo.pmTel}</span></div>
              <div><span className="text-[#8a96aa]">Project Manager:</span> <span className="text-[#1a2035]">{projectInfo.projectManager}</span></div>
            </div>
          </div>
          <div className="text-center mt-5">
            <h3 className="text-base font-bold text-[#1a2035]" style={{ fontFamily: "Syne, sans-serif" }}>{projectInfo.projectTitle}</h3>
            <p className="text-sm text-[#5a6785]">{projectInfo.projectSubtitle}</p>
          </div>
          <div className="text-xs text-[#5a6785] mt-3"><span className="text-[#8a96aa]">Project address:</span> {projectInfo.projectAddress}</div>
        </div>

        {/* Sections */}
        {sections.map((section, sIdx) => (
          <div key={section.id} className="border-b border-[#dde3ed]">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-[#f8fafc]">
                  <th colSpan={6} className="text-left px-6 py-2.5">
                    <span className="font-semibold text-[#1a2035] text-sm" style={{ fontFamily: "Syne, sans-serif" }}>{sIdx + 1}. {section.title}</span>
                    {section.isOptional && <span className="ml-2 text-[9px] px-1.5 py-0.5 rounded bg-[#F5A623]/15 text-[#F5A623] font-mono">OPTIONAL</span>}
                  </th>
                </tr>
                <tr className="border-b border-[#dde3ed] bg-[#f8fafc]/50">
                  <th className="text-left px-6 py-1.5 text-[10px] text-[#8a96aa] font-mono w-10">Items</th>
                  <th className="text-left px-3 py-1.5 text-[10px] text-[#8a96aa] font-mono">Description</th>
                  <th className="text-right px-3 py-1.5 text-[10px] text-[#8a96aa] font-mono w-24">Unit price HK$</th>
                  <th className="text-center px-3 py-1.5 text-[10px] text-[#8a96aa] font-mono w-12">Qty</th>
                  <th className="text-center px-3 py-1.5 text-[10px] text-[#8a96aa] font-mono w-12">unit</th>
                  <th className="text-right px-6 py-1.5 text-[10px] text-[#8a96aa] font-mono w-28">Total HK$</th>
                </tr>
              </thead>
              <tbody>
                {section.items.map((item) => (
                  <tr key={item.id} className="border-b border-[#dde3ed]/40">
                    <td className="px-6 py-1.5 font-mono text-[#8a96aa]">{item.itemCode}</td>
                    <td className="px-3 py-1.5 text-[#1a2035]">
                      {item.description}
                      {item.note && <span className="text-[#F5A623] italic ml-1">- {item.note}</span>}
                    </td>
                    <td className="px-3 py-1.5 text-right font-mono text-[#5a6785]">{item.isFree || item.isTBC ? "" : item.unitPrice.toLocaleString()}</td>
                    <td className="px-3 py-1.5 text-center font-mono text-[#5a6785]">{item.qty}</td>
                    <td className="px-3 py-1.5 text-center font-mono text-[#8a96aa]">{item.unit}</td>
                    <td className="px-6 py-1.5 text-right font-mono font-medium">
                      {item.isFree ? <span className="text-[#00C2A8]">Free</span>
                       : item.isTBC ? <span className="text-[#F5A623]">TBC</span>
                       : item.note === "by NSC" ? <span className="text-[#8a96aa]">by NSC</span>
                       : <span className="text-[#1a2035]">$ {item.total.toLocaleString()}</span>}
                    </td>
                  </tr>
                ))}
                <tr className="bg-[#f8fafc]/70">
                  <td colSpan={5} className="px-6 py-2 text-right text-[11px] font-medium text-[#5a6785]">Sub total:</td>
                  <td className="px-6 py-2 text-right font-mono font-bold text-[#1a2035]">$ {(sectionTotals[section.id] || 0).toLocaleString()}</td>
                </tr>
              </tbody>
            </table>
          </div>
        ))}

        {/* Totals */}
        <div className="px-8 py-4 bg-[#f8fafc] space-y-2">
          <div className="flex justify-end items-center gap-8">
            <span className="text-sm font-semibold text-[#5a6785]">Total Build Cost:</span>
            <span className="text-sm font-mono font-bold text-[#1a2035] w-32 text-right">$ {buildCostTotal.toLocaleString()}</span>
          </div>
          {discount && (
            <div className="flex justify-end items-center gap-8">
              <span className="text-sm font-semibold text-[#FF5C5C]">{discount.label}:</span>
              <span className="text-sm font-mono font-bold text-[#FF5C5C] w-32 text-right">-$ {discountAmount.toLocaleString()}</span>
            </div>
          )}
          <div className="flex justify-end items-center gap-8 border-t border-[#dde3ed] pt-2">
            <span className="text-base font-bold text-[#1a2035]" style={{ fontFamily: "Syne, sans-serif" }}>Grand Total:</span>
            <span className="text-base font-mono font-bold text-[#00C2A8] w-32 text-right">$ {grandTotal.toLocaleString()}</span>
          </div>
        </div>

        <div className="px-8 py-2 text-[10px] text-[#8a96aa] border-t border-[#dde3ed]">
          * This quotation does not include: building electricity and drainage fee, construction deposit, vetting fee and electronic items, etc.
        </div>

        {/* Terms */}
        <div className="px-8 py-5 border-t border-[#dde3ed]">
          <h4 className="text-sm font-bold text-[#1a2035] mb-3 pb-2 border-b border-[#dde3ed]" style={{ fontFamily: "Syne, sans-serif" }}>Terms and Conditions</h4>
          {terms.map((term, idx) => (
            <div key={term.id} className="mb-4">
              <h5 className="text-xs font-bold text-[#1a2035] mb-1">{idx + 1}. {term.title}</h5>
              <p className="text-[10px] text-[#5a6785] leading-relaxed whitespace-pre-wrap">{term.content}</p>
            </div>
          ))}
        </div>

        {/* Payment */}
        <div className="px-8 py-5 border-t border-[#dde3ed]">
          <h4 className="text-sm font-bold text-[#1a2035] mb-3" style={{ fontFamily: "Syne, sans-serif" }}>Payment Schedule</h4>
          <div className="space-y-2">
            {paymentSchedule.map((p) => (
              <div key={p.id} className="flex justify-between items-center text-xs">
                <span className="text-[#5a6785] flex-1">{p.description}</span>
                <span className="text-[#1a2035] font-mono font-semibold ml-4">$ {Math.round((grandTotal * p.percentage) / 100).toLocaleString()}</span>
              </div>
            ))}
            <div className="flex justify-between items-center text-xs border-t border-[#dde3ed] pt-2 mt-2">
              <span className="font-bold text-[#1a2035]">Total</span>
              <span className="font-mono font-bold text-[#00C2A8]">$ {grandTotal.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Signature */}
        <div className="px-8 py-6 border-t border-[#dde3ed] bg-[#f8fafc]">
          <p className="text-[10px] text-[#5a6785] mb-4">Both the Client and Brand Story Asia Limited are acceptable and agreeable to the above-mentioned terms and conditions and sign hereunder as confirmation:</p>
          <div className="text-xs font-bold text-[#8a96aa] mb-3">Agreed & Confirmed by</div>
          <div className="grid grid-cols-2 gap-8">
            <div className="border-t border-[#1a2035] pt-2 space-y-1">
              <div className="text-xs text-[#1a2035] font-medium">{clientInfo.name}</div>
              <div className="text-[10px] text-[#8a96aa]">Name︰</div>
              <div className="text-[10px] text-[#8a96aa]">Title :</div>
              <div className="text-[10px] text-[#8a96aa]">Date︰</div>
            </div>
            <div className="border-t border-[#1a2035] pt-2 space-y-1">
              <div className="text-xs text-[#1a2035] font-medium">Brand Story Asia Limited</div>
              <div className="text-[10px] text-[#5a6785]">Name︰{projectInfo.projectManager}</div>
              <div className="text-[10px] text-[#5a6785]">Title: Project Manager</div>
              <div className="text-[10px] text-[#5a6785]">Date: {projectInfo.date}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}