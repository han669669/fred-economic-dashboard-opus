"use client";

import { useState, useEffect } from "react";
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { 
  TrendingUp, TrendingDown, DollarSign, Users, Percent, Activity, Loader2,
  Briefcase, TrendingUp as Growth, BarChart3, Home, ShoppingCart, Globe, AlertCircle
} from "lucide-react";
import MetricCard from './metric-card';
import ChartCard from './chart-card';
import { cn } from "@/lib/utils";

interface FredData {
  indicator: string;
  series: string;
  data: Array<{ date: string; value: number }>;
  latest: number | null;
  percentageChange: number;
}

interface TabConfig {
  id: string;
  label: string;
  icon: React.ReactNode;
  indicators: string[];
  description: string;
}

const tabs: TabConfig[] = [
  {
    id: 'overview',
    label: 'Overview',
    icon: <BarChart3 className="h-4 w-4" />,
    indicators: ['gdp', 'unemployment', 'inflation', 'fedFunds', 'treasury10Year'],
    description: 'Key economic indicators at a glance'
  },
  {
    id: 'employment',
    label: 'Employment',
    icon: <Briefcase className="h-4 w-4" />,
    indicators: ['unemployment', 'nfp', 'initialClaims', 'laborParticipation', 'avgHourlyEarnings'],
    description: 'Labor market conditions and employment statistics'
  },
  {
    id: 'inflation',
    label: 'Inflation',
    icon: <TrendingUp className="h-4 w-4" />,
    indicators: ['cpi', 'coreCpi', 'pce', 'corePce', 'ppi'],
    description: 'Price indices and inflation measures'
  },
  {
    id: 'interestRates',
    label: 'Interest Rates',
    icon: <Percent className="h-4 w-4" />,
    indicators: ['fedFunds', 'treasury3Month', 'treasury2Year', 'treasury10Year', 'treasury30Year'],
    description: 'Federal funds rate and treasury yields'
  },
  {
    id: 'growth',
    label: 'Economic Growth',
    icon: <Growth className="h-4 w-4" />,
    indicators: ['gdp', 'realGdp', 'industrialProduction', 'retailSales', 'consumerConfidence'],
    description: 'Economic growth and activity indicators'
  },
  {
    id: 'housing',
    label: 'Housing',
    icon: <Home className="h-4 w-4" />,
    indicators: ['housingStarts', 'existingHomeSales', 'caseShiller', 'mortgageRate', 'builderConfidence'],
    description: 'Housing market data and mortgage rates'
  },
  {
    id: 'consumer',
    label: 'Consumer',
    icon: <ShoppingCart className="h-4 w-4" />,
    indicators: ['retailSales', 'consumerSentiment', 'personalIncome', 'personalSpending', 'savingsRate'],
    description: 'Consumer spending and sentiment indicators'
  },
  {
    id: 'exchange',
    label: 'Exchange Rates',
    icon: <Globe className="h-4 w-4" />,
    indicators: ['dxy', 'eurusd', 'gbpusd', 'usdjpy', 'usdcny'],
    description: 'Currency exchange rates and dollar index'
  }
]

export default function Dashboard() {
  const [selectedPeriod, setSelectedPeriod] = useState('all');
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<Record<string, FredData | null>>({});

  useEffect(() => {
    fetchData();
  }, [selectedPeriod, activeTab]);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const currentTab = tabs.find(tab => tab.id === activeTab);
      if (!currentTab) return;

      const response = await fetch('/api/fred', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          indicators: currentTab.indicators,
          period: selectedPeriod.toLowerCase(),
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch data');
      }

      const result = await response.json();
      
      const dataMap: Record<string, FredData | null> = {};
      result.results.forEach((item: FredData) => {
        dataMap[item.indicator] = item;
      });
      
      setData(dataMap);
    } catch (err) {
      console.error('Error fetching FRED data:', err);
      setError('Failed to load economic data');
    } finally {
      setLoading(false);
    }
  };

  const periods = [
    { label: '1M', value: '1m' },
    { label: '3M', value: '3m' },
    { label: '6M', value: '6m' },
    { label: '1Y', value: '1y' },
    { label: 'ALL', value: 'all' },
  ];

  // Format numbers for display
  const formatValue = (value: number | null, type: 'percent' | 'rate' | 'currency'): string => {
    if (value === null || value === undefined) return 'N/A';
    
    switch (type) {
      case 'percent':
        return `${value.toFixed(1)}%`;
      case 'rate':
        return `${value.toFixed(2)}%`;
      case 'currency':
        return `$${value.toLocaleString()}`;
      default:
        return value.toString();
    }
  };

  const formatChange = (change: number): string => {
    if (Math.abs(change) < 0.01) return '0.0';
    return Math.abs(change).toFixed(1);
  };

  // Format chart data
  const formatChartData = (data: Array<{ date: string; value: number }>) => {
    const dataToShow = selectedPeriod === 'all' ? data.slice(-50) : data.slice(-30);
    return dataToShow.map((item, index, array) => {
      const date = new Date(item.date);
      const isFirstOfYear = date.getMonth() === 0 || index === 0;
      const isLastPoint = index === array.length - 1;
      
      // Show year for first point of year, first point, or last point
      if (isFirstOfYear || isLastPoint || selectedPeriod === 'all') {
        return {
          ...item,
          date: date.toLocaleDateString('en-US', { 
            month: 'short', 
            year: '2-digit' 
          }),
        };
      } else {
        return {
          ...item,
          date: date.toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric' 
          }),
        };
      }
    });
  };

  if (loading) {
    return (
      <div className="flex-1 p-8 bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading economic data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 p-8 bg-gray-50">
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
          {error}
        </div>
      </div>
    );
  }

  const currentTab = tabs.find(tab => tab.id === activeTab);

  return (
    <div className="flex-1 p-8 bg-gray-50">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Economic Indicators Dashboard</h1>
        <p className="text-gray-500 mt-2">Real-time economic data from the Federal Reserve Economic Data (FRED) system</p>
      </div>

      {/* Tab Navigation */}
      <div className="mb-6 border-b border-gray-200">
        <nav className="-mb-px flex space-x-8 overflow-x-auto" aria-label="Tabs">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "group inline-flex items-center py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap",
                activeTab === tab.id
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              )}
            >
              <span className="mr-2">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Description */}
      {currentTab && (
        <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <p className="text-sm text-blue-800">{currentTab.description}</p>
        </div>
      )}

      {/* Period Selector */}
      <div className="flex flex-wrap gap-3 mb-8 p-1 bg-gray-100 rounded-xl w-fit">
        {periods.map((period) => (
          <button
            key={period.value}
            onClick={() => setSelectedPeriod(period.value)}
            className={cn(
              "px-6 py-3 rounded-lg text-sm font-semibold transition-all duration-200 min-w-[60px]",
              selectedPeriod === period.value
                ? "bg-white text-blue-600 shadow-sm border border-blue-100"
                : "text-gray-600 hover:text-gray-900 hover:bg-white/50"
            )}
          >
            {period.label}
          </button>
        ))}
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <MetricCard
          title="GDP Growth"
          value={data.gdp?.latest ? `${(data.gdp.latest).toFixed(1)}%` : 'N/A'}
          change={data.gdp?.percentageChange || 0}
          changeLabel="vs last quarter"
          icon={<TrendingUp className="h-5 w-5" />}
        />
        <MetricCard
          title="Unemployment Rate"
          value={formatValue(data.unemployment?.latest || null, 'percent')}
          change={data.unemployment?.percentageChange || 0}
          changeLabel="vs last month"
          icon={<Users className="h-5 w-5" />}
        />
        <MetricCard
          title="Inflation Rate"
          value={data.inflation?.latest ? `${data.inflation.latest.toFixed(1)}%` : 'N/A'}
          change={data.inflation?.percentageChange || 0}
          changeLabel="YoY"
          icon={<Percent className="h-5 w-5" />}
        />
        <MetricCard
          title="Fed Funds Rate"
          value={formatValue(data.fedFunds?.latest || null, 'rate')}
          change={data.fedFunds?.percentageChange || 0}
          changeLabel="Current target"
          icon={<DollarSign className="h-5 w-5" />}
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard title="GDP Growth Rate">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data.gdp ? formatChartData(data.gdp.data) : []}>
              <defs>
                <linearGradient id="gdpGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="date" stroke="#6B7280" fontSize={12} />
              <YAxis stroke="#6B7280" fontSize={12} />
              <Tooltip />
              <Area 
                type="monotone" 
                dataKey="value" 
                stroke="#3B82F6" 
                strokeWidth={2}
                fill="url(#gdpGradient)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Unemployment Rate">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data.unemployment ? formatChartData(data.unemployment.data) : []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="date" stroke="#6B7280" fontSize={12} />
              <YAxis stroke="#6B7280" fontSize={12} />
              <Tooltip />
              <Line 
                type="monotone" 
                dataKey="value" 
                stroke="#10B981" 
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Inflation Rate (CPI)">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data.inflation ? formatChartData(data.inflation.data) : []}>
              <defs>
                <linearGradient id="inflationGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#F97316" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#F97316" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="date" stroke="#6B7280" fontSize={12} />
              <YAxis stroke="#6B7280" fontSize={12} />
              <Tooltip />
              <Area 
                type="monotone" 
                dataKey="value" 
                stroke="#F97316" 
                strokeWidth={2}
                fill="url(#inflationGradient)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Interest Rates: Treasury Yields">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={
              data.treasury3Month?.data ? 
              data.treasury3Month.data.slice(-30).map((item, index, array) => {
                const date = new Date(item.date);
                const isFirstOfYear = date.getMonth() === 0 || index === 0;
                const isLastPoint = index === array.length - 1;
                
                return {
                  date: (isFirstOfYear || isLastPoint || selectedPeriod === 'all') 
                    ? date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' })
                    : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                  '3-Month': item.value,
                  '2-Year': data.treasury2Year?.data[data.treasury2Year.data.length - 30 + index]?.value,
                  '10-Year': data.treasury10Year?.data[data.treasury10Year.data.length - 30 + index]?.value,
                };
              }) : []
            }>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="date" stroke="#6B7280" fontSize={12} />
              <YAxis stroke="#6B7280" fontSize={12} />
              <Tooltip />
              <Line 
                type="monotone" 
                dataKey="3-Month" 
                stroke="#8B5CF6" 
                strokeWidth={2}
                dot={false}
              />
              <Line 
                type="monotone" 
                dataKey="2-Year" 
                stroke="#EC4899" 
                strokeWidth={2}
                dot={false}
              />
              <Line 
                type="monotone" 
                dataKey="10-Year" 
                stroke="#14B8A6" 
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Footer */}
      <div className="mt-12 bg-white rounded-xl p-6 border border-gray-200 text-center">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Activity className="h-4 w-4 text-blue-600" />
          <span className="font-semibold text-gray-700">Data Source</span>
        </div>
        <p className="text-sm text-gray-600 mb-1">
          Real-time economic data provided by Federal Reserve Economic Data (FRED)
        </p>
        {data.gdp?.data && data.gdp.data.length > 0 && (
          <p className="text-xs text-gray-500">
            Last updated: {new Date(data.gdp.data[data.gdp.data.length - 1].date).toLocaleDateString('en-US', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </p>
        )}
      </div>
    </div>
  );
}
