import { useState } from "react";
import { motion } from "framer-motion";
import {
  TrendingUp,
  TrendingDown,
  Package,
  Upload,
  Building2,
  Clock,
  AlertTriangle,
  ArrowRight,
  BarChart2,
  Zap,
} from "lucide-react";
import { KPI_DATA, PROJECT_TYPES, PRICE_DATABASE, WORK_CATEGORIES } from "@/data/mockData";
import { cn } from "@/lib/utils";

const KPI_CARDS = [
  {
    title: "已登錄項目總數",
    titleEn: "Total Registered Items",
    value: KPI_DATA.totalItems,
    unit: "個",
    icon: Package,
    trend: "+12",
    trendUp: true,
    color: "#00C2A8",
    bg: "rgba(0,194,168,0.08)",
    border: "rgba(0,194,168,0.2)",
  },
  {
    title: "本月上載報價",
    titleEn: "Quotes Uploaded This Month",
    value: KPI_DATA.quotesThisMonth,
    unit: "份",
    icon: Upload,
    trend: "+5",
    trendUp: true,
    color: "#F5A623",
    bg: "rgba(245,166,35,0.08)",
    border: "rgba(245,166,35,0.2)",
  },
  {
    title: "工程類型數量",
    titleEn: "Number of Project Types",
    value: KPI_DATA.projectTypes,
    unit: "種",
    icon: Building2,
    trend: "+3",
    trendUp: true,
    color: "#7B68EE",
    bg: "rgba(123,104,238,0.08)",
    border: "rgba(123,104,238,0.2)",
  },
  {
    title: "待確認單價",
    titleEn: "Pending Price Confirmations",
    value: KPI_DATA.pendingConfirmations,
    unit: "項",
    icon: Clock,
    trend: "-2",
    trendUp: false,
    color: "#FF5C5C",
    bg: "rgba(255,92,92,0.08)",
    border: "rgba(255,92,92,0.2)",
  },
];

interface DashboardProps {
  onNavigate: (view: string) => void;
}

export default function Dashboard({ onNavigate }: DashboardProps) {
  const [selectedProjectType, setSelectedProjectType] = useState("辦公室");

  const categoryStats = WORK_CATEGORIES.map((cat) => ({
    ...cat,
    itemCount: PRICE_DATABASE.filter((p) => p.categoryId === cat.id).length,
  }));

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#F0F3F8]">
      {/* Alert Banner */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-3 bg-[#FFF8EC] border border-[#F5A623]/40 rounded-lg px-4 py-3"
      >
        <AlertTriangle size={16} className="text-[#F5A623] flex-shrink-0" />
        <span className="text-[#b07800] text-sm font-mono">
          警告：8個項目的低/高價差超過40%閾值，需要確認 — 
          <button className="underline ml-1 hover:text-[#1a2035] transition-colors" onClick={() => onNavigate("database")}>
            立即查看
          </button>
        </span>
      </motion.div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {KPI_CARDS.map((card, i) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="rounded-xl p-5 border bg-white relative overflow-hidden cursor-pointer hover:scale-[1.01] transition-transform shadow-sm"
              style={{ borderColor: card.border }}
            >
              <div className="flex items-start justify-between mb-3">
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center"
                  style={{ background: card.color + "18" }}
                >
                  <Icon size={18} style={{ color: card.color }} />
                </div>
                <div className={cn(
                  "flex items-center gap-1 text-xs font-mono px-2 py-0.5 rounded-full",
                  card.trendUp ? "text-[#00C2A8] bg-[#00C2A8]/10" : "text-[#FF5C5C] bg-[#FF5C5C]/10"
                )}>
                  {card.trendUp ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
                  {card.trend}
                </div>
              </div>
              <div
                className="text-3xl font-bold font-mono mb-1"
                style={{ color: card.color }}
              >
                {card.value.toLocaleString()}
                <span className="text-base ml-1 font-normal opacity-70">{card.unit}</span>
              </div>
              <div className="text-sm text-[#2a3448] font-semibold">{card.title}</div>
              <div className="text-xs text-[#8a96aa] mt-0.5">{card.titleEn}</div>
            </motion.div>
          );
        })}
      </div>

      {/* Project Type Selector */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white border border-[#dde3ed] rounded-xl p-5 shadow-sm"
      >
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-base font-semibold text-[#1a2035]" style={{ fontFamily: 'Syne, sans-serif' }}>
            工程類型選擇
          </h3>
          <span className="text-xs text-[#8a96aa] font-mono">{PROJECT_TYPES.length} 種類型</span>
        </div>
        <div className="flex flex-wrap gap-2 max-h-28 overflow-y-auto">
          {PROJECT_TYPES.map((type) => (
            <button
              key={type}
              onClick={() => setSelectedProjectType(type)}
              className={cn(
                "px-3 py-1.5 rounded-lg text-sm font-medium transition-all border",
                selectedProjectType === type
                  ? "bg-[#00C2A8] text-white border-[#00C2A8] shadow-[0_0_10px_rgba(0,194,168,0.25)]"
                  : "bg-[#f0f3f8] text-[#5a6785] border-[#dde3ed] hover:border-[#00C2A8]/50 hover:text-[#1a2035]"
              )}
            >
              {type}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Main Grid */}
      <div className="grid grid-cols-3 gap-4">
        {/* Category Overview */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="col-span-2 bg-white border border-[#dde3ed] rounded-xl p-5 shadow-sm"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-semibold text-[#1a2035]" style={{ fontFamily: 'Syne, sans-serif' }}>
                工程分類概覽
              </h3>
              <p className="text-xs text-[#8a96aa] mt-0.5">
                {selectedProjectType} — 13個標準分類
              </p>
            </div>
            <button
              onClick={() => onNavigate("database")}
              className="flex items-center gap-1 text-sm text-[#00C2A8] hover:text-[#008B7A] transition-colors font-medium"
            >
              查看全部 <ArrowRight size={13} />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {categoryStats.map((cat, i) => (
              <div
                key={cat.id}
                className="flex items-center justify-between px-3 py-2.5 rounded-lg border border-[#dde3ed] hover:border-[#00C2A8]/40 bg-[#f8fafc] group cursor-pointer transition-all"
              >
                <div className="flex items-center gap-2">
                  <span className="text-[#00C2A8] font-mono text-xs w-5">{cat.id}.</span>
                  <span className="text-sm text-[#2a3448] group-hover:text-[#1a2035] transition-colors">
                    {cat.name}
                  </span>
                </div>
                <span className={cn(
                  "text-xs font-mono px-2 py-0.5 rounded-full",
                  cat.itemCount > 0
                    ? "text-[#00C2A8] bg-[#00C2A8]/10"
                    : "text-[#8a96aa] bg-[#f0f3f8]"
                )}>
                  {cat.itemCount}項
                </span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="flex flex-col gap-3"
        >
          <div className="bg-white border border-[#dde3ed] rounded-xl p-5 flex-1 shadow-sm">
            <h3 className="text-base font-semibold text-[#1a2035] mb-3" style={{ fontFamily: 'Syne, sans-serif' }}>
              快速入口
            </h3>
            <div className="space-y-2">
              {[
                { label: "快速報價", labelEn: "Quick Quote", icon: Zap, color: "#00C2A8", view: "quickquote" },
                { label: "上載報價", labelEn: "Upload Quote", icon: Upload, color: "#F5A623", view: "analysis" },
                { label: "分類管理", labelEn: "Categories", icon: Building2, color: "#7B68EE", view: "categories" },
                { label: "價格報表", labelEn: "Reports", icon: BarChart2, color: "#FF5C5C", view: "reports" },
              ].map((action) => {
                const Icon = action.icon;
                return (
                  <button
                    key={action.label}
                    onClick={() => onNavigate(action.view)}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg border border-[#dde3ed] bg-[#f8fafc] hover:border-[#00C2A8]/40 hover:bg-[#f0f9f7] transition-all group"
                  >
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{ background: action.color + "18" }}
                    >
                      <Icon size={15} style={{ color: action.color }} />
                    </div>
                    <div className="text-left">
                      <div className="text-sm text-[#1a2035] font-semibold">{action.label}</div>
                      <div className="text-xs text-[#8a96aa]">{action.labelEn}</div>
                    </div>
                    <ArrowRight size={13} className="ml-auto text-[#c0c8d8] group-hover:text-[#00C2A8] transition-colors" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white border border-[#dde3ed] rounded-xl p-5 shadow-sm">
            <h3 className="text-sm font-semibold text-[#1a2035] mb-3" style={{ fontFamily: 'Syne, sans-serif' }}>
              最近活動
            </h3>
            <div className="space-y-2.5">
              {[
                { text: "建興工程上載報價", time: "2h前", dot: "#00C2A8" },
                { text: "8項單價待確認", time: "4h前", dot: "#F5A623" },
                { text: "辦公室報價草稿匯出", time: "1d前", dot: "#7B68EE" },
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-2">
                  <span className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0" style={{ background: item.dot }}></span>
                  <div>
                    <div className="text-sm text-[#2a3448]">{item.text}</div>
                    <div className="text-xs text-[#8a96aa] font-mono">{item.time}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
