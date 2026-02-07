import React, { useState } from 'react';
import {
    Users, Shield, Landmark, Gavel, FileText, Activity,
    Plus, Search, Lock, Power, Archive, Check, AlertTriangle
} from 'lucide-react';
import { useAuth } from './context/AuthContext';

const Settings = () => {
    const { user } = useAuth();
    const [activeSection, setActiveSection] = useState('users');

    // Role Checks
    const isHQ = user?.role === 'HQ_ADMIN';
    const isManager = user?.role === 'REGIONAL_MANAGER';
    const isOfficer = user?.role === 'MESSAGING_OFFICER';

    // Mock Data
    const users = [
        { id: 1, name: 'Alice', role: 'MESSAGING_OFFICER', status: 'Active', region: 'North' },
        { id: 2, name: 'Bob', role: 'DATA_OFFICER', status: 'Active', region: 'North' },
        { id: 3, name: 'Charlie', role: 'REGIONAL_MANAGER', status: 'Frozen', region: 'Central' },
    ];

    const templates = [
        { id: 1, name: 'Meeting Reminder', content: 'Reminder: Club meeting tomorrow...', status: 'Active' },
        { id: 2, name: 'Weather Alert', content: 'Heavy rain expected...', status: 'Active' },
    ];

    const auditLogs = [
        { id: 1, event: 'User Created', details: 'Added new Messaging Officer', user: 'HQ Admin', time: '2h ago' },
        { id: 2, event: 'Region Frozen', details: 'Central Region frozen due to audit', user: 'HQ Admin', time: '1d ago' },
    ];

    // Sub-Sections
    const UserManagement = () => (
        <div className="settings-panel fade-in">
            <div className="panel-header">
                <h3>User Management</h3>
                <button className="btn btn-primary"><Plus size={16} className="mr-2" /> Add User</button>
            </div>
            <div className="panel-content">
                <div className="search-bar mb-4">
                    <Search size={16} />
                    <input type="text" placeholder="Search users..." />
                </div>
                <div className="table-responsive card">
                    <table>
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Role</th>
                                <th>Region</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map(u => (
                                <tr key={u.id}>
                                    <td>{u.name}</td>
                                    <td><span className="badge badge-neutral">{u.role.replace('_', ' ')}</span></td>
                                    <td>{u.region}</td>
                                    <td>
                                        <span className={`badge ${u.status === 'Active' ? 'badge-success' : 'badge-danger'}`}>
                                            {u.status}
                                        </span>
                                    </td>
                                    <td>
                                        <button className="btn-link text-danger">Deactivate</button>
                                        <span className="sep">|</span>
                                        <button className="btn-link">Reset Pass</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );

    const RegionControl = () => (
        <div className="settings-panel fade-in">
            <div className="panel-header">
                <h3>Region & Access Control</h3>
            </div>
            <div className="panel-content">
                <div className="card region-card">
                    <div className="region-info">
                        <h4>North Region</h4>
                        <span className="badge badge-success">Active</span>
                    </div>
                    <p className="text-muted text-sm my-2">Managing 12,450 farmers. Last audit: 1 week ago.</p>
                    <div className="region-actions">
                        <button className="btn btn-outline text-danger"><Lock size={16} className="mr-2" /> Freeze Messaging</button>
                    </div>
                </div>
                <div className="card region-card mt-4">
                    <div className="region-info">
                        <h4>Central Region</h4>
                        <span className="badge badge-danger">Frozen</span>
                    </div>
                    <p className="text-muted text-sm my-2">Reason: Irregular activity detected on Jan 24.</p>
                    <div className="region-actions">
                        <button className="btn btn-outline text-success"><Power size={16} className="mr-2" /> Unfreeze</button>
                    </div>
                </div>
            </div>
        </div>
    );

    const FarmerStructure = () => (
        <div className="settings-panel fade-in">
            <div className="panel-header">
                <h3>Farmer Structure Management</h3>
            </div>
            <p className="text-muted mb-4">Assign Areas and associate Clubs with logical zones.</p>
            <div className="structure-grid">
                <div className="card">
                    <h4>Areas</h4>
                    <ul className="list-group">
                        <li>Mzuzu West <span className="float-right text-muted">12 Clubs</span></li>
                        <li>Rumphi <span className="float-right text-muted">8 Clubs</span></li>
                    </ul>
                    <button className="btn btn-sm btn-outline mt-3 w-100"><Plus size={14} /> Add Area</button>
                </div>
                <div className="card">
                    <h4>Unassigned Clubs</h4>
                    <ul className="list-group">
                        <li>Ekwendeni Club <button className="btn-link text-sm float-right">Assign</button></li>
                        <li>Bwengu Club <button className="btn-link text-sm float-right">Assign</button></li>
                    </ul>
                </div>
            </div>
        </div>
    );

    const Governance = () => (
        <div className="settings-panel fade-in">
            <div className="panel-header">
                <h3>Messaging Governance</h3>
            </div>
            <div className="card p-4">
                <div className="setting-row">
                    <div>
                        <h4>Require Manager Approval</h4>
                        <p className="text-muted text-sm">If enabled, Messaging Officers cannot send broadcasts without approval.</p>
                    </div>
                    <div className="toggle-switch">
                        <input type="checkbox" defaultChecked />
                        <span className="slider"></span>
                    </div>
                </div>
                {isOfficer && (
                    <div className="alert-box info mt-4">
                        <Activity size={16} />
                        <span>Your account requires approval for all broadcasts exceeding 1,000 recipients.</span>
                    </div>
                )}
            </div>
        </div>
    );

    const Templates = () => (
        <div className="settings-panel fade-in">
            <div className="panel-header">
                <h3>Message Templates</h3>
                <button className="btn btn-primary"><Plus size={16} className="mr-2" /> New Template</button>
            </div>
            <div className="template-list">
                {templates.map(t => (
                    <div key={t.id} className="card template-card">
                        <div className="tpl-header">
                            <h4>{t.name}</h4>
                            <div className="tpl-actions">
                                <button className="btn-icon"><Edit3 size={16} /></button>
                                <button className="btn-icon text-danger"><Archive size={16} /></button>
                            </div>
                        </div>
                        <p className="text-muted text-sm">{t.content}</p>
                    </div>
                ))}
            </div>
        </div>
    );

    const AuditTrail = () => (
        <div className="settings-panel fade-in">
            <div className="panel-header">
                <h3>System Audit Trail</h3>
            </div>
            <div className="card table-responsive">
                <table>
                    <thead>
                        <tr>
                            <th>Time</th>
                            <th>Event</th>
                            <th>Details</th>
                            <th>User</th>
                        </tr>
                    </thead>
                    <tbody>
                        {auditLogs.map(log => (
                            <tr key={log.id}>
                                <td className="text-muted text-sm">{log.time}</td>
                                <td className="font-medium">{log.event}</td>
                                <td>{log.details}</td>
                                <td>{log.user}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );

    // Navigation Items
    const navItems = [
        { id: 'users', label: 'User Management', icon: Users, show: isHQ || isManager },
        { id: 'regions', label: 'Region Control', icon: Shield, show: isHQ },
        { id: 'structure', label: 'Farmer Structure', icon: Landmark, show: isManager },
        { id: 'governance', label: 'Governance', icon: Gavel, show: isManager || isOfficer },
        { id: 'templates', label: 'Templates', icon: FileText, show: true }, // Everyone needs templates?
        { id: 'audit', label: 'Audit Trail', icon: Activity, show: isHQ || isManager },
    ].filter(item => item.show);

    return (
        <div className="settings-page">
            <div className="settings-container">
                {/* Sidebar */}
                <div className="settings-nav card">
                    <h2 className="nav-title">Settings</h2>
                    {navItems.map(item => (
                        <button
                            key={item.id}
                            className={`nav-btn ${activeSection === item.id ? 'active' : ''}`}
                            onClick={() => setActiveSection(item.id)}
                        >
                            <item.icon size={18} />
                            <span>{item.label}</span>
                        </button>
                    ))}
                </div>

                {/* Content */}
                <div className="settings-content">
                    {activeSection === 'users' && <UserManagement />}
                    {activeSection === 'regions' && <RegionControl />}
                    {activeSection === 'structure' && <FarmerStructure />}
                    {activeSection === 'governance' && <Governance />}
                    {activeSection === 'templates' && <Templates />}
                    {activeSection === 'audit' && <AuditTrail />}
                </div>
            </div>

            <style jsx>{`
                .settings-page {
                    min-height: 100vh;
                    background: var(--color-background);
                    padding: 2rem;
                }
                .settings-container {
                    max-width: 1100px;
                    margin: 0 auto;
                    display: grid;
                    grid-template-columns: 260px 1fr;
                    gap: 2rem;
                    align-items: start;
                }

                /* Nav */
                .settings-nav {
                    padding: 1rem;
                    position: sticky;
                    top: 2rem;
                    display: flex;
                    flex-direction: column;
                    gap: 0.5rem;
                }
                .nav-title { padding: 0.5rem 1rem; margin-bottom: 0.5rem; font-size: 1.125rem; font-weight: 700; color: var(--color-text-main); }
                .nav-btn {
                    display: flex; align-items: center; gap: 0.75rem;
                    padding: 0.75rem 1rem;
                    background: none;
                    border: none;
                    border-radius: var(--radius-sm);
                    color: var(--color-text-muted);
                    font-weight: 500;
                    cursor: pointer;
                    width: 100%;
                    text-align: left;
                    transition: all 0.2s;
                }
                .nav-btn:hover { background: var(--color-background); color: var(--color-primary); }
                .nav-btn.active { background: #e0f2fe; color: var(--color-primary); font-weight: 600; }

                /* Panels */
                .settings-panel { animation: fadeIn 0.3s ease-in-out; }
                .panel-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; }
                .panel-header h3 { font-size: 1.5rem; font-weight: 600; color: var(--color-text-main); }

                .card { background: white; border: 1px solid var(--color-border); border-radius: var(--radius-md); overflow: hidden; }
                
                /* Tables */
                .table-responsive { width: 100%; overflow-x: auto; }
                table { width: 100%; border-collapse: collapse; }
                th { text-align: left; padding: 1rem; background: #f8fafc; color: var(--color-text-muted); font-size: 0.75rem; text-transform: uppercase; font-weight: 600; }
                td { padding: 1rem; border-top: 1px solid var(--color-border); font-size: 0.875rem; }
                
                .badge { padding: 0.2rem 0.6rem; border-radius: 99px; font-size: 0.75rem; font-weight: 600; }
                .badge-neutral { background: #f1f5f9; color: #475569; }
                .badge-success { background: #dcfce7; color: #16a34a; }
                .badge-danger { background: #fee2e2; color: #dc2626; }
                
                .btn-link { background: none; border: none; font-size: 0.875rem; color: var(--color-primary); cursor: pointer; text-decoration: underline; padding: 0; }
                .btn-link.text-danger { color: #dc2626; }
                .sep { margin: 0 0.5rem; color: var(--color-border); }

                /* Region Cards */
                .region-card { padding: 1.5rem; }
                .region-info { display: flex; justify-content: space-between; align-items: center; }
                
                /* List Groups */
                .list-group { list-style: none; padding: 0; margin: 0; }
                .list-group li { padding: 0.75rem 1rem; border-bottom: 1px solid var(--color-border); font-size: 0.875rem; }
                .list-group li:last-child { border-bottom: none; }
                .float-right { float: right; }

                /* Structure Grid */
                .structure-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; }

                /* Toggle */
                .setting-row { display: flex; justify-content: space-between; align-items: center; }
                .toggle-switch { position: relative; width: 44px; height: 24px; }
                .toggle-switch input { opacity: 0; width: 0; height: 0; }
                .slider { position: absolute; cursor: pointer; inset: 0; background: #ccc; border-radius: 24px; transition: .4s; }
                .slider:before { position: absolute; content: ""; height: 18px; width: 18px; left: 3px; bottom: 3px; background: white; border-radius: 50%; transition: .4s; }
                input:checked + .slider { background: var(--color-primary); }
                input:checked + .slider:before { transform: translateX(20px); }

                /* Templates */
                .template-list { display: grid; gap: 1rem; }
                .template-card { padding: 1rem; }
                .tpl-header { display: flex; justify-content: space-between; margin-bottom: 0.5rem; }
                .tpl-actions { display: flex; gap: 0.5rem; }
                .btn-icon { background: none; border: none; cursor: pointer; color: var(--color-text-muted); padding: 4px; border-radius: 4px; }
                .btn-icon:hover { background: #f1f5f9; color: var(--color-primary); }

                .alert-box { padding: 1rem; border-radius: var(--radius-md); display: flex; gap: 0.75rem; align-items: flex-start; font-size: 0.875rem; }
                .alert-box.info { background: #eff6ff; color: #1e40af; border: 1px solid #dbeafe; }

                @keyframes fadeIn { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: translateY(0); } }
                
                .mb-4 { margin-bottom: 1rem; }
                .mt-4 { margin-top: 1rem; }
                .mr-2 { margin-right: 0.5rem; }
                .p-4 { padding: 1.5rem; }
            `}</style>
        </div>
    );
};

// Mock Component for Edit3 as it was missing in imports or just generic Edit
const Edit3 = ({ size }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>;

export default Settings;
