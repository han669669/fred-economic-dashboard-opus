"use client";

import React from 'react';
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer
} from 'recharts';
import ChartCard from './chart-card';

interface ChartComponentsProps {
  data: any;
  activeTab: string;
}

const formatChartData = (data: Array<{ date: string; value: number }>, limit: number = 30) => {
  if (!data || data.length === 0) return [];
  const dataToShow = data.slice(-limit);
  return dataToShow.map((item, index, array) => {
    const date = new Date(item.date);
    const isFirst = index === 0;
    const isLast = index === array.length - 1;
    
    if (isFirst || isLast || limit > 40) {
      return { ...item, date: date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }) };
    }
    return { ...item, date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) };
  });
};

const ChartComponents: React.FC<ChartComponentsProps> = ({ data, activeTab }) => {
  if (activeTab === 'overview') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard title="GDP Growth Rate">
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
        
        <ChartCard title="Unemployment Rate">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={formatChartData(data.unemployment?.data || [])} margin={{ left: 8, right: 8, top: 8, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="date" stroke="#6B7280" fontSize={12} padding={{ left: 8, right: 8 }} tickMargin={6} />
              <YAxis stroke="#6B7280" fontSize={12} width={40} />
              <Tooltip />
              <Line type="monotone" dataKey="value" stroke="#EF4444" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    );
  }

  if (activeTab === 'growth') {
    return (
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
        
        <ChartCard title="Retail Sales Trend">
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
    );
  }

  if (activeTab === 'employment') {
    return (
      <ChartCard title="Employment Metrics">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={formatChartData(data.unemployment?.data || [])} margin={{ left: 8, right: 8, top: 8, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
            <XAxis dataKey="date" stroke="#6B7280" fontSize={12} padding={{ left: 8, right: 8 }} tickMargin={6} />
            <YAxis stroke="#6B7280" fontSize={12} width={40} />
            <Tooltip />
            <Line type="monotone" dataKey="value" stroke="#EF4444" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </ChartCard>
    );
  }

  if (activeTab === 'inflation') {
    return (
      <ChartCard title="Inflation Trends">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={formatChartData(data.inflation?.data || [])} margin={{ left: 8, right: 8, top: 8, bottom: 0 }}>
            <defs>
              <linearGradient id="colorInflation" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#F59E0B" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
            <XAxis dataKey="date" stroke="#6B7280" fontSize={12} padding={{ left: 8, right: 8 }} tickMargin={6} />
            <YAxis stroke="#6B7280" fontSize={12} width={40} />
            <Tooltip />
            <Area type="monotone" dataKey="value" stroke="#F59E0B" fillOpacity={1} fill="url(#colorInflation)" />
          </AreaChart>
        </ResponsiveContainer>
      </ChartCard>
    );
  }

  return null;
};

export default React.memo(ChartComponents);
