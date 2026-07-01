/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { TaxChecklistItem, FilingStatus, Invoice, Expense } from '../types';
import { ShieldCheck, ShieldAlert, Calendar, DollarSign, ArrowUpRight, CheckCircle, Clock, ChevronRight, HelpCircle, FileText, Check } from 'lucide-react';

interface TaxCenterProps {
  invoices: Invoice[];
  expenses: Expense[];
  checklist: TaxChecklistItem[];
  onUpdateChecklistStatus: (id: string, status: FilingStatus) => void;
}

export default function TaxCenter({
  invoices,
  expenses,
  checklist,
  onUpdateChecklistStatus,
}: TaxCenterProps) {
  // Customizable state tax rate slider
  const [stateTaxRate, setStateTaxRate] = useState<number>(6.5);
  const [selectedChecklistItemId, setSelectedChecklistItemId] = useState<string | null>(checklist[0]?.id || null);

  // Math aggregation: Incomes (Only Paid invoices counted as cash-basis income)
  const taxableRevenue = useMemo(() => {
    return invoices
      .filter(inv => inv.status === 'Paid')
      .reduce((sum, inv) => {
        const sub = inv.items.reduce((s, item) => s + (item.quantity * item.rate), 0);
        const tax = sub * (inv.taxRate / 100);
        return sum + (sub + tax - inv.discount);
      }, 0);
  }, [invoices]);

  // Total deductions (logged expenses)
  const taxDeductions = useMemo(() => {
    return expenses.reduce((sum, exp) => sum + exp.amount, 0);
  }, [expenses]);

  const netTaxableProfit = useMemo(() => {
    const profit = taxableRevenue - taxDeductions;
    return profit < 0 ? 0 : profit;
  }, [taxableRevenue, taxDeductions]);

  // Tax bracket emulation (Federal self-employment/corporate progressive estimate)
  const taxEstimations = useMemo(() => {
    const profit = netTaxableProfit;

    // Emulate 15.3% Self-Employment Tax (SECA) on 92.35% of net profit
    const selfEmploymentTax = profit * 0.9235 * 0.153;

    // Emulate Federal marginal brackets for standard corporate/individual consulting
    let federalIncomeTax = 0;
    if (profit > 150000) {
      federalIncomeTax = profit * 0.24;
    } else if (profit > 75000) {
      federalIncomeTax = profit * 0.18;
    } else if (profit > 30000) {
      federalIncomeTax = profit * 0.12;
    } else {
      federalIncomeTax = profit * 0.08;
    }

    const stateTax = profit * (stateTaxRate / 100);
    const totalTaxObligation = selfEmploymentTax + federalIncomeTax + stateTax;

    return {
      selfEmploymentTax,
      federalIncomeTax,
      stateTax,
      totalTaxObligation,
    };
  }, [netTaxableProfit, stateTaxRate]);

  // Compliance percentage score calculation
  const complianceScore = useMemo(() => {
    if (checklist.length === 0) return 100;
    const completed = checklist.filter(c => c.status === 'Completed').length;
    const inProgress = checklist.filter(c => c.status === 'In Progress').length;
    return Math.round(((completed + (inProgress * 0.5)) / checklist.length) * 100);
  }, [checklist]);

  // Find currently selected checklist item details
  const activeChecklistItem = useMemo(() => {
    return checklist.find(c => c.id === selectedChecklistItemId) || checklist[0] || null;
  }, [checklist, selectedChecklistItemId]);

  return (
    <div className="space-y-4">
      {/* Real-Time Estimated Tax Liabilities Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-8 bg-white rounded border border-slate-200 p-4 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
            <div>
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5 font-mono">
                <FileText className="text-blue-600 w-4 h-4" />
                Real-Time Estimated Corporate Tax Center
              </h3>
              <p className="text-[10px] text-slate-500 mt-0.5">
                Cash-basis calculations computed dynamically using actual Paid invoices and registered overheads.
              </p>
            </div>
            <span className="bg-blue-100 text-blue-800 font-bold px-1.5 py-0.5 rounded text-[10px] font-mono uppercase">
              Tax Year 2026
            </span>
          </div>

          {/* Core financial accounting inputs block */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-slate-100 p-3 rounded border border-slate-200 font-mono">
            <div>
              <p className="text-[9px] font-bold text-slate-500 uppercase tracking-wider mb-0.5">YTD Taxable Revenue</p>
              <h4 className="text-sm font-bold text-slate-900">${taxableRevenue.toLocaleString('en-US', { minimumFractionDigits: 2 })}</h4>
              <p className="text-[8px] text-slate-400 uppercase mt-0.5">Paid Invoices only</p>
            </div>
            <div>
              <p className="text-[9px] font-bold text-slate-500 uppercase tracking-wider mb-0.5">Overhead Deductions</p>
              <h4 className="text-sm font-bold text-slate-900">-${taxDeductions.toLocaleString('en-US', { minimumFractionDigits: 2 })}</h4>
              <p className="text-[8px] text-emerald-600 font-bold uppercase mt-0.5">Subtracted from profit</p>
            </div>
            <div>
              <p className="text-[9px] font-bold text-slate-500 uppercase tracking-wider mb-0.5">Net Taxable Profit</p>
              <h4 className="text-sm font-bold text-emerald-700">${netTaxableProfit.toLocaleString('en-US', { minimumFractionDigits: 2 })}</h4>
              <p className="text-[8px] text-slate-400 uppercase mt-0.5">Corporate Net Yield</p>
            </div>
          </div>

          {/* Breakdown lists */}
          <div className="space-y-2.5 text-[10px] font-mono">
            <div className="flex justify-between items-center border-b border-slate-100 pb-2 uppercase">
              <span className="text-slate-500">Federal Net Self-Employment Tax Estimate (15.3% SECA):</span>
              <span className="text-slate-800 font-bold">${taxEstimations.selfEmploymentTax.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
            </div>

            <div className="flex justify-between items-center border-b border-slate-100 pb-2 uppercase">
              <span className="text-slate-500">Federal Income Tax Bracket Estimate (Marginal scaling):</span>
              <span className="text-slate-800 font-bold">${taxEstimations.federalIncomeTax.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
            </div>

            <div className="flex justify-between items-center border-b border-slate-100 pb-2 uppercase">
              <div className="flex flex-col gap-0.5">
                <span className="text-slate-500">Estimated State Tax Obligation ({stateTaxRate}%):</span>
                <span className="text-[8px] text-slate-400 uppercase">Recalculates in real time when you modify the slider</span>
              </div>
              <span className="text-slate-800 font-bold">${taxEstimations.stateTax.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
            </div>

            {/* State Tax Rate interactive Slider */}
            <div className="bg-slate-50 rounded p-2.5 border border-slate-200 space-y-1.5">
              <div className="flex justify-between text-[10px] font-bold text-slate-600 uppercase tracking-wide font-mono">
                <label htmlFor="state-tax-slider">Adjust State Tax Withholding Bracket</label>
                <span className="text-slate-800">{stateTaxRate}%</span>
              </div>
              <input
                id="state-tax-slider"
                type="range"
                min="0"
                max="15"
                step="0.5"
                value={stateTaxRate}
                onChange={(e) => setStateTaxRate(Number(e.target.value))}
                className="w-full h-1 bg-slate-200 rounded appearance-none cursor-pointer accent-blue-600 focus-visible:outline-blue-600"
              />
            </div>

            {/* Total liabilities aggregate highlight */}
            <div className="border-t border-slate-200 pt-3 flex justify-between items-center uppercase">
              <div>
                <span className="text-[11px] font-bold text-slate-900 tracking-wider">Estimated Quarterly Liabilities</span>
                <p className="text-[9px] text-slate-400 mt-0.5">Total accrued tax pool required</p>
              </div>
              <span className="font-mono text-sm font-bold text-red-600 bg-red-50 px-2.5 py-1.5 rounded border border-red-100">
                ${taxEstimations.totalTaxObligation.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
          </div>
        </div>

        {/* Right column compliance gauge */}
        <div className="lg:col-span-4 bg-slate-900 text-white rounded p-4 shadow-xs flex flex-col justify-between border border-slate-800">
          <div className="space-y-3">
            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider font-mono">IRS Filing Health Assessment</p>

            <div className="text-center py-4 space-y-1.5">
              <div className="relative inline-flex items-center justify-center">
                {/* SVG Radial Progress Circle */}
                <svg className="w-20 h-20">
                  <circle
                    className="text-slate-800"
                    strokeWidth="6"
                    stroke="currentColor"
                    fill="transparent"
                    r="32"
                    cx="40"
                    cy="40"
                  />
                  <circle
                    className="text-blue-500"
                    strokeWidth="6"
                    strokeDasharray={2 * Math.PI * 32}
                    strokeDashoffset={2 * Math.PI * 32 * (1 - complianceScore / 100)}
                    strokeLinecap="square"
                    stroke="currentColor"
                    fill="transparent"
                    r="32"
                    cx="40"
                    cy="40"
                  />
                </svg>
                <span className="absolute text-base font-bold text-white font-mono">{complianceScore}%</span>
              </div>
              <p className="text-[10px] text-slate-300 font-bold uppercase font-mono">Filing Compliance Index</p>
            </div>

            <p className="text-[10px] text-slate-400 leading-normal text-center uppercase font-mono">
              Your overall compliance score represents completed federal, state, and city tax checklist filings.
            </p>
          </div>

          <div className="border-t border-slate-800 pt-3 mt-4">
            <div className="flex items-center gap-1.5 text-[9px] uppercase font-mono">
              {complianceScore >= 80 ? (
                <>
                  <ShieldCheck className="text-emerald-400 w-4 h-4 flex-shrink-0" />
                  <p className="text-emerald-400 font-bold">Safe Standing status. Keep up standard reporting.</p>
                </>
              ) : (
                <>
                  <ShieldAlert className="text-amber-400 w-4 h-4 flex-shrink-0" />
                  <p className="text-amber-400 font-bold">Moderate Audit Risk. Complete items in progress.</p>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Tax Filings Checklist Section */}
      <div className="bg-white rounded border border-slate-200 p-4 shadow-xs">
        <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3 font-mono">
          Government Filings & Compliance Checklist
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* List panel */}
          <div className="space-y-1.5">
            {checklist.map((item) => {
              const isSelected = selectedChecklistItemId === item.id;
              return (
                <div
                  key={item.id}
                  onClick={() => setSelectedChecklistItemId(item.id)}
                  className={`flex items-center justify-between p-2 rounded border cursor-pointer transition-all font-mono text-[10px] ${
                    isSelected
                      ? 'border-blue-500 bg-blue-50/20 shadow-xs'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      setSelectedChecklistItemId(item.id);
                    }
                  }}
                  aria-label={`Tax list item: ${item.title}`}
                >
                  <div className="flex items-center gap-2">
                    <span className={`p-0.5 rounded ${
                      item.status === 'Completed' ? 'bg-emerald-100 text-emerald-800' :
                      item.status === 'In Progress' ? 'bg-amber-100 text-amber-800' :
                      'bg-slate-100 text-slate-600'
                    }`}>
                      {item.status === 'Completed' ? <CheckCircle className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                    </span>
                    <div>
                      <h4 className="text-[10px] font-bold text-slate-800 uppercase">{item.title}</h4>
                      <p className="text-[8px] text-slate-400 mt-0.5 uppercase">Due: {item.dueDate} • {item.category}</p>
                    </div>
                  </div>
                  <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded uppercase ${
                    item.status === 'Completed' ? 'bg-emerald-100 text-emerald-800' :
                    item.status === 'In Progress' ? 'bg-amber-100 text-amber-800' :
                    'bg-slate-100 text-slate-600'
                  }`}>
                    {item.status}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Details panel */}
          {activeChecklistItem ? (
            <div className="bg-slate-50 rounded p-3 border border-slate-200 space-y-3 relative font-mono text-[10px]">
              <div>
                <span className="text-[8px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 border border-blue-100 px-1.5 py-0.5 rounded">
                  {activeChecklistItem.category} Tax Compliance Detail
                </span>
                <h4 className="text-xs font-bold text-slate-900 mt-1.5 uppercase">{activeChecklistItem.title}</h4>
                <p className="text-[9px] text-slate-400 mt-1 flex items-center gap-1 uppercase">
                  <Calendar className="w-3.5 h-3.5" /> Deadlines: {activeChecklistItem.dueDate}
                </p>
              </div>

              <div className="text-[10px] text-slate-600 leading-normal bg-white p-2.5 rounded border border-slate-200 uppercase">
                {activeChecklistItem.description}
              </div>

              {/* Modify Checklist status dynamically */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                <label htmlFor="tax-status-select" className="text-[9px] font-bold text-slate-600 uppercase tracking-wider">
                  Update compliance Status:
                </label>
                <select
                  id="tax-status-select"
                  className="bg-white border border-slate-300 text-[10px] rounded px-1.5 py-1 outline-none focus:ring-1 focus:ring-blue-500 uppercase font-mono"
                  value={activeChecklistItem.status}
                  onChange={(e) => onUpdateChecklistStatus(activeChecklistItem.id, e.target.value as FilingStatus)}
                >
                  <option value="Pending">Pending</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
            </div>
          ) : (
            <div className="bg-slate-50 border border-slate-200 border-dashed rounded p-6 text-center text-slate-400 text-[10px] font-mono uppercase">
              Please choose a checklist item to view its tax compliance details.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
