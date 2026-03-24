import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Search,
  ChevronDown,
  ChevronRight,
  Edit2,
  Trash2,
  Package,
  Upload,
  FolderOpen,
  X,
  Check,
  AlertTriangle,
} from "lucide-react";
import {
  loadCategoryStore,
  saveCategoryStore,
  getCategoriesForType,
  getItemsForCategory,
  addProjectType,
  renameProjectType,
  deleteProjectType,
  addCategory,
  renameCategory,
  deleteCategory,
  addItem,
  updateItem,
  deleteItem,
  type CategoryStore,
  type Category,
  type CategoryItem,
} from "@/lib/categoryStorage";
import { cn } from "@/lib/utils";

// ── Mini Modal ───────────────────────────────────────────────────────────────
interface ModalProps {
  title: string;
  onClose: () => void;
  onConfirm: () => void;
  confirmLabel?: string;
  confirmDanger?: boolean;
  children: React.ReactNode;
}
function Modal({ title, onClose, onConfirm, confirmLabel = "確認", confirmDanger, children }: ModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-2xl shadow-2xl w-[420px] max-w-[95vw] overflow-hidden"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#dde3ed]">
          <h3 className="font-bold text-[#1a2035] text-sm" style={{ fontFamily: "Syne, sans-serif" }}>
            {title}
          </h3>
          <button onClick={onClose} className="text-[#8a96aa] hover:text-[#1a2035] transition-colors">
            <X size={16} />
          </button>
        </div>
        <div className="px-5 py-4">{children}</div>
        <div className="flex items-center justify-end gap-2 px-5 py-3 border-t border-[#dde3ed]">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-sm text-[#5a6785] hover:bg-[#f0f3f8] transition-all"
          >
            取消
          </button>
          <button
            onClick={onConfirm}
            className={cn(
              "px-4 py-2 rounded-lg text-sm font-semibold transition-all",
              confirmDanger
                ? "bg-[#FF5C5C] text-white hover:bg-[#e04f4f]"
                : "bg-[#00C2A8] text-white hover:bg-[#00a992]"
            )}
          >
            {confirmLabel}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

// ── Field helper ─────────────────────────────────────────────────────────────
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mb-3">
      <label className="block text-xs font-semibold text-[#5a6785] mb-1.5">{label}</label>
      {children}
    </div>
  );
}
const inputCls =
  "w-full bg-[#f0f3f8] border border-[#dde3ed] rounded-lg text-sm px-3 py-2 text-[#2a3448] placeholder:text-[#b0b8c8] focus:outline-none focus:border-[#00C2A8] transition-colors";

// ── Main Component ────────────────────────────────────────────────────────────
export default function CategoryManager() {
  const [store, setStore] = useState<CategoryStore>(() => loadCategoryStore());

  const commit = useCallback((next: CategoryStore) => {
    saveCategoryStore(next);
    setStore({ ...next });
  }, []);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState<string>(() => loadCategoryStore().projectTypes[0] ?? "");
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);

  // ── Add Project Type modal ──
  const [showAddType, setShowAddType] = useState(false);
  const [newTypeName, setNewTypeName] = useState("");

  // ── Rename Project Type modal ──
  const [renamingType, setRenamingType] = useState<string | null>(null);
  const [renameTypeVal, setRenameTypeVal] = useState("");

  // ── Delete Project Type confirm ──
  const [deletingType, setDeletingType] = useState<string | null>(null);

  // ── Add Category modal ──
  const [showAddCat, setShowAddCat] = useState(false);
  const [newCatName, setNewCatName] = useState("");
  const [newCatNameEn, setNewCatNameEn] = useState("");

  // ── Rename Category modal ──
  const [renamingCat, setRenamingCat] = useState<Category | null>(null);
  const [renameCatName, setRenameCatName] = useState("");
  const [renameCatNameEn, setRenameCatNameEn] = useState("");

  // ── Delete Category confirm ──
  const [deletingCat, setDeletingCat] = useState<Category | null>(null);

  // ── Add Item modal ──
  const [addingItemInCat, setAddingItemInCat] = useState<string | null>(null);
  const [newItem, setNewItem] = useState({ name: "", nameEn: "", unit: "", lowPrice: "", midPrice: "", highPrice: "" });

  // ── Edit Item modal ──
  const [editingItem, setEditingItem] = useState<CategoryItem | null>(null);
  const [editItemVals, setEditItemVals] = useState({ name: "", nameEn: "", unit: "", lowPrice: "", midPrice: "", highPrice: "" });

  // ── Delete Item confirm ──
  const [deletingItem, setDeletingItem] = useState<CategoryItem | null>(null);

  const filteredTypes = store.projectTypes.filter((t) =>
    t.toLowerCase().includes(searchQuery.toLowerCase()) ||
    searchQuery === ""
  );

  const categories = getCategoriesForType(store, selectedType);
  const totalItems = store.items.filter((i) => i.projectType === selectedType).length;

  return (
    <div className="flex-1 flex overflow-hidden bg-[#F0F3F8]">

      {/* ── Left: Project Types ── */}
      <div className="w-64 border-r border-[#dde3ed] flex flex-col bg-white">
        <div className="p-4 border-b border-[#dde3ed]">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-[#1a2035]" style={{ fontFamily: "Syne, sans-serif" }}>
              工程類型
              <span className="ml-2 text-xs font-mono text-[#8a96aa]">{store.projectTypes.length}</span>
            </h3>
            <button
              onClick={() => { setNewTypeName(""); setShowAddType(true); }}
              className="w-7 h-7 rounded-lg bg-[#00C2A8]/10 border border-[#00C2A8]/30 flex items-center justify-center text-[#00C2A8] hover:bg-[#00C2A8]/20 transition-all"
              title="新增工程類型"
            >
              <Plus size={13} />
            </button>
          </div>
          <div className="relative">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8a96aa]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜尋類型..."
              className="w-full bg-[#f0f3f8] border border-[#dde3ed] rounded-lg text-sm pl-9 pr-3 py-2 text-[#2a3448] placeholder:text-[#b0b8c8] focus:outline-none focus:border-[#00C2A8] font-mono"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto py-2">
          {filteredTypes.map((type) => (
            <div
              key={type}
              className={cn(
                "w-full flex items-center justify-between px-3 py-2.5 text-left transition-all group cursor-pointer",
                selectedType === type
                  ? "bg-[#00C2A8]/10 text-[#00C2A8] border-l-2 border-[#00C2A8]"
                  : "text-[#5a6785] hover:text-[#1a2035] hover:bg-[#f0f3f8] border-l-2 border-transparent"
              )}
              onClick={() => { setSelectedType(type); setExpandedCategory(null); }}
            >
              <span className="text-sm font-medium flex-1 truncate pr-2">{type}</span>
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={(e) => { e.stopPropagation(); setRenamingType(type); setRenameTypeVal(type); }}
                  className="w-5 h-5 rounded flex items-center justify-center hover:text-[#F5A623] transition-colors"
                  title="重命名"
                >
                  <Edit2 size={11} />
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); setDeletingType(type); }}
                  className="w-5 h-5 rounded flex items-center justify-center hover:text-[#FF5C5C] transition-colors"
                  title="刪除"
                >
                  <Trash2 size={11} />
                </button>
              </div>
            </div>
          ))}
          {filteredTypes.length === 0 && (
            <div className="flex flex-col items-center justify-center py-8 gap-2 text-[#b0b8c8]">
              <Package size={20} />
              <span className="text-xs">沒有符合結果</span>
            </div>
          )}
        </div>

        <div className="p-3 border-t border-[#dde3ed]">
          <button className="w-full flex items-center justify-center gap-2 px-3 py-2 border border-dashed border-[#c0c8d8] rounded-lg text-xs text-[#8a96aa] hover:border-[#00C2A8]/50 hover:text-[#00C2A8] transition-all">
            <Upload size={12} />
            批量匯入 Excel/CSV
          </button>
        </div>
      </div>

      {/* ── Right: Categories & Items ── */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#dde3ed] flex items-center justify-between bg-white">
          <div>
            <h2 className="text-lg font-bold text-[#1a2035]" style={{ fontFamily: "Syne, sans-serif" }}>
              {selectedType}
            </h2>
            <p className="text-xs text-[#8a96aa] mt-0.5">
              {categories.length} 個分類 · {totalItems} 個工程項目
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button className="flex items-center gap-2 px-3 py-2 bg-[#f0f3f8] border border-[#dde3ed] rounded-lg text-sm text-[#5a6785] hover:border-[#00C2A8]/40 hover:text-[#1a2035] transition-all">
              <Upload size={13} />
              匯入項目
            </button>
            <button
              onClick={() => { setNewCatName(""); setNewCatNameEn(""); setShowAddCat(true); }}
              className="flex items-center gap-2 px-3 py-2 bg-[#00C2A8] rounded-lg text-sm text-white font-semibold hover:bg-[#00a992] transition-all"
            >
              <Plus size={13} />
              新增分類
            </button>
          </div>
        </div>

        {/* Accordion categories */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {categories.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 gap-3 text-[#b0b8c8]">
              <FolderOpen size={32} />
              <p className="text-sm">此類型尚無分類</p>
              <button
                onClick={() => { setNewCatName(""); setNewCatNameEn(""); setShowAddCat(true); }}
                className="flex items-center gap-2 px-4 py-2 bg-[#00C2A8]/10 border border-[#00C2A8]/30 rounded-lg text-sm text-[#00C2A8] hover:bg-[#00C2A8]/20 transition-all"
              >
                <Plus size={13} />
                新增第一個分類
              </button>
            </div>
          )}

          {categories.map((cat, idx) => {
            const items = getItemsForCategory(store, cat.id);
            const isExpanded = expandedCategory === cat.id;

            return (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.025 }}
                className="border border-[#dde3ed] rounded-xl overflow-hidden bg-white shadow-sm"
              >
                {/* Category header */}
                <div className="flex items-center group">
                  <button
                    onClick={() => setExpandedCategory(isExpanded ? null : cat.id)}
                    className="flex-1 flex items-center justify-between px-4 py-3 bg-white hover:bg-[#f8fafc] transition-all"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-[#00C2A8] font-mono text-xs w-5 text-left">{cat.order}.</span>
                      <FolderOpen
                        size={15}
                        className={cn(
                          "transition-colors",
                          isExpanded ? "text-[#00C2A8]" : "text-[#8a96aa]"
                        )}
                      />
                      <div className="text-left">
                        <span className="text-sm font-semibold text-[#1a2035]">{cat.name}</span>
                        <span className="text-xs text-[#8a96aa] ml-2">{cat.nameEn}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        className={cn(
                          "text-xs font-mono px-2 py-0.5 rounded-full",
                          items.length > 0
                            ? "text-[#00C2A8] bg-[#00C2A8]/10"
                            : "text-[#8a96aa] bg-[#f0f3f8]"
                        )}
                      >
                        {items.length} 項目
                      </span>
                      {isExpanded ? (
                        <ChevronDown size={15} className="text-[#00C2A8]" />
                      ) : (
                        <ChevronRight size={15} className="text-[#8a96aa]" />
                      )}
                    </div>
                  </button>

                  {/* Category actions — visible on hover */}
                  <div className="flex items-center gap-1 pr-3 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => {
                        setRenamingCat(cat);
                        setRenameCatName(cat.name);
                        setRenameCatNameEn(cat.nameEn);
                      }}
                      className="w-6 h-6 rounded bg-[#f0f3f8] flex items-center justify-center text-[#8a96aa] hover:text-[#F5A623] transition-colors"
                      title="重命名分類"
                    >
                      <Edit2 size={11} />
                    </button>
                    <button
                      onClick={() => setDeletingCat(cat)}
                      className="w-6 h-6 rounded bg-[#f0f3f8] flex items-center justify-center text-[#8a96aa] hover:text-[#FF5C5C] transition-colors"
                      title="刪除分類"
                    >
                      <Trash2 size={11} />
                    </button>
                  </div>
                </div>

                {/* Expanded items */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.18 }}
                      className="bg-[#f8fafc] border-t border-[#dde3ed] overflow-hidden"
                    >
                      {items.length > 0 ? (
                        <table className="w-full">
                          <thead>
                            <tr className="border-b border-[#dde3ed]">
                              <th className="text-left text-xs text-[#8a96aa] font-mono px-4 py-2">項目名稱</th>
                              <th className="text-left text-xs text-[#8a96aa] font-mono px-3 py-2">單位</th>
                              <th className="text-right text-xs text-[#00C2A8] font-mono px-3 py-2">低價</th>
                              <th className="text-right text-xs text-[#F5A623] font-mono px-3 py-2">中價</th>
                              <th className="text-right text-xs text-[#FF5C5C] font-mono px-3 py-2">高價</th>
                              <th className="text-xs text-[#8a96aa] font-mono px-3 py-2">更新</th>
                              <th className="px-3 py-2 w-16"></th>
                            </tr>
                          </thead>
                          <tbody>
                            {items.map((item) => (
                              <tr
                                key={item.id}
                                className="border-b border-[#dde3ed]/70 hover:bg-white transition-colors group/row"
                              >
                                <td className="px-4 py-2.5">
                                  <div className="text-sm text-[#2a3448]">{item.name}</div>
                                  <div className="text-xs text-[#8a96aa]">{item.nameEn}</div>
                                </td>
                                <td className="px-3 py-2.5">
                                  <span className="text-sm font-mono text-[#5a6785]">{item.unit}</span>
                                </td>
                                <td className="px-3 py-2.5 text-right">
                                  <span className="text-sm font-mono text-[#00C2A8]">
                                    ${item.lowPrice.toLocaleString()}
                                  </span>
                                </td>
                                <td className="px-3 py-2.5 text-right">
                                  <span className="text-sm font-mono text-[#d48a00]">
                                    ${item.midPrice.toLocaleString()}
                                  </span>
                                </td>
                                <td className="px-3 py-2.5 text-right">
                                  <span className="text-sm font-mono text-[#FF5C5C]">
                                    ${item.highPrice.toLocaleString()}
                                  </span>
                                </td>
                                <td className="px-3 py-2.5">
                                  <span className="text-xs font-mono text-[#b0b8c8]">{item.lastUpdated}</span>
                                </td>
                                <td className="px-3 py-2.5">
                                  <div className="flex items-center gap-1.5 opacity-0 group-hover/row:opacity-100 transition-opacity">
                                    <button
                                      onClick={() => {
                                        setEditingItem(item);
                                        setEditItemVals({
                                          name: item.name,
                                          nameEn: item.nameEn,
                                          unit: item.unit,
                                          lowPrice: String(item.lowPrice),
                                          midPrice: String(item.midPrice),
                                          highPrice: String(item.highPrice),
                                        });
                                      }}
                                      className="w-6 h-6 rounded bg-[#f0f3f8] flex items-center justify-center text-[#8a96aa] hover:text-[#F5A623] transition-colors"
                                    >
                                      <Edit2 size={11} />
                                    </button>
                                    <button
                                      onClick={() => setDeletingItem(item)}
                                      className="w-6 h-6 rounded bg-[#f0f3f8] flex items-center justify-center text-[#8a96aa] hover:text-[#FF5C5C] transition-colors"
                                    >
                                      <Trash2 size={11} />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      ) : (
                        <div className="flex items-center justify-center py-8 gap-2 text-[#8a96aa]">
                          <Package size={15} />
                          <span className="text-sm">暫無項目</span>
                        </div>
                      )}
                      <div className="px-4 py-2.5 border-t border-[#dde3ed]">
                        <button
                          onClick={() => {
                            setAddingItemInCat(cat.id);
                            setNewItem({ name: "", nameEn: "", unit: "", lowPrice: "", midPrice: "", highPrice: "" });
                          }}
                          className="flex items-center gap-2 text-sm text-[#8a96aa] hover:text-[#00C2A8] transition-colors"
                        >
                          <Plus size={12} />
                          新增工程項目
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* ── Modals ── */}
      <AnimatePresence>

        {/* Add Project Type */}
        {showAddType && (
          <Modal
            title="新增工程類型"
            onClose={() => setShowAddType(false)}
            onConfirm={() => {
              if (!newTypeName.trim()) return;
              commit(addProjectType(store, newTypeName.trim()));
              setSelectedType(newTypeName.trim());
              setShowAddType(false);
            }}
            confirmLabel="新增"
          >
            <Field label="工程類型名稱">
              <input
                autoFocus
                className={inputCls}
                placeholder="例：酒吧、診所..."
                value={newTypeName}
                onChange={(e) => setNewTypeName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && (() => {
                  if (!newTypeName.trim()) return;
                  commit(addProjectType(store, newTypeName.trim()));
                  setSelectedType(newTypeName.trim());
                  setShowAddType(false);
                })()}
              />
            </Field>
            <p className="text-xs text-[#8a96aa]">新增後將自動建立 13 個標準分類。</p>
          </Modal>
        )}

        {/* Rename Project Type */}
        {renamingType && (
          <Modal
            title="重命名工程類型"
            onClose={() => setRenamingType(null)}
            onConfirm={() => {
              if (!renameTypeVal.trim() || renameTypeVal === renamingType) { setRenamingType(null); return; }
              const next = renameProjectType(store, renamingType, renameTypeVal.trim());
              commit(next);
              if (selectedType === renamingType) setSelectedType(renameTypeVal.trim());
              setRenamingType(null);
            }}
            confirmLabel="儲存"
          >
            <Field label="新名稱">
              <input
                autoFocus
                className={inputCls}
                value={renameTypeVal}
                onChange={(e) => setRenameTypeVal(e.target.value)}
              />
            </Field>
          </Modal>
        )}

        {/* Delete Project Type */}
        {deletingType && (
          <Modal
            title="刪除工程類型"
            onClose={() => setDeletingType(null)}
            onConfirm={() => {
              const next = deleteProjectType(store, deletingType);
              commit(next);
              if (selectedType === deletingType) setSelectedType(next.projectTypes[0] ?? "");
              setDeletingType(null);
            }}
            confirmLabel="確認刪除"
            confirmDanger
          >
            <div className="flex items-start gap-3 p-3 bg-[#FF5C5C]/8 border border-[#FF5C5C]/20 rounded-lg">
              <AlertTriangle size={16} className="text-[#FF5C5C] mt-0.5 flex-shrink-0" />
              <p className="text-sm text-[#2a3448]">
                確定要刪除「<strong>{deletingType}</strong>」嗎？此操作將同時刪除該類型下的所有分類與項目，無法復原。
              </p>
            </div>
          </Modal>
        )}

        {/* Add Category */}
        {showAddCat && (
          <Modal
            title={`新增分類 — ${selectedType}`}
            onClose={() => setShowAddCat(false)}
            onConfirm={() => {
              if (!newCatName.trim()) return;
              commit(addCategory(store, selectedType, newCatName.trim(), newCatNameEn.trim()));
              setShowAddCat(false);
            }}
            confirmLabel="新增"
          >
            <Field label="分類名稱（中文）">
              <input autoFocus className={inputCls} placeholder="例：泥水工程" value={newCatName} onChange={(e) => setNewCatName(e.target.value)} />
            </Field>
            <Field label="分類名稱（英文）">
              <input className={inputCls} placeholder="例：Plastering Works" value={newCatNameEn} onChange={(e) => setNewCatNameEn(e.target.value)} />
            </Field>
          </Modal>
        )}

        {/* Rename Category */}
        {renamingCat && (
          <Modal
            title="重命名分類"
            onClose={() => setRenamingCat(null)}
            onConfirm={() => {
              if (!renameCatName.trim()) { setRenamingCat(null); return; }
              commit(renameCategory(store, renamingCat.id, renameCatName.trim(), renameCatNameEn.trim()));
              setRenamingCat(null);
            }}
            confirmLabel="儲存"
          >
            <Field label="分類名稱（中文）">
              <input autoFocus className={inputCls} value={renameCatName} onChange={(e) => setRenameCatName(e.target.value)} />
            </Field>
            <Field label="分類名稱（英文）">
              <input className={inputCls} value={renameCatNameEn} onChange={(e) => setRenameCatNameEn(e.target.value)} />
            </Field>
          </Modal>
        )}

        {/* Delete Category */}
        {deletingCat && (
          <Modal
            title="刪除分類"
            onClose={() => setDeletingCat(null)}
            onConfirm={() => {
              commit(deleteCategory(store, deletingCat.id));
              setDeletingCat(null);
            }}
            confirmLabel="確認刪除"
            confirmDanger
          >
            <div className="flex items-start gap-3 p-3 bg-[#FF5C5C]/8 border border-[#FF5C5C]/20 rounded-lg">
              <AlertTriangle size={16} className="text-[#FF5C5C] mt-0.5 flex-shrink-0" />
              <p className="text-sm text-[#2a3448]">
                確定刪除「<strong>{deletingCat.name}</strong>」？此分類下所有項目亦會被刪除。
              </p>
            </div>
          </Modal>
        )}

        {/* Add Item */}
        {addingItemInCat && (
          <Modal
            title="新增工程項目"
            onClose={() => setAddingItemInCat(null)}
            onConfirm={() => {
              if (!newItem.name.trim()) return;
              commit(
                addItem(store, {
                  categoryId: addingItemInCat,
                  projectType: selectedType,
                  name: newItem.name.trim(),
                  nameEn: newItem.nameEn.trim(),
                  unit: newItem.unit.trim() || "項",
                  lowPrice: parseFloat(newItem.lowPrice) || 0,
                  midPrice: parseFloat(newItem.midPrice) || 0,
                  highPrice: parseFloat(newItem.highPrice) || 0,
                })
              );
              setAddingItemInCat(null);
            }}
            confirmLabel="新增"
          >
            <div className="grid grid-cols-2 gap-x-3">
              <div className="col-span-2">
                <Field label="項目名稱（中文）">
                  <input autoFocus className={inputCls} placeholder="例：石膏板間隔" value={newItem.name} onChange={(e) => setNewItem({ ...newItem, name: e.target.value })} />
                </Field>
              </div>
              <div className="col-span-2">
                <Field label="項目名稱（英文）">
                  <input className={inputCls} placeholder="例：Gypsum Partition" value={newItem.nameEn} onChange={(e) => setNewItem({ ...newItem, nameEn: e.target.value })} />
                </Field>
              </div>
              <Field label="單位">
                <input className={inputCls + " font-mono"} placeholder="sq.ft. / 個 / 項" value={newItem.unit} onChange={(e) => setNewItem({ ...newItem, unit: e.target.value })} />
              </Field>
              <div />
              <Field label="低價 (HKD)">
                <input type="number" className={inputCls + " font-mono"} placeholder="0" value={newItem.lowPrice} onChange={(e) => setNewItem({ ...newItem, lowPrice: e.target.value })} />
              </Field>
              <Field label="中價 (HKD)">
                <input type="number" className={inputCls + " font-mono"} placeholder="0" value={newItem.midPrice} onChange={(e) => setNewItem({ ...newItem, midPrice: e.target.value })} />
              </Field>
              <Field label="高價 (HKD)">
                <input type="number" className={inputCls + " font-mono"} placeholder="0" value={newItem.highPrice} onChange={(e) => setNewItem({ ...newItem, highPrice: e.target.value })} />
              </Field>
            </div>
          </Modal>
        )}

        {/* Edit Item */}
        {editingItem && (
          <Modal
            title="編輯工程項目"
            onClose={() => setEditingItem(null)}
            onConfirm={() => {
              commit(
                updateItem(store, editingItem.id, {
                  name: editItemVals.name.trim(),
                  nameEn: editItemVals.nameEn.trim(),
                  unit: editItemVals.unit.trim(),
                  lowPrice: parseFloat(editItemVals.lowPrice) || 0,
                  midPrice: parseFloat(editItemVals.midPrice) || 0,
                  highPrice: parseFloat(editItemVals.highPrice) || 0,
                })
              );
              setEditingItem(null);
            }}
            confirmLabel="儲存"
          >
            <div className="grid grid-cols-2 gap-x-3">
              <div className="col-span-2">
                <Field label="項目名稱（中文）">
                  <input autoFocus className={inputCls} value={editItemVals.name} onChange={(e) => setEditItemVals({ ...editItemVals, name: e.target.value })} />
                </Field>
              </div>
              <div className="col-span-2">
                <Field label="項目名稱（英文）">
                  <input className={inputCls} value={editItemVals.nameEn} onChange={(e) => setEditItemVals({ ...editItemVals, nameEn: e.target.value })} />
                </Field>
              </div>
              <Field label="單位">
                <input className={inputCls + " font-mono"} value={editItemVals.unit} onChange={(e) => setEditItemVals({ ...editItemVals, unit: e.target.value })} />
              </Field>
              <div />
              <Field label="低價 (HKD)">
                <input type="number" className={inputCls + " font-mono"} value={editItemVals.lowPrice} onChange={(e) => setEditItemVals({ ...editItemVals, lowPrice: e.target.value })} />
              </Field>
              <Field label="中價 (HKD)">
                <input type="number" className={inputCls + " font-mono"} value={editItemVals.midPrice} onChange={(e) => setEditItemVals({ ...editItemVals, midPrice: e.target.value })} />
              </Field>
              <Field label="高價 (HKD)">
                <input type="number" className={inputCls + " font-mono"} value={editItemVals.highPrice} onChange={(e) => setEditItemVals({ ...editItemVals, highPrice: e.target.value })} />
              </Field>
            </div>
          </Modal>
        )}

        {/* Delete Item */}
        {deletingItem && (
          <Modal
            title="刪除工程項目"
            onClose={() => setDeletingItem(null)}
            onConfirm={() => {
              commit(deleteItem(store, deletingItem.id));
              setDeletingItem(null);
            }}
            confirmLabel="確認刪除"
            confirmDanger
          >
            <div className="flex items-start gap-3 p-3 bg-[#FF5C5C]/8 border border-[#FF5C5C]/20 rounded-lg">
              <AlertTriangle size={16} className="text-[#FF5C5C] mt-0.5 flex-shrink-0" />
              <p className="text-sm text-[#2a3448]">
                確定刪除「<strong>{deletingItem.name}</strong>」嗎？此操作無法復原。
              </p>
            </div>
          </Modal>
        )}

      </AnimatePresence>
    </div>
  );
}
