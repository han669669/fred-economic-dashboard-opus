import { cn } from "@/lib/utils"
import { TrendingUp, TrendingDown, Minus } from "lucide-react"

interface MetricCardProps {
  title: string;
  value: string;
  change: number;
  changeLabel: string;
  icon?: React.ReactNode;
  className?: string
}

export default function MetricCard({ 
  title, 
  value, 
  change, 
  changeLabel,
  icon,
  className 
}: MetricCardProps) {
  const getChangeIcon = () => {
    if (change > 0.05) return <TrendingUp className="h-4 w-4" />
    if (change < -0.05) return <TrendingDown className="h-4 w-4" />
    return <Minus className="h-4 w-4" />
  }

  const getChangeColor = () => {
    if (change > 0.05) return "text-green-600"
    if (change < -0.05) return "text-red-600"
    return "text-gray-500"
  }

  const formatChange = (change: number): string => {
    if (Math.abs(change) < 0.05) return "0.0";
    return Math.abs(change).toFixed(1);
  }

  return (
    <div className={cn(
      "bg-white rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-all duration-200 hover:border-blue-200",
      className
    )}>
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">{title}</h3>
        <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
          {icon || <div className="h-5 w-5" />}
        </div>
      </div>
      <div className="space-y-2">
        <div className="text-3xl font-bold text-gray-900 tracking-tight">{value}</div>
        <div className={cn(
          "flex items-center text-sm font-medium",
          getChangeColor()
        )}>
          {getChangeIcon()}
          <span className="ml-1.5">
            {formatChange(change)}% {changeLabel}
          </span>
        </div>
      </div>
    </div>
  )
}
