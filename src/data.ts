/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Invoice, Expense, PayrollProfile, TaxChecklistItem } from './types';

export const initialInvoices: Invoice[] = [
  {
    id: 'inv-1',
    invoiceNumber: 'INV-2026-001',
    clientName: 'Acme Corporation',
    clientEmail: 'billing@acme.com',
    issueDate: '2026-06-01',
    dueDate: '2026-07-01',
    items: [
      { id: 'item-1', description: 'Enterprise Software Integration Consulting', quantity: 40, rate: 150 },
      { id: 'item-2', description: 'Monthly Cloud Infrastructure Maintenance SLA', quantity: 1, rate: 2500 }
    ],
    taxRate: 8.5,
    discount: 500,
    status: 'Paid',
    notes: 'Thank you for your business! Please remit payment within 30 days.'
  },
  {
    id: 'inv-2',
    invoiceNumber: 'INV-2026-002',
    clientName: 'Starlight Ventures LLC',
    clientEmail: 'finance@starlight.io',
    issueDate: '2026-06-15',
    dueDate: '2026-07-15',
    items: [
      { id: 'item-3', description: 'UI/UX Interactive System Design Draft', quantity: 25, rate: 120 },
      { id: 'item-4', description: 'Tailwind Theme Implementation Phase 1', quantity: 15, rate: 100 }
    ],
    taxRate: 5.0,
    discount: 0,
    status: 'Sent',
    notes: 'Please review and notify if any discrepancies are found.'
  },
  {
    id: 'inv-3',
    invoiceNumber: 'INV-2026-003',
    clientName: 'Vortex Global Tech',
    clientEmail: 'accounts@vortex.com',
    issueDate: '2026-05-10',
    dueDate: '2026-06-10',
    items: [
      { id: 'item-5', description: 'Security Audit & Compliance Reporting', quantity: 1, rate: 4500 }
    ],
    taxRate: 8.5,
    discount: 0,
    status: 'Overdue',
    notes: 'IMMEDIATE PAYMENT REQUESTED. Past due penalties of 1.5% monthly may apply.'
  },
  {
    id: 'inv-4',
    invoiceNumber: 'INV-2026-004',
    clientName: 'Innovate Labs LLC',
    clientEmail: 'invoices@innovate.co',
    issueDate: '2026-06-20',
    dueDate: '2026-07-20',
    items: [
      { id: 'item-6', description: 'React 19 System Core Optimization', quantity: 30, rate: 140 }
    ],
    taxRate: 8.0,
    discount: 200,
    status: 'Draft',
    notes: 'Internal draft for optimization consulting.'
  }
];

export const initialExpenses: Expense[] = [
  {
    id: 'exp-1',
    description: 'WeWork Monthly Premium Suite Rental',
    amount: 1850.00,
    category: 'Rent & Lease',
    date: '2026-06-01',
    receiptName: 'wework_june_2026.pdf',
    paymentMethod: 'Bank Transfer'
  },
  {
    id: 'exp-2',
    description: 'Google Cloud Platform Hosting - Production',
    amount: 745.20,
    category: 'Software & SaaS',
    date: '2026-06-10',
    receiptName: 'gcp_invoice_90218.pdf',
    paymentMethod: 'Credit Card'
  },
  {
    id: 'exp-3',
    description: 'AI & Machine Learning API Infrastructure Usage',
    amount: 320.45,
    category: 'Software & SaaS',
    date: '2026-06-12',
    receiptName: 'gemini_api_june.pdf',
    paymentMethod: 'Credit Card'
  },
  {
    id: 'exp-4',
    description: 'Tech Conference Marketing Banner Designs',
    amount: 450.00,
    category: 'Marketing',
    date: '2026-06-18',
    receiptName: 'marketing_banner_receipt.png',
    paymentMethod: 'PayPal'
  },
  {
    id: 'exp-5',
    description: 'Business Luncheon with Acme billing team',
    amount: 118.50,
    category: 'Travel & Meals',
    date: '2026-06-22',
    receiptName: 'luncheon_receipt_acme.png',
    paymentMethod: 'Cash'
  },
  {
    id: 'exp-6',
    description: 'Contractor Payment - Sarah Jenkins (Consultant)',
    amount: 1200.00,
    category: 'Payroll & Contractor',
    date: '2026-06-25',
    paymentMethod: 'Bank Transfer'
  }
];

export const initialPayrollProfiles: PayrollProfile[] = [
  {
    id: 'pay-1',
    name: 'Sarah Jenkins',
    role: 'Senior UI Architect',
    type: '1099',
    hourlyRate: 120,
    hoursWorked: 40,
    bonus: 200,
    lastPaidDate: '2026-06-25'
  },
  {
    id: 'pay-2',
    name: 'Michael Chang',
    role: 'Full-Stack Developer',
    type: 'W2',
    hourlyRate: 85,
    hoursWorked: 80,
    bonus: 500,
    lastPaidDate: '2026-06-15'
  },
  {
    id: 'pay-3',
    name: 'Eleanor Vance',
    role: 'Financial Analyst',
    type: 'W2',
    hourlyRate: 95,
    hoursWorked: 40,
    bonus: 0,
    lastPaidDate: '2026-06-15'
  }
];

export const initialTaxChecklist: TaxChecklistItem[] = [
  {
    id: 'tax-c1',
    title: 'Submit Q2 Estimated Tax Payments',
    dueDate: '2026-06-15',
    description: 'Calculate and pay 1040-ES estimated income taxes to IRS based on year-to-date business earnings.',
    category: 'Federal',
    status: 'Completed'
  },
  {
    id: 'tax-c2',
    title: 'File State Franchise Tax Return',
    dueDate: '2026-07-15',
    description: 'Annual franchise tax filing for corporate entities registered within State borders to retain active status.',
    category: 'State',
    status: 'In Progress'
  },
  {
    id: 'tax-c3',
    title: 'Reconcile Q2 Expense Receipts',
    dueDate: '2026-06-30',
    description: 'Organize, tag, and upload physical/digital receipts to back up business overhead deduction claims.',
    category: 'Internal',
    status: 'In Progress'
  },
  {
    id: 'tax-c4',
    title: 'File Local Municipality Business Tax SLA',
    dueDate: '2026-08-31',
    description: 'City-level gross receipts tax filing or renewal fee application based on local physical office registration.',
    category: 'Local',
    status: 'Pending'
  }
];

// Seed historical performance data for the Cash Flow Projection Chart
export interface MonthlyData {
  month: string;
  revenue: number;
  expenses: number;
  net: number;
}

export const seedHistoricalMonths: MonthlyData[] = [
  { month: 'Jan', revenue: 15500, expenses: 8400, net: 7100 },
  { month: 'Feb', revenue: 18200, expenses: 9100, net: 9100 },
  { month: 'Mar', revenue: 14900, expenses: 8800, net: 6100 },
  { month: 'Apr', revenue: 22000, expenses: 11200, net: 10800 },
  { month: 'May', revenue: 24500, expenses: 12500, net: 12000 },
  { month: 'Jun', revenue: 29800, expenses: 13900, net: 15900 },
  { month: 'Jul', revenue: 28000, expenses: 14100, net: 13900 },
  { month: 'Aug', revenue: 31500, expenses: 15200, net: 16300 },
  { month: 'Sep', revenue: 33000, expenses: 16000, net: 17000 },
  { month: 'Oct', revenue: 35200, expenses: 16900, net: 18300 },
  { month: 'Nov', revenue: 38000, expenses: 17200, net: 20800 },
  { month: 'Dec', revenue: 42000, expenses: 19800, net: 22200 }
];
