import React from 'react';
import { Users, Map, MessageSquare, AlertCircle, ArrowRight, FileText } from 'lucide-react';
import { useAuth } from './context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isHQ = user?.role === 'HQ_ADMIN';

  // Mock Data for HQ
  const regions = [
    { id: 1, name: 'North', farmers: 1240, messages: '12.5k', status: 'Active' },
    { id: 2, name: 'Central', farmers: 3420, messages: '45.2k', status: 'Active' },
    { id: 3, name: 'South', farmers: 2100, messages: '28.1k', status: 'Active' },
    { id: 4, name: 'Blantyre', farmers: 850, messages: '5.2k', status: 'Frozen' },
  ];

  // Mock Data for Regional/Other
  const stats = [
    { label: 'Total Farmers', value: '1,248', icon: Users },
    { label: 'Registered Clubs', value: '42', icon: Map },
    { label: 'Messages (30d)', value: '8,932', icon: MessageSquare },
    { label: 'Pending Approvals', value: '3', icon: AlertCircle, alert: true },
  ];

  const RegionalDashboard = () => (
    <div className="dashboard-content">
      {/* Stat Cards */}
      <div className="stats-grid">
        {stats.map((stat, index) => (
          <div key={index} className="card stat-card">
            <div className="stat-icon-wrapper">
              <stat.icon size={20} className={stat.alert ? 'text-warning' : 'text-primary-light'} />
            </div>
            <div className="stat-info">
              <span className="stat-value">{stat.value}</span>
              <span className="stat-label">{stat.label}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="section-header">
        <h3>Quick Actions</h3>
      </div>
      <div className="actions-grid">
        <button className="card action-card" onClick={() => navigate('/farmers')}>
          <div className="action-icon">
            <Users size={24} />
          </div>
          <div className="action-details">
            <span className="action-title">View Farmers</span>
            <span className="action-desc">Manage registry and clubs</span>
          </div>
          <ArrowRight size={16} className="arrow" />
        </button>

        <button className="card action-card" onClick={() => navigate('/messages')}>
          <div className="action-icon">
            <MessageSquare size={24} />
          </div>
          <div className="action-details">
            <span className="action-title">Compose Message</span>
            <span className="action-desc">Send to clubs or individuals</span>
          </div>
          <ArrowRight size={16} className="arrow" />
        </button>
      </div>
    </div>
  );

  const HQDashboard = () => (
    <div className="dashboard-content">
      <div className="card table-card">
        <div className="card-header">
          <h3>Region Overview</h3>
          <button className="btn btn-sm btn-outline">Export Report</button>
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>Region Name</th>
              <th className="text-right">Farmers</th>
              <th className="text-right">Messages Sent</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {regions.map((region) => (
              <tr key={region.id} className="hover-row">
                <td className="font-medium">{region.name}</td>
                <td className="text-right">{region.farmers}</td>
                <td className="text-right">{region.messages}</td>
                <td>
                  <span className={`status-badge ${region.status.toLowerCase()}`}>
                    {region.status}
                  </span>
                </td>
                <td className="text-right">
                  <button className="btn-link">View</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <>
      {isHQ ? <HQDashboard /> : <RegionalDashboard />}

      <style jsx>{`
                .dashboard-content {
                    display: flex;
                    flex-direction: column;
                    gap: 2rem;
                }

                /* Stats Grid */
                .stats-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
                    gap: 1rem;
                }

                .stat-card {
                    padding: 1.25rem;
                    display: flex;
                    flex-direction: column;
                    gap: 1rem;
                    border: 1px solid var(--color-border);
                    box-shadow: var(--shadow-sm);
                }

                .stat-icon-wrapper {
                    display: flex;
                    justify-content: flex-start;
                }

                .stat-info {
                    display: flex;
                    flex-direction: column;
                    gap: 0.25rem;
                }

                .stat-value {
                    font-size: 1.5rem;
                    font-weight: 600;
                    color: var(--color-primary);
                    letter-spacing: -0.02em;
                }

                .stat-label {
                    font-size: 0.875rem;
                    color: var(--color-primary-light);
                }

                .text-warning { color: var(--color-warning); }
                .text-primary-light { color: var(--color-primary-light); }

                /* Quick Actions */
                .section-header h3 {
                    font-size: 1rem;
                    font-weight: 600;
                    color: var(--color-primary);
                    margin-bottom: 1rem;
                }

                .actions-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
                    gap: 1rem;
                }

                .action-card {
                    display: flex;
                    align-items: center;
                    gap: 1rem;
                    padding: 1.5rem;
                    cursor: pointer;
                    transition: all 0.2s;
                    border: 1px solid var(--color-border);
                    background: white;
                    text-align: left;
                }

                .action-card:hover {
                    border-color: var(--color-accent);
                    transform: translateY(-2px);
                    box-shadow: var(--shadow-md);
                }

                .action-icon {
                    width: 48px;
                    height: 48px;
                    border-radius: var(--radius-md);
                    background: var(--color-background);
                    color: var(--color-primary);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                .action-details {
                    flex: 1;
                    display: flex;
                    flex-direction: column;
                }

                .action-title {
                    font-weight: 600;
                    color: var(--color-primary);
                }

                .action-desc {
                    font-size: 0.875rem;
                    color: var(--color-primary-light);
                }

                .arrow {
                    color: var(--color-border);
                    transition: transform 0.2s;
                }

                .action-card:hover .arrow {
                    color: var(--color-accent);
                    transform: translateX(4px);
                }

                /* Table Styles */
                .table-card {
                    padding: 0;
                    overflow: hidden; /* For rounded corners */
                }

                .card-header {
                    padding: 1.5rem;
                    border-bottom: 1px solid var(--color-border);
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }

                .card-header h3 {
                    font-size: 1.125rem;
                    font-weight: 600;
                    color: var(--color-primary);
                }

                .data-table {
                    width: 100%;
                    border-collapse: collapse;
                }

                .data-table th, .data-table td {
                    padding: 1rem 1.5rem;
                    text-align: left;
                    border-bottom: 1px solid var(--color-border);
                }

                .data-table th {
                    background: var(--color-background);
                    font-size: 0.75rem;
                    text-transform: uppercase;
                    color: var(--color-primary-light);
                    font-weight: 600;
                    letter-spacing: 0.05em;
                }

                .data-table tr:last-child td {
                    border-bottom: none;
                }

                .text-right { text-align: right; }
                .font-medium { font-weight: 500; }

                .status-badge {
                    display: inline-block;
                    padding: 0.25rem 0.75rem;
                    border-radius: 999px;
                    font-size: 0.75rem;
                    font-weight: 600;
                }

                .status-badge.active {
                    background: #d1fae5;
                    color: #065f46;
                }

                .status-badge.frozen {
                    background: #ffedd5;
                    color: #9a3412;
                }

                .btn-link {
                    background: none;
                    border: none;
                    color: var(--color-accent);
                    font-weight: 500;
                    cursor: pointer;
                    font-size: 0.875rem;
                }
                .btn-link:hover {
                    text-decoration: underline;
                }
            `}</style>
    </>
  );
};

export default Dashboard;
