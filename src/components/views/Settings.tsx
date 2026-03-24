import React, { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  User,
  Shield,
  Percent,
  Settings2,
  Database,
  Save,
  Check,
  Upload,
  Trash2,
  Plus,
  Building2,
  Phone,
  Mail,
  MapPin,
  FileText,
  X,
  Truck,
  Edit3,
  Tag,
  Search,
  KeyRound,
  Globe,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  loadSettings,
  saveSettings,
  type CompanySettings,
  type TcTemplate,
  type QmSettings,
  type Supplier,
} from "@/lib/settingsStorage";
import { WORK_CATEGORIES } from "@/data/mockData";

type SettingsTab = "users" | "markup" | "system" | "company" | "backup" | "suppliers";

const USERS = [
  { name: "Admin", role: "SUPER_ADMIN", email: "admin@quotemaster.hk", lastLogin: "2025-01-15 09:42" },
  { name: "PM Lee", role: "PM", email: "lee@quotemaster.hk", lastLogin: "2025-01-15 08:15" },
  { name: "PM Chan", role: "PM", email: "chan@quotemaster.hk", lastLogin: "2025-01-14 17:30" },
  { name: "Viewer Wong", role: "VIEWER", email: "wong@quotemaster.hk", lastLogin: "2025-01-13 10:00" },
];

const ROLE_COLORS: Record<string, { color: string; bg: string }> = {
  SUPER_ADMIN: { color: "#00C2A8", bg: "rgba(0,194,168,0.1)" },
  PM: { color: "#F5A623", bg: "rgba(245,166,35,0.1)" },
  VIEWER: { color: "#8892a4", bg: "rgba(136,146,164,0.1)" },
};

// ─── Company Settings Tab ────────────────────────────────────────────────────
function CompanySettingsTab() {
  const [settings, setSettings] = useState<QmSettings>(() => loadSettings());
  const [saved, setSaved] = useState(false);
  const [logoPreview, setLogoPreview] = useState<string>(settings.company.logoDataUrl || "");
  const [dragOver, setDragOver] = useState(false);
  const [newTcType, setNewTcType] = useState("");
  const [addingTc, setAddingTc] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const company = settings.company;
  const tcTemplates = settings.tcTemplates;

  const setCompany = (patch: Partial<CompanySettings>) => {
    setSettings((prev) => ({ ...prev, company: { ...prev.company, ...patch } }));
  };

  const setTcTemplates = (tcs: TcTemplate[]) => {
    setSettings((prev) => ({ ...prev, tcTemplates: tcs }));
  };

  const handleLogoFile = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) return;
    if (file.size > 2 * 1024 * 1024) {
      alert("圖片大小不能超過 2MB");
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      setLogoPreview(dataUrl);
      setCompany({ logoDataUrl: dataUrl });
    };
    reader.readAsDataURL(file);
  }, []);

  const handleLogoDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleLogoFile(file);
  };

  const handleLogoInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleLogoFile(file);
  };

  const removeLogo = () => {
    setLogoPreview("");
    setCompany({ logoDataUrl: "" });
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSave = () => {
    saveSettings(settings);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const updateTc = (idx: number, content: string) => {
    const updated = tcTemplates.map((t, i) => (i === idx ? { ...t, content } : t));
    setTcTemplates(updated);
  };

  const deleteTc = (idx: number) => {
    setTcTemplates(tcTemplates.filter((_, i) => i !== idx));
  };

  const addTc = () => {
    if (!newTcType.trim()) return;
    setTcTemplates([...tcTemplates, { projectType: newTcType.trim(), content: "" }]);
    setNewTcType("");
    setAddingTc(false);
  };

  const inputCls = "w-full text-sm bg-[#f8fafc] border border-[#dde3ed] rounded-lg px-3 py-2 text-[#1a2035] focus:outline-none focus:border-[#00C2A8] focus:bg-white transition-colors placeholder-[#b0b8c8]";

  return (
    <motion.div
      key="company"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-2xl space-y-5"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-[#1a2035]" style={{ fontFamily: 'Syne, sans-serif' }}>
          公司資料及報價單設定
        </h3>
        <button
          onClick={handleSave}
          className={cn(
            "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all",
            saved
              ? "bg-[#00C2A8]/15 text-[#00C2A8] border border-[#00C2A8]/40"
              : "bg-[#00C2A8] text-white hover:bg-[#00a992]"
          )}
        >
          {saved ? <Check size={13} /> : <Save size={13} />}
          {saved ? "已儲存" : "儲存設定"}
        </button>
      </div>

      {/* Logo Upload */}
      <div className="bg-white border border-[#dde3ed] rounded-xl p-5 shadow-sm space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#2a3448] mb-1">
          <Globe size={14} className="text-[#00C2A8]" />
          公司 Logo（報價單顯示）
        </div>
        <div className="flex items-start gap-5">
          {/* Drop zone / preview */}
          <div
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleLogoDrop}
            onClick={() => !logoPreview && fileInputRef.current?.click()}
            className={cn(
              "relative w-32 h-32 rounded-xl border-2 flex flex-col items-center justify-center cursor-pointer transition-all overflow-hidden",
              logoPreview
                ? "border-[#00C2A8]/50 bg-white"
                : dragOver
                ? "border-[#00C2A8] bg-[#00C2A8]/5 border-solid"
                : "border-dashed border-[#c0c8d8] bg-[#f8fafc] hover:border-[#00C2A8] hover:bg-[#00C2A8]/3"
            )}
          >
            {logoPreview ? (
              <>
                <img src={logoPreview} alt="Logo" className="w-full h-full object-contain p-2" />
                <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <button
                    onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
                    className="p-1.5 bg-white/90 rounded-full text-[#1a2035] hover:bg-white"
                  >
                    <Upload size={12} />
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); removeLogo(); }}
                    className="p-1.5 bg-white/90 rounded-full text-red-500 hover:bg-white"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </>
            ) : (
              <>
                <Upload size={20} className="text-[#c0c8d8] mb-1" />
                <span className="text-xs text-[#8a96aa]">上傳 Logo</span>
                <span className="text-[10px] text-[#b0b8c8] mt-0.5">拖放或點擊</span>
              </>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/svg+xml,image/webp"
            className="hidden"
            onChange={handleLogoInputChange}
          />
          <div className="text-xs text-[#8a96aa] space-y-1 mt-1">
            <p>建議尺寸：400 × 400 px</p>
            <p>支援格式：PNG、JPG、SVG（Max 2MB）</p>
            <p className="text-[#d48a00] mt-2">上傳的 Logo 將顯示在報價單左上角</p>
            {logoPreview && (
              <button
                onClick={removeLogo}
                className="flex items-center gap-1 text-red-400 hover:text-red-600 mt-3 transition-colors"
              >
                <X size={11} /> 移除 Logo
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Company Info Fields */}
      <div className="bg-white border border-[#dde3ed] rounded-xl p-5 shadow-sm space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#2a3448] mb-1">
          <Building2 size={14} className="text-[#00C2A8]" />
          公司基本資料
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs text-[#8a96aa] font-medium flex items-center gap-1">
              公司名稱（英文）
            </label>
            <input
              type="text"
              value={company.name}
              onChange={(e) => setCompany({ name: e.target.value })}
              placeholder="e.g. BW Interiors Ltd."
              className={inputCls}
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-[#8a96aa] font-medium">公司名稱（中文）</label>
            <input
              type="text"
              value={company.nameCn}
              onChange={(e) => setCompany({ nameCn: e.target.value })}
              placeholder="e.g. 品牌故事亞洲有限公司"
              className={inputCls}
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs text-[#8a96aa] font-medium flex items-center gap-1.5">
            <MapPin size={11} className="text-[#8a96aa]" /> 公司地址
          </label>
          <input
            type="text"
            value={company.address}
            onChange={(e) => setCompany({ address: e.target.value })}
            placeholder="e.g. Unit 01, 12/F, Tower B, 123 Des Voeux Road, HK"
            className={inputCls}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs text-[#8a96aa] font-medium flex items-center gap-1.5">
              <Phone size={11} className="text-[#8a96aa]" /> 電話號碼
            </label>
            <input
              type="tel"
              value={company.tel}
              onChange={(e) => setCompany({ tel: e.target.value })}
              placeholder="e.g. 6930 1185"
              className={cn(inputCls, "font-['IBM_Plex_Mono']")}
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-[#8a96aa] font-medium flex items-center gap-1.5">
              <Mail size={11} className="text-[#8a96aa]" /> 電郵地址
            </label>
            <input
              type="email"
              value={company.email}
              onChange={(e) => setCompany({ email: e.target.value })}
              placeholder="e.g. info@bwinteriors.hk"
              className={cn(inputCls, "font-['IBM_Plex_Mono']")}
            />
          </div>
        </div>

        {/* Live Preview */}
        {(company.name || company.nameCn || company.tel || company.email) && (
          <div className="mt-2 border-t border-[#dde3ed] pt-3">
            <p className="text-xs text-[#8a96aa] mb-2 font-medium">報價單頁眉預覽</p>
            <div className="flex items-start gap-3 bg-[#f8fafc] rounded-lg p-3 border border-[#dde3ed]">
              {logoPreview ? (
                <img src={logoPreview} alt="logo" className="w-12 h-12 object-contain rounded" />
              ) : (
                <div className="w-12 h-12 rounded bg-[#e8ecf3] flex items-center justify-center text-[#b0b8c8] text-xs">
                  Logo
                </div>
              )}
              <div className="flex-1 min-w-0">
                {company.name && <p className="font-bold text-sm text-[#1a2035] truncate">{company.name}</p>}
                {company.nameCn && <p className="text-xs text-[#5a6785]">{company.nameCn}</p>}
                {company.address && <p className="text-xs text-[#8a96aa] mt-0.5 truncate">{company.address}</p>}
                <div className="flex gap-3 mt-0.5 flex-wrap">
                  {company.tel && <span className="text-xs text-[#8a96aa] font-['IBM_Plex_Mono']">T: {company.tel}</span>}
                  {company.email && <span className="text-xs text-[#8a96aa] font-['IBM_Plex_Mono']">{company.email}</span>}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* T&C Templates */}
      <div className="bg-white border border-[#dde3ed] rounded-xl p-5 shadow-sm space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#2a3448]">
          <FileText size={14} className="text-[#00C2A8]" />
          <span>報價單條款及細則（T&amp;C）範本</span>
        </div>
        <p className="text-xs text-[#8a96aa] -mt-2">每種項目類型可設獨立 T&amp;C，將自動套用至對應報價單</p>

        <div className="space-y-3">
          {tcTemplates.map((tc, idx) => (
            <div key={idx} className="border border-[#dde3ed] rounded-lg overflow-hidden">
              <div className="bg-[#f8fafc] px-4 py-2 border-b border-[#dde3ed] flex items-center justify-between">
                <span className="text-sm font-medium text-[#2a3448]">
                  項目類型：<span className="text-[#00C2A8]">{tc.projectType}</span>
                </span>
                <button
                  onClick={() => deleteTc(idx)}
                  className="p-1 rounded text-[#c0c8d8] hover:text-red-400 hover:bg-red-50 transition-colors"
                  title="刪除此 T&C"
                >
                  <Trash2 size={13} />
                </button>
              </div>
              <textarea
                value={tc.content}
                onChange={(e) => updateTc(idx, e.target.value)}
                rows={4}
                placeholder="輸入條款及細則..."
                className="w-full p-4 text-sm text-[#5a6785] focus:outline-none focus:bg-[#f8fafc] transition-colors resize-none bg-white"
              />
            </div>
          ))}

          {/* Add new T&C */}
          {addingTc ? (
            <div className="flex items-center gap-2 border border-[#00C2A8]/30 bg-[#00C2A8]/4 rounded-lg p-3">
              <input
                type="text"
                autoFocus
                value={newTcType}
                onChange={(e) => setNewTcType(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") addTc(); if (e.key === "Escape") setAddingTc(false); }}
                placeholder="輸入項目類型名稱（如：零售店舖）"
                className="flex-1 text-sm bg-white border border-[#dde3ed] rounded-lg px-3 py-1.5 focus:outline-none focus:border-[#00C2A8]"
              />
              <button
                onClick={addTc}
                disabled={!newTcType.trim()}
                className="px-3 py-1.5 bg-[#00C2A8] text-white rounded-lg text-sm font-medium hover:bg-[#00a992] disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                新增
              </button>
              <button
                onClick={() => { setAddingTc(false); setNewTcType(""); }}
                className="p-1.5 text-[#8a96aa] hover:text-[#1a2035] transition-colors"
              >
                <X size={15} />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setAddingTc(true)}
              className="flex items-center gap-1.5 text-sm text-[#00C2A8] hover:underline font-medium transition-colors"
            >
              <Plus size={14} /> 新增其他項目類型 T&amp;C 範本
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}

// ─── Supplier Management Tab ─────────────────────────────────────────────────
function SupplierManagementTab() {
  const [suppliers, setSuppliers] = useState<Supplier[]>(() => loadSettings().suppliers ?? []);
  const [saved, setSaved] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [addingNew, setAddingNew] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [newSupplier, setNewSupplier] = useState<Omit<Supplier, "id" | "createdAt">>({
    name: "",
    nameCn: "",
    contactPerson: "",
    phone: "",
    email: "",
    categories: [],
    notes: "",
  });

  const handleSave = () => {
    const s = loadSettings();
    saveSettings({ ...s, suppliers });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleDelete = (id: string) => {
    setSuppliers((prev) => prev.filter((s) => s.id !== id));
  };

  const handleUpdateSupplier = (id: string, patch: Partial<Supplier>) => {
    setSuppliers((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  const handleAddNew = () => {
    if (!newSupplier.nameCn.trim() && !newSupplier.name.trim()) return;
    const sup: Supplier = {
      ...newSupplier,
      id: `sup-${Date.now()}`,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setSuppliers((prev) => [...prev, sup]);
    setNewSupplier({ name: "", nameCn: "", contactPerson: "", phone: "", email: "", categories: [], notes: "" });
    setAddingNew(false);
  };

  const toggleCategory = (supId: string, catId: string) => {
    const sup = suppliers.find((s) => s.id === supId);
    if (!sup) return;
    const cats = sup.categories.includes(catId)
      ? sup.categories.filter((c) => c !== catId)
      : [...sup.categories, catId];
    handleUpdateSupplier(supId, { categories: cats });
  };

  const inputCls = "w-full text-sm bg-[#f8fafc] border border-[#dde3ed] rounded-lg px-3 py-2 text-[#1a2035] focus:outline-none focus:border-[#00C2A8] focus:bg-white transition-colors placeholder-[#b0b8c8]";

  const filtered = suppliers.filter((s) =>
    !searchTerm ||
    s.nameCn.includes(searchTerm) ||
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.contactPerson.includes(searchTerm)
  );

  return (
    <motion.div key="suppliers" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-[#1a2035]" style={{ fontFamily: "Syne, sans-serif" }}>
          供應商管理
        </h3>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setAddingNew(true)}
            className="flex items-center gap-2 px-3 py-2 bg-white border border-[#dde3ed] rounded-lg text-sm font-medium text-[#5a6785] hover:border-[#00C2A8]/50 hover:text-[#00C2A8] transition-all"
          >
            <Plus size={13} /> 新增供應商
          </button>
          <button
            onClick={handleSave}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all",
              saved
                ? "bg-[#00C2A8]/15 text-[#00C2A8] border border-[#00C2A8]/40"
                : "bg-[#00C2A8] text-white hover:bg-[#00a992]"
            )}
          >
            {saved ? <Check size={13} /> : <Save size={13} />}
            {saved ? "已儲存" : "儲存"}
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8a96aa]" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="搜尋供應商名稱或聯絡人..."
          className="w-full text-sm bg-white border border-[#dde3ed] rounded-lg pl-9 pr-4 py-2 text-[#1a2035] focus:outline-none focus:border-[#00C2A8] transition-colors placeholder-[#b0b8c8]"
        />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white border border-[#dde3ed] rounded-xl p-3 shadow-sm">
          <div className="text-xs text-[#8a96aa]">已登記供應商</div>
          <div className="text-2xl font-bold font-mono text-[#1a2035]">{suppliers.length}</div>
        </div>
        <div className="bg-white border border-[#dde3ed] rounded-xl p-3 shadow-sm">
          <div className="text-xs text-[#8a96aa]">涵蓋工程類別</div>
          <div className="text-2xl font-bold font-mono text-[#00C2A8]">
            {new Set(suppliers.flatMap((s) => s.categories)).size}
          </div>
        </div>
        <div className="bg-white border border-[#dde3ed] rounded-xl p-3 shadow-sm">
          <div className="text-xs text-[#8a96aa]">搜尋結果</div>
          <div className="text-2xl font-bold font-mono text-[#1a2035]">{filtered.length}</div>
        </div>
      </div>

      {/* Add New Form */}
      <AnimatePresence>
        {addingNew && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-white border border-[#00C2A8]/30 rounded-xl p-5 shadow-sm space-y-4 overflow-hidden"
          >
            <div className="flex items-center justify-between mb-1">
              <h4 className="text-sm font-bold text-[#1a2035]">新增供應商</h4>
              <button onClick={() => setAddingNew(false)} className="text-[#8a96aa] hover:text-[#FF5C5C] transition-colors">
                <X size={15} />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-[#8a96aa] mb-1 block">公司名稱（中文）*</label>
                <input className={inputCls} value={newSupplier.nameCn} onChange={(e) => setNewSupplier((p) => ({ ...p, nameCn: e.target.value }))} placeholder="建興工程有限公司" />
              </div>
              <div>
                <label className="text-xs text-[#8a96aa] mb-1 block">Company Name (English)</label>
                <input className={inputCls} value={newSupplier.name} onChange={(e) => setNewSupplier((p) => ({ ...p, name: e.target.value }))} placeholder="Kin Hing Engineering Ltd" />
              </div>
              <div>
                <label className="text-xs text-[#8a96aa] mb-1 block">聯絡人</label>
                <input className={inputCls} value={newSupplier.contactPerson} onChange={(e) => setNewSupplier((p) => ({ ...p, contactPerson: e.target.value }))} placeholder="陳生" />
              </div>
              <div>
                <label className="text-xs text-[#8a96aa] mb-1 block">電話</label>
                <input className={inputCls} value={newSupplier.phone} onChange={(e) => setNewSupplier((p) => ({ ...p, phone: e.target.value }))} placeholder="9123 4567" />
              </div>
              <div>
                <label className="text-xs text-[#8a96aa] mb-1 block">電郵</label>
                <input className={inputCls} value={newSupplier.email} onChange={(e) => setNewSupplier((p) => ({ ...p, email: e.target.value }))} placeholder="info@example.hk" />
              </div>
              <div>
                <label className="text-xs text-[#8a96aa] mb-1 block">備注</label>
                <input className={inputCls} value={newSupplier.notes} onChange={(e) => setNewSupplier((p) => ({ ...p, notes: e.target.value }))} placeholder="施工特長、交期等..." />
              </div>
            </div>
            <div>
              <label className="text-xs text-[#8a96aa] mb-2 block">專項工程類別 (可多選)</label>
              <div className="flex flex-wrap gap-2">
                {WORK_CATEGORIES.map((cat) => {
                  const selected = newSupplier.categories.includes(cat.id);
                  return (
                    <button
                      key={cat.id}
                      onClick={() => setNewSupplier((p) => ({
                        ...p,
                        categories: selected ? p.categories.filter((c) => c !== cat.id) : [...p.categories, cat.id],
                      }))}
                      className={cn(
                        "px-2.5 py-1 rounded-full text-xs font-medium border transition-all",
                        selected
                          ? "bg-[#00C2A8]/15 text-[#00C2A8] border-[#00C2A8]/40"
                          : "bg-[#f8fafc] text-[#5a6785] border-[#dde3ed] hover:border-[#00C2A8]/30"
                      )}
                    >
                      {cat.name}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button onClick={() => setAddingNew(false)} className="px-4 py-2 text-sm text-[#5a6785] hover:text-[#1a2035] transition-colors">取消</button>
              <button
                onClick={handleAddNew}
                disabled={!newSupplier.nameCn.trim() && !newSupplier.name.trim()}
                className="px-4 py-2 bg-[#00C2A8] text-white rounded-lg text-sm font-semibold hover:bg-[#00a992] disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                新增供應商
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Supplier List */}
      <div className="space-y-3">
        {filtered.length === 0 && (
          <div className="bg-white border border-[#dde3ed] rounded-xl p-8 text-center text-[#8a96aa] text-sm">
            沒有符合的供應商
          </div>
        )}
        {filtered.map((sup) => {
          const isEditing = editingId === sup.id;
          return (
            <div key={sup.id} className="bg-white border border-[#dde3ed] rounded-xl p-4 shadow-sm">
              {isEditing ? (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs text-[#8a96aa] mb-1 block">公司名稱（中文）</label>
                      <input className={inputCls} value={sup.nameCn} onChange={(e) => handleUpdateSupplier(sup.id, { nameCn: e.target.value })} />
                    </div>
                    <div>
                      <label className="text-xs text-[#8a96aa] mb-1 block">English Name</label>
                      <input className={inputCls} value={sup.name} onChange={(e) => handleUpdateSupplier(sup.id, { name: e.target.value })} />
                    </div>
                    <div>
                      <label className="text-xs text-[#8a96aa] mb-1 block">聯絡人</label>
                      <input className={inputCls} value={sup.contactPerson} onChange={(e) => handleUpdateSupplier(sup.id, { contactPerson: e.target.value })} />
                    </div>
                    <div>
                      <label className="text-xs text-[#8a96aa] mb-1 block">電話</label>
                      <input className={inputCls} value={sup.phone} onChange={(e) => handleUpdateSupplier(sup.id, { phone: e.target.value })} />
                    </div>
                    <div>
                      <label className="text-xs text-[#8a96aa] mb-1 block">電郵</label>
                      <input className={inputCls} value={sup.email} onChange={(e) => handleUpdateSupplier(sup.id, { email: e.target.value })} />
                    </div>
                    <div>
                      <label className="text-xs text-[#8a96aa] mb-1 block">備注</label>
                      <input className={inputCls} value={sup.notes} onChange={(e) => handleUpdateSupplier(sup.id, { notes: e.target.value })} />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs text-[#8a96aa] mb-2 block">專項工程類別</label>
                    <div className="flex flex-wrap gap-2">
                      {WORK_CATEGORIES.map((cat) => {
                        const selected = sup.categories.includes(cat.id);
                        return (
                          <button
                            key={cat.id}
                            onClick={() => toggleCategory(sup.id, cat.id)}
                            className={cn(
                              "px-2.5 py-1 rounded-full text-xs font-medium border transition-all",
                              selected
                                ? "bg-[#00C2A8]/15 text-[#00C2A8] border-[#00C2A8]/40"
                                : "bg-[#f8fafc] text-[#5a6785] border-[#dde3ed] hover:border-[#00C2A8]/30"
                            )}
                          >
                            {cat.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <button onClick={() => setEditingId(null)} className="px-3 py-1.5 text-sm text-[#5a6785] hover:text-[#1a2035] transition-colors">完成</button>
                  </div>
                </div>
              ) : (
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#00C2A8]/10 flex items-center justify-center flex-shrink-0">
                      <Truck size={18} className="text-[#00C2A8]" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-bold text-[#1a2035]">{sup.nameCn}</span>
                        {sup.name && <span className="text-xs text-[#8a96aa]">{sup.name}</span>}
                      </div>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1.5">
                        {sup.contactPerson && (
                          <span className="flex items-center gap-1 text-xs text-[#5a6785]">
                            <User size={11} className="text-[#8a96aa]" /> {sup.contactPerson}
                          </span>
                        )}
                        {sup.phone && (
                          <span className="flex items-center gap-1 text-xs text-[#5a6785] font-mono">
                            <Phone size={11} className="text-[#8a96aa]" /> {sup.phone}
                          </span>
                        )}
                        {sup.email && (
                          <span className="flex items-center gap-1 text-xs text-[#5a6785]">
                            <Mail size={11} className="text-[#8a96aa]" /> {sup.email}
                          </span>
                        )}
                      </div>
                      {sup.categories.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {sup.categories.map((catId) => {
                            const cat = WORK_CATEGORIES.find((c) => c.id === catId);
                            return cat ? (
                              <span key={catId} className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-[#00C2A8]/10 text-[#00C2A8] border border-[#00C2A8]/20">
                                {cat.name}
                              </span>
                            ) : null;
                          })}
                        </div>
                      )}
                      {sup.notes && (
                        <div className="text-xs text-[#8a96aa] mt-1.5 italic">{sup.notes}</div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <span className="text-[11px] text-[#b0b8c8] font-mono mr-2">{sup.createdAt}</span>
                    <button
                      onClick={() => setEditingId(sup.id)}
                      className="p-1.5 rounded-lg text-[#8a96aa] hover:text-[#00C2A8] hover:bg-[#00C2A8]/8 transition-all"
                      title="編輯"
                    >
                      <Edit3 size={14} />
                    </button>
                    <button
                      onClick={() => handleDelete(sup.id)}
                      className="p-1.5 rounded-lg text-[#8a96aa] hover:text-[#FF5C5C] hover:bg-[#FF5C5C]/8 transition-all"
                      title="刪除"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}

// ─── Main Component ──────────────────────────────────────────────────────────
export default function SettingsView() {
  const [activeTab, setActiveTab] = useState<SettingsTab>("company");
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const tabs: { key: SettingsTab; label: string; icon: React.ElementType }[] = [
    { key: "users", label: "用戶管理", icon: User },
    { key: "suppliers", label: "供應商管理", icon: Truck },
    { key: "markup", label: "加價率設定", icon: Percent },
    { key: "system", label: "系統設定", icon: Settings2 },
    { key: "company", label: "公司資料設定", icon: Shield },
    { key: "backup", label: "資料備份", icon: Database },
  ];

  return (
    <div className="flex-1 flex overflow-hidden bg-[#F0F3F8]">
      {/* Left tabs */}
      <div className="w-56 border-r border-[#dde3ed] bg-white py-4">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                "w-full flex items-center gap-3 px-5 py-3 text-left transition-all",
                isActive
                  ? "text-[#00C2A8] bg-[#00C2A8]/8 border-l-2 border-[#00C2A8]"
                  : "text-[#5a6785] hover:text-[#1a2035] hover:bg-[#f0f3f8] border-l-2 border-transparent"
              )}
            >
              <Icon size={16} />
              <span className="text-sm font-medium">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        {activeTab === "users" && (
          <motion.div
            key="users"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#1a2035]" style={{ fontFamily: 'Syne, sans-serif' }}>
                用戶帳號管理
              </h3>
              <button className="flex items-center gap-2 px-3 py-2 bg-[#00C2A8] rounded-lg text-sm font-semibold text-white hover:bg-[#00a992] transition-all">
                <User size={13} />
                新增用戶
              </button>
            </div>

            <div className="text-sm text-[#5a6785] mb-4">
              三級權限：
              <span className="text-[#00C2A8] mx-1">Admin</span>（全權管理）·
              <span className="text-[#d48a00] mx-1">PM</span>（項目管理）·
              <span className="text-[#8a96aa] mx-1">Viewer</span>（只讀）
            </div>

            <div className="border border-[#dde3ed] rounded-xl overflow-hidden bg-white shadow-sm">
              <table className="w-full">
                <thead>
                  <tr className="bg-[#f8fafc] border-b border-[#dde3ed]">
                    <th className="text-left text-xs text-[#8a96aa] font-mono px-5 py-3">用戶名稱</th>
                    <th className="text-left text-xs text-[#8a96aa] font-mono px-3 py-3">角色</th>
                    <th className="text-left text-xs text-[#8a96aa] font-mono px-3 py-3">電郵</th>
                    <th className="text-left text-xs text-[#8a96aa] font-mono px-3 py-3">上次登入</th>
                  </tr>
                </thead>
                <tbody>
                  {USERS.map((user, idx) => {
                    const roleStyle = ROLE_COLORS[user.role] || ROLE_COLORS.VIEWER;
                    return (
                      <tr key={idx} className="border-b border-[#dde3ed]/70 hover:bg-[#f8fafc] transition-colors">
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-[#f0f3f8] border border-[#dde3ed] flex items-center justify-center text-sm font-bold text-[#5a6785]">
                              {user.name[0]}
                            </div>
                            <span className="text-sm text-[#1a2035] font-medium">{user.name}</span>
                          </div>
                        </td>
                        <td className="px-3 py-3">
                          <span
                            className="text-xs px-2.5 py-0.5 rounded-full font-mono"
                            style={{ color: roleStyle.color, background: roleStyle.bg }}
                          >
                            {user.role}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-sm text-[#5a6785] font-mono">{user.email}</td>
                        <td className="px-3 py-3 text-sm text-[#5a6785] font-mono">{user.lastLogin}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {activeTab === "markup" && (
          <motion.div
            key="markup"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-lg space-y-5"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#1a2035]" style={{ fontFamily: 'Syne, sans-serif' }}>
                預設加價率設定
              </h3>
              <button
                onClick={handleSave}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all",
                  saved
                    ? "bg-[#00C2A8]/15 text-[#00C2A8] border border-[#00C2A8]/40"
                    : "bg-[#00C2A8] text-white hover:bg-[#00a992]"
                )}
              >
                {saved ? <Check size={13} /> : <Save size={13} />}
                {saved ? "已儲存" : "儲存設定"}
              </button>
            </div>

            <div className="bg-white border border-[#dde3ed] rounded-xl p-5 space-y-4 shadow-sm">
              <div className="text-sm text-[#5a6785] mb-4 font-medium">全域預設加價率</div>
              {[
                { label: "辦公室", min: 15, max: 25 },
                { label: "醫美診所", min: 20, max: 35 },
                { label: "餐廳", min: 18, max: 30 },
                { label: "零售店舖", min: 15, max: 28 },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between gap-4">
                  <span className="text-sm text-[#2a3448] w-24 flex-shrink-0 font-medium">{item.label}</span>
                  <div className="flex items-center gap-2 flex-1">
                    <input
                      type="number"
                      defaultValue={item.min}
                      className="w-16 text-center text-sm font-mono bg-[#f0f3f8] border border-[#dde3ed] rounded-lg py-1.5 text-[#d48a00] focus:outline-none focus:border-[#F5A623]"
                    />
                    <span className="text-sm text-[#8a96aa]">% ~</span>
                    <input
                      type="number"
                      defaultValue={item.max}
                      className="w-16 text-center text-sm font-mono bg-[#f0f3f8] border border-[#dde3ed] rounded-lg py-1.5 text-[#d48a00] focus:outline-none focus:border-[#F5A623]"
                    />
                    <span className="text-sm text-[#8a96aa]">%</span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {activeTab === "system" && (
          <motion.div
            key="system"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-lg space-y-5"
          >
            <h3 className="text-lg font-bold text-[#1a2035]" style={{ fontFamily: 'Syne, sans-serif' }}>
              系統設定
            </h3>

            <div className="space-y-4">
              <div className="bg-white border border-[#dde3ed] rounded-xl p-5 space-y-3 shadow-sm">
                <div className="text-sm text-[#2a3448] font-semibold mb-2 flex items-center gap-2">
                  <KeyRound size={14} className="text-[#00C2A8]" />
                  PDF OCR 引擎設定
                </div>
                <div className="space-y-2">
                  {["Google Document AI", "AWS Textract", "Azure Form Recognizer"].map((engine, i) => (
                    <label key={engine} className="flex items-center gap-3 cursor-pointer">
                      <div className={cn(
                        "w-4 h-4 rounded-full border-2 flex items-center justify-center",
                        i === 0 ? "border-[#00C2A8]" : "border-[#c0c8d8]"
                      )}>
                        {i === 0 && <div className="w-2 h-2 rounded-full bg-[#00C2A8]" />}
                      </div>
                      <span className="text-sm text-[#5a6785]">{engine}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="bg-white border border-[#dde3ed] rounded-xl p-5 shadow-sm">
                <div className="text-sm text-[#2a3448] font-semibold mb-3">價差警告閾值</div>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-[#5a6785]">當低/高價差超過</span>
                  <input
                    type="number"
                    defaultValue={40}
                    className="w-18 text-center text-sm font-mono bg-[#f0f3f8] border border-[#dde3ed] rounded-lg py-1.5 text-[#d48a00] focus:outline-none px-2"
                  />
                  <span className="text-sm text-[#5a6785]">% 時顯示警告</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === "company" && <CompanySettingsTab />}

        {activeTab === "suppliers" && <SupplierManagementTab />}

        {activeTab === "backup" && (
          <motion.div
            key="backup"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-lg space-y-5"
          >
            <h3 className="text-lg font-bold text-[#1a2035]" style={{ fontFamily: 'Syne, sans-serif' }}>
              資料備份 / 還原
            </h3>
            <div className="space-y-3">
              <button className="w-full flex items-center justify-between px-5 py-4 bg-white border border-[#dde3ed] rounded-xl hover:border-[#00C2A8]/40 transition-all group shadow-sm">
                <div className="flex items-center gap-3">
                  <Database size={17} className="text-[#00C2A8]" />
                  <div className="text-left">
                    <div className="text-sm font-semibold text-[#1a2035]">立即備份</div>
                    <div className="text-xs text-[#8a96aa] mt-0.5">匯出所有單價資料庫至 Excel</div>
                  </div>
                </div>
                <span className="text-sm text-[#8a96aa] group-hover:text-[#00C2A8] transition-colors font-mono">→</span>
              </button>
              <button className="w-full flex items-center justify-between px-5 py-4 bg-white border border-[#dde3ed] rounded-xl hover:border-[#d48a00]/40 transition-all group shadow-sm">
                <div className="flex items-center gap-3">
                  <Database size={17} className="text-[#F5A623]" />
                  <div className="text-left">
                    <div className="text-sm font-semibold text-[#1a2035]">還原資料</div>
                    <div className="text-xs text-[#8a96aa] mt-0.5">從 Excel/CSV 匯入資料庫</div>
                  </div>
                </div>
                <span className="text-sm text-[#8a96aa] group-hover:text-[#d48a00] transition-colors font-mono">→</span>
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
