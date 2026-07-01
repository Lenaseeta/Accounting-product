/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { PayrollProfile, Expense } from '../types';
import { Plus, Trash2, DollarSign, Users, Briefcase, FileCheck, Landmark, ShieldCheck, RefreshCw } from 'lucide-react';

interface PayrollCalculatorProps {
  profiles: PayrollProfile[];
  onAddProfile: (profile: PayrollProfile) => void;
  onDeleteProfile: (id: string) => void;
  onPostDisbursedExpense: (expense: Expense) => void;
}

export default function PayrollCalculator({
  profiles,
  onAddProfile,
  onDeleteProfile,
  onPostDisbursedExpense,
}: PayrollCalculatorProps) {
  // Creator form state
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [type, setType] = useState<'W2' | '1099'>('W2');
  const [hourlyRate, setHourlyRate] = useState('75');
  const [hoursWorked, setHoursWorked] = useState('40');
  const [bonus, setBonus] = useState('0');

  // Interactive selected profile for salary slip visualization
  const [selectedProfileId, setSelectedProfileId] = useState<string | null>(profiles[0]?.id || null);

  // Success indicator for disbursed payments
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Add roster profile
  const handleAddProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !role.trim()) {
      alert('Please fill out Name and Role details.');
      return;
    }

    const newProfile: PayrollProfile = {
      id: `pay-${Date.now()}`,
      name: name.trim(),
      role: role.trim(),
      type,
      hourlyRate: Number(hourlyRate) || 0,
      hoursWorked: Number(hoursWorked) || 0,
      bonus: Number(bonus) || 0,
    };

    onAddProfile(newProfile);
    setSelectedProfileId(newProfile.id);

    // Reset fields
    setName('');
    setRole('');
    setBonus('0');
  };

  // Find currently active visual profile
  const activeProfile = useMemo(() => {
    return profiles.find(p => p.id === selectedProfileId) || profiles[0] || null;
  }, [profiles, selectedProfileId]);

  // Calculations for active slip
  const payCalculations = useMemo(() => {
    if (!activeProfile) return null;

    const grossWages = (activeProfile.hoursWorked * activeProfile.hourlyRate) + activeProfile.bonus;

    let federalIncomeTax = 0;
    let ficaTax = 0; // Social Security + Medicare (7.65% for W2)
    let netPay = grossWages;

    if (activeProfile.type === 'W2') {
      // Simple progressive marginal tax bracket emulation for W2
      if (grossWages > 4000) {
        federalIncomeTax = grossWages * 0.22;
      } else if (grossWages > 2000) {
        federalIncomeTax = grossWages * 0.15;
      } else {
        federalIncomeTax = grossWages * 0.10;
      }
      ficaTax = grossWages * 0.0765;
      netPay = grossWages - federalIncomeTax - ficaTax;
    } else {
      // 1099 has no automatic withholdings, but has 15.3% Self Employment advisory tax
      ficaTax = grossWages * 0.153; // Advisory self-employment liability
    }

    return {
      grossWages,
      federalIncomeTax,
      ficaTax,
      netPay,
    };
  }, [activeProfile]);

  // Disburse payment to Expenses Ledger
  const handleDisbursePayment = () => {
    if (!activeProfile || !payCalculations) return;

    const confirmPayment = window.confirm(
      `Confirm disbursements of $${payCalculations.grossWages.toFixed(2)} to ${activeProfile.name}? This will log an automatic transaction in your operational expenses.`
    );

    if (!confirmPayment) return;

    const newExpense: Expense = {
      id: `exp-payroll-${Date.now()}`,
      description: `Payroll/Fee Disbursement - ${activeProfile.name} (${activeProfile.role})`,
      amount: payCalculations.grossWages,
      category: 'Payroll & Contractor',
      date: new Date().toISOString().split('T')[0],
      paymentMethod: 'Bank Transfer',
    };

    onPostDisbursedExpense(newExpense);

    setSuccessMessage(`Payment slip disbursed successfully! Registered $${payCalculations.grossWages.toFixed(2)} as a corporate expense.`);
    setTimeout(() => setSuccessMessage(null), 6000);
  };

  return (
    <div className="space-y-4">
      {/* Dynamic Success Toast */}
      {successMessage && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-2.5 rounded flex items-center gap-2 shadow-xs font-mono text-[10px]" role="alert">
          <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <p className="font-bold uppercase">{successMessage}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left Hand: Roster Listing and Add Creator Form */}
        <div className="lg:col-span-7 space-y-4">
          {/* Add member form */}
          <form
            onSubmit={handleAddProfileSubmit}
            className="bg-white rounded border border-slate-200 p-4 shadow-xs space-y-3"
          >
            <h3 className="text-[10px] font-bold text-slate-900 uppercase tracking-wider pb-2 border-b border-slate-100 font-mono">
              Add Staff Member / Contractor
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label htmlFor="staff-name" className="block text-[9px] font-bold text-slate-600 uppercase tracking-wider mb-1 font-mono">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  id="staff-name"
                  type="text"
                  required
                  placeholder="E.G. LIAM THOMPSON"
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs focus:ring-1 focus:ring-blue-500/30 focus:border-blue-500 outline-none font-mono uppercase placeholder:text-slate-300"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="staff-role" className="block text-[9px] font-bold text-slate-600 uppercase tracking-wider mb-1 font-mono">
                  Job Role / Title <span className="text-red-500">*</span>
                </label>
                <input
                  id="staff-role"
                  type="text"
                  required
                  placeholder="E.G. SENIOR BACKEND DEV"
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs focus:ring-1 focus:ring-blue-500/30 focus:border-blue-500 outline-none font-mono uppercase placeholder:text-slate-300"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
              <div>
                <label htmlFor="staff-type" className="block text-[9px] font-bold text-slate-600 uppercase tracking-wider mb-1 font-mono">
                  Tax Profile
                </label>
                <select
                  id="staff-type"
                  className="w-full px-2.5 py-1.5 border border-slate-300 bg-white rounded text-xs focus:ring-1 focus:ring-blue-500/30 outline-none font-mono uppercase"
                  value={type}
                  onChange={(e) => setType(e.target.value as any)}
                >
                  <option value="W2">W2 Staff</option>
                  <option value="1099">1099 Cont.</option>
                </select>
              </div>

              <div>
                <label htmlFor="staff-rate" className="block text-[9px] font-bold text-slate-600 uppercase tracking-wider mb-1 font-mono">
                  Hourly Rate ($)
                </label>
                <input
                  id="staff-rate"
                  type="number"
                  min="0"
                  required
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs focus:ring-1 focus:ring-blue-500/30 outline-none font-mono"
                  value={hourlyRate}
                  onChange={(e) => setHourlyRate(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="staff-hours" className="block text-[9px] font-bold text-slate-600 uppercase tracking-wider mb-1 font-mono">
                  Hours Worked
                </label>
                <input
                  id="staff-hours"
                  type="number"
                  min="0"
                  required
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs focus:ring-1 focus:ring-blue-500/30 outline-none font-mono"
                  value={hoursWorked}
                  onChange={(e) => setHoursWorked(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="staff-bonus" className="block text-[9px] font-bold text-slate-600 uppercase tracking-wider mb-1 font-mono">
                  Flat Bonus ($)
                </label>
                <input
                  id="staff-bonus"
                  type="number"
                  min="0"
                  required
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs focus:ring-1 focus:ring-blue-500/30 outline-none font-mono"
                  value={bonus}
                  onChange={(e) => setBonus(e.target.value)}
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-slate-900 hover:bg-slate-950 text-white font-bold text-[10px] py-2 rounded shadow-xs tracking-wider uppercase transition-all focus:ring-1 focus:ring-slate-800 font-mono"
            >
              Add to Payroll Roster
            </button>
          </form>

          {/* Roster list table */}
          <div className="bg-white rounded border border-slate-200 overflow-hidden shadow-xs">
            <div className="bg-slate-50 border-b border-slate-200 flex p-2.5 items-center justify-between">
              <h4 className="text-[10px] font-bold text-slate-900 uppercase tracking-wider font-mono">Company Active Payroll Roster</h4>
              <span className="text-[9px] text-slate-500 font-bold bg-slate-200 px-1.5 py-0.5 rounded font-mono uppercase">
                {profiles.length} Active Profiles
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-[11px] font-mono border-collapse select-none">
                <thead>
                  <tr className="bg-slate-100 text-slate-500 font-bold border-b border-slate-200 uppercase">
                    <th className="p-2 font-bold">Full Name / Role</th>
                    <th className="p-2 font-bold">Tax Class</th>
                    <th className="p-2 font-bold text-center">Hourly / Hours</th>
                    <th className="p-2 font-bold text-right">Flat Bonus</th>
                    <th className="p-2 font-bold text-right">Total Wages ($)</th>
                    <th className="p-2 font-bold text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {profiles.map((p) => {
                    const gross = (p.hoursWorked * p.hourlyRate) + p.bonus;
                    const isSelected = selectedProfileId === p.id;

                    return (
                      <tr
                        key={p.id}
                        onClick={() => setSelectedProfileId(p.id)}
                        className={`cursor-pointer border-b border-slate-100 transition-colors ${
                          isSelected ? 'bg-blue-50/50' : 'hover:bg-blue-50/20'
                        }`}
                      >
                        <td className="p-2">
                          <button
                            type="button"
                            className="font-bold text-slate-800 text-left outline-none hover:underline focus-visible:ring-1 focus-visible:ring-blue-500 p-0.5 rounded uppercase"
                          >
                            {p.name}
                          </button>
                          <p className="text-[9px] text-slate-400 font-semibold mt-0.5 uppercase">{p.role}</p>
                        </td>
                        <td className="p-2">
                          <span className={`inline-block px-1.5 py-0.5 rounded font-bold text-[9px] ${
                            p.type === 'W2' ? 'bg-blue-100 text-blue-800' : 'bg-amber-100 text-amber-800'
                          }`}>
                            {p.type}
                          </span>
                        </td>
                        <td className="p-2 text-center text-slate-600 font-medium">
                          ${p.hourlyRate} / {p.hoursWorked}h
                        </td>
                        <td className="p-2 text-right text-slate-600">${p.bonus.toFixed(0)}</td>
                        <td className="p-2 text-right font-bold text-slate-900">
                          ${gross.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </td>
                        <td className="p-2 text-center" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={() => onDeleteProfile(p.id)}
                            className="p-1 text-slate-400 hover:text-red-600 rounded transition-colors focus:ring-1 focus:ring-red-500"
                            aria-label={`Remove staff profile ${p.name}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Hand: Detailed Salary Stub Calculator Visualization */}
        <div className="lg:col-span-5">
          {activeProfile && payCalculations ? (
            <div className="bg-white rounded border border-slate-200 p-4 shadow-xs space-y-4 relative overflow-hidden">
              {/* Decorative Watermark background symbol */}
              <div className="absolute right-1 top-1 text-slate-100 pointer-events-none">
                <Landmark className="w-20 h-20 opacity-15" />
              </div>

              {/* Stub Header Branding */}
              <div className="border-b border-slate-200 pb-3 text-center">
                <span className="text-[9px] font-bold uppercase tracking-wider text-blue-600 font-mono">Earnings Disbursement Statement</span>
                <h4 className="text-base font-bold text-slate-900 mt-1 uppercase font-mono">{activeProfile.name}</h4>
                <p className="text-[10px] text-slate-500 font-mono uppercase">{activeProfile.role} • {activeProfile.type} Profile</p>
              </div>

              {/* Statement details split */}
              <div className="space-y-3 text-[10px] font-mono">
                <div className="flex justify-between border-b border-dashed border-slate-200 pb-1.5 uppercase">
                  <span className="text-slate-500">Regular Rate hours:</span>
                  <span className="text-slate-800 font-bold">{activeProfile.hoursWorked} hrs @ ${activeProfile.hourlyRate}/hr</span>
                </div>

                <div className="flex justify-between border-b border-dashed border-slate-200 pb-1.5 uppercase">
                  <span className="text-slate-500">Discretionary Bonus:</span>
                  <span className="text-slate-800 font-bold">${activeProfile.bonus.toFixed(2)}</span>
                </div>

                <div className="flex justify-between items-center bg-slate-100 p-2 rounded border border-slate-200">
                  <span className="text-slate-800 font-bold uppercase tracking-wider text-[9px]">Gross Statement Wages:</span>
                  <span className="text-xs font-black text-slate-950">${payCalculations.grossWages.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                </div>

                {/* Tax withholdings split based on W2 status */}
                {activeProfile.type === 'W2' ? (
                  <div className="space-y-1.5 border-t border-slate-200 pt-3 uppercase">
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">Employee Tax Deductions</p>
                    <div className="flex justify-between text-slate-500">
                      <span>Federal Income Withholding:</span>
                      <span className="text-red-600 font-bold">-${payCalculations.federalIncomeTax.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                    </div>
                    <div className="flex justify-between text-slate-500">
                      <span>Employee FICA Withholding (7.65%):</span>
                      <span className="text-red-600 font-bold">-${payCalculations.ficaTax.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                    </div>
                  </div>
                ) : (
                  <div className="bg-amber-50 rounded p-2.5 border border-amber-200 space-y-1 text-amber-800">
                    <p className="text-[9px] font-bold uppercase tracking-wide flex items-center gap-1">
                      ⚠️ Self-Employment Tax Liability
                    </p>
                    <p className="text-[10px] leading-relaxed uppercase">
                      Wages disbursed to 1099 contractors are pre-tax. They will trigger self-employment tax obligations of <strong>15.3% (${payCalculations.ficaTax.toLocaleString('en-US', { maximumFractionDigits: 2 })})</strong>.
                    </p>
                  </div>
                )}

                {/* Final calculation net pay */}
                <div className="border-t border-slate-300 pt-3 flex justify-between items-center text-xs uppercase">
                  <span className="font-bold text-slate-900 tracking-wider">Net Take-Home Pay:</span>
                  <span className="font-black text-emerald-700">
                    ${payCalculations.netPay.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              {/* Action runner buttons */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleDisbursePayment}
                  className="w-full flex items-center justify-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-[10px] py-2 rounded shadow-xs uppercase tracking-wider transition-all focus:ring-1 focus:ring-blue-500 font-mono"
                >
                  <FileCheck className="w-4 h-4" />
                  Approve & Disburse Funds
                </button>
                <p className="text-[8px] text-slate-400 text-center uppercase mt-1.5 font-mono">
                  This action writes directly into the main transaction ledger.
                </p>
              </div>
            </div>
          ) : (
            <div className="bg-slate-50 border border-slate-200 border-dashed rounded p-8 text-center text-slate-400 text-[11px] font-mono uppercase">
              Please create a staff profile to view detailed payment slip calculations.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
