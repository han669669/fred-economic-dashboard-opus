"use client"

import { cn } from "@/lib/utils"

interface ChartCardProps {
  title: string
  className?: string
  children?: React.ReactNode
}

export default function ChartCard({
  title,
  className,
  children
}: ChartCardProps) {
  return (
    <div className={cn(
      "bg-white rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-all duration-200 hover:border-blue-200",
      className
    )}>
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
      </div>
      <div className="h-56 sm:h-64 md:h-72">
        {children}
      </div>
    </div>
  )
}
