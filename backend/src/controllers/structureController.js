const db = require('../config/db');

exports.getHierarchy = async (req, res) => {
    try {
        // Fetch all levels
        const [regions] = await db.execute('SELECT id, name FROM regions WHERE is_active = 1');
        const [areas] = await db.execute('SELECT id, name, region_id FROM areas WHERE is_active = 1');
        const [clubs] = await db.execute('SELECT id, name, area_id FROM clubs WHERE is_active = 1');

        // Nest Data
        const hierarchy = regions.map(region => {
            const regionAreas = areas.filter(a => a.region_id === region.id).map(area => {
                const areaClubs = clubs.filter(c => c.area_id === area.id).map(club => ({
                    id: `C${club.id}`,
                    name: club.name,
                    type: 'CLUB'
                }));
                return {
                    id: `A${area.id}`,
                    name: area.name,
                    type: 'AREA',
                    children: areaClubs
                };
            });
            return {
                id: `R${region.id}`,
                name: region.name,
                type: 'REGION',
                children: regionAreas
            };
        });

        res.json(hierarchy);
    } catch (error) {
        console.error('Error fetching hierarchy:', error);
        res.status(500).json({ message: 'Failed to fetch structure' });
    }
};
