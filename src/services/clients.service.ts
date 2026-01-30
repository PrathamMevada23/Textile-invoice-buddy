import api from '../lib/api';

export interface Client {
  id?: number;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  gstNumber?: string;
  createdAt?: string;
  updatedAt?: string;
}

export const clientsService = {
  getAll: async (): Promise<Client[]> => {
    const response = await api.get('/clients');
    return response.data;
  },

  getById: async (id: number): Promise<Client> => {
    const response = await api.get(`/clients/${id}`);
    return response.data;
  },

  create: async (client: Client): Promise<Client> => {
    const response = await api.post('/clients', client);
    return response.data;
  },

  update: async (id: number, client: Client): Promise<Client> => {
    const response = await api.put(`/clients/${id}`, client);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/clients/${id}`);
  },
};
