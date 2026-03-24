import { useState } from "react";
import { motion } from "framer-motion";
import {
  Search,
  Filter,
  Edit3,
  Check,
  X,
  Clock,
  Download,
  ChevronDown,
} from "lucide-react";
import { PRICE_DATABASE, WORK_CATEGORIES, PROJECT_TYPES } from "@/data/mockData";
import { cn } from "@/lib/utils";

interface EditState {
  id: string;
  field: "lowPrice" | "midPrice" | "highPrice";
  value: string;
}

export default function PriceDatabase() {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedType, setSelectedType] = useState<string>("辦公室");
  const [search, setSearch] = useState("");
  const [editState, setEditState] = useState<EditState | null>(null);
  const [overrides, setOverrides] = useState<Record<string, Partial<typeof PRICE_DATABASE[0]>>>({});
  const [confirmedRows, setConfirmedRows] = useState<Set<string>>(new Set());
  const [markupMin, setMarkupMin] = useState(15);
  const [markupMax, setMarkupMax] = useState(30);

  const filtered = PRICE_DATABASE.filter((item) => {
    const catMatch = selectedCategory === "all" || item.categoryId === selectedCategory;
    const searchMatch =
      item.name.includes(search) || item.nameEn.toLowerCase().includes(search.toLowerCase());
    return catMatch && searchMatch;
  });

  const getItem = (item: typeof PRICE_DATABASE[0]) => ({
    ...item,
    ...(overrides[item.id] || {}),
  });

  const startEdit = (id: string, field: EditState["field"], current: number) => {
    setEditState({ id, field, value: String(current) });
  };

  const confirmEdit = (id: string) => {
    if (!editState || editState.id !== id) return;
    const num = parseFloat(editState.value);
    if (!isNaN(num)) {
      setOverrides((prev) => ({
        ...prev,
        [id]: { ...(prev[id] || {}), [editState.field]: num },
      }));
    }
    setConfirmedRows((prev) => new Set([...prev, id]));
    setEditState(null);
  };

  const catName = (id: string) => WORK_CATEGORIES.find((c) => c.id === id)?.name || id;

  const getSpread = (low: number, high: number) =>
    low > 0 ? Math.round(((high - low) / low) * 100) : 0;

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-[#F0F3F8]">
      {/* Filter bar */}
      <div className="px-6 py-4 border-b border-[#dde3ed] flex items-center gap-3 flex-wrap bg-white">
        {/* Project type */}
        <div className="relative">
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="appearance-none bg-[#f0f3f8] border border-[#dde3ed] rounded-lg text-sm pl-3 pr-8 py-2 text-[#2a3448] focus:outline-none focus:border-[#00C2A8] font-mono"
          >
            {PROJECT_TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
          <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-[#8a96aa] pointer-events-none" />
        </div>

        {/* Category filter */}
        <div className="flex items-center gap-1 overflow-x-auto">
          <button
            onClick={() => setSelectedCategory("all")}
            className={cn(
              "px-2.5 py-1.5 rounded-lg text-xs font-mono whitespace-nowrap border transition-all",
              selectedCategory === "all"
                ? "bg-[#00C2A8]/10 text-[#00C2A8] border-[#00C2A8]/40"
                : "text-[#5a6785] border-[#dde3ed] hover:border-[#00C2A8]/30 bg-white"
            )}
          >
            全部
          </button>
          {WORK_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={cn(
                "px-2.5 py-1.5 rounded-lg text-xs font-mono whitespace-nowrap border transition-all",
                selectedCategory === cat.id
                  ? "bg-[#00C2A8]/10 text-[#00C2A8] border-[#00C2A8]/40"
                  : "text-[#5a6785] border-[#dde3ed] hover:border-[#00C2A8]/30 bg-white"
              )}
            >
              {cat.id}. {cat.name}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative ml-auto">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8a96aa]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜尋項目..."
            className="bg-[#f0f3f8] border border-[#dde3ed] rounded-lg text-sm pl-9 pr-3 py-2 text-[#2a3448] placeholder:text-[#b0b8c8] focus:outline-none focus:border-[#00C2A8] w-48 font-mono"
          />
        </div>

        {/* Export */}
        <button className="flex items-center gap-2 px-3 py-2 border border-[#dde3ed] rounded-lg text-sm text-[#5a6785] hover:border-[#00C2A8]/40 hover:text-[#00C2A8] transition-all bg-white">
          <Download size={13} />
          匯出 Excel
        </button>
      </div>

      {/* Markup settings */}
      <div className="px-6 py-3 border-b border-[#dde3ed] flex items-center gap-6 bg-white">
        <div className="flex items-center gap-2">
          <Filter size={13} className="text-[#8a96aa]" />
          <span className="text-sm text-[#5a6785]">加價率設定 ({selectedType})：</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-[#5a6785]">最低</span>
          <input
            type="number"
            value={markupMin}
            onChange={(e) => setMarkupMin(Number(e.target.value))}
            className="w-16 text-center text-sm font-mono bg-[#f0f3f8] border border-[#dde3ed] rounded-lg py-1 text-[#d48a00] focus:outline-none focus:border-[#F5A623]"
          />
          <span className="text-sm text-[#5a6785]">% ~ 最高</span>
          <input
            type="number"
            value={markupMax}
            onChange={(e) => setMarkupMax(Number(e.target.value))}
            className="w-16 text-center text-sm font-mono bg-[#f0f3f8] border border-[#dde3ed] rounded-lg py-1 text-[#d48a00] focus:outline-none focus:border-[#F5A623]"
          />
          <span className="text-sm text-[#5a6785]">%</span>
        </div>
        <div className="text-sm text-[#8a96aa] font-mono ml-auto">
          {filtered.length} 項目
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto">
        <table className="w-full">
          <thead className="sticky top-0 z-10">
            <tr className="bg-white border-b border-[#dde3ed]">
              <th className="text-left text-xs text-[#8a96aa] font-mono px-6 py-3">項目名稱</th>
              <th className="text-left text-xs text-[#8a96aa] font-mono px-3 py-3">分類</th>
              <th className="text-left text-xs text-[#8a96aa] font-mono px-3 py-3">單位</th>
              <th className="text-right text-xs text-[#00C2A8] font-mono px-4 py-3">低價</th>
              <th className="text-right text-xs text-[#d48a00] font-mono px-4 py-3">中價</th>
              <th className="text-right text-xs text-[#FF5C5C] font-mono px-4 py-3">高價</th>
              <th className="text-right text-xs text-[#8a96aa] font-mono px-3 py-3">價差%</th>
              <th className="text-left text-xs text-[#8a96aa] font-mono px-3 py-3">最後更新</th>
              <th className="px-4 py-3 text-xs text-[#8a96aa] font-mono">操作</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((rawItem, idx) => {
              const item = getItem(rawItem);
              const isConfirmed = confirmedRows.has(item.id);
              const spread = getSpread(item.lowPrice, item.highPrice);
              const isHighSpread = spread > 40;
              const isEditingRow = editState?.id === item.id;

              const renderPriceCell = (field: EditState["field"], color: string) => {
                const val = item[field];
                const isThisCell = isEditingRow && editState?.field === field;
                return (
                  <td className="px-4 py-3 text-right">
                    {isThisCell ? (
                      <div className="flex items-center justify-end gap-1">
                        <span className="text-xs text-[#8a96aa] font-mono">$</span>
                        <input
                          autoFocus
                          value={editState.value}
                          onChange={(e) => setEditState((prev) => prev ? { ...prev, value: e.target.value } : null)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") confirmEdit(item.id);
                            if (e.key === "Escape") setEditState(null);
                          }}
                          className="w-24 text-right text-sm font-mono bg-white border rounded-lg px-2 py-1 text-[#1a2035] focus:outline-none shadow-sm"
                          style={{ borderColor: color }}
                        />
                      </div>
                    ) : (
                      <button
                        onClick={() => startEdit(item.id, field, val)}
                        className="text-sm font-mono group flex items-center gap-1 ml-auto hover:opacity-80 transition-opacity"
                        style={{ color }}
                      >
                        ${val.toLocaleString()}
                        <Edit3 size={9} className="opacity-0 group-hover:opacity-100" />
                      </button>
                    )}
                  </td>
                );
              };

              return (
                <motion.tr
                  key={item.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: idx * 0.02 }}
                  className={cn(
                    "border-b border-[#dde3ed]/70 transition-colors",
                    isConfirmed ? "bg-[#00C2A8]/5" : "hover:bg-white bg-[#f8fafc]"
                  )}
                >
                  <td className="px-6 py-3">
                    <div className="text-sm text-[#1a2035] font-medium">{item.name}</div>
                    <div className="text-xs text-[#8a96aa]">{item.nameEn}</div>
                  </td>
                  <td className="px-3 py-3">
                    <span className="text-xs text-[#5a6785] bg-[#f0f3f8] px-2 py-0.5 rounded-full border border-[#dde3ed]">
                      {catName(item.categoryId)}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <span className="text-sm font-mono text-[#8a96aa]">{item.unit}</span>
                  </td>

                  {renderPriceCell("lowPrice", "#00C2A8")}
                  {renderPriceCell("midPrice", "#d48a00")}
                  {renderPriceCell("highPrice", "#FF5C5C")}

                  <td className="px-3 py-3 text-right">
                    <span className={cn(
                      "text-sm font-mono",
                      isHighSpread ? "text-[#d48a00]" : "text-[#8a96aa]"
                    )}>
                      {spread}%
                    </span>
                  </td>

                  <td className="px-3 py-3">
                    <div className="flex items-center gap-1 text-xs text-[#8a96aa]">
                      <Clock size={10} />
                      <span className="font-mono">{item.lastUpdated}</span>
                    </div>
                    <div className="text-xs text-[#b0b8c8] mt-0.5">{item.updatedBy}</div>
                  </td>

                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      {isEditingRow ? (
                        <>
                          <button
                            onClick={() => confirmEdit(item.id)}
                            className="flex items-center gap-1 px-2 py-1 rounded-lg bg-[#00C2A8]/10 border border-[#00C2A8]/30 text-[#00C2A8] text-xs hover:bg-[#00C2A8]/20 transition-all"
                          >
                            <Check size={10} /> 確認
                          </button>
                          <button
                            onClick={() => setEditState(null)}
                            className="w-7 h-7 rounded-lg bg-[#FF5C5C]/10 border border-[#FF5C5C]/20 flex items-center justify-center text-[#FF5C5C]"
                          >
                            <X size={10} />
                          </button>
                        </>
                      ) : isConfirmed ? (
                        <span className="flex items-center gap-1 text-xs text-[#00C2A8] font-mono">
                          <Check size={10} /> 已確認
                        </span>
                      ) : (
                        <button
                          onClick={() => startEdit(item.id, "midPrice", item.midPrice)}
                          className="flex items-center gap-1 px-2 py-1 rounded-lg border border-[#dde3ed] text-xs text-[#5a6785] hover:border-[#00C2A8]/30 hover:text-[#00C2A8] transition-all"
                        >
                          <Edit3 size={10} /> 編輯
                        </button>
                      )}
                    </div>
                  </td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <div className="flex items-center justify-center py-16 text-[#8a96aa] text-sm">
            沒有符合條件的項目
          </div>
        )}
      </div>
    </div>
  );
}
