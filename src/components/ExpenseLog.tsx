/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useRef } from 'react';
import { Expense, ExpenseCategory } from '../types';
import { Plus, Trash2, Folder, Calendar, DollarSign, CreditCard, Upload, X, Search, Check, FileText } from 'lucide-react';

interface ExpenseLogProps {
  expenses: Expense[];
  onAddExpense: (expense: Expense) => void;
  onDeleteExpense: (id: string) => void;
}

export default function ExpenseLog({ expenses, onAddExpense, onDeleteExpense }: ExpenseLogProps) {
  // Navigation & filter states
  const [activeCategory, setActiveCategory] = useState<ExpenseCategory | 'All'>('All');
  const [searchTerm, setSearchTerm] = useState('');

  // Form input states
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('Software & SaaS');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [paymentMethod, setPaymentMethod] = useState<'Credit Card' | 'Bank Transfer' | 'Cash' | 'PayPal'>('Credit Card');
  const [receiptName, setReceiptName] = useState<string | undefined>(undefined);

  // Drag and drop state
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Available categories list
  const categories: ExpenseCategory[] = [
    'Marketing',
    'Rent & Lease',
    'Travel & Meals',
    'Software & SaaS',
    'Utilities',
    'Payroll & Contractor',
    'Office Supplies',
    'Legal & Professional',
    'Miscellaneous'
  ];

  // Payment methods
  const paymentMethods = ['Credit Card', 'Bank Transfer', 'Cash', 'PayPal'] as const;

  // Real-time categorized totals aggregation
  const categoryTotals = useMemo(() => {
    const totals: Record<string, number> = {};
    expenses.forEach(e => {
      totals[e.category] = (totals[e.category] || 0) + e.amount;
    });
    return totals;
  }, [expenses]);

  const topCategoryStats = useMemo(() => {
    if (expenses.length === 0) return { name: 'None', amount: 0 };
    const entries = Object.entries(categoryTotals).map(([name, val]) => ({
      name,
      amount: Number(val) || 0
    }));
    entries.sort((a, b) => b.amount - a.amount);
    return entries[0] || { name: 'None', amount: 0 };
  }, [categoryTotals, expenses.length]);

  const grandTotalExpenses = useMemo(() => {
    return expenses.reduce((sum, e) => sum + e.amount, 0);
  }, [expenses]);

  // Handle Drag & Drop events
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      setReceiptName(file.name);
    }
  };

  // Handle Manual File Choice
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setReceiptName(e.target.files[0].name);
    }
  };

  // Submit expense item
  const handleAddExpenseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() || !amount) {
      alert('Please fill out descriptions and expense amounts.');
      return;
    }

    const amtNum = Number(amount);
    if (isNaN(amtNum) || amtNum <= 0) {
      alert('Please specify a positive expense amount.');
      return;
    }

    const newExpense: Expense = {
      id: `exp-${Date.now()}`,
      description: description.trim(),
      amount: amtNum,
      category,
      date,
      paymentMethod,
      receiptName
    };

    onAddExpense(newExpense);

    // Reset fields
    setDescription('');
    setAmount('');
    setReceiptName(undefined);
  };

  // Filtered Expense list
  const filteredExpenses = useMemo(() => {
    return expenses.filter(e => {
      const matchesSearch = e.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        e.category.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = activeCategory === 'All' || e.category === activeCategory;
      return matchesSearch && matchesCategory;
    });
  }, [expenses, searchTerm, activeCategory]);

  return (
    <div className="space-y-4">
      {/* Visual Aggregation Header Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Card 1: Total Overhead */}
        <div className="bg-white rounded border border-slate-200 p-3 shadow-xs">
          <p className="text-slate-500 text-[10px] font-bold uppercase tracking-wider mb-1 font-mono">Total Overhead Logs</p>
          <h4 className="text-lg font-mono font-bold text-slate-900 tracking-tight">${grandTotalExpenses.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h4>
          <div className="h-1 bg-red-500 w-full mt-2 rounded-full"></div>
        </div>

        {/* Card 2: Main Categories */}
        <div className="bg-white rounded border border-slate-200 p-3 shadow-xs">
          <p className="text-slate-500 text-[10px] font-bold uppercase tracking-wider mb-1 font-mono">Top Expense Sector</p>
          <h4 className="text-lg font-mono font-bold text-slate-900 tracking-tight">
            {topCategoryStats.name.toUpperCase()}
          </h4>
          <p className="text-[10px] text-slate-400 font-mono mt-1">
            Max Sector: ${topCategoryStats.amount.toLocaleString('en-US', { maximumFractionDigits: 0 })}
          </p>
          <div className="h-1 bg-amber-500 w-full mt-2 rounded-full"></div>
        </div>

        {/* Card 3: Receipt Count */}
        <div className="bg-white rounded border border-slate-200 p-3 shadow-xs">
          <p className="text-slate-500 text-[10px] font-bold uppercase tracking-wider mb-1 font-mono">Deduction Backups</p>
          <h4 className="text-lg font-mono font-bold text-slate-900 tracking-tight">
            {expenses.filter(e => e.receiptName).length} Receipts
          </h4>
          <p className="text-[10px] text-slate-400 font-mono mt-1">
            Backup Status: {expenses.length > 0
              ? ((expenses.filter(e => e.receiptName).length / expenses.length) * 100).toFixed(0)
              : '0'}% Auditable
          </p>
          <div className="h-1 bg-blue-500 w-full mt-2 rounded-full"></div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left Column: Log New Expense Form */}
        <form
          onSubmit={handleAddExpenseSubmit}
          className="lg:col-span-4 bg-white rounded border border-slate-200 p-4 shadow-xs space-y-3"
        >
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider pb-1.5 border-b border-slate-100 font-mono">
            Log Corporate Expenditure
          </h3>

          <div>
            <label htmlFor="exp-desc" className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-0.5 font-mono">
              Description <span className="text-rose-500">*</span>
            </label>
            <input
              id="exp-desc"
              type="text"
              required
              placeholder="E.G. AWS CLOUD HOSTING"
              className="w-full px-2 py-1.5 border border-slate-300 rounded text-xs font-mono uppercase focus:outline-none focus:ring-1 focus:ring-blue-500"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="exp-amount" className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-0.5 font-mono">
                Amount ($) <span className="text-rose-500">*</span>
              </label>
              <input
                id="exp-amount"
                type="number"
                step="0.01"
                min="0.01"
                required
                placeholder="0.00"
                className="w-full px-2 py-1.5 border border-slate-300 rounded text-xs font-mono focus:outline-none focus:ring-1 focus:ring-blue-500"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="exp-date" className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-0.5 font-mono">
                Date
              </label>
              <input
                id="exp-date"
                type="date"
                required
                className="w-full px-2 py-1.5 border border-slate-300 rounded text-xs font-mono focus:outline-none focus:ring-1 focus:ring-blue-500"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label htmlFor="exp-category" className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-0.5 font-mono">
              Tax Category
            </label>
            <select
              id="exp-category"
              className="w-full px-2 py-1.5 border border-slate-300 bg-white rounded text-xs font-mono uppercase focus:outline-none focus:ring-1 focus:ring-blue-500"
              value={category}
              onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat.toUpperCase()}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="exp-payment" className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-0.5 font-mono">
              Payment Source
            </label>
            <select
              id="exp-payment"
              className="w-full px-2 py-1.5 border border-slate-300 bg-white rounded text-xs font-mono uppercase focus:outline-none focus:ring-1 focus:ring-blue-500"
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value as any)}
            >
              {paymentMethods.map(m => (
                <option key={m} value={m}>{m.toUpperCase()}</option>
              ))}
            </select>
          </div>

          {/* Receipt Drag & Drop Zone */}
          <div>
            <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-0.5 font-mono">
              Attach Receipt File (Audit)
            </span>

            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`border border-dashed rounded p-3 text-center cursor-pointer transition-colors ${
                isDragging
                  ? 'border-blue-500 bg-blue-50/50'
                  : receiptName
                  ? 'border-green-400 bg-green-50/20'
                  : 'border-slate-300 bg-slate-50 hover:border-slate-400'
              }`}
              onClick={() => fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  fileInputRef.current?.click();
                }
              }}
              aria-label="Upload expense receipt file"
            >
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                accept="image/*,application/pdf"
                onChange={handleFileChange}
              />

              {receiptName ? (
                <div className="flex flex-col items-center gap-1">
                  <Check className="w-5 h-5 text-green-600" />
                  <p className="text-[10px] font-mono font-bold text-slate-800 break-all uppercase">{receiptName}</p>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setReceiptName(undefined);
                    }}
                    className="text-[9px] text-red-600 hover:underline flex items-center justify-center gap-1 mt-1 font-bold uppercase font-mono"
                  >
                    <X className="w-3 h-3" /> Remove File
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-1">
                  <Upload className="w-4 h-4 text-slate-400 mb-1" />
                  <p className="text-[10px] font-bold font-mono text-slate-700 uppercase">DRAG & DROP RECEIPT</p>
                  <p className="text-[8px] font-mono text-slate-400 uppercase">OR CLICK TO BROWSE (PDF, PNG)</p>
                </div>
              )}
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-[11px] py-2 rounded uppercase font-mono tracking-wider shadow-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            Log Transaction
          </button>
        </form>

        {/* Right Column: Expenditures Ledger and Category Filters */}
        <div className="lg:col-span-8 space-y-3">
          {/* Quick Categories filter buttons */}
          <div className="flex gap-1 overflow-x-auto pb-1.5 scrollbar-none" role="tablist" aria-label="Expense sector filtering">
            <button
              onClick={() => setActiveCategory('All')}
              role="tab"
              aria-selected={activeCategory === 'All'}
              className={`px-2.5 py-1 text-[10px] font-bold font-mono rounded transition-colors whitespace-nowrap focus:outline-none focus:ring-1 focus:ring-blue-500 ${
                activeCategory === 'All'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-300'
              }`}
            >
              ALL SECTORS
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                role="tab"
                aria-selected={activeCategory === cat}
                className={`px-2.5 py-1 text-[10px] font-bold font-mono rounded transition-colors whitespace-nowrap focus:outline-none focus:ring-1 focus:ring-blue-500 ${
                  activeCategory === cat
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-300'
                }`}
              >
                {cat.toUpperCase()}
              </button>
            ))}
          </div>

          {/* Search bar inside ledger list */}
          <div className="bg-white rounded border border-slate-200 overflow-hidden shadow-xs flex flex-col">
            <div className="bg-slate-50 border-b border-slate-200 flex p-2 items-center justify-between flex-wrap gap-2">
              <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-900 font-mono">Operational Expenditure Logs</h4>
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 w-3.5 h-3.5" />
                <input
                  type="text"
                  placeholder="SEARCH TRANSACTIONS..."
                  className="w-full pl-7 pr-3 py-1 border border-slate-300 rounded text-[10px] font-mono uppercase focus:outline-none focus:ring-1 focus:ring-blue-500"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-[11px] font-mono border-collapse select-none">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-200 text-slate-500 uppercase">
                    <th className="p-2 font-bold">Expense Item details</th>
                    <th className="p-2 font-bold">Sector Category</th>
                    <th className="p-2 font-bold">Date</th>
                    <th className="p-2 font-bold">Source</th>
                    <th className="p-2 font-bold text-right">Amount ($)</th>
                    <th className="p-2 font-bold text-center">Receipt</th>
                    <th className="p-2 font-bold text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredExpenses.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-slate-400 font-mono">
                        NO TRANSACTIONS LOGGED FOR SELECTED SECTOR.
                      </td>
                    </tr>
                  ) : (
                    filteredExpenses.map((exp) => (
                      <tr key={exp.id} className="border-b border-slate-100 hover:bg-blue-50 cursor-pointer">
                        <td className="p-2 font-bold text-slate-800 uppercase">{exp.description}</td>
                        <td className="p-2">
                          <span className="inline-block bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded text-[9px] uppercase">
                            {exp.category}
                          </span>
                        </td>
                        <td className="p-2 text-slate-500">{exp.date}</td>
                        <td className="p-2 uppercase text-slate-600">{exp.paymentMethod}</td>
                        <td className="p-2 text-right font-bold text-red-600">
                          -${exp.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </td>
                        <td className="p-2 text-center">
                          {exp.receiptName ? (
                            <span
                              className="inline-flex items-center gap-0.5 text-green-700 font-bold bg-green-100 px-1.5 py-0.5 rounded text-[9px] hover:bg-green-200 cursor-pointer"
                              title={`Download/view receipt: ${exp.receiptName}`}
                            >
                              FILE
                            </span>
                          ) : (
                            <span className="text-slate-300">-</span>
                          )}
                        </td>
                        <td className="p-2 text-center">
                          <button
                            onClick={() => onDeleteExpense(exp.id)}
                            className="p-1 text-slate-400 hover:text-rose-600 rounded transition-colors focus:outline-none focus:ring-1 focus:ring-rose-500"
                            aria-label={`Delete expenditure ${exp.description}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
