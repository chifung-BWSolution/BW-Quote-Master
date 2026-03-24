import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus, Search, Building2, User, Phone, MapPin, Mail, Edit3, Trash2,
  ChevronRight, X, Check, Briefcase, FileText, Hash, Globe, Star,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface Customer {
  id: string;
  name: string;
  nameCn?: string;
  contactPerson: string;
  tel: string;
  email: string;
  address: string;
  industry: string;
  notes: string;
  createdAt: string;
  projectCount: number;
  starred: boolean;
  status: "active" | "inactive" | "prospect";
}

const INDUSTRIES = [
  "辦公室", "醫美診所", "餐廳", "零售", "酒店", "教育", "娛樂", "其他",
];

const STATUS_COLORS: Record<Customer["status"], string> = {
  active: "bg-[#00C2A8]/15 text-[#00C2A8]",
  inactive: "bg-[#b0b8c8]/15 text-[#8a96aa]",
  prospect: "bg-[#F5A623]/15 text-[#F5A623]",
};
const STATUS_LABELS: Record<Customer["status"], string> = {
  active: "活躍",
  inactive: "非活躍",
  prospect: "潛在客戶",
};

const STORAGE_KEY = "qm_customers";

function loadCustomers(): Customer[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return DEMO_CUSTOMERS;
}

function saveCustomers(customers: Customer[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(customers));
}

const DEMO_CUSTOMERS: Customer[] = [
  {
    id: "cust-001",
    name: "TechVision HK Ltd",
    nameCn: "科視香港有限公司",
    contactPerson: "Michael Wong",
    tel: "2345 6789",
    email: "michael@techvisionhk.com",
    address: "Unit 2501, Tower A, One IFC, Central, Hong Kong",
    industry: "辦公室",
    notes: "Long-term client since 2021. Prefers premium finishes.",
    createdAt: "2024-01-15",
    projectCount: 3,
    starred: true,
    status: "active",
  },
  {
    id: "cust-002",
    name: "MedGlow Aesthetic Clinic",
    nameCn: "美光醫美診所",
    contactPerson: "Dr. Sarah Chan",
    tel: "3456 7890",
    email: "sarah@medglow.hk",
    address: "G/F, Medi Tower, 123 Queens Road, Wan Chai",
    industry: "醫美診所",
    notes: "Expanding to 3 new locations in Q2 2025.",
    createdAt: "2024-03-02",
    projectCount: 1,
    starred: false,
    status: "active",
  },
  {
    id: "cust-003",
    name: "Bistro 8 Group",
    contactPerson: "Alex Lam",
    tel: "6789 0123",
    email: "alex@bistro8.com",
    address: "45 Lockhart Road, Wan Chai, Hong Kong",
    industry: "餐廳",
    notes: "Budget-sensitive. Requires value-engineering.",
    createdAt: "2024-06-10",
    projectCount: 2,
    starred: false,
    status: "prospect",
  },
];

const emptyCustomer = (): Omit<Customer, "id" | "createdAt" | "projectCount"> => ({
  name: "",
  nameCn: "",
  contactPerson: "",
  tel: "",
  email: "",
  address: "",
  industry: "辦公室",
  notes: "",
  starred: false,
  status: "prospect",
});

export default function CustomerProfile() {
  const [customers, setCustomers] = useState<Customer[]>(loadCustomers);
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(customers[0]?.id ?? null);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState(emptyCustomer());
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<Customer["status"] | "all">("all");

  useEffect(() => {
    saveCustomers(customers);
  }, [customers]);

  const filtered = customers.filter((c) => {
    const matchSearch =
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      (c.nameCn || "").includes(search) ||
      c.contactPerson.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === "all" || c.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const selected = customers.find((c) => c.id === selectedId) ?? null;

  const openNew = () => {
    setEditingId(null);
    setFormData(emptyCustomer());
    setShowForm(true);
  };

  const openEdit = (c: Customer) => {
    setEditingId(c.id);
    setFormData({
      name: c.name,
      nameCn: c.nameCn ?? "",
      contactPerson: c.contactPerson,
      tel: c.tel,
      email: c.email,
      address: c.address,
      industry: c.industry,
      notes: c.notes,
      starred: c.starred,
      status: c.status,
    });
    setShowForm(true);
  };

  const saveForm = () => {
    if (!formData.name.trim()) return;
    if (editingId) {
      setCustomers((p) =>
        p.map((c) => (c.id === editingId ? { ...c, ...formData } : c))
      );
      if (selectedId === editingId) setSelectedId(editingId);
    } else {
      const id = `cust-${Date.now()}`;
      const now = new Date().toISOString().split("T")[0];
      setCustomers((p) => [
        ...p,
        { id, createdAt: now, projectCount: 0, ...formData },
      ]);
      setSelectedId(id);
    }
    setShowForm(false);
    setEditingId(null);
  };

  const deleteCustomer = (id: string) => {
    setCustomers((p) => p.filter((c) => c.id !== id));
    if (selectedId === id) setSelectedId(customers.find((c) => c.id !== id)?.id ?? null);
    setDeleteConfirm(null);
  };

  const toggleStar = (id: string) => {
    setCustomers((p) => p.map((c) => (c.id === id ? { ...c, starred: !c.starred } : c)));
  };

  return (
    <div className="flex-1 flex overflow-hidden bg-[#F0F3F8]">
      {/* Left list */}
      <div className="w-80 flex flex-col border-r border-[#dde3ed] bg-white flex-shrink-0">
        {/* Header */}
        <div className="px-4 pt-5 pb-3 border-b border-[#dde3ed]">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-base font-bold text-[#1a2035]" style={{ fontFamily: "Syne, sans-serif" }}>
                客戶管理
              </h2>
              <p className="text-xs text-[#8a96aa] font-mono mt-0.5">{customers.length} 個客戶</p>
            </div>
            <button
              onClick={openNew}
              className="w-8 h-8 rounded-lg bg-[#00C2A8] flex items-center justify-center text-white hover:bg-[#00a992] transition-all"
            >
              <Plus size={16} />
            </button>
          </div>
          <div className="relative mb-3">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8a96aa]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="搜尋客戶..."
              className="w-full bg-[#f0f3f8] border border-[#dde3ed] rounded-lg text-sm pl-9 pr-3 py-2 text-[#2a3448] focus:outline-none focus:border-[#00C2A8]"
            />
          </div>
          <div className="flex gap-1.5">
            {(["all", "active", "prospect", "inactive"] as const).map((s) => (
              <button
                key={s}
                onClick={() => setFilterStatus(s)}
                className={cn(
                  "flex-1 py-1 rounded text-[10px] font-semibold font-mono transition-all",
                  filterStatus === s
                    ? "bg-[#00C2A8]/15 text-[#00C2A8]"
                    : "bg-[#f0f3f8] text-[#8a96aa] hover:text-[#5a6785]"
                )}
              >
                {s === "all" ? "全部" : STATUS_LABELS[s]}
              </button>
            ))}
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 text-[#8a96aa]">
              <Building2 size={28} className="mb-2 opacity-40" />
              <p className="text-sm">未找到客戶</p>
            </div>
          ) : (
            filtered.map((c) => (
              <button
                key={c.id}
                onClick={() => setSelectedId(c.id)}
                className={cn(
                  "w-full text-left px-4 py-3 border-b border-[#f0f3f8] transition-all group",
                  selectedId === c.id ? "bg-[#00C2A8]/8 border-l-2 border-l-[#00C2A8]" : "hover:bg-[#f8fafc]"
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-semibold text-[#1a2035] truncate">{c.name}</span>
                      {c.starred && <Star size={10} className="text-[#F5A623] fill-[#F5A623] flex-shrink-0" />}
                    </div>
                    {c.nameCn && <div className="text-xs text-[#8a96aa] truncate">{c.nameCn}</div>}
                    <div className="flex items-center gap-2 mt-1">
                      <span className={cn("text-[10px] px-1.5 py-0.5 rounded font-mono", STATUS_COLORS[c.status])}>
                        {STATUS_LABELS[c.status]}
                      </span>
                      <span className="text-[10px] text-[#b0b8c8] font-mono">{c.industry}</span>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="text-xs font-mono text-[#5a6785]">{c.projectCount} 個專案</div>
                    <ChevronRight size={13} className="text-[#b0b8c8] ml-auto mt-1 group-hover:text-[#00C2A8] transition-colors" />
                  </div>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Detail panel */}
      <div className="flex-1 overflow-y-auto p-6">
        {selected ? (
          <motion.div
            key={selected.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-2xl mx-auto space-y-5"
          >
            {/* Header card */}
            <div className="bg-white rounded-xl border border-[#dde3ed] p-6 shadow-sm">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-xl bg-[#00C2A8]/10 border border-[#00C2A8]/20 flex items-center justify-center flex-shrink-0">
                    <Building2 size={24} className="text-[#00C2A8]" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-xl font-bold text-[#1a2035]" style={{ fontFamily: "Syne, sans-serif" }}>
                        {selected.name}
                      </h2>
                      <button onClick={() => toggleStar(selected.id)}>
                        <Star
                          size={16}
                          className={cn(
                            "transition-colors",
                            selected.starred ? "text-[#F5A623] fill-[#F5A623]" : "text-[#b0b8c8] hover:text-[#F5A623]"
                          )}
                        />
                      </button>
                    </div>
                    {selected.nameCn && <p className="text-sm text-[#8a96aa]">{selected.nameCn}</p>}
                    <div className="flex items-center gap-2 mt-2">
                      <span className={cn("text-xs px-2 py-0.5 rounded font-mono font-semibold", STATUS_COLORS[selected.status])}>
                        {STATUS_LABELS[selected.status]}
                      </span>
                      <span className="text-xs bg-[#f0f3f8] text-[#5a6785] px-2 py-0.5 rounded font-mono">
                        {selected.industry}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => openEdit(selected)}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#f0f3f8] text-[#5a6785] hover:bg-[#00C2A8]/10 hover:text-[#00C2A8] text-sm transition-all"
                  >
                    <Edit3 size={13} /> 編輯
                  </button>
                  <button
                    onClick={() => setDeleteConfirm(selected.id)}
                    className="p-2 rounded-lg text-[#c0c8d8] hover:bg-[#FF5C5C]/10 hover:text-[#FF5C5C] transition-all"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>

            {/* Contact info */}
            <div className="bg-white rounded-xl border border-[#dde3ed] p-5 shadow-sm">
              <h3 className="text-sm font-semibold text-[#1a2035] mb-4 flex items-center gap-2" style={{ fontFamily: "Syne, sans-serif" }}>
                <User size={14} className="text-[#00C2A8]" /> 聯絡資訊
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <InfoRow icon={User} label="聯絡人" value={selected.contactPerson} />
                <InfoRow icon={Phone} label="電話" value={selected.tel} mono />
                <InfoRow icon={Mail} label="電郵" value={selected.email} />
                <InfoRow icon={Hash} label="客戶編號" value={selected.id} mono />
                <div className="col-span-2">
                  <InfoRow icon={MapPin} label="地址" value={selected.address} />
                </div>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4">
              <StatCard label="專案數目" value={String(selected.projectCount)} icon={Briefcase} color="teal" />
              <StatCard label="建立日期" value={selected.createdAt} icon={FileText} color="amber" />
              <StatCard label="行業類別" value={selected.industry} icon={Globe} color="slate" />
            </div>

            {/* Notes */}
            {selected.notes && (
              <div className="bg-white rounded-xl border border-[#dde3ed] p-5 shadow-sm">
                <h3 className="text-sm font-semibold text-[#1a2035] mb-3 flex items-center gap-2" style={{ fontFamily: "Syne, sans-serif" }}>
                  <FileText size={14} className="text-[#00C2A8]" /> 備註
                </h3>
                <p className="text-sm text-[#5a6785] leading-relaxed">{selected.notes}</p>
              </div>
            )}

            {/* Delete confirm */}
            <AnimatePresence>
              {deleteConfirm === selected.id && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  className="bg-[#FF5C5C]/5 border border-[#FF5C5C]/30 rounded-xl p-4 flex items-center justify-between"
                >
                  <span className="text-sm text-[#FF5C5C] font-medium">確定要刪除此客戶？</span>
                  <div className="flex gap-2">
                    <button onClick={() => setDeleteConfirm(null)} className="px-3 py-1.5 rounded-lg bg-[#f0f3f8] text-sm text-[#5a6785] hover:bg-[#e5e9f0]">
                      取消
                    </button>
                    <button onClick={() => deleteCustomer(selected.id)} className="px-3 py-1.5 rounded-lg bg-[#FF5C5C] text-white text-sm font-semibold hover:bg-[#e64444]">
                      確認刪除
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-[#8a96aa]">
            <Building2 size={40} className="mb-3 opacity-30" />
            <p className="text-base font-medium">選擇一個客戶查看詳情</p>
            <p className="text-sm mt-1">或點擊 + 新增客戶</p>
          </div>
        )}
      </div>

      {/* Form drawer */}
      <AnimatePresence>
        {showForm && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/30 z-40"
              onClick={() => setShowForm(false)}
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="fixed right-0 top-0 bottom-0 w-[460px] bg-white shadow-2xl z-50 flex flex-col"
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-[#dde3ed]">
                <h3 className="text-base font-bold text-[#1a2035]" style={{ fontFamily: "Syne, sans-serif" }}>
                  {editingId ? "編輯客戶" : "新增客戶"}
                </h3>
                <button onClick={() => setShowForm(false)} className="p-2 rounded-lg text-[#8a96aa] hover:bg-[#f0f3f8]">
                  <X size={16} />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-6 space-y-5">
                <FormSection title="公司資料" icon={Building2}>
                  <FormField label="公司名稱 *" placeholder="Company Name" value={formData.name} onChange={(v) => setFormData((p) => ({ ...p, name: v }))} />
                  <FormField label="中文名稱" placeholder="公司中文名稱" value={formData.nameCn ?? ""} onChange={(v) => setFormData((p) => ({ ...p, nameCn: v }))} />
                  <div className="space-y-1">
                    <label className="text-[10px] text-[#8a96aa] font-mono uppercase">行業類別</label>
                    <select
                      value={formData.industry}
                      onChange={(e) => setFormData((p) => ({ ...p, industry: e.target.value }))}
                      className="w-full bg-[#f0f3f8] border border-[#dde3ed] rounded-lg text-sm px-3 py-2 text-[#2a3448] focus:outline-none focus:border-[#00C2A8]"
                    >
                      {INDUSTRIES.map((i) => <option key={i}>{i}</option>)}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] text-[#8a96aa] font-mono uppercase">狀態</label>
                    <div className="flex gap-2">
                      {(["active", "prospect", "inactive"] as const).map((s) => (
                        <button
                          key={s}
                          onClick={() => setFormData((p) => ({ ...p, status: s }))}
                          className={cn(
                            "flex-1 py-2 rounded-lg text-xs font-semibold font-mono transition-all",
                            formData.status === s ? STATUS_COLORS[s] + " border border-current/30" : "bg-[#f0f3f8] text-[#8a96aa]"
                          )}
                        >
                          {STATUS_LABELS[s]}
                        </button>
                      ))}
                    </div>
                  </div>
                </FormSection>

                <FormSection title="聯絡資訊" icon={User}>
                  <FormField label="聯絡人" placeholder="Contact Person" value={formData.contactPerson} onChange={(v) => setFormData((p) => ({ ...p, contactPerson: v }))} />
                  <FormField label="電話" placeholder="Tel" value={formData.tel} onChange={(v) => setFormData((p) => ({ ...p, tel: v }))} mono />
                  <FormField label="電郵" placeholder="Email" value={formData.email} onChange={(v) => setFormData((p) => ({ ...p, email: v }))} />
                  <FormField label="地址" placeholder="Address" value={formData.address} onChange={(v) => setFormData((p) => ({ ...p, address: v }))} />
                </FormSection>

                <FormSection title="備註" icon={FileText}>
                  <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData((p) => ({ ...p, notes: e.target.value }))}
                    placeholder="Add notes about this client..."
                    rows={3}
                    className="w-full bg-[#f0f3f8] border border-[#dde3ed] rounded-lg text-sm px-3 py-2.5 text-[#2a3448] focus:outline-none focus:border-[#00C2A8] resize-none"
                  />
                </FormSection>
              </div>
              <div className="px-6 py-4 border-t border-[#dde3ed] flex gap-3">
                <button onClick={() => setShowForm(false)} className="flex-1 py-2.5 rounded-lg bg-[#f0f3f8] text-sm text-[#5a6785] hover:bg-[#e5e9f0] transition-all">
                  取消
                </button>
                <button
                  onClick={saveForm}
                  disabled={!formData.name.trim()}
                  className="flex-1 py-2.5 rounded-lg bg-[#00C2A8] text-sm font-semibold text-white hover:bg-[#00a992] disabled:opacity-40 transition-all flex items-center justify-center gap-2"
                >
                  <Check size={14} /> {editingId ? "儲存更改" : "新增客戶"}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Helpers ──────────────────────────────
function InfoRow({ icon: Icon, label, value, mono }: { icon: typeof User; label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-start gap-3">
      <div className="w-7 h-7 rounded-lg bg-[#f0f3f8] flex items-center justify-center flex-shrink-0 mt-0.5">
        <Icon size={12} className="text-[#8a96aa]" />
      </div>
      <div>
        <div className="text-[10px] text-[#8a96aa] font-mono uppercase">{label}</div>
        <div className={cn("text-sm text-[#1a2035] mt-0.5", mono && "font-mono")}>{value || "—"}</div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon: Icon, color }: { label: string; value: string; icon: typeof Briefcase; color: "teal" | "amber" | "slate" }) {
  const bg = color === "teal" ? "bg-[#00C2A8]/10 text-[#00C2A8]" : color === "amber" ? "bg-[#F5A623]/10 text-[#F5A623]" : "bg-[#8a96aa]/10 text-[#8a96aa]";
  return (
    <div className="bg-white rounded-xl border border-[#dde3ed] p-4 shadow-sm">
      <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center mb-2", bg)}>
        <Icon size={15} />
      </div>
      <div className="text-base font-bold font-mono text-[#1a2035]">{value}</div>
      <div className="text-xs text-[#8a96aa] mt-0.5">{label}</div>
    </div>
  );
}

function FormSection({ title, icon: Icon, children }: { title: string; icon: typeof Building2; children: React.ReactNode }) {
  return (
    <div className="space-y-4">
      <h4 className="text-xs font-semibold text-[#8a96aa] font-mono uppercase flex items-center gap-2">
        <Icon size={12} className="text-[#00C2A8]" /> {title}
      </h4>
      {children}
    </div>
  );
}

function FormField({ label, placeholder, value, onChange, mono }: { label: string; placeholder: string; value: string; onChange: (v: string) => void; mono?: boolean }) {
  return (
    <div className="space-y-1">
      <label className="text-[10px] text-[#8a96aa] font-mono uppercase">{label}</label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={cn(
          "w-full bg-[#f0f3f8] border border-[#dde3ed] rounded-lg text-sm px-3 py-2 text-[#2a3448] focus:outline-none focus:border-[#00C2A8]",
          mono && "font-mono"
        )}
      />
    </div>
  );
}
