import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus, Search, Briefcase, Building2, Calendar, MapPin, User, Hash,
  Edit3, Trash2, ChevronRight, X, Check, FileText, DollarSign,
  BarChart2, Clock, Tag, Layers,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface Project {
  id: string;
  name: string;
  clientId?: string;
  clientName: string;
  projectType: string;
  status: "planning" | "in_progress" | "completed" | "on_hold";
  address: string;
  startDate: string;
  endDate: string;
  budget: number;
  quotedAmount: number;
  projectManager: string;
  notes: string;
  createdAt: string;
  quoteIds: string[];
}

const PROJECT_TYPES = [
  "辦公室", "醫美診所", "餐廳", "零售", "酒店", "教育", "娛樂", "住宅", "其他",
];

const STATUS_COLORS: Record<Project["status"], string> = {
  planning: "bg-[#8a96aa]/15 text-[#8a96aa]",
  in_progress: "bg-[#00C2A8]/15 text-[#00C2A8]",
  completed: "bg-[#4CAF50]/15 text-[#4CAF50]",
  on_hold: "bg-[#F5A623]/15 text-[#F5A623]",
};
const STATUS_LABELS: Record<Project["status"], string> = {
  planning: "規劃中",
  in_progress: "進行中",
  completed: "已完成",
  on_hold: "暫停",
};

const STORAGE_KEY = "qm_projects";

function loadProjects(): Project[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return DEMO_PROJECTS;
}

function saveProjects(projects: Project[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
}

const DEMO_PROJECTS: Project[] = [
  {
    id: "proj-001",
    clientName: "TechVision HK Ltd",
    clientId: "cust-001",
    name: "Central Office Renovation Phase 1",
    projectType: "辦公室",
    status: "in_progress",
    address: "Unit 2501, Tower A, One IFC, Central, Hong Kong",
    startDate: "2024-03-01",
    endDate: "2024-06-30",
    budget: 2500000,
    quotedAmount: 2350000,
    projectManager: "David Chan",
    notes: "Phase 1 covers reception and meeting rooms. Phase 2 (open office) to follow.",
    createdAt: "2024-02-15",
    quoteIds: [],
  },
  {
    id: "proj-002",
    clientName: "MedGlow Aesthetic Clinic",
    clientId: "cust-002",
    name: "Wan Chai Flagship Clinic",
    projectType: "醫美診所",
    status: "planning",
    address: "G/F, Medi Tower, 123 Queens Road, Wan Chai",
    startDate: "2024-08-01",
    endDate: "2024-10-31",
    budget: 1800000,
    quotedAmount: 0,
    projectManager: "Amy Leung",
    notes: "Client requested premium finishes. Awaiting schematic design approval.",
    createdAt: "2024-06-01",
    quoteIds: [],
  },
  {
    id: "proj-003",
    clientName: "Bistro 8 Group",
    clientId: "cust-003",
    name: "Lockhart Road Restaurant Fit-out",
    projectType: "餐廳",
    status: "completed",
    address: "45 Lockhart Road, Wan Chai",
    startDate: "2023-11-01",
    endDate: "2024-01-31",
    budget: 900000,
    quotedAmount: 875000,
    projectManager: "Tom Ng",
    notes: "Completed on time. Client satisfied. Pending final retention release.",
    createdAt: "2023-10-15",
    quoteIds: [],
  },
];

const emptyProject = (): Omit<Project, "id" | "createdAt" | "quoteIds"> => ({
  name: "",
  clientName: "",
  clientId: undefined,
  projectType: "辦公室",
  status: "planning",
  address: "",
  startDate: "",
  endDate: "",
  budget: 0,
  quotedAmount: 0,
  projectManager: "",
  notes: "",
});

export default function ProjectsView() {
  const [projects, setProjects] = useState<Project[]>(loadProjects);
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(projects[0]?.id ?? null);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState(emptyProject());
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<Project["status"] | "all">("all");

  useEffect(() => {
    saveProjects(projects);
  }, [projects]);

  const filtered = projects.filter((p) => {
    const matchSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.clientName.toLowerCase().includes(search.toLowerCase()) ||
      p.projectType.includes(search);
    const matchStatus = filterStatus === "all" || p.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const selected = projects.find((p) => p.id === selectedId) ?? null;

  const openNew = () => {
    setEditingId(null);
    setFormData(emptyProject());
    setShowForm(true);
  };

  const openEdit = (p: Project) => {
    setEditingId(p.id);
    setFormData({
      name: p.name,
      clientName: p.clientName,
      clientId: p.clientId,
      projectType: p.projectType,
      status: p.status,
      address: p.address,
      startDate: p.startDate,
      endDate: p.endDate,
      budget: p.budget,
      quotedAmount: p.quotedAmount,
      projectManager: p.projectManager,
      notes: p.notes,
    });
    setShowForm(true);
  };

  const saveForm = () => {
    if (!formData.name.trim()) return;
    if (editingId) {
      setProjects((p) => p.map((proj) => (proj.id === editingId ? { ...proj, ...formData } : proj)));
    } else {
      const id = `proj-${Date.now()}`;
      const now = new Date().toISOString().split("T")[0];
      setProjects((p) => [...p, { id, createdAt: now, quoteIds: [], ...formData }]);
      setSelectedId(id);
    }
    setShowForm(false);
    setEditingId(null);
  };

  const deleteProject = (id: string) => {
    setProjects((p) => p.filter((proj) => proj.id !== id));
    if (selectedId === id) setSelectedId(projects.find((p) => p.id !== id)?.id ?? null);
    setDeleteConfirm(null);
  };

  const completion =
    selected && selected.quotedAmount > 0
      ? Math.min(100, Math.round((selected.quotedAmount / selected.budget) * 100))
      : 0;

  return (
    <div className="flex-1 flex overflow-hidden bg-[#F0F3F8]">
      {/* Left list */}
      <div className="w-80 flex flex-col border-r border-[#dde3ed] bg-white flex-shrink-0">
        <div className="px-4 pt-5 pb-3 border-b border-[#dde3ed]">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-base font-bold text-[#1a2035]" style={{ fontFamily: "Syne, sans-serif" }}>
                專案管理
              </h2>
              <p className="text-xs text-[#8a96aa] font-mono mt-0.5">{projects.length} 個專案</p>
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
              placeholder="搜尋專案..."
              className="w-full bg-[#f0f3f8] border border-[#dde3ed] rounded-lg text-sm pl-9 pr-3 py-2 text-[#2a3448] focus:outline-none focus:border-[#00C2A8]"
            />
          </div>
          <div className="flex gap-1.5 flex-wrap">
            {(["all", "in_progress", "planning", "completed", "on_hold"] as const).map((s) => (
              <button
                key={s}
                onClick={() => setFilterStatus(s)}
                className={cn(
                  "py-1 px-2 rounded text-[10px] font-semibold font-mono transition-all",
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

        <div className="flex-1 overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 text-[#8a96aa]">
              <Briefcase size={28} className="mb-2 opacity-40" />
              <p className="text-sm">未找到專案</p>
            </div>
          ) : (
            filtered.map((p) => (
              <button
                key={p.id}
                onClick={() => setSelectedId(p.id)}
                className={cn(
                  "w-full text-left px-4 py-3 border-b border-[#f0f3f8] transition-all group",
                  selectedId === p.id ? "bg-[#00C2A8]/8 border-l-2 border-l-[#00C2A8]" : "hover:bg-[#f8fafc]"
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-[#1a2035] truncate">{p.name}</div>
                    <div className="text-xs text-[#8a96aa] truncate mt-0.5">{p.clientName}</div>
                    <div className="flex items-center gap-2 mt-1.5">
                      <span className={cn("text-[10px] px-1.5 py-0.5 rounded font-mono", STATUS_COLORS[p.status])}>
                        {STATUS_LABELS[p.status]}
                      </span>
                      <span className="text-[10px] text-[#b0b8c8] font-mono">{p.projectType}</span>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    {p.budget > 0 && (
                      <div className="text-xs font-mono text-[#5a6785]">
                        ${(p.budget / 10000).toFixed(0)}萬
                      </div>
                    )}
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
            className="max-w-3xl mx-auto space-y-5"
          >
            {/* Header */}
            <div className="bg-white rounded-xl border border-[#dde3ed] p-6 shadow-sm">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-xl bg-[#00C2A8]/10 border border-[#00C2A8]/20 flex items-center justify-center flex-shrink-0">
                    <Briefcase size={24} className="text-[#00C2A8]" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-[#1a2035]" style={{ fontFamily: "Syne, sans-serif" }}>
                      {selected.name}
                    </h2>
                    <p className="text-sm text-[#8a96aa] mt-0.5 flex items-center gap-1.5">
                      <Building2 size={12} /> {selected.clientName}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className={cn("text-xs px-2 py-0.5 rounded font-mono font-semibold", STATUS_COLORS[selected.status])}>
                        {STATUS_LABELS[selected.status]}
                      </span>
                      <span className="text-xs bg-[#f0f3f8] text-[#5a6785] px-2 py-0.5 rounded font-mono">
                        {selected.projectType}
                      </span>
                      <span className="text-xs text-[#b0b8c8] font-mono">{selected.id}</span>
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

            {/* KPI cards */}
            <div className="grid grid-cols-4 gap-4">
              <KpiCard
                label="預算"
                value={selected.budget > 0 ? `$${(selected.budget / 10000).toFixed(1)}萬` : "未定"}
                icon={DollarSign}
                color="teal"
              />
              <KpiCard
                label="報價金額"
                value={selected.quotedAmount > 0 ? `$${(selected.quotedAmount / 10000).toFixed(1)}萬` : "—"}
                icon={FileText}
                color="amber"
              />
              <KpiCard
                label="報價數目"
                value={String(selected.quoteIds.length)}
                icon={Layers}
                color="slate"
              />
              <KpiCard
                label="建立日期"
                value={selected.createdAt}
                icon={Calendar}
                color="slate"
              />
            </div>

            {/* Budget bar */}
            {selected.budget > 0 && selected.quotedAmount > 0 && (
              <div className="bg-white rounded-xl border border-[#dde3ed] p-5 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold text-[#1a2035]" style={{ fontFamily: "Syne, sans-serif" }}>
                    <BarChart2 size={14} className="inline mr-2 text-[#00C2A8]" />
                    預算使用率
                  </h3>
                  <span className="text-sm font-bold font-mono text-[#00C2A8]">{completion}%</span>
                </div>
                <div className="h-2.5 bg-[#f0f3f8] rounded-full overflow-hidden">
                  <div
                    className={cn("h-full rounded-full transition-all", completion > 100 ? "bg-[#FF5C5C]" : "bg-[#00C2A8]")}
                    style={{ width: `${Math.min(100, completion)}%` }}
                  />
                </div>
                <div className="flex justify-between text-[10px] font-mono text-[#8a96aa] mt-1.5">
                  <span>報價: ${selected.quotedAmount.toLocaleString()}</span>
                  <span>預算: ${selected.budget.toLocaleString()}</span>
                </div>
              </div>
            )}

            {/* Project details */}
            <div className="bg-white rounded-xl border border-[#dde3ed] p-5 shadow-sm">
              <h3 className="text-sm font-semibold text-[#1a2035] mb-4 flex items-center gap-2" style={{ fontFamily: "Syne, sans-serif" }}>
                <Briefcase size={14} className="text-[#00C2A8]" /> 專案詳情
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <InfoRow icon={User} label="項目經理" value={selected.projectManager} />
                <InfoRow icon={Tag} label="類型" value={selected.projectType} />
                <InfoRow icon={Clock} label="開始日期" value={selected.startDate || "—"} mono />
                <InfoRow icon={Clock} label="完成日期" value={selected.endDate || "—"} mono />
                <InfoRow icon={Hash} label="專案編號" value={selected.id} mono />
                <div className="col-span-2">
                  <InfoRow icon={MapPin} label="地址" value={selected.address} />
                </div>
              </div>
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
                  <span className="text-sm text-[#FF5C5C] font-medium">確定要刪除此專案？</span>
                  <div className="flex gap-2">
                    <button onClick={() => setDeleteConfirm(null)} className="px-3 py-1.5 rounded-lg bg-[#f0f3f8] text-sm text-[#5a6785]">
                      取消
                    </button>
                    <button onClick={() => deleteProject(selected.id)} className="px-3 py-1.5 rounded-lg bg-[#FF5C5C] text-white text-sm font-semibold">
                      確認刪除
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-[#8a96aa]">
            <Briefcase size={40} className="mb-3 opacity-30" />
            <p className="text-base font-medium">選擇一個專案查看詳情</p>
            <p className="text-sm mt-1">或點擊 + 新增專案</p>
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
              className="fixed right-0 top-0 bottom-0 w-[480px] bg-white shadow-2xl z-50 flex flex-col"
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-[#dde3ed]">
                <h3 className="text-base font-bold text-[#1a2035]" style={{ fontFamily: "Syne, sans-serif" }}>
                  {editingId ? "編輯專案" : "新增專案"}
                </h3>
                <button onClick={() => setShowForm(false)} className="p-2 rounded-lg text-[#8a96aa] hover:bg-[#f0f3f8]">
                  <X size={16} />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-6 space-y-5">
                {/* Basic */}
                <div className="space-y-4">
                  <SectionHeader icon={Briefcase} title="專案資料" />
                  <FormField label="專案名稱 *" placeholder="Project Name" value={formData.name} onChange={(v) => setFormData((p) => ({ ...p, name: v }))} />
                  <FormField label="客戶名稱" placeholder="Client Name" value={formData.clientName} onChange={(v) => setFormData((p) => ({ ...p, clientName: v }))} />
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] text-[#8a96aa] font-mono uppercase">類型</label>
                      <select
                        value={formData.projectType}
                        onChange={(e) => setFormData((p) => ({ ...p, projectType: e.target.value }))}
                        className="w-full bg-[#f0f3f8] border border-[#dde3ed] rounded-lg text-sm px-3 py-2 text-[#2a3448] focus:outline-none focus:border-[#00C2A8]"
                      >
                        {PROJECT_TYPES.map((t) => <option key={t}>{t}</option>)}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] text-[#8a96aa] font-mono uppercase">狀態</label>
                      <select
                        value={formData.status}
                        onChange={(e) => setFormData((p) => ({ ...p, status: e.target.value as Project["status"] }))}
                        className="w-full bg-[#f0f3f8] border border-[#dde3ed] rounded-lg text-sm px-3 py-2 text-[#2a3448] focus:outline-none focus:border-[#00C2A8]"
                      >
                        {(["planning", "in_progress", "completed", "on_hold"] as const).map((s) => (
                          <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <FormField label="地址" placeholder="Project Address" value={formData.address} onChange={(v) => setFormData((p) => ({ ...p, address: v }))} />
                  <FormField label="項目經理" placeholder="Project Manager" value={formData.projectManager} onChange={(v) => setFormData((p) => ({ ...p, projectManager: v }))} />
                </div>

                {/* Schedule */}
                <div className="space-y-4">
                  <SectionHeader icon={Calendar} title="時間安排" />
                  <div className="grid grid-cols-2 gap-3">
                    <FormField label="開始日期" placeholder="YYYY-MM-DD" value={formData.startDate} onChange={(v) => setFormData((p) => ({ ...p, startDate: v }))} mono />
                    <FormField label="完成日期" placeholder="YYYY-MM-DD" value={formData.endDate} onChange={(v) => setFormData((p) => ({ ...p, endDate: v }))} mono />
                  </div>
                </div>

                {/* Budget */}
                <div className="space-y-4">
                  <SectionHeader icon={DollarSign} title="預算資料" />
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] text-[#8a96aa] font-mono uppercase">預算 HK$</label>
                      <input
                        type="number"
                        value={formData.budget || ""}
                        onChange={(e) => setFormData((p) => ({ ...p, budget: parseFloat(e.target.value) || 0 }))}
                        placeholder="0"
                        className="w-full bg-[#f0f3f8] border border-[#dde3ed] rounded-lg text-sm px-3 py-2 text-[#2a3448] focus:outline-none focus:border-[#00C2A8] font-mono"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] text-[#8a96aa] font-mono uppercase">報價金額 HK$</label>
                      <input
                        type="number"
                        value={formData.quotedAmount || ""}
                        onChange={(e) => setFormData((p) => ({ ...p, quotedAmount: parseFloat(e.target.value) || 0 }))}
                        placeholder="0"
                        className="w-full bg-[#f0f3f8] border border-[#dde3ed] rounded-lg text-sm px-3 py-2 text-[#2a3448] focus:outline-none focus:border-[#00C2A8] font-mono"
                      />
                    </div>
                  </div>
                </div>

                {/* Notes */}
                <div className="space-y-4">
                  <SectionHeader icon={FileText} title="備註" />
                  <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData((p) => ({ ...p, notes: e.target.value }))}
                    placeholder="Add notes about this project..."
                    rows={3}
                    className="w-full bg-[#f0f3f8] border border-[#dde3ed] rounded-lg text-sm px-3 py-2.5 text-[#2a3448] focus:outline-none focus:border-[#00C2A8] resize-none"
                  />
                </div>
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
                  <Check size={14} /> {editingId ? "儲存更改" : "新增專案"}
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

function KpiCard({ label, value, icon: Icon, color }: { label: string; value: string; icon: typeof DollarSign; color: "teal" | "amber" | "slate" }) {
  const bg = color === "teal" ? "bg-[#00C2A8]/10 text-[#00C2A8]" : color === "amber" ? "bg-[#F5A623]/10 text-[#F5A623]" : "bg-[#8a96aa]/10 text-[#8a96aa]";
  return (
    <div className="bg-white rounded-xl border border-[#dde3ed] p-4 shadow-sm">
      <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center mb-2", bg)}>
        <Icon size={15} />
      </div>
      <div className="text-base font-bold font-mono text-[#1a2035] truncate">{value}</div>
      <div className="text-xs text-[#8a96aa] mt-0.5">{label}</div>
    </div>
  );
}

function SectionHeader({ icon: Icon, title }: { icon: typeof Briefcase; title: string }) {
  return (
    <h4 className="text-xs font-semibold text-[#8a96aa] font-mono uppercase flex items-center gap-2">
      <Icon size={12} className="text-[#00C2A8]" /> {title}
    </h4>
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
