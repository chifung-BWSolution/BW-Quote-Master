import { Bell, Search, ChevronDown } from "lucide-react";

interface TopNavProps {
  activeView: string;
}

const VIEW_LABELS: Record<string, { zh: string; en: string }> = {
  dashboard: { zh: "首頁 Dashboard", en: "Overview & KPIs" },
  categories: { zh: "工程項目分類管理", en: "Project Category Manager" },
  analysis: { zh: "供應商報價分析", en: "Supplier Quote Analyser" },
  quotetest: { zh: "報價合理性測試", en: "Quote Price Checker" },
  quickquote: { zh: "快速報價生成器", en: "Quick Quote Builder" },
  database: { zh: "標準單價資料庫", en: "Price Database" },
  reports: { zh: "報表與分析", en: "Reports & Analytics" },
  settings: { zh: "系統設定", en: "Settings" },
};

export default function TopNav({ activeView }: TopNavProps) {
  const label = VIEW_LABELS[activeView] || VIEW_LABELS.dashboard;

  return (
    <header className="h-16 bg-white/90 backdrop-blur-sm border-b border-[#dde3ed] flex items-center justify-between px-6 flex-shrink-0 shadow-sm">
      {/* Left: breadcrumb */}
      <div className="flex items-center gap-2">
        <span className="text-[#8a96aa] text-sm font-mono">QuoteMaster PMS</span>
        <span className="text-[#c0c8d8] text-sm">/</span>
        <span className="text-[#1a2035] text-base font-semibold" style={{ fontFamily: 'Syne, sans-serif' }}>
          {label.zh}
        </span>
        <span className="text-[#8a96aa] text-sm hidden sm:block">— {label.en}</span>
      </div>

      {/* Right: actions */}
      <div className="flex items-center gap-3">
        {/* Search */}
        <div className="relative hidden md:flex items-center">
          <Search size={14} className="absolute left-3 text-[#8a96aa]" />
          <input
            type="text"
            placeholder="搜尋項目..."
            className="bg-[#f0f3f8] border border-[#dde3ed] rounded-lg text-sm pl-9 pr-4 py-2 text-[#2a3448] placeholder:text-[#b0b8c8] focus:outline-none focus:border-[#00C2A8] w-52 font-mono transition-all"
          />
        </div>

        {/* Notification */}
        <button className="relative w-9 h-9 rounded-lg bg-[#f0f3f8] border border-[#dde3ed] flex items-center justify-center text-[#5a6785] hover:text-[#F5A623] hover:border-[#F5A623]/40 transition-all">
          <Bell size={16} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#FF5C5C] rounded-full"></span>
        </button>

        {/* User */}
        <div className="flex items-center gap-2 pl-3 border-l border-[#dde3ed]">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#00C2A8] to-[#008B7A] flex items-center justify-center">
            <span className="text-xs font-bold text-white">AD</span>
          </div>
          <div className="hidden sm:block">
            <div className="text-sm font-semibold text-[#1a2035]">Admin</div>
            <div className="text-xs text-[#00C2A8] font-mono">SUPER_ADMIN</div>
          </div>
          <ChevronDown size={13} className="text-[#8a96aa]" />
        </div>
      </div>
    </header>
  );
}
