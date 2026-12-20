import {
  SalesCollection,
  SalesInvoice,
  SalesOrder,
  SalesQuotation
} from '../models/sales.models';

export const INITIAL_SALES_QUOTATIONS: SalesQuotation[] = [
  {
    id: 'qt-1',
    quoteNumber: 'QT-2026-0412',
    customer: 'Aarav Distributors',
    date: '2026-12-18',
    validUntil: '2026-12-28',
    itemsCount: 14,
    subtotal: 320000,
    gstAmount: 57600,
    total: 377600,
    status: 'Accepted'
  },
  {
    id: 'qt-2',
    quoteNumber: 'QT-2026-0411',
    customer: 'Metro Retail Group',
    date: '2026-12-16',
    validUntil: '2026-12-26',
    itemsCount: 9,
    subtotal: 215000,
    gstAmount: 38700,
    total: 253700,
    status: 'Sent'
  },
  {
    id: 'qt-3',
    quoteNumber: 'QT-2026-0409',
    customer: 'Omni Trade House',
    date: '2026-12-12',
    validUntil: '2026-12-22',
    itemsCount: 18,
    subtotal: 410000,
    gstAmount: 73800,
    total: 483800,
    status: 'Draft'
  },
  {
    id: 'qt-4',
    quoteNumber: 'QT-2026-0404',
    customer: 'Kavya Enterprises',
    date: '2026-12-08',
    validUntil: '2026-12-18',
    itemsCount: 6,
    subtotal: 115000,
    gstAmount: 20700,
    total: 135700,
    status: 'Converted'
  }
];

export const INITIAL_SALES_ORDERS: SalesOrder[] = [
  {
    id: 'so-1',
    orderNumber: 'SO-2026-0842',
    customer: 'Aarav Distributors',
    date: '2026-12-20',
    deliveryDate: '2026-12-24',
    itemsCount: 12,
    amount: 284500,
    status: 'Dispatched'
  },
  {
    id: 'so-2',
    orderNumber: 'SO-2026-0839',
    customer: 'Metro Retail Group',
    date: '2026-12-19',
    deliveryDate: '2026-12-23',
    itemsCount: 8,
    amount: 196400,
    status: 'Packing'
  },
  {
    id: 'so-3',
    orderNumber: 'SO-2026-0837',
    customer: 'Omni Trade House',
    date: '2026-12-17',
    deliveryDate: '2026-12-21',
    itemsCount: 16,
    amount: 418000,
    status: 'Confirmed'
  },
  {
    id: 'so-4',
    orderNumber: 'SO-2026-0831',
    customer: 'Kavya Enterprises',
    date: '2026-12-14',
    deliveryDate: '2026-12-16',
    itemsCount: 6,
    amount: 135700,
    status: 'Delivered',
    quotationRef: 'QT-2026-0404'
  }
];

export const INITIAL_SALES_INVOICES: SalesInvoice[] = [
  {
    id: 'inv-1',
    invoiceNumber: 'INV-2026-1220',
    orderNumber: 'SO-2026-0842',
    customer: 'Aarav Distributors',
    date: '2026-12-20',
    dueDate: '2027-01-04',
    amount: 284500,
    paidAmount: 284500,
    status: 'Paid'
  },
  {
    id: 'inv-2',
    invoiceNumber: 'INV-2026-1218',
    orderNumber: 'SO-2026-0839',
    customer: 'Metro Retail Group',
    date: '2026-12-18',
    dueDate: '2027-01-02',
    amount: 196400,
    paidAmount: 100050,
    status: 'Partial'
  },
  {
    id: 'inv-3',
    invoiceNumber: 'INV-2026-1215',
    orderNumber: 'SO-2026-0837',
    customer: 'Omni Trade House',
    date: '2026-12-05',
    dueDate: '2026-12-15',
    amount: 418000,
    paidAmount: 0,
    status: 'Overdue'
  },
  {
    id: 'inv-4',
    invoiceNumber: 'INV-2026-1212',
    orderNumber: 'SO-2026-0831',
    customer: 'Kavya Enterprises',
    date: '2026-12-16',
    dueDate: '2026-12-31',
    amount: 135700,
    paidAmount: 135700,
    status: 'Paid'
  },
  {
    id: 'inv-5',
    invoiceNumber: 'INV-2026-1210',
    customer: 'Apex Precision Works',
    date: '2026-12-19',
    dueDate: '2027-01-03',
    amount: 98500,
    paidAmount: 0,
    status: 'Unpaid'
  }
];

export const INITIAL_SALES_COLLECTIONS: SalesCollection[] = [
  {
    id: 'col-1',
    receiptNumber: 'RCP-2026-0318',
    invoiceNumber: 'INV-2026-1220',
    customer: 'Aarav Distributors',
    date: '2026-12-20',
    amount: 284500,
    mode: 'RTGS'
  },
  {
    id: 'col-2',
    receiptNumber: 'RCP-2026-0316',
    invoiceNumber: 'INV-2026-1218',
    customer: 'Metro Retail Group',
    date: '2026-12-19',
    amount: 100050,
    mode: 'NEFT'
  },
  {
    id: 'col-3',
    receiptNumber: 'RCP-2026-0312',
    invoiceNumber: 'INV-2026-1212',
    customer: 'Kavya Enterprises',
    date: '2026-12-16',
    amount: 135700,
    mode: 'UPI'
  }
];
