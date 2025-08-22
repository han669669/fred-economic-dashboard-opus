"use client"

import { cn } from "@/lib/utils"
import { useState } from "react"
import { 
  TrendingUp, 
  Users, 
  DollarSign, 
  Percent, 
  Home, 
  ShoppingCart,
  Globe,
  Activity,
  ChevronUp,
  BarChart3
} from "lucide-react"

const menuItems = [
  { id: 'indicators', label: 'Key Indicators', icon: TrendingUp },
  { id: 'employment', label: 'Employment', icon: Users },
  { id: 'inflation', label: 'Inflation', icon: Activity },
  { id: 'interest', label: 'Interest Rates', icon: Percent },
  { id: 'growth', label: 'Economic Growth', icon: BarChart3 },
  { id: 'exchange', label: 'Exchange Rates', icon: Globe },
  { id: 'housing', label: 'Housing', icon: Home },
  { id: 'consumer', label: 'Consumer Spending', icon: ShoppingCart },
]

interface SidebarProps {
  onTabChange: (tabId: string) => void;
  activeTab: string;
}

export default function Sidebar({ onTabChange, activeTab }: SidebarProps) {
  // Map dashboard tab IDs back to sidebar IDs
  const mapTabToSidebar = (tabId: string) => {
    const mapping: Record<string, string> = {
      'overview': 'indicators',
      'employment': 'employment',
      'inflation': 'inflation',
      'rates': 'interest',
      'growth': 'growth',
      'exchange': 'exchange',
      'housing': 'housing',
      'consumer': 'consumer'
    };
    return mapping[tabId] || 'indicators';
  };
  
  const activeSidebarId = mapTabToSidebar(activeTab)

  return (
    <div className="w-[246px] sticky top-0 h-[100dvh] bg-white border-r border-gray-200 flex flex-col overflow-y-auto">
      <div className="p-6 border-b border-gray-100">
        <div className="flex items-center space-x-2">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-lg">F</span>
          </div>
          <span className="font-semibold text-lg">FRED</span>
        </div>
      </div>

      <nav className="flex-1 p-4">
        <div className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon
            const isActive = activeSidebarId === item.id
            
            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={cn(
                  "w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition-all",
                  isActive 
                    ? "bg-blue-50 text-blue-600" 
                    : "text-gray-700 hover:bg-gray-50"
                )}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </button>
            )
          })}
        </div>
      </nav>

      <div className="p-4 border-t border-gray-100">
        <div className="text-xs text-gray-500 space-y-1">
          <p>Data provided by</p>
          <p className="font-medium">Federal Reserve Economic Data (FRED)</p>
        </div>
      </div>
    </div>
  )
}
