import React, { useState } from 'react';
import {
    FileText, BarChart2, Mail, Download,
    Filter, Calendar, ChevronDown, CheckCircle,
    AlertCircle, Clock, Search
} from 'lucide-react';
import { useAuth } from './context/AuthContext';

const Reports = () => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState('summary'); // summary, activity, delivery, inbound
    const [dateRange, setDateRange] = useState('Last 7 Days');

    // Mock Stats for Summary
    const stats = {
        total: 15420,
        delivered: 14950,
        failed: 470,
        rate: '96.9%',
        cost: 185000
    };

    // Role Logic
    const isHQ = user?.role === 'HQ_ADMIN';
    const isManager = user?.role === 'REGIONAL_MANAGER';

    const renderSummary = () => (
        <div className="report-section fade-in">
            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-icon bg-primary-light"><Mail size={24} /></div>
                    <div className="stat-info">
                        <span className="stat-label">Total Messages</span>
                        <span className="stat-value">{stats.total.toLocaleString()}</span>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon bg-success-light"><CheckCircle size={24} /></div>
                    <div className="stat-info">
                        <span className="stat-label">Delivered</span>
                        <span className="stat-value">{stats.delivered.toLocaleString()}</span>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon bg-danger-light"><AlertCircle size={24} /></div>
                    <div className="stat-info">
                        <span className="stat-label">Failed</span>
                        <span className="stat-value text-danger">{stats.failed}</span>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon bg-info-light"><BarChart2 size={24} /></div>
                    <div className="stat-info">
                        <span className="stat-label">Success Rate</span>
                        <span className="stat-value">{stats.rate}</span>
                    </div>
                </div>
            </div>
            {/* Placeholder for Chart */}
            <div className="chart-placeholder card mt-6">
                <h3>Weekly Delivery Trend</h3>
                <div className="mock-chart">
                    {[60, 80, 45, 90, 75, 85, 95].map((h, i) => (
                        <div key={i} className="bar" style={{ height: `${h}%` }} title={`Day ${i + 1}`} />
                    ))}
                </div>
            </div>
        </div>
    );

    const renderActivityLog = () => (
        <div className="report-section fade-in">
            <div className="table-header">
                <h3>Message Activity Log</h3>
                <button className="btn btn-outline text-sm"><Download size={16} className="mr-2" /> Export CSV</button>
            </div>
            <div className="table-responsive card">
                <table>
                    <thead>
                        <tr>
                            <th>Date & Time</th>
                            <th>Sender</th>
                            <th>Target</th>
                            <th>Audience</th>
                            <th>Status</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>Today, 10:30 AM</td>
                            <td>James (Manager)</td>
                            <td>North Region</td>
                            <td>Region</td>
                            <td><span className="badge badge-success">Delivered</span></td>
                            <td><button className="btn-link">View</button></td>
                        </tr>
                        <tr>
                            <td>Yesterday, 4:15 PM</td>
                            <td>Sarah (Officer)</td>
                            <td>Viphya Club</td>
                            <td>Club</td>
                            <td><span className="badge badge-warning">Pending</span></td>
                            <td><button className="btn-link">View</button></td>
                        </tr>
                        <tr>
                            <td>Feb 01, 09:00 AM</td>
                            <td>James (Manager)</td>
                            <td>Mzuzu West</td>
                            <td>Area</td>
                            <td><span className="badge badge-danger">Failed</span></td>
                            <td><button className="btn-link">View</button></td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    );

    const renderDeliveryReport = () => (
        <div className="report-section fade-in">
            <div className="table-header">
                <h3>Delivery Report</h3>
                <div className="search-bar">
                    <Search size={16} />
                    <input type="text" placeholder="Search message ID..." />
                </div>
            </div>
            <div className="table-responsive card">
                <table>
                    <thead>
                        <tr>
                            <th>Message ID</th>
                            <th>Recipient Count</th>
                            <th>Delivered</th>
                            <th>Failed</th>
                            <th>Pending</th>
                            <th>Details</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>#MSG-2024-001</td>
                            <td>12,450</td>
                            <td className="text-success">12,100</td>
                            <td className="text-danger">350 (Network)</td>
                            <td>0</td>
                            <td><button className="btn-link">Analyze</button></td>
                        </tr>
                        <tr>
                            <td>#MSG-2024-002</td>
                            <td>45</td>
                            <td className="text-success">45</td>
                            <td>0</td>
                            <td>0</td>
                            <td><button className="btn-link">Analyze</button></td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    );

    const renderInbound = () => (
        <div className="report-section fade-in">
            <div className="table-header">
                <h3>Inbound Replies</h3>
            </div>
            <div className="inbound-list card">
                {[1, 2, 3].map(i => (
                    <div key={i} className="inbound-item">
                        <div className="inbound-avatar">JD</div>
                        <div className="inbound-content">
                            <div className="inbound-top">
                                <span className="sender-name">John Doe (Farmer)</span>
                                <span className="sender-phone">+265 999 123 456</span>
                                <span className="msg-time">2h ago</span>
                            </div>
                            <p className="msg-text">
                                Thank you for the update. When will the fertilizer be available at Mzuzu deport?
                            </p>
                            <span className="club-badge">Viphya Club</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );

    return (
        <div className="reports-page">
            {/* Sticky Filter Bar */}
            <div className="filter-bar sticky-top">
                <div className="filter-group">
                    <div className="filter-item">
                        <Calendar size={16} />
                        <select value={dateRange} onChange={e => setDateRange(e.target.value)}>
                            <option>Last 7 Days</option>
                            <option>Last 30 Days</option>
                            <option>This Month</option>
                            <option>Custom Range</option>
                        </select>
                    </div>

                    {isHQ && (
                        <div className="filter-item">
                            <Filter size={16} />
                            <select>
                                <option>All Regions</option>
                                <option>North Region</option>
                                <option>Central Region</option>
                                <option>South Region</option>
                            </select>
                        </div>
                    )}

                    {(isHQ || isManager) && (
                        <div className="filter-item">
                            <Filter size={16} />
                            <select>
                                <option>All Areas</option>
                                <option>Mzuzu West</option>
                                <option>Rumphi</option>
                            </select>
                        </div>
                    )}
                </div>
                <div className="report-actions">
                    <button className="btn btn-primary"><Download size={16} className="mr-2" /> Download Report</button>
                </div>
            </div>

            {/* Main Content */}
            <div className="reports-container">
                <div className="page-header mb-6">
                    <h1 className="text-xl">System Reports</h1>
                    <p className="text-muted">Analytics and audit logs for {isHQ ? 'Global Operations' : 'Regional Operations'}.</p>
                </div>

                {/* Tabs */}
                <div className="tabs mb-6">
                    <button className={`tab-btn ${activeTab === 'summary' ? 'active' : ''}`} onClick={() => setActiveTab('summary')}>
                        <BarChart2 size={18} /> Summary Stats
                    </button>
                    <button className={`tab-btn ${activeTab === 'activity' ? 'active' : ''}`} onClick={() => setActiveTab('activity')}>
                        <FileText size={18} /> Activity Log
                    </button>
                    <button className={`tab-btn ${activeTab === 'delivery' ? 'active' : ''}`} onClick={() => setActiveTab('delivery')}>
                        <CheckCircle size={18} /> Delivery Report
                    </button>
                    <button className={`tab-btn ${activeTab === 'inbound' ? 'active' : ''}`} onClick={() => setActiveTab('inbound')}>
                        <Mail size={18} /> Inbound Replies
                    </button>
                </div>

                <div className="tab-content">
                    {activeTab === 'summary' && renderSummary()}
                    {activeTab === 'activity' && renderActivityLog()}
                    {activeTab === 'delivery' && renderDeliveryReport()}
                    {activeTab === 'inbound' && renderInbound()}
                </div>
            </div>

            <style jsx>{`
                .reports-page {
                    min-height: 100vh;
                    background: var(--color-background);
                }
                .filter-bar {
                    background: white;
                    border-bottom: 1px solid var(--color-border);
                    padding: 1rem 1.5rem;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    position: sticky;
                    top: 0;
                    z-index: 10;
                    box-shadow: var(--shadow-sm);
                }
                .filter-group { display: flex; gap: 1rem; }
                .filter-item { 
                    display: flex; align-items: center; gap: 0.5rem; 
                    background: var(--color-background); 
                    padding: 0.5rem 0.75rem; 
                    border-radius: var(--radius-sm);
                    border: 1px solid var(--color-border);
                }
                .filter-item select {
                    background: none;
                    border: none;
                    font-size: 0.875rem;
                    color: var(--color-text-main);
                    outline: none;
                    cursor: pointer;
                }

                .reports-container { padding: 2rem; max-width: 1200px; margin: 0 auto; }

                /* Stats Grid */
                .stats-grid { 
                    display: grid; 
                    grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); 
                    gap: 1.5rem; 
                    margin-bottom: 2rem; 
                }
                .stat-card {
                    background: white;
                    padding: 1.5rem;
                    border-radius: var(--radius-md);
                    border: 1px solid var(--color-border);
                    display: flex;
                    align-items: center;
                    gap: 1rem;
                }
                .stat-icon {
                    width: 48px; height: 48px;
                    border-radius: 50%;
                    display: flex; align-items: center; justify-content: center;
                }
                .bg-primary-light { background: #e0f2fe; color: #0284c7; }
                .bg-success-light { background: #dcfce7; color: #16a34a; }
                .bg-danger-light { background: #fee2e2; color: #dc2626; }
                .bg-info-light { background: #f3e8ff; color: #9333ea; }
                
                .stat-info { display: flex; flex-direction: column; }
                .stat-label { font-size: 0.875rem; color: var(--color-text-muted); }
                .stat-value { font-size: 1.5rem; font-weight: 700; color: var(--color-text-main); }
                .text-danger { color: #dc2626; }

                /* Chart Placeholder */
                .mock-chart {
                    height: 200px;
                    display: flex;
                    align-items: flex-end;
                    justify-content: space-between;
                    gap: 1rem;
                    padding: 1rem 0;
                    margin-top: 1rem;
                    border-bottom: 1px solid var(--color-border);
                }
                .bar { background: var(--color-primary); width: 100%; border-radius: 4px 4px 0 0; opacity: 0.8; transition: opacity 0.2s; }
                .bar:hover { opacity: 1; }

                /* Tabs */
                .tabs { display: flex; gap: 1rem; border-bottom: 1px solid var(--color-border); }
                .tab-btn {
                    padding: 0.75rem 1rem;
                    background: none;
                    border: none;
                    display: flex; align-items: center; gap: 0.5rem;
                    color: var(--color-text-muted);
                    font-weight: 500;
                    cursor: pointer;
                    border-bottom: 2px solid transparent;
                }
                .tab-btn.active { color: var(--color-primary); border-bottom-color: var(--color-primary); }

                /* Tables */
                .table-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
                .card { background: white; padding: 1.5rem; border-radius: var(--radius-md); border: 1px solid var(--color-border); }
                .table-responsive { padding: 0; overflow-x: auto; }
                table { width: 100%; border-collapse: collapse; }
                th { text-align: left; padding: 1rem; border-bottom: 1px solid var(--color-border); font-size: 0.75rem; text-transform: uppercase; color: var(--color-text-muted); }
                td { padding: 1rem; border-bottom: 1px solid var(--color-border); font-size: 0.875rem; }
                tr:last-child td { border-bottom: none; }
                
                .badge { padding: 0.25rem 0.5rem; border-radius: 99px; font-size: 0.75rem; font-weight: 600; }
                .badge-success { background: #d1fae5; color: #065f46; }
                .badge-warning { background: #fef3c7; color: #92400e; }
                .badge-danger { background: #fee2e2; color: #991b1b; }
                
                .text-success { color: #16a34a; font-weight: 600; }
                .text-danger { color: #dc2626; font-weight: 600; }
                .btn-link { background: none; border: none; color: var(--color-primary); cursor: pointer; text-decoration: underline; font-size: 0.875rem; }

                /* Inbound */
                .inbound-list { display: flex; flex-direction: column; padding: 0; }
                .inbound-item { padding: 1.5rem; border-bottom: 1px solid var(--color-border); display: flex; gap: 1rem; }
                .inbound-item:last-child { border-bottom: none; }
                .inbound-avatar { width: 40px; height: 40px; background: #f1f5f9; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 700; color: #64748b; }
                .inbound-content { flex: 1; }
                .inbound-top { display: flex; gap: 0.75rem; align-items: center; margin-bottom: 0.5rem; font-size: 0.875rem; }
                .sender-name { font-weight: 600; }
                .sender-phone { color: var(--color-text-muted); }
                .msg-time { margin-left: auto; color: var(--color-text-muted); font-size: 0.75rem; }
                .msg-text { margin-bottom: 0.5rem; color: var(--color-text-main); line-height: 1.5; }
                .club-badge { display: inline-block; background: #e0f2fe; color: #0369a1; padding: 0.1rem 0.5rem; border-radius: 4px; font-size: 0.75rem; font-weight: 500; }

                .mt-6 { margin-top: 1.5rem; }
                .mr-2 { margin-right: 0.5rem; }
            `}</style>
        </div>
    );
};

export default Reports;
