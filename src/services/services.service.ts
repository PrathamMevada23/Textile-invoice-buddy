import api from '../lib/api';

export interface Service {
  id?: number;
  name: string;
  description?: string;
  price: number;
  unit?: string;
  createdAt?: string;
  updatedAt?: string;
}

export const servicesService = {
  getAll: async (): Promise<Service[]> => {
    const response = await api.get('/services');
    return response.data;
  },

  getById: async (id: number): Promise<Service> => {
    const response = await api.get(`/services/${id}`);
    return response.data;
  },

  create: async (service: Service): Promise<Service> => {
    const response = await api.post('/services', service);
    return response.data;
  },

  update: async (id: number, service: Service): Promise<Service> => {
    const response = await api.put(`/services/${id}`, service);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/services/${id}`);
  },
};
