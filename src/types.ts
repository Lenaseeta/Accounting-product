/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  rate: number;
}

export type InvoiceStatus = 'Draft' | 'Sent' | 'Paid' | 'Overdue';

export interface Invoice {
  id: string;
  invoiceNumber: string;
  clientName: string;
  clientEmail: string;
  issueDate: string;
  dueDate: string;
  items: InvoiceItem[];
  taxRate: number; // percentage
  discount: number; // flat discount
  status: InvoiceStatus;
  notes?: string;
}

export type ExpenseCategory =
  | 'Marketing'
  | 'Rent & Lease'
  | 'Travel & Meals'
  | 'Software & SaaS'
  | 'Utilities'
  | 'Payroll & Contractor'
  | 'Office Supplies'
  | 'Legal & Professional'
  | 'Miscellaneous';

export interface Expense {
  id: string;
  description: string;
  amount: number;
  category: ExpenseCategory;
  date: string;
  receiptName?: string;
  paymentMethod: 'Credit Card' | 'Bank Transfer' | 'Cash' | 'PayPal';
}

export interface PayrollProfile {
  id: string;
  name: string;
  role: string;
  type: 'W2' | '1099';
  hourlyRate: number;
  hoursWorked: number;
  bonus: number;
  lastPaidDate?: string;
}

export type FilingStatus = 'Pending' | 'In Progress' | 'Completed';

export interface TaxChecklistItem {
  id: string;
  title: string;
  dueDate: string;
  description: string;
  category: 'Federal' | 'State' | 'Local' | 'Internal';
  status: FilingStatus;
}
