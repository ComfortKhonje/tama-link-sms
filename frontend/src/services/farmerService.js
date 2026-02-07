import api from '../api';

const farmerService = {
    getAll: async (filters = {}) => {
        const query = new URLSearchParams(filters).toString();
        const response = await api.get(`/farmers?${query}`);
        return response.data;
    },

    create: async (data) => {
        const response = await api.post('/farmers', data);
        return response.data;
    },

    update: async (id, data) => {
        const response = await api.put(`/farmers/${id}`, data);
        return response.data;
    },

    delete: async (id) => {
        const response = await api.delete(`/farmers/${id}`);
        return response.data;
    }
};

export default farmerService;
