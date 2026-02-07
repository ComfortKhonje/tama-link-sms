import React, { useState, useEffect } from 'react';
import { Send, User, X } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import farmerService from '../../services/farmerService';
import messageService from '../../services/messageService';

const DirectMessage = ({ preselectedId, onCancel }) => {
    const [farmer, setFarmer] = useState(null);
    const [content, setContent] = useState('');
    const [sending, setSending] = useState(false);
    const [result, setResult] = useState(null);

    useEffect(() => {
        if (preselectedId) {
            // Fetch specific farmer details if not passed fully? 
            // For now assume we might need to fetch or filter from context.
            // Let's just fetch all and find (inefficient but works for MVP).
            // Ideally API should have getById
            const load = async () => {
                const data = await farmerService.getAll();
                const found = data.find(f => f.id === parseInt(preselectedId));
                setFarmer(found);
            };
            load();
        }
    }, [preselectedId]);

    const handleSend = async () => {
        if (!content.trim()) return;
        setSending(true);
        try {
            await messageService.send({ content, farmer_ids: [farmer.id] });
            setResult({ success: true });
            setContent('');
        } catch (e) {
            setResult({ success: false, message: e.response?.data?.message || 'Error' });
        } finally {
            setSending(false);
        }
    };

    if (!preselectedId) {
        return <div className="p-8 text-center text-muted">Please select a farmer from the "Farmers" list to send a direct message.</div>;
    }

    if (!farmer) return <div className="p-8 text-center">Loading recipient...</div>;

    return (
        <div className="card max-w-lg mx-auto">
            <div className="flex justify-between items-start mb-6">
                <div>
                    <h2 className="text-lg flex items-center gap-2">
                        <User size={20} className="text-muted" />
                        Direct Message
                    </h2>
                    <p className="text-muted text-sm mt-1">To: <span className="font-medium text-main">{farmer.first_name} {farmer.last_name}</span> (+{farmer.phone_number})</p>
                </div>
                {onCancel && <button onClick={onCancel} className="btn-icon"><X size={20} /></button>}
            </div>

            {result && (
                <div className={`alert ${result.success ? 'alert-success' : 'alert-error'} mb-4`}>
                    {result.success ? 'Message sent successfully.' : result.message}
                </div>
            )}

            <div className="mb-4">
                <textarea
                    className="textarea-control"
                    rows={4}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder={`Write a message to ${farmer.first_name}...`}
                    autoFocus
                />
                <div className="text-right text-xs text-muted mt-1">
                    {content.length} characters
                </div>
            </div>

            <div className="flex justify-end gap-3">
                {onCancel && <button className="btn btn-outline" onClick={onCancel}>Close</button>}
                <button className="btn btn-primary" onClick={handleSend} disabled={!content.trim() || sending}>
                    <Send size={16} />
                    {sending ? 'Sending...' : 'Send Message'}
                </button>
            </div>
        </div>
    );
};

export default DirectMessage;
