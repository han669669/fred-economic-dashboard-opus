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

interface DashboardTabsProps {
  activeTab: string;
  onTabChange: (tabId: string) => void;
}

export default function DashboardTabs({ activeTab, onTabChange }: DashboardTabsProps) {
  const [selectedPeriod, setSelectedPeriod] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<Record<string, FredData | null>>({});

  const tabs = [
    { id: 'overview', label: 'Overview', icon: <BarChart3 className="h-4 w-4" /> },
    { id: 'employment', label: 'Employment', icon: <Briefcase className="h-4 w-4" /> },
    { id: 'inflation', label: 'Inflation', icon: <TrendingUp className="h-4 w-4" /> },
    { id: 'rates', label: 'Interest Rates', icon: <Percent className="h-4 w-4" /> },
    { id: 'growth', label: 'Growth', icon: <Growth className="h-4 w-4" /> },
    { id: 'exchange', label: 'Exchange', icon: <Globe className="h-4 w-4" /> },
    { id: 'housing', label: 'Housing', icon: <Home className="h-4 w-4" /> },
    { id: 'consumer', label: 'Consumer', icon: <ShoppingCart className="h-4 w-4" /> }
  ];

  const periods = [
    { label: '1M', value: '1m' },
    { label: '3M', value: '3m' },
    { label: '6M', value: '6m' },
    { label: '1Y', value: '1y' },
    { label: 'ALL', value: 'all' }
  ];

  useEffect(() => {
    fetchData();
  }, [selectedPeriod, activeTab]);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    
    const indicatorMap: Record<string, string[]> = {
      overview: ['gdp', 'unemployment', 'inflation', 'fedFunds', 'treasury10Year'],
      employment: ['unemployment', 'initialClaims'],
      inflation: ['inflation', 'pce'],
      rates: ['fedFunds', 'treasury3Month', 'treasury2Year', 'treasury10Year', 'treasury30Year'],
      growth: ['gdp', 'retailSales'],
      housing: ['housingStarts', 'mortgageRate'],
      consumer: ['retailSales', 'consumerSentiment'],
      exchange: ['dxy', 'eurusd']
    };

    try {
      const response = await fetch('/api/fred', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          indicators: indicatorMap[activeTab] || ['gdp'],
          period: selectedPeriod.toLowerCase(),
        }),
      });

      if (!response.ok) throw new Error('Failed to fetch data');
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

  const formatValue = (value: number | null, type: string): string => {
    if (value === null || value === undefined) return 'N/A';
    if (type === 'percent') return `${value.toFixed(1)}%`;
    if (type === 'rate') return `${value.toFixed(2)}%`;
    return value.toLocaleString();
  };

  const formatChartData = (data: Array<{ date: string; value: number }>) => {
    if (!data || data.length === 0) return [];
    const dataToShow = selectedPeriod === 'all' ? data.slice(-50) : data.slice(-30);
    return dataToShow.map((item, index, array) => {
      const date = new Date(item.date);
      const isFirst = index === 0;
      const isLast = index === array.length - 1;
      
      if (isFirst || isLast || selectedPeriod === 'all') {
        return { ...item, date: date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }) };
      }
      return { ...item, date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) };
    });
  };

  if (loading) {
    return (
      <div className="flex-1 p-4 sm:p-6 md:p-8 bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="flex items-center gap-2 text-gray-500 text-sm">
          <Loader2 className="h-5 w-5 animate-spin text-blue-500" />
          <span>Loading data…</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 p-4 sm:p-6 md:p-8 bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-lg">
          <AlertCircle className="h-5 w-5 inline mr-2" />
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 p-4 sm:p-6 md:p-8 bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-2">Economic Indicators Dashboard</h1>
        <p className="text-gray-600">Real-time economic data from the Federal Reserve Economic Data (FRED) system</p>
      </div>

      {/* Tab Navigation */}
      <div className="mb-4 sm:mb-6 border-b border-gray-200 bg-white rounded-t-lg">
        <nav className="-mb-px flex space-x-3 sm:space-x-4 overflow-x-auto px-3 sm:px-4" aria-label="Tabs">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={cn(
                "group inline-flex items-center py-3 sm:py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap transition-all",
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

      {/* Period Selector */}
      <div className="inline-flex flex-wrap gap-2 sm:gap-3 mb-6 sm:mb-8 p-1 bg-white rounded-xl shadow-sm justify-start">
        {periods.map((period) => (
          <button
            key={period.value}
            onClick={() => setSelectedPeriod(period.value)}
            className={cn(
              "px-4 py-2 sm:px-6 sm:py-3 rounded-lg text-xs sm:text-sm font-semibold transition-all duration-200 min-w-[52px] sm:min-w-[60px]",
              selectedPeriod === period.value
                ? "bg-blue-600 text-white shadow-md"
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
            )}
          >
            {period.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <MetricCard
              title="GDP Growth"
              value={data.gdp?.latest ? `${data.gdp.latest.toFixed(1)}%` : 'N/A'}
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

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ChartCard title="GDP Growth Rate">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={formatChartData(data.gdp?.data || [])} margin={{ left: 8, right: 8, top: 8, bottom: 0 }}>
                  <defs>
                    <linearGradient id="gdpGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="date" stroke="#6B7280" fontSize={12} padding={{ left: 8, right: 8 }} tickMargin={6} />
                  <YAxis stroke="#6B7280" fontSize={12} width={40} />
                  <Tooltip />
                  <Area type="monotone" dataKey="value" stroke="#3B82F6" strokeWidth={2} fill="url(#gdpGradient)" />
                </AreaChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Unemployment Rate">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={formatChartData(data.unemployment?.data || [])} margin={{ left: 8, right: 8, top: 8, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="date" stroke="#6B7280" fontSize={12} padding={{ left: 8, right: 8 }} tickMargin={6} />
                  <YAxis stroke="#6B7280" fontSize={12} width={40} />
                  <Tooltip />
                  <Line type="monotone" dataKey="value" stroke="#10B981" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Inflation Rate (CPI)">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={formatChartData(data.inflation?.data || [])} margin={{ left: 8, right: 8, top: 8, bottom: 0 }}>
                  <defs>
                    <linearGradient id="inflationGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#F97316" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#F97316" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="date" stroke="#6B7280" fontSize={12} padding={{ left: 8, right: 8 }} tickMargin={6} />
                  <YAxis stroke="#6B7280" fontSize={12} width={40} />
                  <Tooltip />
                  <Area type="monotone" dataKey="value" stroke="#F97316" strokeWidth={2} fill="url(#inflationGradient)" />
                </AreaChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="10-Year Treasury Yield">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={formatChartData(data.treasury10Year?.data || [])} margin={{ left: 8, right: 8, top: 8, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="date" stroke="#6B7280" fontSize={12} padding={{ left: 8, right: 8 }} tickMargin={6} />
                  <YAxis stroke="#6B7280" fontSize={12} width={40} />
                  <Tooltip />
                  <Line type="monotone" dataKey="value" stroke="#8B5CF6" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>
        </>
      )}

      {activeTab === 'employment' && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            <MetricCard
              title="Unemployment Rate"
              value={formatValue(data.unemployment?.latest || null, 'percent')}
              change={data.unemployment?.percentageChange || 0}
              changeLabel="vs last month"
              icon={<Users className="h-5 w-5" />}
            />
            <MetricCard
              title="Initial Claims"
              value={data.initialClaims?.latest ? `${(data.initialClaims.latest / 1000).toFixed(0)}K` : 'N/A'}
              change={data.initialClaims?.percentageChange || 0}
              changeLabel="4-week avg"
              icon={<AlertCircle className="h-5 w-5" />}
            />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ChartCard title="Unemployment Rate Trend">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={formatChartData(data.unemployment?.data || [])} margin={{ left: 8, right: 8, top: 8, bottom: 0 }}>
                  <defs>
                    <linearGradient id="unemploymentGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10B981" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="date" stroke="#6B7280" fontSize={12} padding={{ left: 8, right: 8 }} tickMargin={6} />
                  <YAxis stroke="#6B7280" fontSize={12} width={40} />
                  <Tooltip />
                  <Area type="monotone" dataKey="value" stroke="#10B981" strokeWidth={2} fill="url(#unemploymentGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </ChartCard>
            <ChartCard title="Weekly Initial Claims">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={formatChartData(data.initialClaims?.data || [])} margin={{ left: 8, right: 8, top: 8, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="date" stroke="#6B7280" fontSize={12} padding={{ left: 8, right: 8 }} tickMargin={6} />
                  <YAxis stroke="#6B7280" fontSize={12} width={40} />
                  <Tooltip />
                  <Bar dataKey="value" fill="#3B82F6" />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>
        </>
      )}

      {activeTab === 'inflation' && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            <MetricCard
              title="CPI (All Items)"
              value={data.inflation?.latest ? `${data.inflation.latest.toFixed(1)}%` : 'N/A'}
              change={data.inflation?.percentageChange || 0}
              changeLabel="YoY"
              icon={<TrendingUp className="h-5 w-5" />}
            />
            <MetricCard
              title="PCE Price Index"
              value={data.pce?.latest ? `${data.pce.latest.toFixed(1)}%` : 'N/A'}
              change={data.pce?.percentageChange || 0}
              changeLabel="YoY"
              icon={<Activity className="h-5 w-5" />}
            />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ChartCard title="Consumer Price Index">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={formatChartData(data.inflation?.data || [])} margin={{ left: 8, right: 8, top: 8, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="date" stroke="#6B7280" fontSize={12} padding={{ left: 8, right: 8 }} tickMargin={6} />
                  <YAxis stroke="#6B7280" fontSize={12} width={40} />
                  <Tooltip />
                  <Line type="monotone" dataKey="value" stroke="#F97316" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </ChartCard>
            <ChartCard title="PCE Price Index">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={formatChartData(data.pce?.data || [])} margin={{ left: 8, right: 8, top: 8, bottom: 0 }}>
                  <defs>
                    <linearGradient id="pceGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="date" stroke="#6B7280" fontSize={12} padding={{ left: 8, right: 8 }} tickMargin={6} />
                  <YAxis stroke="#6B7280" fontSize={12} width={40} />
                  <Tooltip />
                  <Area type="monotone" dataKey="value" stroke="#8B5CF6" strokeWidth={2} fill="url(#pceGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>
        </>
      )}

      {activeTab === 'rates' && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
            <MetricCard
              title="Fed Funds"
              value={formatValue(data.fedFunds?.latest || null, 'rate')}
              change={data.fedFunds?.percentageChange || 0}
              changeLabel="Current"
              icon={<DollarSign className="h-5 w-5" />}
            />
            <MetricCard
              title="3-Month"
              value={formatValue(data.treasury3Month?.latest || null, 'rate')}
              change={data.treasury3Month?.percentageChange || 0}
              changeLabel="Treasury"
              icon={<Percent className="h-5 w-5" />}
            />
            <MetricCard
              title="2-Year"
              value={formatValue(data.treasury2Year?.latest || null, 'rate')}
              change={data.treasury2Year?.percentageChange || 0}
              changeLabel="Treasury"
              icon={<Percent className="h-5 w-5" />}
            />
            <MetricCard
              title="10-Year"
              value={formatValue(data.treasury10Year?.latest || null, 'rate')}
              change={data.treasury10Year?.percentageChange || 0}
              changeLabel="Treasury"
              icon={<Percent className="h-5 w-5" />}
            />
            <MetricCard
              title="30-Year"
              value={formatValue(data.treasury30Year?.latest || null, 'rate')}
              change={data.treasury30Year?.percentageChange || 0}
              changeLabel="Treasury"
              icon={<Percent className="h-5 w-5" />}
            />
          </div>
          <ChartCard title="Yield Curve">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={
                data.treasury3Month?.data ? data.treasury3Month.data.slice(-30).map((item, index) => ({
                  date: formatChartData([item])[0]?.date || '',
                  '3-Month': item.value,
                  '2-Year': data.treasury2Year?.data[data.treasury2Year.data.length - 30 + index]?.value,
                  '10-Year': data.treasury10Year?.data[data.treasury10Year.data.length - 30 + index]?.value,
                  '30-Year': data.treasury30Year?.data[data.treasury30Year.data.length - 30 + index]?.value,
                })) : []
              } margin={{ left: 8, right: 8, top: 8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="date" stroke="#6B7280" fontSize={12} padding={{ left: 8, right: 8 }} tickMargin={6} />
                <YAxis stroke="#6B7280" fontSize={12} width={40} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="3-Month" stroke="#8B5CF6" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="2-Year" stroke="#EC4899" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="10-Year" stroke="#14B8A6" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="30-Year" stroke="#F97316" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>
        </>
      )}

      {activeTab === 'growth' && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            <MetricCard
              title="GDP Growth"
              value={data.gdp?.latest ? `${data.gdp.latest.toFixed(1)}%` : 'N/A'}
              change={data.gdp?.percentageChange || 0}
              changeLabel="QoQ"
              icon={<Growth className="h-5 w-5" />}
            />
            <MetricCard
              title="Retail Sales"
              value={data.retailSales?.latest ? `$${(data.retailSales.latest / 1000).toFixed(1)}B` : 'N/A'}
              change={data.retailSales?.percentageChange || 0}
              changeLabel="YoY"
              icon={<ShoppingCart className="h-5 w-5" />}
            />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ChartCard title="GDP Growth Trend">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={formatChartData(data.gdp?.data || [])} margin={{ left: 8, right: 8, top: 8, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="date" stroke="#6B7280" fontSize={12} padding={{ left: 8, right: 8 }} tickMargin={6} />
                  <YAxis stroke="#6B7280" fontSize={12} width={40} />
                  <Tooltip />
                  <Bar dataKey="value" fill="#3B82F6" />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
            <ChartCard title="Retail Sales Growth">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={formatChartData(data.retailSales?.data || [])} margin={{ left: 8, right: 8, top: 8, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="date" stroke="#6B7280" fontSize={12} padding={{ left: 8, right: 8 }} tickMargin={6} />
                  <YAxis stroke="#6B7280" fontSize={12} width={40} />
                  <Tooltip />
                  <Line type="monotone" dataKey="value" stroke="#10B981" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>
        </>
      )}

      {activeTab === 'housing' && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            <MetricCard
              title="Housing Starts"
              value={data.housingStarts?.latest ? `${(data.housingStarts.latest / 1000).toFixed(0)}K` : 'N/A'}
              change={data.housingStarts?.percentageChange || 0}
              changeLabel="Annual rate"
              icon={<Home className="h-5 w-5" />}
            />
            <MetricCard
              title="Mortgage Rate"
              value={formatValue(data.mortgageRate?.latest || null, 'rate')}
              change={data.mortgageRate?.percentageChange || 0}
              changeLabel="30-Year"
              icon={<Percent className="h-5 w-5" />}
            />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ChartCard title="Housing Starts">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={formatChartData(data.housingStarts?.data || [])} margin={{ left: 8, right: 8, top: 8, bottom: 0 }}>
                  <defs>
                    <linearGradient id="housingGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="date" stroke="#6B7280" fontSize={12} padding={{ left: 8, right: 8 }} tickMargin={6} />
                  <YAxis stroke="#6B7280" fontSize={12} width={40} />
                  <Tooltip />
                  <Area type="monotone" dataKey="value" stroke="#8B5CF6" strokeWidth={2} fill="url(#housingGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </ChartCard>
            <ChartCard title="Mortgage Rates">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={formatChartData(data.mortgageRate?.data || [])} margin={{ left: 8, right: 8, top: 8, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="date" stroke="#6B7280" fontSize={12} padding={{ left: 8, right: 8 }} tickMargin={6} />
                  <YAxis stroke="#6B7280" fontSize={12} width={40} />
                  <Tooltip />
                  <Line type="monotone" dataKey="value" stroke="#EF4444" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>
        </>
      )}

      {activeTab === 'consumer' && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            <MetricCard
              title="Retail Sales"
              value={data.retailSales?.latest ? `$${(data.retailSales.latest / 1000).toFixed(1)}B` : 'N/A'}
              change={data.retailSales?.percentageChange || 0}
              changeLabel="YoY"
              icon={<ShoppingCart className="h-5 w-5" />}
            />
            <MetricCard
              title="Consumer Sentiment"
              value={data.consumerSentiment?.latest?.toFixed(1) || 'N/A'}
              change={data.consumerSentiment?.percentageChange || 0}
              changeLabel="Index"
              icon={<TrendingUp className="h-5 w-5" />}
            />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ChartCard title="Retail Sales Growth">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={formatChartData(data.retailSales?.data || [])} margin={{ left: 8, right: 8, top: 8, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="date" stroke="#6B7280" fontSize={12} padding={{ left: 8, right: 8 }} tickMargin={6} />
                  <YAxis stroke="#6B7280" fontSize={12} width={40} />
                  <Tooltip />
                  <Line type="monotone" dataKey="value" stroke="#10B981" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </ChartCard>
            <ChartCard title="Consumer Sentiment Index">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={formatChartData(data.consumerSentiment?.data || [])} margin={{ left: 8, right: 8, top: 8, bottom: 0 }}>
                  <defs>
                    <linearGradient id="sentimentGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#EC4899" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#EC4899" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="date" stroke="#6B7280" fontSize={12} padding={{ left: 8, right: 8 }} tickMargin={6} />
                  <YAxis stroke="#6B7280" fontSize={12} width={40} />
                  <Tooltip />
                  <Area type="monotone" dataKey="value" stroke="#EC4899" strokeWidth={2} fill="url(#sentimentGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>
        </>
      )}

      {activeTab === 'exchange' && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            <MetricCard
              title="Dollar Index (DXY)"
              value={data.dxy?.latest?.toFixed(2) || 'N/A'}
              change={data.dxy?.percentageChange || 0}
              changeLabel="vs basket"
              icon={<Globe className="h-5 w-5" />}
            />
            <MetricCard
              title="EUR/USD"
              value={data.eurusd?.latest?.toFixed(4) || 'N/A'}
              change={data.eurusd?.percentageChange || 0}
              changeLabel="Exchange rate"
              icon={<Activity className="h-5 w-5" />}
            />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ChartCard title="US Dollar Index (DXY)">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={formatChartData(data.dxy?.data || [])} margin={{ left: 8, right: 8, top: 8, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="date" stroke="#6B7280" fontSize={12} padding={{ left: 8, right: 8 }} tickMargin={6} />
                  <YAxis stroke="#6B7280" fontSize={12} width={40} />
                  <Tooltip />
                  <Line type="monotone" dataKey="value" stroke="#3B82F6" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </ChartCard>
            <ChartCard title="EUR/USD Exchange Rate">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={formatChartData(data.eurusd?.data || [])} margin={{ left: 8, right: 8, top: 8, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="date" stroke="#6B7280" fontSize={12} padding={{ left: 8, right: 8 }} tickMargin={6} />
                  <YAxis stroke="#6B7280" fontSize={12} width={40} />
                  <Tooltip />
                  <Line type="monotone" dataKey="value" stroke="#10B981" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>
        </>
      )}

      {/* Footer */}
      <div className="mt-12 bg-white rounded-xl p-6 border border-gray-200 text-center shadow-sm">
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
