export type QuotationStatus = 'Draft' | 'Sent' | 'Accepted' | 'Converted' | 'Expired';
export type SalesOrderStatus = 'Confirmed' | 'Packing' | 'Dispatched' | 'Delivered' | 'Cancelled';
export type InvoiceStatus = 'Unpaid' | 'Partial' | 'Paid' | 'Overdue';
export type PaymentMode = 'NEFT' | 'RTGS' | 'UPI' | 'Cheque';

export interface SalesQuotation {
  id: string;
  quoteNumber: string;
  customer: string;
  date: string;
  validUntil: string;
  itemsCount: number;
  subtotal: number;
  gstAmount: number;
  total: number;
  status: QuotationStatus;
}

export interface SalesOrder {
  id: string;
  orderNumber: string;
  customer: string;
  date: string;
  deliveryDate: string;
  itemsCount: number;
  amount: number;
  status: SalesOrderStatus;
  quotationRef?: string;
}

export interface SalesInvoice {
  id: string;
  invoiceNumber: string;
  orderNumber?: string;
  customer: string;
  date: string;
  dueDate: string;
  amount: number;
  paidAmount: number;
  status: InvoiceStatus;
}

export interface SalesCollection {
  id: string;
  receiptNumber: string;
  invoiceNumber: string;
  customer: string;
  date: string;
  amount: number;
  mode: PaymentMode;
}

export interface SalesStateSnapshot {
  quotations: SalesQuotation[];
  orders: SalesOrder[];
  invoices: SalesInvoice[];
  collections: SalesCollection[];
}
