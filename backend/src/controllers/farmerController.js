const Farmer = require('../models/Farmer');

exports.createFarmer = async (req, res) => {
    try {
        // Role check is handled by middleware, but Isolation check for creation:
        // Users can usually only create in their own region unless HQ.
        // For now, assuming API payload provides region_id, but we should enforce it matches user's region if not HQ.

        const { first_name, last_name, phone_number, region_id, area_id, club_id } = req.body;

        if (req.user.role !== 'HQ_ADMIN' && req.user.region_id !== region_id) {
            // If user is not HQ, they MUST create in their own region.
            // Actually, usually we just OVERRIDE the region_id with the user's region_id.
            // But if they try to create for another region, it's an error.
            if (req.user.region_id) {
                // Force the region to match the user's region
                if (req.user.region_id !== parseInt(region_id)) {
                    return res.status(403).json({ message: 'Cannot create farmer in a different region' });
                }
            }
        }

        const id = await Farmer.create({ first_name, last_name, phone_number, region_id, area_id, club_id });
        res.status(201).json({ message: 'Farmer created', id });
    } catch (error) {
        console.error('Create farmer error:', error);
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ message: 'Phone number already exists' });
        }
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getFarmers = async (req, res) => {
    try {
        const filters = {};

        // STRICT ISOLATION
        if (req.user.role !== 'HQ_ADMIN') {
            filters.region_id = req.user.region_id;
        } else {
            // HQ Admin can optionally filter by region if provided in query
            if (req.query.region_id) {
                filters.region_id = req.query.region_id;
            }
        }

        const farmers = await Farmer.findAll(filters);
        res.json(farmers);
    } catch (error) {
        console.error('Get farmers error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.updateFarmer = async (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;

        // Isolation Check: Ensure the farmer belongs to the user's region before updating
        const farmer = await Farmer.findById(id);
        if (!farmer) {
            return res.status(404).json({ message: 'Farmer not found' });
        }

        if (req.user.role !== 'HQ_ADMIN' && farmer.region_id !== req.user.region_id) {
            return res.status(403).json({ message: 'Access denied: Farmer belongs to another region' });
        }

        await Farmer.update(id, updates);
        res.json({ message: 'Farmer updated' });
    } catch (error) {
        console.error('Update farmer error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.deleteFarmer = async (req, res) => {
    try {
        const { id } = req.params;

        // Isolation Check
        const farmer = await Farmer.findById(id);
        if (!farmer) {
            return res.status(404).json({ message: 'Farmer not found' });
        }

        if (req.user.role !== 'HQ_ADMIN' && farmer.region_id !== req.user.region_id) {
            return res.status(403).json({ message: 'Access denied: Farmer belongs to another region' });
        }

        await Farmer.softDelete(id);
        res.json({ message: 'Farmer deleted' });
    } catch (error) {
        console.error('Delete farmer error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
