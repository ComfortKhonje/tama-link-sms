import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
    Mail, FileText, Send, Clock, Edit3,
    Users, ChevronRight, Save, CheckCircle,
    AlertTriangle, X, Search, Filter,
    Check
} from 'lucide-react';
import { useAuth } from './context/AuthContext';
import structureService from './services/structureService';
import farmerService from './services/farmerService';

const StepIndicator = ({ step }) => (
    <div className="steps-row">
        {[1, 2, 3, 4].map(s => (
            <div key={s} className={`step-dot ${s <= step ? 'active' : ''} ${s === step ? 'current' : ''}`}>
                <span className="step-num">{s}</span>
                <span className="step-label">
                    {s === 1 ? 'Audience' : s === 2 ? 'Message' : s === 3 ? 'Options' : 'Review'}
                </span>
                {s < 4 && <div className="step-line" />}
            </div>
        ))}
    </div>
);

const Composer = ({
    step, setStep, audience, setAudience, messageBody, setMessageBody,
    templateName, setTemplateName, recipientCount, charCount, segmentCount,
    handleSend, user, hierarchy, farmers
}) => {
    const [selectedAreaId, setSelectedAreaId] = useState('');
    const [selectedClubId, setSelectedClubId] = useState('');
    const [farmerSearch, setFarmerSearch] = useState('');

    const filteredFarmers = useMemo(() => {
        if (!farmerSearch || farmerSearch.length < 2) return [];
        return farmers.filter(f =>
            f.full_name?.toLowerCase().includes(farmerSearch.toLowerCase()) ||
            f.farmer_id_code?.toLowerCase().includes(farmerSearch.toLowerCase())
        ).slice(0, 10);
    }, [farmers, farmerSearch]);

    const selectedFarmer = useMemo(() => {
        if (audience.type === 'INDIVIDUAL' && audience.selection[0]) {
            return farmers.find(f => f.id === parseInt(audience.selection[0]));
        }
        return null;
    }, [farmers, audience]);

    const areas = useMemo(() => {
        const region = hierarchy.find(r => r.id === `R${user?.region_id}`);
        return region ? region.children : [];
    }, [hierarchy, user]);

    const clubs = useMemo(() => {
        if (!selectedAreaId) return [];
        const area = areas.find(a => a.id === selectedAreaId);
        return area ? area.children : [];
    }, [areas, selectedAreaId]);

    const isStep1Valid = useMemo(() => {
        if (audience.type === 'REGION') return true;
        return audience.selection.length > 0 && audience.selection[0] !== '';
    }, [audience]);

    return (
        <div className="composer-container card">
            <div className="composer-header">
                <h2>New Broadcast</h2>
                <StepIndicator step={step} />
            </div>

            <div className="composer-body">
                {/* Step 1: Audience */}
                {step === 1 && (
                    <div className="step-content">
                        <h3>Select Audience</h3>
                        <div className="audience-options">
                            {/* Region Option */}
                            <label className={`option-card ${audience.type === 'REGION' ? 'selected' : ''}`}>
                                <input type="radio" name="aud" checked={audience.type === 'REGION'} onChange={() => setAudience({ ...audience, type: 'REGION', selection: [`R${user?.region_id}`] })} />
                                <div className="opt-info">
                                    <span className="opt-title">Entire Region</span>
                                    <span className="opt-desc">All farmers in your region</span>
                                </div>
                            </label>

                            {/* Area Option */}
                            <div className={`option-card flex-col ${audience.type === 'AREA' ? 'selected' : ''}`}>
                                <div className="flex w-full items-center gap-4">
                                    <input type="radio" name="aud" checked={audience.type === 'AREA'} onChange={() => setAudience({ ...audience, type: 'AREA', selection: [] })} />
                                    <div className="opt-info">
                                        <span className="opt-title">Specific Area</span>
                                        <span className="opt-desc">Target by District/Zone</span>
                                    </div>
                                </div>
                                {audience.type === 'AREA' && (
                                    <select
                                        className="form-control mt-2"
                                        value={selectedAreaId}
                                        onChange={(e) => {
                                            setSelectedAreaId(e.target.value);
                                            setAudience({ ...audience, selection: e.target.value ? [e.target.value] : [] });
                                        }}
                                    >
                                        <option value="">Select Area...</option>
                                        {areas.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                                    </select>
                                )}
                            </div>

                            {/* Club Option */}
                            <div className={`option-card flex-col ${audience.type === 'CLUB' ? 'selected' : ''}`}>
                                <div className="flex w-full items-center gap-4">
                                    <input type="radio" name="aud" checked={audience.type === 'CLUB'} onChange={() => setAudience({ ...audience, type: 'CLUB', selection: [] })} />
                                    <div className="opt-info">
                                        <span className="opt-title">Specific Club</span>
                                        <span className="opt-desc">Target individual clubs</span>
                                    </div>
                                </div>
                                {audience.type === 'CLUB' && (
                                    <div className="flex flex-col gap-2 mt-2 w-full">
                                        <select
                                            className="form-control"
                                            value={selectedAreaId}
                                            onChange={(e) => {
                                                setSelectedAreaId(e.target.value);
                                                setSelectedClubId('');
                                                setAudience({ ...audience, selection: [] });
                                            }}
                                        >
                                            <option value="">Filter by Area...</option>
                                            {areas.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                                        </select>
                                        <select
                                            className="form-control"
                                            value={selectedClubId}
                                            onChange={(e) => {
                                                setSelectedClubId(e.target.value);
                                                setAudience({ ...audience, selection: e.target.value ? [e.target.value] : [] });
                                            }}
                                            disabled={!selectedAreaId}
                                        >
                                            <option value="">Select Club...</option>
                                            {clubs.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                        </select>
                                    </div>
                                )}
                            </div>

                            {/* Individual Option */}
                            <div className={`option-card flex-col ${audience.type === 'INDIVIDUAL' ? 'selected' : ''}`}>
                                <div className="flex w-full items-center gap-4">
                                    <input type="radio" name="aud" checked={audience.type === 'INDIVIDUAL'} onChange={() => setAudience({ ...audience, type: 'INDIVIDUAL', selection: [] })} />
                                    <div className="opt-info">
                                        <span className="opt-title">Individual Farmer</span>
                                        <span className="opt-desc">Send direct to one person</span>
                                    </div>
                                </div>
                                {audience.type === 'INDIVIDUAL' && (
                                    <div className="flex flex-col gap-2 mt-2 w-full relative">
                                        {selectedFarmer ? (
                                            <div className="selected-entity-chip">
                                                <span>{selectedFarmer.full_name} ({selectedFarmer.farmer_id_code})</span>
                                                <button onClick={() => setAudience({ ...audience, selection: [] })}><X size={14} /></button>
                                            </div>
                                        ) : (
                                            <>
                                                <div className="search-box">
                                                    <Search size={16} />
                                                    <input
                                                        type="text"
                                                        placeholder="Search farmer name or ID..."
                                                        className="form-control"
                                                        value={farmerSearch}
                                                        onChange={(e) => setFarmerSearch(e.target.value)}
                                                    />
                                                </div>
                                                {filteredFarmers.length > 0 ? (
                                                    <div className="search-results-dropdown">
                                                        {filteredFarmers.map(f => (
                                                            <div
                                                                key={f.id}
                                                                className="result-item"
                                                                onClick={() => {
                                                                    setAudience({ ...audience, selection: [f.id.toString()] });
                                                                    setFarmerSearch('');
                                                                }}
                                                            >
                                                                <span className="name">{f.full_name}</span>
                                                                <span className="code">{f.farmer_id_code}</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                ) : farmerSearch.length >= 2 ? (
                                                    <div className="search-no-results">No farmers found...</div>
                                                ) : (
                                                    <div className="search-prompt">Type 2+ characters to search...</div>
                                                )}
                                            </>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                        <div className="realtime-counter">
                            <Users size={16} />
                            <span>Estimated Recipients: <strong>{recipientCount}</strong></span>
                        </div>
                    </div>
                )}

                {/* Step 2: Message Body */}
                {step === 2 && (
                    <div className="step-content">
                        <h3>Compose Message</h3>
                        <textarea
                            className="msg-input"
                            placeholder="Type your message here..."
                            value={messageBody}
                            onChange={e => setMessageBody(e.target.value)}
                            rows={8}
                        />
                        <div className="msg-meta">
                            <span className={charCount > 160 ? 'text-warning' : ''}>{charCount} characters</span>
                            <span className="dot">•</span>
                            <span>{segmentCount} segment(s)</span>
                        </div>
                    </div>
                )}

                {/* Step 3: Template Options */}
                {step === 3 && (
                    <div className="step-content">
                        <h3>Templates & Save</h3>
                        <div className="template-actions">
                            <div className="input-group">
                                <label>Save as Template (Optional)</label>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="Template Name..."
                                        value={templateName}
                                        onChange={e => setTemplateName(e.target.value)}
                                    />
                                    <button className="btn btn-outline" disabled={!templateName}>
                                        <Save size={16} /> Save
                                    </button>
                                </div>
                            </div>

                            <div className="divider">OR</div>

                            <div className="saved-templates">
                                <h4>Load Template</h4>
                                <div className="template-list">
                                    <button className="template-chip" onClick={() => setMessageBody('Meeting Reminder: Please attend the club meeting tomorrow at 9 AM.')}>Meeting Reminder</button>
                                    <button className="template-chip" onClick={() => setMessageBody('Weather Alert: Heavy rains expected. Secure your crops.')}>Weather Alert</button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Step 4: Review */}
                {step === 4 && (
                    <div className="step-content review-step">
                        <h3>Review & Send</h3>
                        <div className="review-card">
                            <div className="review-row">
                                <span className="label">Audience</span>
                                <span className="value">
                                    {audience.type === 'INDIVIDUAL' && selectedFarmer
                                        ? `Individual: ${selectedFarmer.full_name}`
                                        : `${audience.type} (${recipientCount} recipients)`
                                    }
                                </span>
                            </div>
                            <div className="review-msg-box">
                                <div className="msg-preview-label">Message Preview:</div>
                                <p>{messageBody || '(No content)'}</p>
                            </div>
                            {user?.role === 'MESSAGING_OFFICER' && (
                                <div className="approval-notice">
                                    <AlertTriangle size={16} className="text-warning" />
                                    <span>This message will require Manager approval.</span>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>

            <div className="composer-footer">
                <button
                    className="btn btn-outline"
                    onClick={() => setStep(s => Math.max(1, s - 1))}
                    disabled={step === 1}
                >
                    Back
                </button>
                {step < 4 ? (
                    <button
                        className="btn btn-primary"
                        onClick={() => setStep(s => Math.min(4, s + 1))}
                        disabled={(step === 1 && !isStep1Valid) || (step === 2 && !messageBody)}
                    >
                        Next <ChevronRight size={16} />
                    </button>
                ) : (
                    <button className="btn btn-primary" onClick={handleSend}>
                        <Send size={16} className="mr-2" />
                        {user?.role === 'MESSAGING_OFFICER' ? 'Submit for Approval' : 'Send Message'}
                    </button>
                )}
            </div>
        </div>
    );
};

const MessageList = ({ type, items, onApprove, onReject }) => (
    <div className="message-list-container card">
        <div className="list-header">
            <h3>{type.charAt(0).toUpperCase() + type.slice(1)}</h3>
        </div>
        <div className="message-list">
            {items.length === 0 ? (
                <div className="empty-state">No messages.</div>
            ) : items.map(msg => (
                <div key={msg.id} className="message-item" style={{ cursor: 'pointer' }} onClick={() => console.log('Preview:', msg)}>
                    <div className="msg-main">
                        <div className="msg-top">
                            <span className="msg-audience">{msg.audience}</span>
                            <span className="msg-date">{msg.date}</span>
                        </div>
                        <p className="msg-content">{msg.content}</p>
                        <div className="msg-meta-row">
                            <div className="meta-badge">{msg.type}</div>
                            {msg.author && <span className="meta-author">by {msg.author}</span>}
                            {msg.cost && <span className="meta-cost">MWK {msg.cost.toLocaleString()}</span>}
                        </div>
                    </div>
                    <div className="msg-status">
                        {type === 'approvals' ? (
                            <div className="actions" onClick={e => e.stopPropagation()}>
                                <button className="btn-approve" onClick={() => onApprove(msg.id)}>Approve</button>
                                <button className="btn-reject" onClick={() => onReject(msg.id)}>Reject</button>
                            </div>
                        ) : (
                            <div className={`status-pill ${msg.status?.toLowerCase()}`}>
                                {msg.status || 'DRAFT'}
                                {msg.deliveryRate && <span className="rate">({msg.deliveryRate})</span>}
                            </div>
                        )}
                    </div>
                </div>
            ))}
        </div>
    </div>
);

const Sidebar = ({ activeFolder, setActiveFolder, setStep, draftCount, approvalCount, isAdmin }) => (
    <div className="msg-sidebar card">
        <button className="btn-compose" onClick={() => { setActiveFolder('compose'); setStep(1); }}>
            <Edit3 size={18} /> Compose
        </button>
        <nav className="folder-list">
            <button className={`folder-item ${activeFolder === 'sent' ? 'active' : ''}`} onClick={() => setActiveFolder('sent')}>
                <CheckCircle size={18} /> History
            </button>
            <button className={`folder-item ${activeFolder === 'drafts' ? 'active' : ''}`} onClick={() => setActiveFolder('drafts')}>
                <FileText size={18} /> Drafts
                <span className="badge">{draftCount}</span>
            </button>
            <button className={`folder-item ${activeFolder === 'templates' ? 'active' : ''}`} onClick={() => setActiveFolder('templates')}>
                <Save size={18} /> Templates
            </button>
            {isAdmin && (
                <button className={`folder-item ${activeFolder === 'approvals' ? 'active' : ''}`} onClick={() => setActiveFolder('approvals')}>
                    <AlertTriangle size={18} /> Approvals
                    <span className="badge alert">{approvalCount}</span>
                </button>
            )}
        </nav>
    </div>
);

const Messaging = () => {
    const { user } = useAuth();
    const [searchParams] = useSearchParams();
    const [activeFolder, setActiveFolder] = useState('compose');

    const [step, setStep] = useState(1);
    const [audience, setAudience] = useState({ type: 'REGION', selection: [] });
    const [messageBody, setMessageBody] = useState('');
    const [templateName, setTemplateName] = useState('');

    const [hierarchy, setHierarchy] = useState([]);
    const [farmers, setFarmers] = useState([]);

    useEffect(() => {
        structureService.getHierarchy()
            .then(data => setHierarchy(data))
            .catch(err => console.error('Failed to load structure', err));

        farmerService.getAll()
            .then(data => setFarmers(data))
            .catch(err => console.error('Failed to load farmers', err));
    }, []);

    const charCount = messageBody.length;
    const segmentCount = Math.ceil(charCount / 160) || 1;
    const recipientCount = useMemo(() => {
        if (audience.type === 'REGION') {
            return farmers.filter(f => f.region_id === user?.region_id).length;
        }
        if (audience.type === 'AREA' && audience.selection[0]) {
            const areaId = parseInt(audience.selection[0].replace('A', ''));
            return farmers.filter(f => f.area_id === areaId).length;
        }
        if (audience.type === 'CLUB' && audience.selection[0]) {
            const clubId = parseInt(audience.selection[0].replace('C', ''));
            return farmers.filter(f => f.club_id === clubId).length;
        }
        if (audience.type === 'INDIVIDUAL' && audience.selection[0]) return 1;
        return 0;
    }, [audience, farmers, user]);

    const mockMessages = {
        approvals: [
            { id: 1, type: 'BROADCAST', audience: 'Area: Mzuzu West', content: 'Meeting delayed to 2 PM.', author: 'Messaging Officer', cost: 4500, date: '10 mins ago' },
            { id: 2, type: 'BROADCAST', audience: 'Club: Viphya', content: 'Fertilizer inputs ready for pickup.', author: 'Data Officer', cost: 1200, date: '1 hour ago' }
        ],
        sent: [
            { id: 3, type: 'BROADCAST', audience: 'Region: North', content: 'Q2 Reports are due next week.', status: 'DELIVERED', deliveryRate: '98%', cost: 150000, date: 'Yesterday' },
            { id: 4, type: 'DIRECT', audience: 'John Doe', content: 'Please update your records.', status: 'SENT', deliveryRate: '100%', cost: 15, date: '2 days ago' },
            { id: 5, type: 'BROADCAST', audience: 'Club: Ekwendeni', content: 'Weather warning: heavy rains.', status: 'FAILED', deliveryRate: '45%', cost: 850, date: '3 days ago' }
        ],
        drafts: [
            { id: 6, audience: 'Region: North', content: 'Draft: Monthly newsletter...', date: 'Last week' }
        ],
        templates: []
    };

    useEffect(() => {
        const to = searchParams.get('to');
        if (to) {
            setActiveFolder('compose');
            setAudience({ type: 'INDIVIDUAL', selection: [to] });
            setStep(1);
        }
    }, [searchParams]);

    const handleSend = () => {
        alert(`Message ${user?.role === 'MESSAGING_OFFICER' ? 'submitted for approval' : 'sent'} to ${recipientCount} recipients!`);
        setActiveFolder('sent');
        setStep(1); setMessageBody(''); setAudience({ type: 'REGION', selection: [] });
    };

    const handleApprove = (id) => {
        if (confirm('Approve this message for immediate delivery?')) {
            alert(`Message ${id} Approved and Sent.`);
        }
    };

    const handleReject = (id) => {
        const reason = prompt('Reason for rejection:');
        if (reason) alert(`Message ${id} Rejected. Reason: ${reason}`);
    };

    return (
        <div className="messaging-layout">
            <Sidebar
                activeFolder={activeFolder}
                setActiveFolder={setActiveFolder}
                setStep={setStep}
                draftCount={mockMessages.drafts.length}
                approvalCount={mockMessages.approvals.length}
                isAdmin={['REGIONAL_MANAGER', 'HQ_ADMIN'].includes(user?.role)}
            />

            <main className="msg-content-area">
                {activeFolder === 'compose' ? (
                    <Composer
                        step={step}
                        setStep={setStep}
                        audience={audience}
                        setAudience={setAudience}
                        messageBody={messageBody}
                        setMessageBody={setMessageBody}
                        templateName={templateName}
                        setTemplateName={setTemplateName}
                        recipientCount={recipientCount}
                        charCount={charCount}
                        segmentCount={segmentCount}
                        handleSend={handleSend}
                        user={user}
                        hierarchy={hierarchy}
                        farmers={farmers}
                    />
                ) : (
                    <MessageList
                        type={activeFolder}
                        items={mockMessages[activeFolder] || []}
                        onApprove={handleApprove}
                        onReject={handleReject}
                    />
                )}
            </main>
            <style jsx>{`
                .messaging-layout {
                    display: grid;
                    grid-template-columns: 240px 1fr;
                    gap: 1.5rem;
                    height: calc(100vh - 120px);
                    overflow: hidden;
                    padding: 1.5rem;
                }
                .msg-content-area {
                    height: 100%;
                    overflow: hidden;
                    display: flex;
                    flex-direction: column;
                }

                /* Sidebar */
                .msg-sidebar {
                    padding: 1.5rem;
                    height: 100%;
                    background: white;
                    border-radius: var(--radius-lg);
                    box-shadow: var(--shadow-sm);
                }
                .btn-compose {
                    width: 100%;
                    padding: 0.875rem;
                    background: var(--color-primary);
                    color: white;
                    border: none;
                    border-radius: var(--radius-md);
                    font-weight: 600;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 0.625rem;
                    margin-bottom: 2rem;
                    cursor: pointer;
                    box-shadow: 0 4px 6px -1px rgba(14, 116, 144, 0.2);
                    transition: all 0.2s;
                }
                .btn-compose:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 10px 15px -3px rgba(14, 116, 144, 0.3);
                }
                .folder-list {
                    display: flex;
                    flex-direction: column;
                    gap: 0.5rem;
                }
                .folder-item {
                    display: flex;
                    align-items: center;
                    gap: 0.875rem;
                    padding: 0.875rem 1rem;
                    background: none;
                    border: none;
                    border-radius: var(--radius-md);
                    color: var(--color-text-muted);
                    cursor: pointer;
                    font-weight: 500;
                    width: 100%;
                    text-align: left;
                    transition: all 0.2s;
                }
                .folder-item:hover { background: #f8fafc; color: var(--color-primary); }
                .folder-item.active { background: #f0f9ff; color: var(--color-primary); font-weight: 600; }
                .badge { margin-left: auto; background: var(--color-border); padding: 0.125rem 0.5rem; border-radius: 99px; font-size: 0.75rem; }
                .badge.alert { background: #fee2e2; color: #ef4444; }

                /* Composer */
                .composer-container {
                    height: 100%;
                    display: flex;
                    flex-direction: column;
                    padding: 0;
                    overflow: hidden;
                    background: white;
                    border-radius: var(--radius-lg);
                    box-shadow: var(--shadow-sm);
                }
                .composer-header {
                    padding: 1.5rem 2rem;
                    border-bottom: 1px solid var(--color-border);
                }
                .composer-header h2 { font-size: 1.5rem; font-weight: 700; color: var(--color-primary); margin-bottom: 1.25rem; }

                /* Step Indicator */
                .steps-row { display: flex; align-items: center; gap: 1rem; }
                .step-dot { display: flex; align-items: center; gap: 0.625rem; opacity: 0.4; transition: opacity 0.3s; }
                .step-dot.active { opacity: 1; }
                .step-num { width: 28px; height: 28px; background: #e2e8f0; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 0.875rem; font-weight: 700; color: #64748b; }
                .step-dot.active .step-num { background: var(--color-primary); color: white; }
                .step-dot.current .step-num { ring: 4px solid #f0f9ff; }
                .step-label { font-size: 0.875rem; font-weight: 600; }
                .step-line { width: 40px; height: 2px; background: #e2e8f0; }
                .step-dot.active .step-line { background: var(--color-primary); }

                /* Body */
                .composer-body { flex: 1; padding: 2rem; overflow-y: auto; background: white; }
                .step-content h3 { margin-bottom: 1.5rem; font-size: 1.25rem; font-weight: 700; color: var(--color-primary); }
                
                /* Step 1 */
                .audience-options { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1.25rem; }
                .flex-col { flex-direction: column !important; align-items: stretch !important; }
                .option-card {
                    display: flex; align-items: center; gap: 1rem;
                    padding: 1.5rem;
                    border: 2px solid #f1f5f9;
                    border-radius: var(--radius-lg);
                    cursor: pointer;
                    transition: all 0.2s;
                    background: white;
                }
                .option-card:hover { border-color: #e2e8f0; transform: translateY(-2px); box-shadow: var(--shadow-sm); }
                .option-card.selected { border-color: var(--color-primary); background: #f0f9ff; }
                .opt-info { flex: 1; display: flex; flex-direction: column; }
                .opt-title { font-weight: 700; font-size: 1.125rem; color: var(--color-primary); margin-bottom: 0.25rem; }
                .opt-desc { font-size: 0.875rem; color: var(--color-text-muted); }

                .realtime-counter { margin-top: 2.5rem; display: flex; align-items: center; gap: 0.875rem; color: var(--color-primary); background: #f8fafc; padding: 1.5rem; border-radius: var(--radius-lg); border: 1px solid #e2e8f0; }
                .realtime-counter strong { font-size: 1.25rem; color: var(--color-accent); }

                .search-box { position: relative; width: 100%; }
                .search-box svg { position: absolute; left: 0.75rem; top: 50%; transform: translateY(-50%); color: var(--color-text-muted); pointer-events: none; }
                .search-box .form-control { padding-left: 2.5rem; width: 100%; }
                .search-results-dropdown { position: absolute; top: calc(100% + 4px); left: 0; right: 0; background: white; border: 1px solid var(--color-border); border-radius: var(--radius-md); box-shadow: var(--shadow-lg); z-index: 100; max-height: 200px; overflow-y: auto; }
                .result-item { padding: 0.75rem 1rem; cursor: pointer; display: flex; flex-direction: column; transition: background 0.2s; }
                .result-item:hover { background: #f0f9ff; }
                .result-item .name { font-weight: 600; font-size: 0.875rem; color: var(--color-primary); }
                .result-item .code { font-size: 0.75rem; color: var(--color-text-muted); }
                .selected-entity-chip { display: flex; align-items: center; justify-content: space-between; padding: 0.5rem 1rem; background: var(--color-primary); color: white; border-radius: 99px; font-size: 0.875rem; font-weight: 600; }
                .selected-entity-chip button { background: none; border: none; color: white; cursor: pointer; display: flex; align-items: center; padding: 0.25rem; }
                .search-no-results, .search-prompt { padding: 0.75rem 1rem; font-size: 0.875rem; color: var(--color-text-muted); font-style: italic; background: #f8fafc; border: 1px dashed #e2e8f0; border-radius: var(--radius-md); text-align: center; }

                /* Step 2 */
                .msg-input { 
                    width: 100%; 
                    padding: 1.5rem; 
                    border: 2px solid #f1f5f9; 
                    border-radius: var(--radius-lg); 
                    resize: none; 
                    font-family: inherit; 
                    font-size: 1.125rem;
                    min-height: 250px;
                    line-height: 1.6;
                    transition: all 0.2s;
                }
                .msg-input:focus { outline: none; border-color: var(--color-primary); background: white; box-shadow: 0 0 0 4px rgba(14, 116, 144, 0.1); }
                .msg-meta { display: flex; justify-content: flex-end; gap: 0.75rem; margin-top: 1rem; font-size: 0.9375rem; color: var(--color-text-muted); font-weight: 500; }
                
                /* Step 3 */
                .template-list { display: flex; flex-wrap: wrap; gap: 0.75rem; margin-top: 1.25rem; }
                .template-chip { padding: 0.625rem 1.25rem; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 99px; cursor: pointer; font-size: 0.875rem; font-weight: 600; transition: all 0.2s; }
                .template-chip:hover { background: #f0f9ff; color: var(--color-primary); border-color: var(--color-primary); }
                .divider { margin: 2rem 0; text-align: center; color: var(--color-text-muted); font-size: 0.8125rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; position: relative; }
                .divider::before, .divider::after { content: ''; position: absolute; top: 50%; width: 45%; height: 1px; background: #e2e8f0; }
                .divider::before { left: 0; } .divider::after { right: 0; }
                .form-control { padding: 0.75rem 1rem; border: 2px solid #f1f5f9; border-radius: var(--radius-md); font-size: 1rem; transition: all 0.2s; }
                .form-control:focus { outline: none; border-color: var(--color-primary); }

                /* Step 4 */
                .review-card { background: #f8fafc; padding: 2rem; border-radius: var(--radius-lg); border: 2px solid #f1f5f9; }
                .review-row { display: flex; justify-content: space-between; padding: 1rem 0; border-bottom: 1px solid #e2e8f0; }
                .review-row:last-of-type { border-bottom: none; }
                .review-row .label { font-weight: 600; color: var(--color-text-muted); }
                .review-row .value { font-weight: 700; color: var(--color-primary); }
                .review-msg-box { margin-top: 1.5rem; padding: 1.5rem; background: white; border: 2px dashed #e2e8f0; border-radius: var(--radius-md); }
                .msg-preview-label { font-size: 0.875rem; font-weight: 700; color: var(--color-text-muted); margin-bottom: 0.75rem; text-transform: uppercase; }
                .review-msg-box p { line-height: 1.6; color: var(--color-text-main); font-size: 1.125rem; }
                .approval-notice { display: flex; align-items: center; gap: 0.75rem; margin-top: 1.5rem; color: #b45309; font-size: 0.9375rem; font-weight: 600; background: #fffbeb; padding: 1rem; border-radius: var(--radius-md); }

                /* Message Lists */
                .message-list-container {
                    height: 100%;
                    overflow: hidden;
                    display: flex;
                    flex-direction: column;
                    background: white;
                    border-radius: var(--radius-lg);
                    box-shadow: var(--shadow-sm);
                }
                .list-header { padding: 1.5rem 2rem; border-bottom: 1px solid var(--color-border); }
                .list-header h3 { font-size: 1.5rem; font-weight: 700; color: var(--color-primary); }
                .message-list { flex: 1; overflow-y: auto; }
                .empty-state { padding: 4rem 2rem; text-align: center; color: var(--color-text-muted); }
                
                .message-item {
                    padding: 1.5rem 2rem;
                    border-bottom: 1px solid var(--color-border);
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-start;
                    transition: all 0.2s;
                }
                .message-item:hover { background: #f8fafc; }
                
                .msg-main { flex: 1; padding-right: 2rem; }
                .msg-top { display: flex; justify-content: space-between; margin-bottom: 0.5rem; }
                .msg-audience { font-weight: 700; font-size: 1rem; color: var(--color-primary); }
                .msg-date { font-size: 0.8125rem; color: var(--color-text-muted); font-weight: 500; }
                .msg-content { color: var(--color-text-main); font-size: 1rem; margin-bottom: 0.75rem; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; line-height: 1.5; }
                .msg-meta-row { display: flex; gap: 1rem; font-size: 0.8125rem; color: var(--color-text-muted); align-items: center; font-weight: 500; }
                .meta-badge { background: #f1f5f9; padding: 0.25rem 0.625rem; border-radius: 6px; font-weight: 700; color: #475569; }
                
                .msg-status { min-width: 120px; text-align: right; }
                .status-pill { display: inline-block; padding: 0.375rem 0.875rem; border-radius: 99px; font-size: 0.8125rem; font-weight: 700; letter-spacing: 0.025em; }
                .status-pill.delivered { background: #ecfdf5; color: #059669; }
                .status-pill.sent { background: #eff6ff; color: #2563eb; }
                .status-pill.failed { background: #fef2f2; color: #dc2626; }
                .rate { margin-left: 0.375rem; font-weight: 500; opacity: 0.9; }
                
                .actions { display: flex; gap: 0.625rem; justify-content: flex-end; }
                .btn-approve { padding: 0.5rem 1rem; background: #059669; color: white; border: none; border-radius: var(--radius-md); cursor: pointer; font-size: 0.8125rem; font-weight: 700; transition: all 0.2s; }
                .btn-approve:hover { background: #047857; transform: translateY(-1px); }
                .btn-reject { padding: 0.5rem 1rem; background: white; border: 2px solid #ef4444; color: #ef4444; border-radius: var(--radius-md); cursor: pointer; font-size: 0.8125rem; font-weight: 700; transition: all 0.2s; }
                .btn-reject:hover { background: #fef2f2; transform: translateY(-1px); }
                
                /* Footer */
                .composer-footer { 
                    padding: 1.5rem 2rem; 
                    border-top: 1px solid var(--color-border); 
                    display: flex; 
                    justify-content: space-between;
                    background: white;
                    position: sticky;
                    bottom: 0;
                    z-index: 10;
                }
                
                .mr-2 { margin-right: 0.5rem; }
            `}</style>
        </div>
    );
};

export default Messaging;
