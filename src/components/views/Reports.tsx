import { useState } from "react";
import { motion } from "framer-motion";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  Legend,
} from "recharts";
import { Calendar, Download, TrendingUp, Award, BarChart2 } from "lucide-react";
import { WORK_CATEGORIES, PRICE_DATABASE } from "@/data/mockData";
import { cn } from "@/lib/utils";

const PRICE_TREND_DATA = [
  { month: "Aug", low: 55, mid: 68, high: 112 },
  { month: "Sep", low: 57, mid: 70, high: 108 },
  { month: "Oct", low: 58, mid: 72, high: 115 },
  { month: "Nov", low: 56, mid: 69, high: 110 },
  { month: "Dec", low: 60, mid: 72, high: 118 },
  { month: "Jan", low: 60, mid: 70, high: 115 },
];

const SUPPLIER_COMPETITIVENESS = [
  { supplier: "建興工程", avgPrice: 62, winRate: 65 },
  { supplier: "宏達裝修", avgPrice: 58, winRate: 78 },
  { supplier: "金馬工程", avgPrice: 75, winRate: 42 },
];

const MOST_USED_ITEMS = [
  { name: "石膏板間隔 100mm", count: 28, category: "間隔工程" },
  { name: "石膏板假天花連油漆", count: 24, category: "天花工程" },
  { name: "LED筒燈 (供應及安裝)", count: 22, category: "電力工程" },
  { name: "木地板 (SPC)", count: 19, category: "地板工程" },
  { name: "全場配電、燈具", count: 17, category: "電力工程" },
  { name: "地磚 (600x600)", count: 16, category: "地板工程" },
  { name: "玻璃間隔 (框架)", count: 14, category: "間隔工程" },
  { name: "天花嵌入式冷氣 (2匹)", count: 13, category: "冷氣工程" },
];

const CATEGORY_PRICE_DATA = WORK_CATEGORIES.slice(0, 8).map((cat) => {
  const items = PRICE_DATABASE.filter((p) => p.categoryId === cat.id);
  if (items.length === 0) return { name: cat.name, low: 0, mid: 0, high: 0 };
  const avgLow = Math.round(items.reduce((s, i) => s + i.lowPrice, 0) / items.length);
  const avgMid = Math.round(items.reduce((s, i) => s + i.midPrice, 0) / items.length);
  const avgHigh = Math.round(items.reduce((s, i) => s + i.highPrice, 0) / items.length);
  return { name: cat.name.length > 4 ? cat.name.slice(0, 4) : cat.name, low: avgLow, mid: avgMid, high: avgHigh };
});

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-[#dde3ed] rounded-xl p-3 text-xs font-mono shadow-xl">
        <p className="text-[#1a2035] mb-2 font-semibold">{label}</p>
        {payload.map((p: any) => (
          <p key={p.name} style={{ color: p.color }}>
            {p.name}: ${p.value?.toLocaleString()}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

type TabKey = "trend" | "supplier" | "items";

export default function Reports() {
  const [activeTab, setActiveTab] = useState<TabKey>("trend");
  const [dateRange, setDateRange] = useState("6months");

  const tabs: { key: TabKey; label: string; icon: React.ElementType }[] = [
    { key: "trend", label: "價格走勢", icon: TrendingUp },
    { key: "supplier", label: "供應商競爭力", icon: Award },
    { key: "items", label: "項目排行", icon: BarChart2 },
  ];

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-[#F0F3F8]">
      {/* Toolbar */}
      <div className="px-6 py-4 border-b border-[#dde3ed] flex items-center justify-between bg-white">
        <div className="flex items-center gap-1 bg-[#f0f3f8] border border-[#dde3ed] rounded-xl p-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
                  activeTab === tab.key
                    ? "bg-white text-[#00C2A8] border border-[#00C2A8]/30 shadow-sm"
                    : "text-[#5a6785] hover:text-[#1a2035]"
                )}
              >
                <Icon size={14} />
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Calendar size={14} className="text-[#8a96aa]" />
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="appearance-none bg-[#f0f3f8] border border-[#dde3ed] rounded-lg text-sm px-3 py-2 text-[#2a3448] focus:outline-none focus:border-[#00C2A8] font-mono"
            >
              <option value="3months">過去 3 個月</option>
              <option value="6months">過去 6 個月</option>
              <option value="1year">過去 1 年</option>
            </select>
          </div>
          <button className="flex items-center gap-2 px-3 py-2 border border-[#dde3ed] rounded-lg text-sm text-[#5a6785] hover:border-[#00C2A8]/40 hover:text-[#00C2A8] transition-all bg-white">
            <Download size={13} />
            匯出報告
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        {activeTab === "trend" && (
          <motion.div
            key="trend"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Price trend chart */}
            <div className="bg-white border border-[#dde3ed] rounded-xl p-5 shadow-sm">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h3 className="text-base font-bold text-[#1a2035]" style={{ fontFamily: 'Syne, sans-serif' }}>
                    間隔工程 — 石膏板 100mm 價格走勢
                  </h3>
                  <p className="text-xs text-[#8a96aa] mt-0.5">Partition Works — Price Trend (6 months)</p>
                </div>
                <div className="flex items-center gap-3">
                  {[
                    { label: "低價", color: "#00C2A8" },
                    { label: "中價", color: "#F5A623" },
                    { label: "高價", color: "#FF5C5C" },
                  ].map((t) => (
                    <div key={t.label} className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full" style={{ background: t.color }}></span>
                      <span className="text-xs text-[#5a6785] font-mono">{t.label}</span>
                    </div>
                  ))}
                </div>
              </div>
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={PRICE_TREND_DATA} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e8ecf2" />
                  <XAxis
                    dataKey="month"
                    tick={{ fill: "#8a96aa", fontSize: 12, fontFamily: "IBM Plex Mono" }}
                    axisLine={{ stroke: "#dde3ed" }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: "#8a96aa", fontSize: 12, fontFamily: "IBM Plex Mono" }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `$${v}`}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Line type="monotone" dataKey="low" stroke="#00C2A8" strokeWidth={2} dot={{ fill: "#00C2A8", r: 3 }} name="低價" />
                  <Line type="monotone" dataKey="mid" stroke="#F5A623" strokeWidth={2} dot={{ fill: "#F5A623", r: 3 }} name="中價" />
                  <Line type="monotone" dataKey="high" stroke="#FF5C5C" strokeWidth={2} dot={{ fill: "#FF5C5C", r: 3 }} name="高價" />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Category avg prices */}
            <div className="bg-white border border-[#dde3ed] rounded-xl p-5 shadow-sm">
              <h3 className="text-base font-bold text-[#1a2035] mb-5" style={{ fontFamily: 'Syne, sans-serif' }}>
                各工程分類平均單價比較
              </h3>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={CATEGORY_PRICE_DATA} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e8ecf2" />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: "#8a96aa", fontSize: 11, fontFamily: "IBM Plex Mono" }}
                    axisLine={{ stroke: "#dde3ed" }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: "#8a96aa", fontSize: 11, fontFamily: "IBM Plex Mono" }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `$${v}`}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="low" fill="#00C2A8" radius={[2, 2, 0, 0]} name="低價" opacity={0.85} />
                  <Bar dataKey="mid" fill="#F5A623" radius={[2, 2, 0, 0]} name="中價" opacity={0.85} />
                  <Bar dataKey="high" fill="#FF5C5C" radius={[2, 2, 0, 0]} name="高價" opacity={0.85} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        )}

        {activeTab === "supplier" && (
          <motion.div
            key="supplier"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="bg-white border border-[#dde3ed] rounded-xl p-5 shadow-sm">
              <h3 className="text-base font-bold text-[#1a2035] mb-5" style={{ fontFamily: 'Syne, sans-serif' }}>
                供應商平均報價比較
              </h3>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart
                  data={SUPPLIER_COMPETITIVENESS}
                  layout="vertical"
                  margin={{ top: 5, right: 30, left: 60, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e8ecf2" horizontal={false} />
                  <XAxis
                    type="number"
                    tick={{ fill: "#8a96aa", fontSize: 11, fontFamily: "IBM Plex Mono" }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `$${v}`}
                  />
                  <YAxis
                    type="category"
                    dataKey="supplier"
                    tick={{ fill: "#5a6785", fontSize: 12, fontFamily: "IBM Plex Mono" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="avgPrice" fill="#00C2A8" radius={[0, 3, 3, 0]} name="平均單價 ($/sq.ft.)" barSize={28} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Win rate */}
            <div className="grid grid-cols-3 gap-4">
              {SUPPLIER_COMPETITIVENESS.map((s, i) => (
                <div key={s.supplier} className="bg-white border border-[#dde3ed] rounded-xl p-5 shadow-sm">
                  <div className="text-sm font-semibold text-[#1a2035] mb-3">{s.supplier}</div>
                  <div className="text-2xl font-bold font-mono text-[#00C2A8] mb-1">{s.winRate}%</div>
                  <div className="text-xs text-[#8a96aa]">最低報價率</div>
                  <div className="mt-3 bg-[#f0f3f8] rounded-full h-2 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${s.winRate}%` }}
                      transition={{ delay: 0.2 + i * 0.1, duration: 0.6 }}
                      className="h-full bg-[#00C2A8] rounded-full"
                    />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {activeTab === "items" && (
          <motion.div
            key="items"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white border border-[#dde3ed] rounded-xl overflow-hidden shadow-sm"
          >
            <div className="px-5 py-4 border-b border-[#dde3ed]">
              <h3 className="text-base font-bold text-[#1a2035]" style={{ fontFamily: 'Syne, sans-serif' }}>
                最常用工程項目排行
              </h3>
            </div>
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#dde3ed] bg-[#f8fafc]">
                  <th className="text-left text-xs text-[#8a96aa] font-mono px-5 py-3">排名</th>
                  <th className="text-left text-xs text-[#8a96aa] font-mono px-3 py-3">項目名稱</th>
                  <th className="text-left text-xs text-[#8a96aa] font-mono px-3 py-3">分類</th>
                  <th className="text-right text-xs text-[#8a96aa] font-mono px-5 py-3">使用次數</th>
                  <th className="px-5 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {MOST_USED_ITEMS.map((item, idx) => (
                  <motion.tr
                    key={idx}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="border-b border-[#dde3ed]/70 hover:bg-[#f8fafc] transition-colors"
                  >
                    <td className="px-5 py-3">
                      <span className={cn(
                        "w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold font-mono",
                        idx === 0 ? "bg-[#F5A623]/20 text-[#d48a00]" :
                        idx === 1 ? "bg-[#8a96aa]/20 text-[#5a6785]" :
                        idx === 2 ? "bg-[#CD7F32]/20 text-[#CD7F32]" :
                        "bg-[#f0f3f8] text-[#8a96aa]"
                      )}>
                        {idx + 1}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-sm text-[#1a2035] font-medium">{item.name}</td>
                    <td className="px-3 py-3">
                      <span className="text-xs text-[#5a6785] bg-[#f0f3f8] px-2 py-0.5 rounded-full border border-[#dde3ed]">
                        {item.category}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <div className="flex items-center justify-end gap-3">
                        <div className="w-24 bg-[#f0f3f8] rounded-full h-2 overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${(item.count / 28) * 100}%` }}
                            transition={{ delay: 0.2 + idx * 0.05, duration: 0.5 }}
                            className="h-full bg-[#00C2A8] rounded-full"
                          />
                        </div>
                        <span className="text-sm font-mono text-[#00C2A8] w-8 text-right">{item.count}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-xs text-[#8a96aa] font-mono">次</td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </motion.div>
        )}
      </div>
    </div>
  );
}
