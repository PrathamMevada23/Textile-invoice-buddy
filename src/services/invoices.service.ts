import api from '../lib/api';

export interface InvoiceItem {
  id?: number;
  invoiceId?: number;
  productId?: number;
  serviceId?: number;
  description: string;
  quantity: number;
  rate: number;
  amount: number;
}

export interface Invoice {
  id?: number;
  invoiceNumber: string;
  clientId: number;
  clientName?: string;
  date: string;
  dueDate?: string;
  subtotal: number;
  tax?: number;
  discount?: number;
  total: number;
  status?: string;
  notes?: string;
  items?: InvoiceItem[];
  createdAt?: string;
  updatedAt?: string;
}

export const invoicesService = {
  getAll: async (): Promise<Invoice[]> => {
    const response = await api.get('/invoices');
    return response.data;
  },

  getById: async (id: number): Promise<Invoice> => {
    const response = await api.get(`/invoices/${id}`);
    return response.data;
  },

  create: async (invoice: Invoice): Promise<Invoice> => {
    const response = await api.post('/invoices', invoice);
    return response.data;
  },

  update: async (id: number, invoice: Invoice): Promise<Invoice> => {
    const response = await api.put(`/invoices/${id}`, invoice);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/invoices/${id}`);
  },
};
