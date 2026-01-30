// Database entity types for the billing application

export interface Client {
  id?: number;
  firmName: string;
  ownerName: string;
  phone: string;
  gst?: string;
  address: string;
  createdAt: Date;
}

export interface Product {
  id?: number;
  name: string;
  category: string;
  rate: number;
  stock?: number;
  imageData?: string; // Base64 encoded image stored in IndexedDB
  createdAt: Date;
}

export interface Service {
  id?: number;
  name: string;
  rate: number;
  createdAt: Date;
}

export interface Invoice {
  id?: number;
  invoiceNo: string;
  clientId: number;
  date: Date;
  subtotal: number;
  gstPercent: number;
  gstAmount: number;
  total: number;
  createdAt: Date;
}

export interface InvoiceItem {
  id?: number;
  invoiceId: number;
  itemType: 'product' | 'service';
  itemId: number;
  itemName: string;
  qty: number;
  rate: number;
  amount: number;
}

// Billing screen types
export interface BillingItem {
  tempId: string;
  itemType: 'product' | 'service';
  itemId: number;
  name: string;
  qty: number;
  rate: number;
  amount: number;
  imageData?: string;
}

// Report types
export interface SalesReport {
  date: string;
  totalSales: number;
  invoiceCount: number;
  productSales: number;
  serviceSales: number;
}

export interface ProductReport {
  productId: number;
  productName: string;
  category: string;
  quantitySold: number;
  totalRevenue: number;
}

export interface ServiceReport {
  serviceId: number;
  serviceName: string;
  timesProvided: number;
  totalRevenue: number;
}

// Product categories for the spare parts shop
export const PRODUCT_CATEGORIES = [
  'Bearing',
  'Motor',
  'Belt',
  'Gear',
  'Shuttle',
  'Bobbin',
  'Needle',
  'Spring',
  'Roller',
  'Spindle',
  'Electrical',
  'Pneumatic',
  'Hydraulic',
  'Other'
] as const;

export type ProductCategory = typeof PRODUCT_CATEGORIES[number];
