import React, { useState, useEffect, useMemo } from 'react';
import farmerService from '../services/farmerService';

const FarmerModal = ({ isOpen, onClose, onSuccess, initialData = null, user, hierarchy = [] }) => {
    // Determine User's Region (Mock logic: if user has region_id, use it. Else default to first region in hierarchy or 'R1')
    // In real app: user.region_id would be reliable.
    const defaultRegionId = user?.region_id ? `R${user.region_id}` : (hierarchy[0]?.id || 'R1');

    const [formData, setFormData] = useState({
        first_name: '',
        last_name: '',
        phone_number: '',
        region_id: defaultRegionId,
        area_id: '',
        club_id: ''
    });

    useEffect(() => {
        if (initialData) {
            // Convert numeric IDs to prefixed format for dropdowns
            setFormData({
                first_name: initialData.first_name || '',
                last_name: initialData.last_name || '',
                phone_number: initialData.phone_number || '',
                region_id: initialData.region_id ? `R${initialData.region_id}` : defaultRegionId,
                area_id: initialData.area_id ? `A${initialData.area_id}` : '',
                club_id: initialData.club_id ? `C${initialData.club_id}` : ''
            });
        } else {
            // Reset on new open
            setFormData({
                first_name: '',
                last_name: '',
                phone_number: '',
                region_id: defaultRegionId,
                area_id: '',
                club_id: ''
            });
        }
    }, [initialData, defaultRegionId, isOpen]);

    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    // Derived Selection Options
    const currentRegion = useMemo(() =>
        hierarchy.find(r => r.id === formData.region_id),
        [hierarchy, formData.region_id]);

    const availableAreas = useMemo(() =>
        currentRegion?.children || [],
        [currentRegion]);

    const currentArea = useMemo(() =>
        availableAreas.find(a => a.id === formData.area_id),
        [availableAreas, formData.area_id]);

    const availableClubs = useMemo(() =>
        currentArea?.children || [],
        [currentArea]);


    if (!isOpen) return null;

    const handleChange = (e) => {
        const { name, value } = e.target;

        // Cascading Resets
        if (name === 'region_id') {
            setFormData({ ...formData, region_id: value, area_id: '', club_id: '' });
        } else if (name === 'area_id') {
            setFormData({ ...formData, area_id: value, club_id: '' });
        } else {
            setFormData({ ...formData, [name]: value });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            // Extract numeric IDs from prefixed strings (e.g., 'R1' -> 1, 'A2' -> 2, 'C3' -> 3)
            const extractId = (prefixedId) => {
                if (!prefixedId) return null;
                const match = prefixedId.match(/\d+/);
                return match ? parseInt(match[0]) : null;
            };

            // Prepare payload with numeric IDs
            const payload = {
                first_name: formData.first_name,
                last_name: formData.last_name,
                phone_number: formData.phone_number,
                region_id: user?.region_id || extractId(formData.region_id), // Use user's actual region_id
                area_id: extractId(formData.area_id),
                club_id: extractId(formData.club_id)
            };

            if (initialData) {
                await farmerService.update(initialData.id, payload);
            } else {
                await farmerService.create(payload);
            }
            onSuccess();
            onClose();
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || 'Operation failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay">
            <div className="modal-card fade-in">
                <div className="modal-header">
                    <h2 className="text-xl">{initialData ? 'Edit Farmer' : 'Add New Farmer'}</h2>
                    <button onClick={onClose} className="btn-close">&times;</button>
                </div>

                <form onSubmit={handleSubmit} className="modal-body">
                    {error && <div className="alert-error">{error}</div>}

                    {/* Personal Info */}
                    <div className="section-label">Personal Information</div>
                    <div className="flex gap-4 mb-4">
                        <div className="form-group flex-1">
                            <label>First Name</label>
                            <input
                                name="first_name"
                                value={formData.first_name}
                                onChange={handleChange}
                                className="input-control"
                                placeholder="e.g. John"
                                required
                            />
                        </div>
                        <div className="form-group flex-1">
                            <label>Last Name</label>
                            <input
                                name="last_name"
                                value={formData.last_name}
                                onChange={handleChange}
                                className="input-control"
                                placeholder="e.g. Phiri"
                                required
                            />
                        </div>
                    </div>

                    <div className="form-group mb-6">
                        <label>Phone Number</label>
                        <input
                            name="phone_number"
                            value={formData.phone_number}
                            onChange={handleChange}
                            className="input-control"
                            placeholder="+265..."
                            required
                        />
                    </div>

                    {/* Location Info */}
                    <div className="section-label">Club Assignment</div>
                    <div className="grid grid-cols-2 gap-4">
                        {/* Region is implicit/readonly mostly, but shown for context if multiple regions exist */}
                        <div className="form-group">
                            <label>Region</label>
                            <select
                                name="region_id"
                                value={formData.region_id}
                                onChange={handleChange}
                                className="input-control"
                                disabled // Auto-assigned based on user context usually
                            >
                                {hierarchy.map(r => (
                                    <option key={r.id} value={r.id}>{r.name}</option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Area</label>
                            <select
                                name="area_id"
                                value={formData.area_id}
                                onChange={handleChange}
                                className="input-control"
                                required
                                disabled={!currentRegion}
                            >
                                <option value="">Select Area...</option>
                                {availableAreas.map(a => (
                                    <option key={a.id} value={a.id}>{a.name}</option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group col-span-2">
                            <label>Club</label>
                            <select
                                name="club_id"
                                value={formData.club_id}
                                onChange={handleChange}
                                className="input-control"
                                required
                                disabled={!currentArea}
                            >
                                <option value="">Select Club...</option>
                                {availableClubs.map(c => (
                                    <option key={c.id} value={c.id}>{c.name}</option>
                                ))}
                            </select>
                            {currentArea && availableClubs.length === 0 && (
                                <p className="text-sm text-danger mt-1">No clubs found in this area.</p>
                            )}
                        </div>
                    </div>

                    <div className="modal-footer mt-6">
                        <button type="button" onClick={onClose} className="btn btn-outline mr-2">Cancel</button>
                        <button type="submit" className="btn btn-primary" disabled={loading}>
                            {loading ? 'Saving...' : 'Save Farmer'}
                        </button>
                    </div>
                </form>
            </div>
            <style jsx>{`
         .modal-overlay {
           position: fixed;
           inset: 0;
           background: rgba(0,0,0,0.5);
           backdrop-filter: blur(2px);
           display: flex;
           align-items: center;
           justify-content: center;
           z-index: 60;
         }
         .modal-card {
           background: white;
           padding: 2rem;
           border-radius: var(--radius-lg);
           width: 100%;
           max-width: 480px;
           box-shadow: var(--shadow-xl);
         }
         .modal-header { display: flex; justify-content: space-between; margin-bottom: 1.5rem; align-items: center; }
         .modal-header h2 { font-weight: 600; color: var(--color-primary); }
         
         .btn-close { border: none; background: none; font-size: 1.5rem; cursor: pointer; color: var(--color-text-muted); }
         .btn-close:hover { color: var(--color-danger); }

         .section-label { 
            font-size: 0.75rem; 
            text-transform: uppercase; 
            letter-spacing: 0.05em; 
            color: var(--color-text-muted); 
            font-weight: 600; 
            margin-bottom: 0.75rem; 
            border-bottom: 1px solid var(--color-border); 
            padding-bottom: 0.25rem;
         }

         .form-group { margin-bottom: 0; }
         .form-group label { display: block; margin-bottom: 0.35rem; font-size: 0.875rem; font-weight: 500; color: var(--color-text-main); }
         .input-control { 
            width: 100%; 
            padding: 0.6rem; 
            border: 1px solid var(--color-border); 
            border-radius: var(--radius-md); 
            font-size: 0.9rem;
            transition: border-color 0.2s;
            background: white;
            color: var(--color-text-main);
         }
         .input-control:focus { border-color: var(--color-primary); outline: none; box-shadow: 0 0 0 2px var(--color-primary-light); }
         .input-control:disabled { background: var(--color-background); color: var(--color-text-muted); cursor: not-allowed; }

         .mr-2 { margin-right: 0.75rem; }
         .alert-error { background: #fee2e2; color: #b91c1c; padding: 0.75rem; margin-bottom: 1rem; font-size: 0.875rem; border-radius: var(--radius-sm); }
         
         .grid { display: grid; }
         .grid-cols-2 { grid-template-columns: repeat(2, 1fr); }
         .col-span-2 { grid-column: span 2; }
         .gap-4 { gap: 1rem; }
         .mb-4 { margin-bottom: 1rem; }
         .mb-6 { margin-bottom: 1.5rem; }
         .mt-6 { margin-top: 1.5rem; }
         .flex { display: flex; }
         .flex-1 { flex: 1; }
         .text-danger { color: #dc2626; }
         .mt-1 { margin-top: 0.25rem; }

         .modal-footer { display: flex; justify-content: flex-end; }
      `}</style>
        </div>
    );
};

export default FarmerModal;
