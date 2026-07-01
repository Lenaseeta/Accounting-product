/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { seedHistoricalMonths, MonthlyData } from '../data';
import { TrendingUp, ArrowUpRight, DollarSign, HelpCircle, ChevronRight, Calculator, Shuffle } from 'lucide-react';

interface CashFlowChartProps {
  currentMonthInvoicesTotal: number;
  currentMonthExpensesTotal: number;
}

export default function CashFlowChart({
  currentMonthInvoicesTotal,
  currentMonthExpensesTotal,
}: CashFlowChartProps) {
  // Navigation filters
  const [selectedQuarter, setSelectedQuarter] = useState<'All' | 'Q1' | 'Q2' | 'Q3' | 'Q4'>('All');
  const [growthRate, setGrowthRate] = useState<number>(15); // Percentage growth simulation
  const [focusedMonthIndex, setFocusedMonthIndex] = useState<number | null>(null);

  // References for accessibility focus management
  const chartRef = useRef<HTMLDivElement>(null);

  // Sync June 2026 data dynamically from our actual dashboard inputs (Invoice Total and Expense Total)!
  // This binds the modules together in a highly professional, cohesive manner.
  const processedMonthsData = useMemo<MonthlyData[]>(() => {
    return seedHistoricalMonths.map(item => {
      if (item.month === 'Jun') {
        return {
          ...item,
          revenue: currentMonthInvoicesTotal > 0 ? currentMonthInvoicesTotal : item.revenue,
          expenses: currentMonthExpensesTotal > 0 ? currentMonthExpensesTotal : item.expenses,
          net: (currentMonthInvoicesTotal > 0 ? currentMonthInvoicesTotal : item.revenue) -
               (currentMonthExpensesTotal > 0 ? currentMonthExpensesTotal : item.expenses)
        };
      }
      return item;
    });
  }, [currentMonthInvoicesTotal, currentMonthExpensesTotal]);

  // Apply growth simulation rate to historical numbers
  const simulatedMonthsData = useMemo(() => {
    const factor = 1 + (growthRate / 100);
    return processedMonthsData.map(m => {
      // Future projection calculation
      const simulatedRevenue = m.revenue * factor;
      const simulatedExpenses = m.expenses * (1 + (growthRate * 0.4 / 100)); // overhead scales slower
      return {
        ...m,
        simulatedRevenue,
        simulatedExpenses,
        simulatedNet: simulatedRevenue - simulatedExpenses
      };
    });
  }, [processedMonthsData, growthRate]);

  // Filter months based on chosen Quarter
  const filteredMonths = useMemo(() => {
    if (selectedQuarter === 'All') return simulatedMonthsData;
    if (selectedQuarter === 'Q1') return simulatedMonthsData.slice(0, 3);
    if (selectedQuarter === 'Q2') return simulatedMonthsData.slice(3, 6);
    if (selectedQuarter === 'Q3') return simulatedMonthsData.slice(6, 9);
    return simulatedMonthsData.slice(9, 12);
  }, [simulatedMonthsData, selectedQuarter]);

  // Computed summary stats
  const totalRevenue = useMemo(() => {
    return filteredMonths.reduce((sum, m) => sum + m.simulatedRevenue, 0);
  }, [filteredMonths]);

  const totalExpenses = useMemo(() => {
    return filteredMonths.reduce((sum, m) => sum + m.simulatedExpenses, 0);
  }, [filteredMonths]);

  const totalNetMargin = useMemo(() => {
    return totalRevenue - totalExpenses;
  }, [totalRevenue, totalExpenses]);

  // Keyboard accessibility helper for interactive chart
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (focusedMonthIndex === null) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        setFocusedMonthIndex(0);
        e.preventDefault();
      }
      return;
    }

    if (e.key === 'ArrowRight') {
      const nextIndex = (focusedMonthIndex + 1) % filteredMonths.length;
      setFocusedMonthIndex(nextIndex);
      e.preventDefault();
    } else if (e.key === 'ArrowLeft') {
      const prevIndex = (focusedMonthIndex - 1 + filteredMonths.length) % filteredMonths.length;
      setFocusedMonthIndex(prevIndex);
      e.preventDefault();
    } else if (e.key === 'Escape' || e.key === 'Tab') {
      setFocusedMonthIndex(null);
    }
  };

  // Dimensions of SVG canvas
  const svgWidth = 720;
  const svgHeight = 240;
  const paddingLeft = 60;
  const paddingRight = 20;
  const paddingTop = 20;
  const paddingBottom = 40;

  const chartWidth = svgWidth - paddingLeft - paddingRight;
  const chartHeight = svgHeight - paddingTop - paddingBottom;

  // Find max value for adaptive scaling on SVG
  const maxVal = useMemo(() => {
    const vals = filteredMonths.flatMap(m => [m.simulatedRevenue, m.simulatedExpenses]);
    const max = Math.max(...vals, 10000);
    return Math.ceil(max / 10000) * 10000;
  }, [filteredMonths]);

  // SVG coordinate projection utilities
  const getX = (index: number) => {
    if (filteredMonths.length <= 1) return paddingLeft + chartWidth / 2;
    return paddingLeft + (index / (filteredMonths.length - 1)) * chartWidth;
  };

  const getY = (value: number) => {
    const ratio = value / maxVal;
    return paddingTop + chartHeight - ratio * chartHeight;
  };

  return (
    <div className="space-y-4">
      {/* Visual Analytics Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded border border-slate-200 p-3 shadow-xs font-mono">
          <p className="text-slate-500 text-[10px] font-bold uppercase tracking-wider mb-1">Simulated YTD Gross Sales</p>
          <div className="flex items-baseline gap-2">
            <h4 className="text-lg font-bold text-slate-900 tracking-tight">${totalRevenue.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}</h4>
            <span className="text-emerald-600 text-[10px] font-bold flex items-center gap-0.5">
              <TrendingUp className="w-3 h-3" /> +{growthRate}%
            </span>
          </div>
          <div className="h-0.5 bg-blue-600 w-full mt-2 rounded-full"></div>
        </div>

        <div className="bg-white rounded border border-slate-200 p-3 shadow-xs font-mono">
          <p className="text-slate-500 text-[10px] font-bold uppercase tracking-wider mb-1">Simulated Overhead Costs</p>
          <div className="flex items-baseline gap-2">
            <h4 className="text-lg font-bold text-slate-800 tracking-tight">${totalExpenses.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}</h4>
            <span className="text-slate-500 text-[10px]">Overhead: 40%</span>
          </div>
          <div className="h-0.5 bg-slate-400 w-full mt-2 rounded-full"></div>
        </div>

        <div className="bg-white rounded border border-slate-200 p-3 shadow-xs font-mono">
          <p className="text-slate-500 text-[10px] font-bold uppercase tracking-wider mb-1">Net Operating Margin</p>
          <div className="flex items-baseline gap-2">
            <h4 className={`text-lg font-bold tracking-tight ${totalNetMargin >= 0 ? 'text-emerald-700' : 'text-rose-600'}`}>
              ${totalNetMargin.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
            </h4>
            <span className="text-[10px] text-slate-500">Margin: {totalRevenue > 0 ? ((totalNetMargin / totalRevenue) * 100).toFixed(1) : 0}%</span>
          </div>
          <div className="h-0.5 bg-emerald-600 w-full mt-2 rounded-full"></div>
        </div>
      </div>

      {/* Main Chart Card */}
      <div className="bg-white rounded border border-slate-200 p-4 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider font-mono">
              Cash Flow Performance & Projections
            </h3>
            <p className="text-[10px] text-slate-500 mt-0.5">
              Visualize revenue growth vs overhead costs. Click or use <kbd className="bg-slate-100 px-1 rounded text-[10px] border">Left</kbd>/<kbd className="bg-slate-100 px-1 rounded text-[10px] border">Right</kbd> keys to inspect months.
            </p>
          </div>

          {/* Quarter Filters with role="tablist" */}
          <div className="flex bg-slate-100 p-0.5 rounded border border-slate-200 self-start sm:self-center" role="tablist" aria-label="Quarter selectors">
            {(['All', 'Q1', 'Q2', 'Q3', 'Q4'] as const).map(q => {
              const isSelected = selectedQuarter === q;
              return (
                <button
                  key={q}
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => {
                    setSelectedQuarter(q);
                    setFocusedMonthIndex(null);
                  }}
                  className={`px-2 py-0.5 text-[10px] font-bold font-mono rounded transition-all focus:outline-none focus:ring-1 focus:ring-blue-500 uppercase ${
                    isSelected ? 'bg-white text-slate-900 shadow-xs border border-slate-200' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {q === 'All' ? 'YTD' : q}
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive SVG Chart Canvas */}
        <div
          ref={chartRef}
          onKeyDown={handleKeyDown}
          tabIndex={0}
          className="relative w-full overflow-x-auto select-none outline-none focus-visible:ring-1 focus-visible:ring-blue-500 rounded p-1"
          role="region"
          aria-label="Interactive cash flow SVG graph. Use left and right arrow keys to explore individual month datapoints."
        >
          <svg
            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
            className="w-full min-w-[650px] h-auto font-mono text-[9px] text-slate-400"
          >
            {/* Grid Lines */}
            {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
              const val = ratio * maxVal;
              const y = getY(val);
              return (
                <g key={ratio} className="opacity-40">
                  <line
                    x1={paddingLeft}
                    y1={y}
                    x2={svgWidth - paddingRight}
                    y2={y}
                    stroke="#cbd5e1"
                    strokeWidth="1"
                    strokeDasharray="2 2"
                  />
                  <text x={paddingLeft - 8} y={y + 3} textAnchor="end" className="fill-slate-500 font-bold">
                    ${(val / 1000).toFixed(0)}k
                  </text>
                </g>
              );
            })}

            {/* Simulated Revenue Shaded Area underneath */}
            <path
              d={`
                M ${getX(0)} ${getY(0)}
                ${filteredMonths.map((m, i) => `L ${getX(i)} ${getY(m.simulatedRevenue)}`).join(' ')}
                L ${getX(filteredMonths.length - 1)} ${getY(0)}
                Z
              `}
              fill="url(#revenue-gradient)"
              opacity="0.08"
            />

            {/* Simulated Revenue Curve Line */}
            <path
              d={filteredMonths.map((m, i) => `${i === 0 ? 'M' : 'L'} ${getX(i)} ${getY(m.simulatedRevenue)}`).join(' ')}
              fill="none"
              stroke="#2563eb"
              strokeWidth="2"
              strokeLinecap="square"
              strokeLinejoin="miter"
            />

            {/* Simulated Expenses Line */}
            <path
              d={filteredMonths.map((m, i) => `${i === 0 ? 'M' : 'L'} ${getX(i)} ${getY(m.simulatedExpenses)}`).join(' ')}
              fill="none"
              stroke="#64748b"
              strokeWidth="1.5"
              strokeLinecap="square"
              strokeLinejoin="miter"
              strokeDasharray="3 2"
              opacity="0.8"
            />

            {/* Interactive Focused Month Vertical Highlight bar */}
            {focusedMonthIndex !== null && filteredMonths[focusedMonthIndex] && (
              <line
                x1={getX(focusedMonthIndex)}
                y1={paddingTop}
                x2={getX(focusedMonthIndex)}
                y2={svgHeight - paddingBottom}
                stroke="#2563eb"
                strokeWidth="1.5"
                strokeDasharray="2 2"
              />
            )}

            {/* Circular plot points on the lines */}
            {filteredMonths.map((m, i) => {
              const rx = getX(i);
              const ry = getY(m.simulatedRevenue);
              const ex = getX(i);
              const ey = getY(m.simulatedExpenses);
              const isFocused = focusedMonthIndex === i;

              return (
                <g key={m.month}>
                  {/* Invisible tall interactive hover columns for ease of mouse checking */}
                  <rect
                     x={rx - 20}
                     y={paddingTop}
                     width="40"
                     height={chartHeight}
                     fill="transparent"
                     className="cursor-pointer"
                     onMouseEnter={() => setFocusedMonthIndex(i)}
                     onClick={() => setFocusedMonthIndex(i)}
                  />

                  {/* Revenue Nodes */}
                  <rect
                    x={rx - (isFocused ? 4 : 3)}
                    y={ry - (isFocused ? 4 : 3)}
                    width={isFocused ? 8 : 6}
                    height={isFocused ? 8 : 6}
                    className="fill-blue-600 stroke-white cursor-pointer transition-all duration-150"
                    strokeWidth={isFocused ? 1.5 : 1}
                  />

                  {/* Expenses Nodes */}
                  <rect
                    x={ex - (isFocused ? 3.5 : 2.5)}
                    y={ey - (isFocused ? 3.5 : 2.5)}
                    width={isFocused ? 7 : 5}
                    height={isFocused ? 7 : 5}
                    className="fill-slate-500 stroke-white cursor-pointer transition-all duration-150"
                    strokeWidth={isFocused ? 1.5 : 1}
                  />
                </g>
              );
            })}

            {/* X-Axis labels */}
            {filteredMonths.map((m, i) => (
              <text
                key={m.month}
                x={getX(i)}
                y={svgHeight - paddingBottom + 16}
                textAnchor="middle"
                className={`font-bold transition-all cursor-pointer font-mono text-[9px] ${
                  focusedMonthIndex === i ? 'fill-slate-900 font-extrabold' : 'fill-slate-400'
                }`}
                onMouseEnter={() => setFocusedMonthIndex(i)}
              >
                {m.month.toUpperCase()}
              </text>
            ))}

            {/* SVG Defs for gradients */}
            <defs>
              <linearGradient id="revenue-gradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2563eb" />
                <stop offset="100%" stopColor="#2563eb" stopOpacity="0" />
              </linearGradient>
            </defs>
          </svg>

          {/* Interactive Floating HTML Tooltip relative to selected month */}
          {focusedMonthIndex !== null && filteredMonths[focusedMonthIndex] && (
            <div
              className="absolute bg-slate-900 text-white rounded p-2.5 shadow-lg text-[10px] font-mono z-20 border border-slate-700 space-y-1 transition-all duration-150"
              style={{
                left: `${Math.min(
                  Math.max(getX(focusedMonthIndex) - 90, 10),
                  chartWidth - 110
                )}px`,
                top: `${Math.max(getY(filteredMonths[focusedMonthIndex].simulatedRevenue) - 100, 10)}px`,
                width: '160px',
              }}
            >
              <div className="flex justify-between items-center border-b border-slate-800 pb-1 mb-1">
                <span className="font-bold tracking-wider uppercase text-blue-400">
                  {filteredMonths[focusedMonthIndex].month.toUpperCase()} 2026
                </span>
                <span className="text-[8px] text-slate-500">#{focusedMonthIndex + 1}</span>
              </div>
              <div className="space-y-0.5">
                <div className="flex justify-between">
                  <span className="text-slate-400">REVENUE:</span>
                  <span className="font-bold text-blue-400">
                    ${filteredMonths[focusedMonthIndex].simulatedRevenue.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">EXPENSES:</span>
                  <span className="font-bold text-slate-300">
                    ${filteredMonths[focusedMonthIndex].simulatedExpenses.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                  </span>
                </div>
                <div className="flex justify-between border-t border-slate-800 pt-1 font-bold">
                  <span className="text-slate-300">NET PROFIT:</span>
                  <span className={filteredMonths[focusedMonthIndex].simulatedNet >= 0 ? 'text-green-400' : 'text-red-400'}>
                    ${filteredMonths[focusedMonthIndex].simulatedNet.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Dynamic Growth Projection Simulator Slider */}
        <div className="bg-slate-50 rounded p-3 border border-slate-200">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-0.5">
              <label htmlFor="projection-slider" className="text-[10px] font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5 font-mono">
                <Shuffle className="w-3.5 h-3.5 text-blue-600" />
                SIMULATE GROWTH TARGET ({growthRate}%)
              </label>
              <p className="text-[10px] text-slate-500 uppercase font-mono">
                Adjust simulated target to recalculate projected overhead scaling constraints.
              </p>
            </div>

            <div className="flex items-center gap-3 w-full md:w-64">
              <input
                id="projection-slider"
                type="range"
                min="0"
                max="100"
                step="5"
                value={growthRate}
                onChange={(e) => setGrowthRate(Number(e.target.value))}
                className="w-full h-1 bg-slate-200 rounded appearance-none cursor-pointer accent-blue-600 focus-visible:outline focus-visible:outline-blue-600"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={growthRate}
              />
              <span className="text-[10px] font-mono font-bold text-slate-800 w-12 text-right bg-slate-200 px-1.5 py-0.5 rounded border border-slate-300">
                +{growthRate}%
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
