/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  initialInvoices,
  initialExpenses,
  initialPayrollProfiles,
  initialTaxChecklist,
} from './data';
import { Invoice, InvoiceStatus, Expense, PayrollProfile, FilingStatus } from './types';

// Icons
import {
  Landmark,
  LayoutDashboard,
  FileText,
  Coins,
  BarChart,
  HelpCircle,
  Settings,
  Search,
  Plus,
  ArrowRight,
  Receipt,
  TrendingUp,
  AlertTriangle,
  FolderOpen,
  CalendarDays,
  Menu,
  X
} from 'lucide-react';

// Modular Component Imports
import InvoiceManager from './components/InvoiceManager';
import ExpenseLog from './components/ExpenseLog';
import CashFlowChart from './components/CashFlowChart';
import PayrollCalculator from './components/PayrollCalculator';
import TaxCenter from './components/TaxCenter';

export default function App() {
  // Master Interactive State Hooks
  const [invoices, setInvoices] = useState<Invoice[]>(initialInvoices);
  const [expenses, setExpenses] = useState<Expense[]>(initialExpenses);
  const [payrollProfiles, setPayrollProfiles] = useState<PayrollProfile[]>(initialPayrollProfiles);
  const [taxChecklist, setTaxChecklist] = useState(initialTaxChecklist);

  // Active Main Navigation Panel selector
  const [activePanel, setActivePanel] = useState<'Dashboard' | 'Invoices' | 'Expenses' | 'Payroll' | 'Tax Center'>('Dashboard');

  // Mobile sidebar visibility toggle state
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Quick Global Search bar state
  const [globalSearch, setGlobalSearch] = useState('');

  // Computations for June 2026 data binding (June actual totals fed directly to SVG performance projection chart)
  const currentMonthInvoicesTotal = useMemo(() => {
    return invoices
      .filter(inv => inv.status === 'Paid' && inv.issueDate.startsWith('2026-06'))
      .reduce((sum, inv) => sum + inv.items.reduce((s, item) => s + (item.quantity * item.rate), 0), 0);
  }, [invoices]);

  const currentMonthExpensesTotal = useMemo(() => {
    return expenses
      .filter(exp => exp.date.startsWith('2026-06'))
      .reduce((sum, exp) => sum + exp.amount, 0);
  }, [expenses]);


  /* =========================================================================
     CORE ACCONTING FUNCTION 1: INVOICE GENERATION & STATUS TRACKING
     -------------------------------------------------------------------------
     DESCRIPTION:
     Constructs and organizes custom invoices with line items, automatically
     calculating sub-totals, sales taxes, and flat discounts in real-time. Keep
     track of payment states ("Draft", "Sent", "Paid", "Overdue"). Includes
     an authentic Letter-sized print template block with standard invoice layouts.

     KEYBOARD ACCESSIBILITY:
     - Form fields and input boxes have distinct, focusable states with
       `focus:ring-2` styling.
     - Row management features (adding and removing work rows) are triggered
       by standard button events that are fully operable using the Space and Enter keys.
     - The overlay modal traps focus and is closable via the "Esc" key.
     ========================================================================= */
  const handleAddInvoice = (newInvoice: Invoice) => {
    setInvoices([newInvoice, ...invoices]);
  };

  const handleUpdateInvoiceStatus = (id: string, status: InvoiceStatus) => {
    setInvoices(invoices.map(inv => inv.id === id ? { ...inv, status } : inv));
  };

  const handleDeleteInvoice = (id: string) => {
    setInvoices(invoices.filter(inv => inv.id !== id));
  };


  /* =========================================================================
     CORE ACCOUNTING FUNCTION 2: CATEGORIZED EXPENSE & OVERHEAD TRACKER
     -------------------------------------------------------------------------
     DESCRIPTION:
     Tracks organization expenditures classified across legitimate tax categories
     (Marketing, Rent, Utilities, SaaS, Contractors, etc.). Incorporates a
     highly interactive drag-and-drop simulated receipt file upload zone that
     displays file names instantly and helps back up ledger entries for IRS compliance.

     KEYBOARD ACCESSIBILITY:
     - Receipt container is styled as `tabIndex={0}` and triggers file selection
       dialogs on keypress of 'Enter' or 'Space'.
     - Clean focus boundaries across the sector selector tabs.
     - Select dropdowns and currency input elements have explicitly matched text labels.
     ========================================================================= */
  const handleAddExpense = (newExpense: Expense) => {
    setExpenses([newExpense, ...expenses]);
  };

  const handleDeleteExpense = (id: string) => {
    setExpenses(expenses.filter(exp => exp.id !== id));
  };


  /* =========================================================================
     CORE ACCOUNTING FUNCTION 3: INTERACTIVE CASH FLOW projection SVG CHART
     -------------------------------------------------------------------------
     DESCRIPTION:
     Uses highly optimized custom SVG vector layers to render Monthly Cash Flow
     (Revenues, Expenditures, Net Margins) across the fiscal year. Integrated
     with a projection target multiplier slider (0% to 100%) that models business
     overheads scaling at a slower 40% index. June metrics sync in real-time
     from active Dashboard entries to ensure high-fidelity calculations.

     KEYBOARD ACCESSIBILITY:
     - The SVG graph features full focus capture, enabling users to explore months
       chronologically using the Left and Right arrow keys.
     - Highlighting a month node displays a tool-tip with financial details.
     - Projection slider is accessible via arrow keys for rapid adjusting.
     ========================================================================= */
  // Implementation embedded within `/src/components/CashFlowChart.tsx`


  /* =========================================================================
     CORE ACCOUNTING FUNCTION 4: PAYROLL AND CONTRACTOR WITHHOLDINGS CALCULATOR
     -------------------------------------------------------------------------
     DESCRIPTION:
     Emulates employee salaries and contractor fees. Solves two business scenarios:
     1. W2 Staff: Calculates gross pay (hours * rate + bonus), applies federal income tax
        brackets, and deducts 7.65% FICA social security before outputting Net Pay.
     2. 1099 Contractors: Calculates gross flat earnings with zero withholdings, but
        triggers a warning disclosure specifying estimated 15.3% Self-Employment liability.
     Clicking "Approve & Disburse" posts funds automatically to the expense tracker.

     KEYBOARD ACCESSIBILITY:
     - Clear navigation index within the staff roster listing.
     - Multi-option selectors use accessible, native dropdown components.
     - "Disburse" triggers standard confirmation prompts compatible with accessibility tools.
     ========================================================================= */
  const handleAddPayrollProfile = (newProfile: PayrollProfile) => {
    setPayrollProfiles([...payrollProfiles, newProfile]);
  };

  const handleDeletePayrollProfile = (id: string) => {
    setPayrollProfiles(payrollProfiles.filter(p => p.id !== id));
  };

  const handlePostDisbursedExpense = (disbursedExpense: Expense) => {
    // Post directly as a transaction into our general expenses list
    setExpenses([disbursedExpense, ...expenses]);
  };


  /* =========================================================================
     CORE ACCOUNTING FUNCTION 5: REAL-TIME TAX ESTIMATOR & COMPLIANCE CHECKLIST
     -------------------------------------------------------------------------
     DESCRIPTION:
     Performs dynamic, quarterly self-employment and corporate tax accounting.
     Aggregates actual incomes (only Invoices marked as "Paid") and deducts
     recorded operational expenses to compute Net Taxable profits. Features a
     State Tax Rate modifier slider (0% to 15%) and a Filing Checklist
     where users can modify statuses to calculate a Filing Compliance Score (0-100%).

     KEYBOARD ACCESSIBILITY:
     - Checklist container elements support standard keyboard selection.
     - Status selectors utilize accessible HTML select dropdown forms.
     - Interactive state tax slider has proper ARIA values.
     ========================================================================= */
  const handleUpdateChecklistStatus = (id: string, status: FilingStatus) => {
    setTaxChecklist(taxChecklist.map(item => item.id === id ? { ...item, status } : item));
  };


  // Quick summaries for visual Dashboard home cards
  const summaryOverdueTotal = useMemo(() => {
    return invoices
      .filter(i => i.status === 'Overdue')
      .reduce((sum, inv) => sum + inv.items.reduce((s, item) => s + (item.quantity * item.rate), 0), 0);
  }, [invoices]);

  const recentTransactions = useMemo(() => {
    return [...expenses].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4);
  }, [expenses]);

  return (
    <div className="flex h-screen w-full bg-slate-50 text-slate-800 overflow-hidden font-sans">
      {/* SideNavBar Component - Desktop Only */}
      <aside className="hidden md:flex flex-col h-screen w-56 bg-slate-900 text-white border-r border-slate-800 p-4 gap-3 flex-shrink-0 relative font-mono text-[11px]">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center shadow-md">
            <Landmark className="text-white w-4.5 h-4.5" />
          </div>
          <div>
            <h1 className="font-bold text-sm tracking-tight text-white leading-none uppercase">Fiscal Flow</h1>
            <p className="text-[8px] text-slate-400 font-bold tracking-wider uppercase mt-0.5">Professional Suite</p>
          </div>
        </div>

        {/* Create Quick Invoice shortcut button */}
        <button
          onClick={() => {
            setActivePanel('Invoices');
            setMobileMenuOpen(false);
          }}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-[10px] py-2 rounded uppercase tracking-wider mb-2 flex items-center justify-center gap-1.5 shadow-sm transition-all focus:outline-none focus:ring-1 focus:ring-blue-500"
          title="Jump to invoices panel and generate a draft"
        >
          <Plus className="w-3.5 h-3.5" />
          CREATE NEW INVOICE
        </button>

        {/* Side Panel Navigation list */}
        <nav className="flex-grow flex flex-col gap-1 overflow-y-auto custom-scrollbar">
          {(['Dashboard', 'Invoices', 'Expenses', 'Payroll', 'Tax Center'] as const).map((panel) => {
            const isActive = activePanel === panel;
            return (
              <button
                key={panel}
                onClick={() => {
                  setActivePanel(panel);
                  setMobileMenuOpen(false);
                }}
                className={`flex items-center gap-2.5 p-2 rounded text-left text-[11px] font-bold tracking-tight transition-all uppercase focus:outline-none focus:ring-1 focus:ring-blue-500 ${
                  isActive
                    ? 'bg-slate-800 text-white shadow-xs'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                {panel === 'Dashboard' && <LayoutDashboard className="w-4 h-4" />}
                {panel === 'Invoices' && <FileText className="w-4 h-4" />}
                {panel === 'Expenses' && <Receipt className="w-4 h-4" />}
                {panel === 'Payroll' && <Coins className="w-4 h-4" />}
                {panel === 'Tax Center' && <BarChart className="w-4 h-4" />}
                <span>{panel}</span>
              </button>
            );
          })}
        </nav>

        {/* Footer info brand inside sidebar */}
        <div className="mt-auto pt-3 border-t border-slate-800 space-y-2">
          <div className="flex items-center gap-1.5 text-[8px] text-slate-400 font-bold uppercase tracking-wider">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>SECURE SSL SANDBOX</span>
          </div>
          <p className="text-[8px] text-slate-500 leading-normal font-bold uppercase">
            © 2026 Fiscal Flow.
          </p>
        </div>
      </aside>

      {/* Main Content Outer Shell */}
      <main className="flex-grow flex flex-col overflow-y-auto overflow-x-hidden relative h-full">
        {/* Top Header Panel */}
        <header className="bg-white border-b border-slate-200 h-12 flex items-center justify-between px-4 md:px-6 flex-shrink-0 z-30 print:hidden">
          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden text-slate-600 hover:text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-500 p-1 rounded"
            aria-label="Toggle mobile menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          {/* Title bar display */}
          <div className="hidden sm:block">
            <h2 className="text-sm font-bold text-slate-900 uppercase font-mono tracking-wider">{activePanel}</h2>
            <p className="text-[8px] text-slate-400 font-bold uppercase tracking-wider">Accounting Ledger Suite</p>
          </div>

          {/* Quick Global search */}
          <div className="relative w-full max-w-xs md:max-w-md mx-4">
            <label htmlFor="global-search-input" className="sr-only">Search accounting files</label>
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 w-3.5 h-3.5" />
            <input
              id="global-search-input"
              type="text"
              placeholder="SEARCH GLOBAL RECORDS..."
              className="w-full pl-8 pr-4 py-1 border border-slate-300 bg-slate-50 rounded text-[10px] font-mono uppercase focus:outline-none focus:ring-1 focus:ring-blue-500 focus:bg-white"
              value={globalSearch}
              onChange={(e) => {
                setGlobalSearch(e.target.value);
              }}
            />
          </div>

          {/* Profile indicator */}
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-blue-600 text-white flex items-center justify-center font-mono font-bold text-[10px] uppercase shadow-sm">
              OP
            </div>
            <div className="hidden lg:block text-left text-[10px] leading-tight font-mono">
              <p className="font-bold text-slate-800 uppercase">OPERATOR</p>
              <p className="text-slate-400">STANDARD</p>
            </div>
          </div>
        </header>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs z-40 md:hidden transition-all">
            <div className="w-56 bg-slate-900 text-white h-full p-4 flex flex-col gap-3 font-mono text-[11px]">
              <div className="flex justify-between items-center mb-2">
                <span className="font-bold text-sm uppercase text-white tracking-wider">Fiscal Flow</span>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1 text-slate-400 hover:text-white focus:outline-none"
                  aria-label="Close menu"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <nav className="flex flex-col gap-1">
                {(['Dashboard', 'Invoices', 'Expenses', 'Payroll', 'Tax Center'] as const).map((panel) => {
                  const isActive = activePanel === panel;
                  return (
                    <button
                      key={panel}
                      onClick={() => {
                        setActivePanel(panel);
                        setMobileMenuOpen(false);
                      }}
                      className={`flex items-center gap-2.5 p-2 rounded text-left text-[11px] font-bold transition-all uppercase ${
                        isActive ? 'bg-slate-800 text-white' : 'text-slate-400 hover:bg-slate-800'
                      }`}
                    >
                      <span>{panel}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>
        )}

        {/* Dashboard Frame Inner Canvas */}
        <div className="flex-grow p-4 md:p-6 space-y-4">

          {/* VIEW PANEL 1: MAIN SUMMARY OVERVIEW */}
          {activePanel === 'Dashboard' && (
            <div className="space-y-4">
              {/* Canva Inspired Hero banner block */}
              <section className="bg-slate-900 text-white rounded p-4 text-left relative overflow-hidden shadow-xs border border-slate-800">
                <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500 opacity-10 blur-3xl rounded-full -mr-24 -mt-24"></div>
                <h3 className="text-white font-bold text-base uppercase tracking-wider text-white font-mono">
                  Corporate Accounts Overview
                </h3>
                <p className="text-[10px] text-slate-300 max-w-lg mb-3 leading-normal font-mono">
                  Access direct financial balances, ledger deductions, payroll allocations, and compliance filings instantly below.
                </p>

                {/* Search Shortcuts buttons */}
                <div className="flex flex-wrap gap-1.5 z-10 relative font-mono text-[10px]">
                  <button
                    onClick={() => setActivePanel('Invoices')}
                    className="flex items-center gap-1 px-2.5 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded font-bold uppercase transition-all"
                  >
                    <Plus className="w-3 h-3" /> NEW INVOICE
                  </button>
                  <button
                    onClick={() => setActivePanel('Expenses')}
                    className="flex items-center gap-1 px-2.5 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded font-bold uppercase transition-all"
                  >
                    <Plus className="w-3 h-3" /> LOG OVERHEAD
                  </button>
                  <button
                    onClick={() => setActivePanel('Payroll')}
                    className="flex items-center gap-1 px-2.5 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded font-bold uppercase transition-all"
                  >
                    <Coins className="w-3 h-3" /> RUN ROSTER
                  </button>
                  <button
                    onClick={() => setActivePanel('Tax Center')}
                    className="flex items-center gap-1 px-2.5 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded font-bold uppercase transition-all"
                  >
                    <BarChart className="w-3 h-3" /> CALC TAXES
                  </button>
                </div>
              </section>

              {/* Bento grid containing chart and quick actions summary card */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                {/* SVG Performance chart: CORE FUNCTION 3 */}
                <div className="lg:col-span-8">
                  <CashFlowChart
                    currentMonthInvoicesTotal={currentMonthInvoicesTotal}
                    currentMonthExpensesTotal={currentMonthExpensesTotal}
                  />
                </div>

                {/* Urgent Tasks Action Required sidebar */}
                <div className="lg:col-span-4 bg-white rounded border border-slate-200 p-4 shadow-xs space-y-3">
                  <div className="flex items-center gap-1.5 text-red-600 font-mono">
                    <AlertTriangle className="w-4 h-4" />
                    <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-950">Urgent Compliance Tasks</h4>
                  </div>

                  <div className="space-y-2 text-xs font-mono">
                    {summaryOverdueTotal > 0 && (
                      <div
                        onClick={() => setActivePanel('Invoices')}
                        className="flex items-start gap-2 p-2 rounded hover:bg-blue-50 border border-slate-100 cursor-pointer transition-colors"
                      >
                        <span className="px-1.5 py-0.5 bg-red-100 text-red-700 rounded font-bold text-[8px] uppercase">Overdue</span>
                        <div className="ml-1">
                          <p className="font-bold text-slate-800 uppercase text-[10px]">Overdue Receivables</p>
                          <p className="text-slate-400 text-[9px] mt-0.5 lowercase">outstanding: ${summaryOverdueTotal.toLocaleString('en-US')}</p>
                        </div>
                      </div>
                    )}

                    <div
                      onClick={() => setActivePanel('Payroll')}
                      className="flex items-start gap-2 p-2 rounded hover:bg-blue-50 border border-slate-100 cursor-pointer transition-colors"
                    >
                      <span className="px-1.5 py-0.5 bg-blue-100 text-blue-700 rounded font-bold text-[8px] uppercase">Roster</span>
                      <div className="ml-1">
                        <p className="font-bold text-slate-800 uppercase text-[10px]">Payroll Verification</p>
                        <p className="text-slate-400 text-[9px] mt-0.5 lowercase">approve employee salary slips</p>
                      </div>
                    </div>

                    <div
                      onClick={() => setActivePanel('Tax Center')}
                      className="flex items-start gap-2 p-2 rounded hover:bg-blue-50 border border-slate-100 cursor-pointer transition-colors"
                    >
                      <span className="px-1.5 py-0.5 bg-amber-100 text-amber-700 rounded font-bold text-[8px] uppercase">Filing</span>
                      <div className="ml-1">
                        <p className="font-bold text-slate-800 uppercase text-[10px]">Franchise Deadline</p>
                        <p className="text-slate-400 text-[9px] mt-0.5 lowercase">submit franchise state form</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Recent Activities operational ledger snippet */}
              <div className="bg-white rounded border border-slate-200 overflow-hidden shadow-xs">
                <div className="bg-slate-50 border-b border-slate-200 flex p-2.5 items-center justify-between flex-wrap gap-2">
                  <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-900 font-mono">Recent Corporate Expenses Ledger</h4>
                  <button
                    onClick={() => setActivePanel('Expenses')}
                    className="text-[10px] text-blue-600 hover:text-blue-700 font-bold flex items-center gap-0.5 uppercase font-mono"
                  >
                    View All Receipts <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-[11px] font-mono border-collapse select-none">
                    <thead>
                      <tr className="bg-slate-100 text-slate-500 font-bold border-b border-slate-200 uppercase">
                        <th className="p-2 font-bold">Expense Item description</th>
                        <th className="p-2 font-bold">Deduction category</th>
                        <th className="p-2 font-bold">Logged Date</th>
                        <th className="p-2 font-bold text-right">Debit Amount ($)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {recentTransactions.map((exp) => (
                        <tr key={exp.id} className="border-b border-slate-100 hover:bg-blue-50 cursor-pointer">
                          <td className="p-2 font-bold text-slate-800 uppercase">{exp.description}</td>
                          <td className="p-2">
                            <span className="inline-block bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded text-[9px] uppercase">
                              {exp.category}
                            </span>
                          </td>
                          <td className="p-2 text-slate-500">{exp.date}</td>
                          <td className="p-2 text-right font-bold text-red-600">-${exp.amount.toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* VIEW PANEL 2: CORE FUNCTION 1 */}
          {activePanel === 'Invoices' && (
            <InvoiceManager
              invoices={invoices}
              onAddInvoice={handleAddInvoice}
              onUpdateInvoiceStatus={handleUpdateInvoiceStatus}
              onDeleteInvoice={handleDeleteInvoice}
            />
          )}

          {/* VIEW PANEL 3: CORE FUNCTION 2 */}
          {activePanel === 'Expenses' && (
            <ExpenseLog
              expenses={expenses}
              onAddExpense={handleAddExpense}
              onDeleteExpense={handleDeleteExpense}
            />
          )}

          {/* VIEW PANEL 4: CORE FUNCTION 4 */}
          {activePanel === 'Payroll' && (
            <PayrollCalculator
              profiles={payrollProfiles}
              onAddProfile={handleAddPayrollProfile}
              onDeleteProfile={handleDeletePayrollProfile}
              onPostDisbursedExpense={handlePostDisbursedExpense}
            />
          )}

          {/* VIEW PANEL 5: CORE FUNCTION 5 */}
          {activePanel === 'Tax Center' && (
            <TaxCenter
              invoices={invoices}
              expenses={expenses}
              checklist={taxChecklist}
              onUpdateChecklistStatus={handleUpdateChecklistStatus}
            />
          )}

        </div>

        {/* Global Footer component */}
        <footer className="bg-white border-t border-slate-200 mt-auto py-2 px-4 text-center md:text-left flex flex-col md:flex-row justify-between items-center gap-2 text-[10px] text-slate-400 print:hidden flex-shrink-0 font-mono">
          <div>
            <span className="font-bold text-slate-700">FISCAL FLOW SYSTEMS</span>
            <p className="mt-0.5 text-[8px] text-slate-400">BUILT WITH MODERN REACT 19 AND TAILWIND CSS.</p>
          </div>
          <div className="flex gap-4">
            <span className="hover:underline cursor-pointer uppercase">Security SLA</span>
            <span className="hover:underline cursor-pointer uppercase">Filing Compliance</span>
            <span className="hover:underline cursor-pointer uppercase">Support Desk</span>
          </div>
        </footer>
      </main>
    </div>
  );
}
