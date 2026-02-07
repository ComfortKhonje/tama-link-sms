import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, Users, MessageSquare, Settings, LogOut, FileText } from 'lucide-react';

const Sidebar = ({ isOpen, onClose, isMobile }) => {
  const { user, logout } = useAuth();

  if (!user) return null;

  const navItems = [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard', roles: ['ALL'] },
    { label: 'Farmers', icon: Users, path: '/farmers', roles: ['ALL'] },
    { label: 'Messaging', icon: MessageSquare, path: '/messages', roles: ['HQ_ADMIN', 'REGIONAL_MANAGER', 'MESSAGING_OFFICER'] },
    { label: 'Reports', icon: FileText, path: '/reports', roles: ['HQ_ADMIN', 'REGIONAL_MANAGER', 'MESSAGING_OFFICER'] },
    { label: 'Settings', icon: Settings, path: '/settings', roles: ['ALL'] },
  ];

  const filteredItems = navItems.filter(item =>
    item.roles.includes('ALL') || (user.role && item.roles.includes(user.role))
  );

  return (
    <>
      {/* Mobile Overlay */}
      {isMobile && isOpen && (
        <div
          className="sidebar-overlay"
          onClick={onClose}
        />
      )}

      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className="nav-group">
          <nav className="nav-list">
            {filteredItems.map(item => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                onClick={isMobile ? onClose : undefined}
              >
                <item.icon size={20} />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="sidebar-footer">
          <button className="nav-item btn-logout" onClick={logout}>
            <LogOut size={20} />
            <span>Sign Out</span>
          </button>
          <div className="footer-meta">
            v1.0.0
          </div>
        </div>
      </aside>

      <style jsx>{`
        .sidebar {
          position: fixed;
          top: 64px; /* Below Topbar */
          left: 0;
          bottom: 0;
          width: 260px; /* Slightly wider */
          background: var(--color-surface);
          border-right: 1px solid var(--color-border);
          display: flex;
          flex-direction: column;
          z-index: 40;
          transition: transform 0.3s ease;
        }

        .nav-group {
            flex: 1;
            padding: 1.5rem 1rem;
            overflow-y: auto;
        }

        .nav-list {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .nav-item {
          display: flex;
          align-items: center;
          gap: 0.875rem;
          padding: 0.75rem 1rem;
          color: var(--color-primary-light);
          text-decoration: none;
          border-radius: var(--radius-md);
          font-weight: 500;
          transition: all 0.2s;
          border: 1px solid transparent;
          background: none;
          width: 100%;
          cursor: pointer;
          text-align: left;
          font-size: var(--font-size-sm);
        }

        .nav-item:hover {
          background: var(--color-surface-hover);
          color: var(--color-primary);
        }

        .nav-item.active {
          background: var(--color-accent-bg); /* Muted Cyan Bg */
          color: var(--color-accent);
          font-weight: 600;
          border-color: var(--color-accent-border); /* Subtle border */
        }

        .sidebar-footer {
          padding: 1.5rem;
          border-top: 1px solid var(--color-border);
          background: var(--color-background); /* Slight contrast for footer */
        }

        .btn-logout {
          color: var(--color-danger);
        }
        .btn-logout:hover {
          background: var(--color-danger-bg);
          color: #be123c;
          border-color: #fecdd3;
        }

        .footer-meta {
            font-size: 0.75rem;
            color: var(--color-primary-light);
            margin-top: 1rem;
            text-align: center;
            opacity: 0.7;
        }

        /* Mobile Styles */
        @media (max-width: 768px) {
          .sidebar {
            transform: translateX(-100%);
            width: 80%; /* Wider on mobile */
            max-width: 300px;
          }
          .sidebar.open {
            transform: translateX(0);
            box-shadow: var(--shadow-lg);
          }
          .sidebar-overlay {
            position: fixed;
            inset: 0;
            top: 64px;
            background: rgba(15, 23, 42, 0.5); /* Slate 900 dim */
            z-index: 30;
            backdrop-filter: blur(2px);
          }
        }
        @media (min-width: 769px) {
          .sidebar {
            transform: translateX(0);
          }
        }
      `}</style>
    </>
  );
};

export default Sidebar;
