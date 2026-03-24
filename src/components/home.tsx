import { useState } from "react";
import Sidebar from "@/components/layout/Sidebar";
import TopNav from "@/components/layout/TopNav";
import Dashboard from "@/components/views/Dashboard";
import CategoryManager from "@/components/views/CategoryManager";
import QuoteAnalysis from "@/components/views/QuoteAnalysis";
import QuickQuote from "@/components/views/QuickQuoteNew";
import NewQuoteWizard from "@/components/views/NewQuoteWizard";
import PriceDatabase from "@/components/views/PriceDatabase";
import Reports from "@/components/views/Reports";
import SettingsView from "@/components/views/Settings";
import CustomerProfile from "@/components/views/CustomerProfile";
import ProjectsView from "@/components/views/Projects";
import QuoteTest from "@/components/views/QuoteTest";

export default function Home() {
  const [activeView, setActiveView] = useState("dashboard");

  const renderView = () => {
    switch (activeView) {
      case "dashboard":
        return <Dashboard onNavigate={setActiveView} />;
      case "customers":
        return <CustomerProfile />;
      case "projects":
        return <ProjectsView />;
      case "categories":
        return <CategoryManager />;
      case "analysis":
        return <QuoteAnalysis />;
      case "quotetest":
        return <QuoteTest />;
      case "quickquote":
        return <QuickQuote />;
      case "newquote":
        return <NewQuoteWizard />;
      case "database":
        return <PriceDatabase />;
      case "reports":
        return <Reports />;
      case "settings":
        return <SettingsView />;
      default:
        return <Dashboard onNavigate={setActiveView} />;
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#F0F3F8]">
      <Sidebar activeView={activeView} onNavigate={setActiveView} />
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        <TopNav activeView={activeView} />
        <main className="flex-1 flex flex-col overflow-hidden">
          {renderView()}
        </main>
      </div>
    </div>
  );
}
