import api from '../api';

const structureService = {
    getHierarchy: async () => {
        const response = await api.get('/structure/hierarchy');
        return response.data;
    }
};

export default structureService;
