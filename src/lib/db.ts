import Dexie, { type Table } from 'dexie';
import type { Client, Product, Service, Invoice, InvoiceItem } from '@/types';

export class BillingDatabase extends Dexie {
  clients!: Table<Client>;
  products!: Table<Product>;
  services!: Table<Service>;
  invoices!: Table<Invoice>;
  invoiceItems!: Table<InvoiceItem>;

  constructor() {
    super('TextileBillingDB');
    
    this.version(1).stores({
      clients: '++id, firmName, ownerName, phone, gst, address, createdAt',
      products: '++id, name, category, rate, stock, imageData, createdAt',
      services: '++id, name, rate, createdAt',
      invoices: '++id, invoiceNo, clientId, date, subtotal, gstPercent, gstAmount, total, createdAt',
      invoiceItems: '++id, invoiceId, itemType, itemId, itemName, qty, rate, amount'
    });
  }
}

export const db = new BillingDatabase();

// Helper functions for database operations

// Clients
export async function addClient(client: Omit<Client, 'id' | 'createdAt'>) {
  return db.clients.add({
    ...client,
    createdAt: new Date()
  });
}

export async function updateClient(id: number, updates: Partial<Client>) {
  return db.clients.update(id, updates);
}

export async function deleteClient(id: number) {
  return db.clients.delete(id);
}

export async function getAllClients() {
  return db.clients.orderBy('firmName').toArray();
}

export async function searchClients(query: string) {
  const lowerQuery = query.toLowerCase();
  return db.clients
    .filter(client => 
      client.firmName.toLowerCase().includes(lowerQuery) ||
      client.phone.includes(query) ||
      client.ownerName.toLowerCase().includes(lowerQuery)
    )
    .toArray();
}

// Products
export async function addProduct(product: Omit<Product, 'id' | 'createdAt'>) {
  return db.products.add({
    ...product,
    createdAt: new Date()
  });
}

export async function updateProduct(id: number, updates: Partial<Product>) {
  return db.products.update(id, updates);
}

export async function deleteProduct(id: number) {
  return db.products.delete(id);
}

export async function getAllProducts() {
  return db.products.orderBy('name').toArray();
}

export async function getProductsByCategory(category: string) {
  return db.products.where('category').equals(category).toArray();
}

// Services
export async function addService(service: Omit<Service, 'id' | 'createdAt'>) {
  return db.services.add({
    ...service,
    createdAt: new Date()
  });
}

export async function updateService(id: number, updates: Partial<Service>) {
  return db.services.update(id, updates);
}

export async function deleteService(id: number) {
  return db.services.delete(id);
}

export async function getAllServices() {
  return db.services.orderBy('name').toArray();
}

// Invoices
export async function generateInvoiceNumber() {
  const year = new Date().getFullYear();
  const lastInvoice = await db.invoices
    .where('invoiceNo')
    .startsWith(`INV-${year}`)
    .last();
  
  if (lastInvoice) {
    const lastNum = parseInt(lastInvoice.invoiceNo.split('-')[2]);
    return `INV-${year}-${String(lastNum + 1).padStart(4, '0')}`;
  }
  return `INV-${year}-0001`;
}

export async function createInvoice(
  invoice: Omit<Invoice, 'id' | 'createdAt'>,
  items: Omit<InvoiceItem, 'id' | 'invoiceId'>[]
) {
  return db.transaction('rw', [db.invoices, db.invoiceItems], async () => {
    const invoiceId = await db.invoices.add({
      ...invoice,
      createdAt: new Date()
    });

    const itemsWithInvoiceId = items.map(item => ({
      ...item,
      invoiceId: invoiceId as number
    }));

    await db.invoiceItems.bulkAdd(itemsWithInvoiceId);
    
    return invoiceId;
  });
}

export async function getInvoice(id: number) {
  const invoice = await db.invoices.get(id);
  if (!invoice) return null;
  
  const items = await db.invoiceItems.where('invoiceId').equals(id).toArray();
  const client = await db.clients.get(invoice.clientId);
  
  return { invoice, items, client };
}

export async function getAllInvoices() {
  return db.invoices.orderBy('createdAt').reverse().toArray();
}

export async function getInvoicesByDateRange(startDate: Date, endDate: Date) {
  return db.invoices
    .where('date')
    .between(startDate, endDate, true, true)
    .toArray();
}

// Reports
export async function getDailySales(date: Date) {
  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);
  
  const endOfDay = new Date(date);
  endOfDay.setHours(23, 59, 59, 999);
  
  const invoices = await db.invoices
    .where('date')
    .between(startOfDay, endOfDay, true, true)
    .toArray();
  
  return invoices.reduce((sum, inv) => sum + inv.total, 0);
}

export async function getMonthlySales(year: number, month: number) {
  const startDate = new Date(year, month, 1);
  const endDate = new Date(year, month + 1, 0, 23, 59, 59, 999);
  
  const invoices = await db.invoices
    .where('date')
    .between(startDate, endDate, true, true)
    .toArray();
  
  return invoices.reduce((sum, inv) => sum + inv.total, 0);
}

export async function getProductSalesReport(startDate: Date, endDate: Date) {
  const items = await db.invoiceItems
    .where('itemType')
    .equals('product')
    .toArray();
  
  const invoices = await db.invoices
    .where('date')
    .between(startDate, endDate, true, true)
    .toArray();
  
  const invoiceIds = new Set(invoices.map(i => i.id));
  
  const filteredItems = items.filter(item => invoiceIds.has(item.invoiceId));
  
  const productMap = new Map<number, { qty: number; revenue: number; name: string }>();
  
  for (const item of filteredItems) {
    const existing = productMap.get(item.itemId) || { qty: 0, revenue: 0, name: item.itemName };
    existing.qty += item.qty;
    existing.revenue += item.amount;
    productMap.set(item.itemId, existing);
  }
  
  return Array.from(productMap.entries()).map(([id, data]) => ({
    productId: id,
    productName: data.name,
    quantitySold: data.qty,
    totalRevenue: data.revenue
  }));
}

export async function getServiceSalesReport(startDate: Date, endDate: Date) {
  const items = await db.invoiceItems
    .where('itemType')
    .equals('service')
    .toArray();
  
  const invoices = await db.invoices
    .where('date')
    .between(startDate, endDate, true, true)
    .toArray();
  
  const invoiceIds = new Set(invoices.map(i => i.id));
  
  const filteredItems = items.filter(item => invoiceIds.has(item.invoiceId));
  
  const serviceMap = new Map<number, { count: number; revenue: number; name: string }>();
  
  for (const item of filteredItems) {
    const existing = serviceMap.get(item.itemId) || { count: 0, revenue: 0, name: item.itemName };
    existing.count += item.qty;
    existing.revenue += item.amount;
    serviceMap.set(item.itemId, existing);
  }
  
  return Array.from(serviceMap.entries()).map(([id, data]) => ({
    serviceId: id,
    serviceName: data.name,
    timesProvided: data.count,
    totalRevenue: data.revenue
  }));
}

// Database stats
export async function getDatabaseStats() {
  const [clientCount, productCount, serviceCount, invoiceCount] = await Promise.all([
    db.clients.count(),
    db.products.count(),
    db.services.count(),
    db.invoices.count()
  ]);
  
  return { clientCount, productCount, serviceCount, invoiceCount };
}
