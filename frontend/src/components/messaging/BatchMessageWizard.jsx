import React, { useState, useEffect } from 'react';
import { Users, ArrowRight, Check, AlertTriangle } from 'lucide-react';
import farmerService from '../../services/farmerService';
import messageService from '../../services/messageService';

const STEP_SELECT = 0;
const STEP_COMPOSE = 1;
const STEP_CONFIRM = 2;

const BatchMessageWizard = ({ user }) => {
    const [step, setStep] = useState(STEP_SELECT);
    const [farmers, setFarmers] = useState([]);
    const [selectedIds, setSelectedIds] = useState([]);
    const [content, setContent] = useState('');
    const [sending, setSending] = useState(false);
    const [result, setResult] = useState(null);

    // Load Recipients
    useEffect(() => {
        const load = async () => {
            try {
                const data = await farmerService.getAll();
                setFarmers(data || []);
            } catch (e) { console.error(e); }
        };
        load();
    }, []);

    const handleSelectAll = (checked) => {
        if (checked) setSelectedIds(farmers.map(f => f.id));
        else setSelectedIds([]);
    };

    const handleNext = () => setStep(prev => prev + 1);
    const handleBack = () => setStep(prev => prev - 1);

    const handleSend = async () => {
        setSending(true);
        try {
            const res = await messageService.send({ content, farmer_ids: selectedIds });
            setResult({ success: true, ...res });
            setStep(STEP_SELECT); // Reset or show success view? 
            // Show success message in parent or distinct success state? 
            // Let's reset but keep result visible
            setContent('');
            setSelectedIds([]);
        } catch (e) {
            setResult({ success: false, message: e.response?.data?.message || 'Failed' });
        } finally {
            setSending(false);
        }
    };

    const recipientsCount = selectedIds.length;
    const segments = Math.ceil(content.length / 160) || 1;
    const totalCost = recipientsCount * segments; // Mock Credits

    if (result) {
        return (
            <div className="card text-center py-12">
                <div className={`inline-flex p-4 rounded-full mb-4 ${result.success ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                    {result.success ? <Check size={48} /> : <AlertTriangle size={48} />}
                </div>
                <h2 className="text-xl mb-2">{result.success ? 'Campaign Sent Successfully' : 'Sending Failed'}</h2>
                <p className="text-muted mb-6">
                    {result.success
                        ? `Successfully queued ${result.sent} messages.`
                        : result.message}
                </p>
                <button className="btn btn-primary" onClick={() => { setResult(null); setStep(STEP_SELECT); }}>
                    Start New Campaign
                </button>
            </div>
        );
    }

    return (
        <div className="wizard-container">
            {/* Stepper */}
            <div className="stepper mb-8">
                {[
                    { label: 'Select Audience', icon: Users },
                    { label: 'Compose', icon: ArrowRight },
                    { label: 'Review & Confirm', icon: Check }
                ].map((s, idx) => (
                    <div key={idx} className={`step ${step >= idx ? 'active' : ''}`}>
                        <div className="step-icon">
                            {idx + 1}
                        </div>
                        <span className="step-label">{s.label}</span>
                        {idx < 2 && <div className="step-line" />}
                    </div>
                ))}
            </div>

            {/* Step 1: Select */}
            {step === STEP_SELECT && (
                <div className="card">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-lg">Select Recipients</h2>
                        <div className="text-sm text-muted">
                            {selectedIds.length} selected
                        </div>
                    </div>

                    <div className="recipient-selector mb-4">
                        <div className="recipient-header">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input type="checkbox" onChange={(e) => handleSelectAll(e.target.checked)} checked={selectedIds.length === farmers.length && farmers.length > 0} />
                                <span className="font-medium">Select All ({farmers.length})</span>
                            </label>
                        </div>
                        <div className="recipient-list">
                            {farmers.map(f => (
                                <label key={f.id} className="recipient-row">
                                    <input
                                        type="checkbox"
                                        checked={selectedIds.includes(f.id)}
                                        onChange={(e) => {
                                            if (e.target.checked) setSelectedIds([...selectedIds, f.id]);
                                            else setSelectedIds(selectedIds.filter(id => id !== f.id));
                                        }}
                                    />
                                    <div>
                                        <div className="font-medium">{f.first_name} {f.last_name}</div>
                                        <div className="text-xs text-muted">{f.phone_number} • {f.club_id}</div>
                                    </div>
                                </label>
                            ))}
                        </div>
                    </div>

                    <div className="flex justify-end">
                        <button className="btn btn-primary" onClick={handleNext} disabled={selectedIds.length === 0}>
                            Next: Compose Message
                        </button>
                    </div>
                </div>
            )}

            {/* Step 2: Compose */}
            {step === STEP_COMPOSE && (
                <div className="card">
                    <h2 className="text-lg mb-4">Compose Broadcast</h2>
                    <div className="mb-6">
                        <label>Message Content</label>
                        <textarea
                            className="textarea-control"
                            rows={6}
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            placeholder="Enter your update here..."
                        />
                        <div className="flex justify-between mt-2 text-sm text-muted">
                            <span>{content.length} characters</span>
                            <span>{segments} segment(s) per recipient</span>
                        </div>
                    </div>

                    <div className="flex justify-between">
                        <button className="btn btn-outline" onClick={handleBack}>Back</button>
                        <button className="btn btn-primary" onClick={handleNext} disabled={!content.trim()}>
                            Next: Review
                        </button>
                    </div>
                </div>
            )}

            {/* Step 3: Review */}
            {step === STEP_CONFIRM && (
                <div className="card">
                    <h2 className="text-lg mb-6">Review Campaign</h2>

                    <div className="review-grid mb-8">
                        <div className="stat-box">
                            <div className="label">Recipients</div>
                            <div className="value">{recipientsCount}</div>
                        </div>
                        <div className="stat-box">
                            <div className="label">Est. Cost</div>
                            <div className="value">{totalCost} credits</div>
                        </div>
                        <div className="stat-box">
                            <div className="label">Region</div>
                            <div className="value">{user?.region_id || 'Global'}</div>
                        </div>
                    </div>

                    <div className="preview-box mb-8">
                        <div className="label mb-2">Message Preview</div>
                        <div className="preview-content">{content}</div>
                    </div>

                    <div className="alert alert-warning mb-6">
                        <AlertTriangle size={20} />
                        <span>You are about to send this message to {recipientsCount} farmers. This action cannot be undone.</span>
                    </div>

                    <div className="flex justify-between">
                        <button className="btn btn-outline" onClick={handleBack} disabled={sending}>Back</button>
                        <button className="btn btn-danger" onClick={handleSend} disabled={sending}>
                            {sending ? 'Broadcasting...' : 'Confirm & Send Broadcast'}
                        </button>
                    </div>
                </div>
            )}

            <style jsx>{`
        .stepper { display: flex; justify-content: space-between; max-width: 600px; margin: 0 auto 2rem; }
        .step { display: flex; align-items: center; gap: 0.5rem; opacity: 0.5; position: relative; flex: 1; }
        .step.active { opacity: 1; color: var(--color-primary); font-weight: 600; }
        .step-icon { width: 32px; height: 32px; border-radius: 50%; background: var(--color-surface); border: 2px solid var(--color-border); display: flex; align-items: center; justify-content: center; font-size: 0.875rem; z-index: 2; }
        .step.active .step-icon { background: var(--color-primary); border-color: var(--color-primary); color: white; }
        .step-line { position: absolute; left: 32px; right: -10px; h-top: 50%; height: 2px; background: var(--color-border); z-index: 1; }
        
        .recipient-list { max-height: 300px; overflow-y: auto; border: 1px solid var(--color-border); border-top: none; border-bottom-left-radius: var(--radius-md); border-bottom-right-radius: var(--radius-md); }
        .recipient-header { padding: 0.75rem; background: var(--color-surface-hover); border: 1px solid var(--color-border); border-top-left-radius: var(--radius-md); border-top-right-radius: var(--radius-md); }
        .recipient-row { display: flex; gap: 0.75rem; padding: 0.75rem; border-bottom: 1px solid var(--color-border); cursor: pointer; }
        .recipient-row:hover { background: var(--color-surface-hover); }
        
        .review-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; text-align: center; }
        .stat-box { background: var(--color-background); padding: 1rem; border-radius: var(--radius-md); border: 1px solid var(--color-border); }
        .stat-box .label { font-size: 0.75rem; color: var(--color-primary-light); text-transform: uppercase; letter-spacing: 0.05em; }
        .stat-box .value { font-size: 1.5rem; font-weight: 700; color: var(--color-primary); }
        
        .preview-content { padding: 1rem; background: #fff; border: 1px dashed var(--color-border); border-radius: var(--radius-md); font-family: monospace; white-space: pre-wrap; }
      `}</style>
        </div>
    );
};

export default BatchMessageWizard;
