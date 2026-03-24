import { useState } from "react";
import {
  LayoutDashboard,
  FolderTree,
  BarChart3,
  Zap,
  Database,
  FileBarChart2,
  Settings,
  ChevronLeft,
  ChevronRight,
  Bell,
  User,
  Building2,
  Briefcase,
  FilePlus2,
  FlaskConical,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface SidebarProps {
  activeView: string;
  onNavigate: (view: string) => void;
}

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", labelZh: "首頁", icon: LayoutDashboard },
  { id: "newquote", label: "新建報價", labelZh: "建立新報價單", icon: FilePlus2, highlight: true },
  { id: "customers", label: "客戶管理", labelZh: "客戶資料庫", icon: Building2 },
  { id: "projects", label: "專案管理", labelZh: "工程專案一覽", icon: Briefcase },
  { id: "categories", label: "項目分類", labelZh: "工程分類管理", icon: FolderTree },
  { id: "analysis", label: "報價分析", labelZh: "供應商報價分析", icon: BarChart3 },
  { id: "quotetest", label: "報價測試", labelZh: "報價合理性測試", icon: FlaskConical },
  { id: "quickquote", label: "快速報價", labelZh: "快速報價生成器", icon: Zap },
  { id: "database", label: "單價資料庫", labelZh: "標準單價資料庫", icon: Database },
  { id: "reports", label: "報表", labelZh: "報表與分析", icon: FileBarChart2 },
];

export default function Sidebar({ activeView, onNavigate }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={cn(
        "flex flex-col bg-white border-r border-[#dde3ed] transition-all duration-300 relative shadow-sm",
        collapsed ? "w-16" : "w-60"
      )}
    >
      {/* Logo */}
      <div className={cn(
        "flex items-center gap-3 px-4 py-5 border-b border-[#dde3ed]",
        collapsed && "justify-center px-2"
      )}>
        <div className="w-9 h-9 rounded-lg bg-[#00C2A8] flex items-center justify-center flex-shrink-0">
          <span className="text-white font-bold text-sm font-mono">QM</span>
        </div>
        {!collapsed && (
          <div>
            <div className="text-[#1a2035] font-bold text-base leading-tight" style={{ fontFamily: 'Syne, sans-serif' }}>
              QuoteMaster
            </div>
            <div className="text-[#00C2A8] text-[11px] font-mono tracking-widest">PMS v2.0</div>
          </div>
        )}
      </div>

      {/* Nav items */}
      <nav className="flex-1 py-4 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          const isHighlight = (item as any).highlight;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 text-left transition-all duration-150 group relative",
                collapsed && "justify-center px-0",
                isActive
                  ? "text-[#00C2A8] bg-[#00C2A8]/10"
                  : isHighlight
                  ? "text-[#00C2A8] hover:bg-[#00C2A8]/10 mx-2 rounded-lg border border-[#00C2A8]/30 bg-[#00C2A8]/5 my-1 w-[calc(100%-16px)]"
                  : "text-[#5a6785] hover:text-[#1a2035] hover:bg-[#f0f3f8]"
              )}
            >
              {isActive && !isHighlight && (
                <span className="absolute left-0 top-0 bottom-0 w-[3px] bg-[#00C2A8] rounded-r" />
              )}
              <Icon
                size={20}
                className={cn(
                  "flex-shrink-0 transition-all",
                  isActive || isHighlight ? "text-[#00C2A8]" : "text-[#8a96aa] group-hover:text-[#1a2035]",
                  (isActive || isHighlight) && !collapsed && "drop-shadow-[0_0_6px_rgba(0,194,168,0.5)]"
                )}
              />
              {!collapsed && (
                <div>
                  <div className={cn(
                    "text-sm font-semibold leading-tight",
                    isActive || isHighlight ? "text-[#00C2A8]" : "text-[#2a3448]"
                  )} style={{ fontFamily: 'Syne, sans-serif' }}>
                    {item.label}
                  </div>
                  <div className="text-xs text-[#8a96aa] mt-0.5 leading-none">{item.labelZh}</div>
                </div>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom */}
      <div className="border-t border-[#dde3ed]">
        <button
          onClick={() => onNavigate("settings")}
          className={cn(
            "w-full flex items-center gap-3 px-4 py-3 text-[#8a96aa] hover:text-[#1a2035] hover:bg-[#f0f3f8] transition-all",
            collapsed && "justify-center px-0",
            activeView === "settings" && "text-[#00C2A8]"
          )}
        >
          <Settings size={18} />
          {!collapsed && <span className="text-sm">系統設定</span>}
        </button>

        {/* User */}
        {!collapsed && (
          <div className="flex items-center gap-2 px-4 py-3 border-t border-[#dde3ed]">
            <div className="w-8 h-8 rounded-full bg-[#00C2A8]/15 border border-[#00C2A8]/30 flex items-center justify-center">
              <User size={14} className="text-[#00C2A8]" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm text-[#1a2035] font-semibold truncate">Admin</div>
              <div className="text-xs text-[#8a96aa]">項目經理</div>
            </div>
            <Bell size={15} className="text-[#8a96aa] hover:text-[#F5A623] cursor-pointer flex-shrink-0" />
          </div>
        )}
      </div>

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-16 w-6 h-6 bg-white border border-[#dde3ed] rounded-full flex items-center justify-center text-[#8a96aa] hover:text-[#1a2035] hover:border-[#00C2A8] transition-all z-10 shadow-sm"
      >
        {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
      </button>
    </aside>
  );
}
