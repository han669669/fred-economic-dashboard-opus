"use client";

import { useState } from "react";
import Sidebar from "@/components/sidebar"
import DashboardTabs from '@/components/dashboard-tabs';
import { Menu } from "lucide-react";

export default function Home() {
  const [activeTab, setActiveTab] = useState('overview');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Map sidebar IDs to dashboard tab IDs
  const mapSidebarToTab = (sidebarId: string) => {
    const mapping: Record<string, string> = {
      'indicators': 'overview',
      'employment': 'employment',
      'inflation': 'inflation', 
      'interest': 'rates',
      'growth': 'growth',
      'exchange': 'exchange',
      'housing': 'housing',
      'consumer': 'consumer'
    };
    return mapping[sidebarId] || 'overview';
  };

  const handleSidebarClick = (sidebarId: string) => {
    const dashboardTab = mapSidebarToTab(sidebarId);
    setActiveTab(dashboardTab);
    setIsSidebarOpen(false);
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Mobile top bar */}
      <div className="md:hidden fixed top-0 inset-x-0 z-40 bg-white border-b border-gray-200 h-14 flex items-center justify-between px-4">
        <button
          aria-label="Open menu"
          onClick={() => setIsSidebarOpen(true)}
          className="p-2 rounded-md hover:bg-gray-100"
        >
          <Menu className="h-6 w-6" />
        </button>
        <span className="font-semibold">FRED Dashboard</span>
        <span className="w-6" />
      </div>

      {/* Desktop sidebar */}
      <div className="hidden md:block">
        <Sidebar onTabChange={handleSidebarClick} activeTab={activeTab} />
      </div>

      {/* Mobile sidebar overlay */}
      {isSidebarOpen && (
        <div className="md:hidden fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/40" onClick={() => setIsSidebarOpen(false)} />
          <div className="absolute inset-y-0 left-0">
            <Sidebar onTabChange={handleSidebarClick} activeTab={activeTab} />
          </div>
        </div>
      )}

      <main className="flex-1 overflow-auto pt-14 md:pt-0">
        <DashboardTabs activeTab={activeTab} onTabChange={setActiveTab} />
      </main>
    </div>
  );
}
