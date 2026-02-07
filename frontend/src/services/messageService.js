import api from '../api';

const messageService = {
    send: async (data) => {
        // data: { content, farmer_ids: [] }
        const response = await api.post('/messages/send', data);
        return response.data;
    },

    // Future: getLogs()
};

export default messageService;
