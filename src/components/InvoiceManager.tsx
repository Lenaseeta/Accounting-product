/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Invoice, InvoiceItem, InvoiceStatus } from '../types';
import { Plus, Trash2, CheckCircle2, AlertTriangle, Send, FileText, X, ArrowLeft, Search, Check, Edit2, ShieldAlert } from 'lucide-react';

interface InvoiceManagerProps {
  invoices: Invoice[];
  onAddInvoice: (invoice: Invoice) => void;
  onUpdateInvoiceStatus: (id: string, status: InvoiceStatus) => void;
  onDeleteInvoice: (id: string) => void;
}

export default function InvoiceManager({
  invoices,
  onAddInvoice,
  onUpdateInvoiceStatus,
  onDeleteInvoice,
}: InvoiceManagerProps) {
  // Navigation and active item states
  const [activeTab, setActiveTab] = useState<InvoiceStatus | 'All'>('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  // New Invoice Form State
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [issueDate, setIssueDate] = useState(new Date().toISOString().split('T')[0]);
  const [dueDate, setDueDate] = useState(() => {
    const future = new Date();
    future.setDate(future.getDate() + 30);
    return future.toISOString().split('T')[0];
  });
  const [notes, setNotes] = useState('');
  const [taxRate, setTaxRate] = useState(8.5);
  const [discount, setDiscount] = useState(0);
  const [items, setItems] = useState<InvoiceItem[]>([
    { id: '1', description: 'Consulting Services', quantity: 8, rate: 125 }
  ]);

  // Focus reference for modal trap
  const modalRef = useRef<HTMLDivElement>(null);
  const createFormRef = useRef<HTMLDivElement>(null);

  // Handle Escape key to close details or forms
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (selectedInvoice) setSelectedInvoice(null);
        if (isCreating) setIsCreating(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedInvoice, isCreating]);

  // Form computations
  const currentSubtotal = useMemo(() => {
    return items.reduce((sum, item) => sum + (item.quantity * item.rate), 0);
  }, [items]);

  const currentTotal = useMemo(() => {
    const sub = currentSubtotal;
    const tax = sub * (taxRate / 100);
    const tot = sub + tax - discount;
    return tot < 0 ? 0 : tot;
  }, [currentSubtotal, taxRate, discount]);

  // Invoice calculations for existing ones
  const calculateInvoiceSubtotal = (invoice: Invoice) => {
    return invoice.items.reduce((sum, item) => sum + (item.quantity * item.rate), 0);
  };

  const calculateInvoiceTotal = (invoice: Invoice) => {
    const sub = calculateInvoiceSubtotal(invoice);
    const tax = sub * (invoice.taxRate / 100);
    const tot = sub + tax - invoice.discount;
    return tot < 0 ? 0 : tot;
  };

  // Add Item to Creator
  const addItemRow = () => {
    setItems([
      ...items,
      { id: Date.now().toString(), description: '', quantity: 1, rate: 0 }
    ]);
  };

  // Remove Item from Creator
  const removeItemRow = (id: string) => {
    if (items.length > 1) {
      setItems(items.filter(item => item.id !== id));
    }
  };

  // Update Item in Creator
  const updateItemField = (id: string, field: keyof InvoiceItem, value: string | number) => {
    setItems(items.map(item => {
      if (item.id === id) {
        if (field === 'quantity') {
          return { ...item, quantity: Number(value) };
        }
        if (field === 'rate') {
          return { ...item, rate: Number(value) };
        }
        return { ...item, [field]: value };
      }
      return item;
    }));
  };

  // Handle Submit Form
  const handleSubmitInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim()) {
      alert('Please enter a Client Name.');
      return;
    }
    const emptyItems = items.some(i => !i.description.trim() || i.rate <= 0);
    if (emptyItems) {
      alert('Please fill out descriptions and rates above $0 for all line items.');
      return;
    }

    const newInvoice: Invoice = {
      id: `inv-${Date.now()}`,
      invoiceNumber: `INV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      clientName,
      clientEmail,
      issueDate,
      dueDate,
      items,
      taxRate,
      discount,
      status: 'Draft',
      notes
    };

    onAddInvoice(newInvoice);
    setIsCreating(false);

    // Reset Form
    setClientName('');
    setClientEmail('');
    setNotes('');
    setTaxRate(8.5);
    setDiscount(0);
    setItems([{ id: '1', description: 'Consulting Services', quantity: 8, rate: 125 }]);
  };

  // Filtered list of invoices
  const filteredInvoices = useMemo(() => {
    return invoices.filter(inv => {
      const matchesSearch = inv.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        inv.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (inv.clientEmail && inv.clientEmail.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesTab = activeTab === 'All' || inv.status === activeTab;
      return matchesSearch && matchesTab;
    });
  }, [invoices, searchTerm, activeTab]);

  return (
    <div className="space-y-4">
      {/* Search and Action Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white p-2.5 rounded border border-slate-200 shadow-xs">
        <div className="relative flex-1 max-w-md">
          <label htmlFor="invoice-search" className="sr-only">Search invoices by client name or number</label>
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
          <input
            id="invoice-search"
            type="text"
            placeholder="SEARCH INVOICE, CLIENT OR EMAIL..."
            className="w-full pl-8 pr-3 py-1.5 border border-slate-300 rounded text-[11px] font-mono uppercase focus:outline-none focus:ring-1 focus:ring-blue-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsCreating(true)}
            className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-[10px] px-3 py-1.5 rounded uppercase font-mono tracking-wider shadow-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
            id="btn-create-invoice"
            aria-label="Create new invoice"
          >
            <Plus className="w-4 h-4" />
            NEW INVOICE
          </button>
        </div>
      </div>

      {/* Tabs list with role="tablist" for keyboard accessibility */}
      <div className="flex border-b border-slate-200 gap-1 overflow-x-auto pb-px" role="tablist" aria-label="Invoice filter tabs">
        {(['All', 'Paid', 'Sent', 'Overdue', 'Draft'] as const).map((tab) => {
          const count = tab === 'All' ? invoices.length : invoices.filter(i => i.status === tab).length;
          const isActive = activeTab === tab;

          return (
            <button
              key={tab}
              role="tab"
              aria-selected={isActive}
              aria-controls="invoice-panel"
              id={`tab-${tab}`}
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-2 text-[10px] font-bold font-mono border-b-2 whitespace-nowrap transition-all focus:outline-none focus:ring-1 focus:ring-blue-500 rounded-t ${
                isActive
                  ? 'border-blue-600 text-blue-700 bg-blue-50/20'
                  : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'
              }`}
            >
              {tab.toUpperCase()}
              <span className={`ml-1.5 text-[9px] px-1.5 py-0.5 rounded font-mono ${
                isActive ? 'bg-blue-100 text-blue-800 font-bold' : 'bg-slate-100 text-slate-600'
              }`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Invoice List Panel */}
      <div id="invoice-panel" role="tabpanel" aria-labelledby={`tab-${activeTab}`} className="bg-white rounded border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[11px] font-mono border-collapse select-none">
            <thead>
              <tr className="bg-slate-100 text-slate-500 font-bold border-b border-slate-200 uppercase">
                <th className="p-2">Invoice #</th>
                <th className="p-2">Client details</th>
                <th className="p-2">Issue Date</th>
                <th className="p-2">Due Date</th>
                <th className="p-2 text-right">Amount ($)</th>
                <th className="p-2">Status</th>
                <th className="p-2 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredInvoices.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-12 text-center text-slate-400 font-mono">
                    <FileText className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                    NO INVOICES FOUND. CLICK "NEW INVOICE" TO BEGIN.
                  </td>
                </tr>
              ) : (
                filteredInvoices.map((inv) => {
                  const subtotal = calculateInvoiceSubtotal(inv);
                  const total = calculateInvoiceTotal(inv);

                  return (
                    <tr
                      key={inv.id}
                      className="group hover:bg-blue-50 transition-colors text-[11px] border-b border-slate-100"
                    >
                      <td className="p-2 font-mono font-bold text-blue-600">
                        <button
                          onClick={() => setSelectedInvoice(inv)}
                          className="hover:underline text-left focus:outline-none focus:ring-1 focus:ring-blue-500 rounded font-bold font-mono"
                          title="View entire printable invoice details"
                        >
                          {inv.invoiceNumber}
                        </button>
                      </td>
                      <td className="p-2">
                        <div>
                          <p className="font-bold text-slate-800 uppercase">{inv.clientName}</p>
                          <p className="text-[10px] text-slate-400 lowercase font-mono">{inv.clientEmail || 'no email'}</p>
                        </div>
                      </td>
                      <td className="p-2 text-slate-500">{inv.issueDate}</td>
                      <td className="p-2 text-slate-500">{inv.dueDate}</td>
                      <td className="p-2 text-right font-bold text-slate-900 font-mono">${total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                      <td className="p-2">
                        <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold font-mono uppercase ${
                          inv.status === 'Paid' ? 'bg-green-100 text-green-800 border border-green-200' :
                          inv.status === 'Sent' ? 'bg-blue-100 text-blue-800 border border-blue-200' :
                          inv.status === 'Overdue' ? 'bg-red-100 text-red-800 border border-red-200' :
                          'bg-amber-100 text-amber-800 border border-amber-200'
                        }`}>
                          {inv.status}
                        </span>
                      </td>
                      <td className="p-2">
                        <div className="flex items-center justify-center gap-2">
                          <label htmlFor={`status-select-${inv.id}`} className="sr-only">Change invoice status</label>
                          <select
                            id={`status-select-${inv.id}`}
                            className="bg-white border border-slate-300 text-[10px] rounded p-0.5 text-slate-600 font-mono uppercase focus:ring-1 focus:ring-blue-500 outline-none"
                            value={inv.status}
                            onChange={(e) => onUpdateInvoiceStatus(inv.id, e.target.value as InvoiceStatus)}
                          >
                            <option value="Draft">DRAFT</option>
                            <option value="Sent">SENT</option>
                            <option value="Paid">PAID</option>
                            <option value="Overdue">OVERDUE</option>
                          </select>

                          <button
                            onClick={() => setSelectedInvoice(inv)}
                            className="p-1 text-slate-400 hover:text-blue-600 rounded focus:ring-1 focus:ring-blue-500 outline-none"
                            title="View Invoice Sheet"
                            aria-label={`View details of invoice ${inv.invoiceNumber}`}
                          >
                            <FileText className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => onDeleteInvoice(inv.id)}
                            className="p-1 text-slate-400 hover:text-red-600 rounded focus:ring-1 focus:ring-red-500 outline-none"
                            title="Delete Invoice"
                            aria-label={`Delete invoice ${inv.invoiceNumber}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL 1: Create Invoice Panel */}
      {isCreating && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex justify-center items-start overflow-y-auto p-4 z-50">
          <div
            ref={createFormRef}
            className="bg-white rounded border border-slate-300 max-w-3xl w-full my-8 p-5 shadow-xl relative"
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-invoice-title"
          >
            {/* Modal Header */}
            <div className="flex justify-between items-center pb-3 border-b border-slate-200 mb-4">
              <div>
                <h2 id="create-invoice-title" className="text-sm font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2 font-mono">
                  <FileText className="text-blue-600 w-4 h-4" />
                  Generate Corporate Invoice
                </h2>
                <p className="text-[10px] text-slate-500 mt-0.5 font-mono">Configure professional invoices with automatic ledger aggregation.</p>
              </div>
              <button
                onClick={() => setIsCreating(false)}
                className="text-slate-400 hover:text-slate-600 p-1 hover:bg-slate-100 rounded focus:ring-1 focus:ring-blue-500 focus:outline-none"
                aria-label="Close form"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmitInvoice} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="client-name-input" className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-0.5 font-mono">
                    Client / Organization <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="client-name-input"
                    type="text"
                    required
                    placeholder="E.G. ACME CORP"
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs font-mono uppercase focus:outline-none focus:ring-1 focus:ring-blue-500"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="client-email-input" className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-0.5 font-mono">
                    Client Billing Email
                  </label>
                  <input
                    id="client-email-input"
                    type="email"
                    placeholder="BILLING@COMPANY.COM"
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs font-mono focus:outline-none focus:ring-1 focus:ring-blue-500"
                    value={clientEmail}
                    onChange={(e) => setClientEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="issue-date-input" className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-0.5 font-mono">
                    Issue Date
                  </label>
                  <input
                    id="issue-date-input"
                    type="date"
                    required
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs font-mono focus:outline-none focus:ring-1 focus:ring-blue-500"
                    value={issueDate}
                    onChange={(e) => setIssueDate(e.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="due-date-input" className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-0.5 font-mono">
                    Payment Due Date
                  </label>
                  <input
                    id="due-date-input"
                    type="date"
                    required
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs font-mono focus:outline-none focus:ring-1 focus:ring-blue-500"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                  />
                </div>
              </div>

              {/* Invoice Line Items */}
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider font-mono">Invoice Line Items</h3>
                  <button
                    type="button"
                    onClick={addItemRow}
                    className="text-[10px] flex items-center gap-1 text-blue-600 hover:text-blue-700 font-bold uppercase font-mono focus:outline-none focus:ring-1 focus:ring-blue-500 p-0.5 rounded"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    ADD WORK ROW
                  </button>
                </div>

                <div className="space-y-2">
                  {items.map((item, index) => (
                    <div key={item.id} className="flex gap-2 items-center">
                      <div className="flex-grow">
                        <label htmlFor={`item-desc-${item.id}`} className="sr-only">Line Item Description</label>
                        <input
                          id={`item-desc-${item.id}`}
                          type="text"
                          required
                          placeholder="WORK DESCRIPTION..."
                          className="w-full px-2 py-1 border border-slate-300 rounded text-xs font-mono uppercase focus:outline-none focus:ring-1 focus:ring-blue-500"
                          value={item.description}
                          onChange={(e) => updateItemField(item.id, 'description', e.target.value)}
                        />
                      </div>
                      <div className="w-16">
                        <label htmlFor={`item-qty-${item.id}`} className="sr-only">Quantity</label>
                        <input
                          id={`item-qty-${item.id}`}
                          type="number"
                          min="1"
                          required
                          placeholder="QTY"
                          className="w-full px-2 py-1 border border-slate-300 rounded text-xs text-center font-mono focus:outline-none focus:ring-1 focus:ring-blue-500"
                          value={item.quantity}
                          onChange={(e) => updateItemField(item.id, 'quantity', e.target.value)}
                        />
                      </div>
                      <div className="w-24">
                        <label htmlFor={`item-rate-${item.id}`} className="sr-only">Hourly Rate or Cost</label>
                        <input
                          id={`item-rate-${item.id}`}
                          type="number"
                          min="0"
                          step="0.01"
                          required
                          placeholder="RATE ($)"
                          className="w-full px-2 py-1 border border-slate-300 rounded text-xs text-right font-mono focus:outline-none focus:ring-1 focus:ring-blue-500"
                          value={item.rate || ''}
                          onChange={(e) => updateItemField(item.id, 'rate', e.target.value)}
                        />
                      </div>
                      <div className="w-24 text-right text-slate-700 font-bold text-xs font-mono">
                        ${(item.quantity * item.rate).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItemRow(item.id)}
                        disabled={items.length <= 1}
                        className="p-1 text-slate-400 hover:text-red-600 disabled:opacity-40 rounded transition-colors focus:ring-1 focus:ring-red-500"
                        title="Remove Line"
                        aria-label={`Remove row ${index + 1}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Adjusters (Tax and Discount) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3 border-t border-slate-200">
                <div>
                  <label htmlFor="notes-textarea" className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 font-mono">
                    Client Invoice Notes (Printed)
                  </label>
                  <textarea
                    id="notes-textarea"
                    placeholder="ENTER PAYMENT ROUTING, TERMS OR BANK DEPOSIT DETAILS..."
                    rows={3}
                    className="w-full px-2 py-1.5 border border-slate-300 rounded text-xs font-mono uppercase focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </div>

                <div className="bg-slate-50 rounded border border-slate-200 p-3 space-y-2">
                  <div className="flex justify-between items-center">
                    <label htmlFor="tax-rate-input" className="text-[10px] font-bold text-slate-500 uppercase tracking-wider font-mono">
                      Tax Rate (%)
                    </label>
                    <input
                      id="tax-rate-input"
                      type="number"
                      min="0"
                      max="100"
                      step="0.1"
                      className="w-16 px-1.5 py-0.5 border border-slate-300 bg-white rounded text-xs text-center font-mono focus:ring-1 focus:ring-blue-500 outline-none"
                      value={taxRate}
                      onChange={(e) => setTaxRate(Number(e.target.value))}
                    />
                  </div>

                  <div className="flex justify-between items-center">
                    <label htmlFor="discount-input" className="text-[10px] font-bold text-slate-500 uppercase tracking-wider font-mono">
                      Flat Discount ($)
                    </label>
                    <input
                      id="discount-input"
                      type="number"
                      min="0"
                      className="w-16 px-1.5 py-0.5 border border-slate-300 bg-white rounded text-xs text-center font-mono focus:ring-1 focus:ring-blue-500 outline-none"
                      value={discount}
                      onChange={(e) => setDiscount(Number(e.target.value))}
                    />
                  </div>

                  <div className="border-t border-slate-200 pt-2 space-y-1 text-[11px] font-mono">
                    <div className="flex justify-between text-slate-500">
                      <span>Subtotal:</span>
                      <span>${currentSubtotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                    </div>
                    <div className="flex justify-between text-slate-500">
                      <span>Tax ({taxRate}%):</span>
                      <span>+${(currentSubtotal * (taxRate / 100)).toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                    </div>
                    {discount > 0 && (
                      <div className="flex justify-between text-slate-500">
                        <span>Discount:</span>
                        <span>-${discount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-slate-900 font-bold border-t border-dashed border-slate-200 pt-1 text-xs">
                      <span>Grand Total:</span>
                      <span className="text-blue-700">${currentTotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsCreating(false)}
                  className="px-3.5 py-1.5 border border-slate-300 hover:bg-slate-50 rounded text-slate-700 text-[10px] font-bold uppercase font-mono transition-colors focus:ring-1 focus:ring-slate-400"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-[10px] rounded uppercase font-mono tracking-wider shadow-xs transition-colors focus:ring-1 focus:ring-blue-500"
                >
                  Generate Draft
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: View and Print Invoice Sheet */}
      {selectedInvoice && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex justify-center items-start overflow-y-auto p-4 z-50">
          <div
            ref={modalRef}
            className="bg-white rounded border border-slate-300 max-w-3xl w-full my-8 p-5 shadow-xl relative"
            role="dialog"
            aria-modal="true"
            aria-labelledby="invoice-details-title"
          >
            {/* Modal Actions Header */}
            <div className="flex justify-between items-center pb-3 border-b border-slate-200 mb-4 print:hidden">
              <button
                onClick={() => setSelectedInvoice(null)}
                className="flex items-center gap-1 text-slate-500 hover:text-slate-800 font-bold text-[10px] uppercase font-mono p-1 hover:bg-slate-100 rounded focus:ring-1 focus:ring-blue-500"
                aria-label="Back to invoices list"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to List
              </button>
              <div className="flex gap-2">
                <button
                  onClick={() => window.print()}
                  className="flex items-center gap-1 bg-slate-800 hover:bg-slate-900 text-white text-[10px] uppercase font-bold font-mono px-3 py-1.5 rounded transition-colors focus:ring-1 focus:ring-slate-700"
                >
                  Print / Save PDF
                </button>
                <button
                  onClick={() => setSelectedInvoice(null)}
                  className="text-slate-400 hover:text-slate-600 p-1 hover:bg-slate-100 rounded focus:ring-1 focus:ring-slate-300"
                  aria-label="Close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Printable Corporate Invoice Page Grid */}
            <div className="bg-white p-2 text-slate-800 print:p-0">
              {/* Header Branding */}
              <div className="flex justify-between items-start border-b border-slate-200 pb-4 mb-4">
                <div>
                  <div className="flex items-center gap-1.5 mb-1">
                    <div className="w-6 h-6 bg-slate-900 rounded flex items-center justify-center text-white font-mono font-bold text-xs">
                      FF
                    </div>
                    <span id="invoice-details-title" className="text-sm font-bold text-slate-900 uppercase tracking-tight font-mono">Fiscal Flow Inc.</span>
                  </div>
                  <p className="text-[10px] text-slate-500 font-mono uppercase">Professional Audited Accounting</p>
                  <p className="text-[10px] text-slate-500 font-mono uppercase">100 Silicon Boulevard, CA 94043</p>
                </div>
                <div className="text-right">
                  <h1 className="text-base font-bold text-slate-900 uppercase tracking-wider font-mono">Invoice</h1>
                  <p className="font-mono text-xs text-slate-600 font-bold mt-0.5">{selectedInvoice.invoiceNumber}</p>
                  <span className={`inline-block mt-1 px-1.5 py-0.5 rounded text-[9px] font-bold font-mono uppercase ${
                    selectedInvoice.status === 'Paid' ? 'bg-green-100 text-green-800' :
                    selectedInvoice.status === 'Sent' ? 'bg-blue-100 text-blue-800' :
                    selectedInvoice.status === 'Overdue' ? 'bg-rose-100 text-rose-800' :
                    'bg-amber-100 text-amber-800'
                  }`}>
                    {selectedInvoice.status}
                  </span>
                </div>
              </div>

              {/* Billed To / From Meta */}
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <h4 className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-0.5 font-mono">Billed To</h4>
                  <p className="font-bold text-slate-900 text-xs font-mono uppercase">{selectedInvoice.clientName}</p>
                  <p className="text-[10px] text-slate-600 font-mono">{selectedInvoice.clientEmail || 'No Billing Email Assigned'}</p>
                </div>
                <div className="text-right">
                  <div className="space-y-0.5 text-[10px] text-slate-600 font-mono">
                    <p><span className="font-bold text-slate-800 uppercase">Issue Date:</span> {selectedInvoice.issueDate}</p>
                    <p><span className="font-bold text-slate-800 uppercase">Due Date:</span> {selectedInvoice.dueDate}</p>
                    <p><span className="font-bold text-slate-800 uppercase">Tax Year:</span> {new Date(selectedInvoice.issueDate).getFullYear()}</p>
                  </div>
                </div>
              </div>

              {/* Table of Line Items */}
              <div className="border border-slate-200 rounded overflow-hidden mb-4">
                <table className="w-full text-left text-[11px] font-mono border-collapse">
                  <thead>
                    <tr className="bg-slate-100 font-bold text-slate-600 border-b border-slate-200 uppercase">
                      <th className="p-2">Work & deliverables description</th>
                      <th className="p-2 text-center w-16">Qty</th>
                      <th className="p-2 text-right w-24">Rate</th>
                      <th className="p-2 text-right w-28">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {selectedInvoice.items.map((item) => (
                      <tr key={item.id} className="text-slate-700">
                        <td className="p-2 font-medium uppercase">{item.description}</td>
                        <td className="p-2 text-center">{item.quantity}</td>
                        <td className="p-2 text-right">${item.rate.toFixed(2)}</td>
                        <td className="p-2 text-right font-bold text-slate-900">${(item.quantity * item.rate).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Totals & Notes footer layout */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="text-[10px] text-slate-500 font-mono">
                  <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[9px] mb-1">Instructions & Note</h4>
                  <p className="bg-slate-50 p-2.5 rounded leading-relaxed text-slate-600 whitespace-pre-line border border-slate-200 uppercase">
                    {selectedInvoice.notes || 'Please pay within terms. Bank transfer instructions are listed inside the organization billing portal.'}
                  </p>
                </div>
                <div className="flex flex-col justify-end text-[11px] font-mono space-y-1 text-right text-slate-600 ml-auto w-full max-w-xs">
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span className="font-bold text-slate-950">${calculateInvoiceSubtotal(selectedInvoice).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Sales Tax ({selectedInvoice.taxRate}%):</span>
                    <span className="font-bold text-slate-950">+${(calculateInvoiceSubtotal(selectedInvoice) * (selectedInvoice.taxRate / 100)).toFixed(2)}</span>
                  </div>
                  {selectedInvoice.discount > 0 && (
                    <div className="flex justify-between text-green-700 font-bold">
                      <span>Client Discount:</span>
                      <span>-${selectedInvoice.discount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-slate-300 pt-1 text-xs font-bold text-slate-900">
                    <span>Total Amount Due:</span>
                    <span className="text-blue-700">${calculateInvoiceTotal(selectedInvoice).toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
