import React from 'react';
import { Menu, ChevronDown, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLocation } from 'react-router-dom';

const Topbar = ({ onMenuClick }) => {
  const { user } = useAuth();
  const location = useLocation();

  // Derive Page Title from Path
  const getPageTitle = (pathname) => {
    if (pathname.includes('dashboard')) return 'Dashboard';
    if (pathname.includes('farmers')) return 'Farmers Management';
    if (pathname.includes('messages')) return 'Messaging Details';
    if (pathname.includes('reports')) return 'Reports';
    if (pathname.includes('settings')) return 'Settings';
    return 'TAMA-Link SMS';
  };

  const title = getPageTitle(location.pathname);

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button className="menu-btn" onClick={onMenuClick}>
          <Menu size={24} />
        </button>
        <h1 className="page-title">{title}</h1>
      </div>

      <div className="topbar-right">
        {/* Region Context Badge */}
        {user?.region_id ? (
          <div className="context-badge region">
            <span className="label">Region:</span>
            <span className="value">{user.region_name || 'Unknown'}</span>
            {/* Mocking Status for now if not in user object */}
            <span className="status-dot active" title="Region Active"></span>
          </div>
        ) : (
          <div className="context-badge hq">
            <span className="value">HQ – Global View</span>
          </div>
        )}

        <div className="user-menu-trigger">
          <div className="avatar-circle">
            {user?.username?.charAt(0).toUpperCase() || <User size={16} />}
          </div>
          <div className="user-info">
            <span className="username">{user?.username || 'User'}</span>
            <span className="role">{user?.role?.replace('_', ' ') || 'Role'}</span>
          </div>
        </div>
      </div>

      <style jsx>{`
        .topbar {
          height: 64px;
          background: var(--color-surface);
          border-bottom: 1px solid var(--color-border);
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 1.5rem;
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          z-index: 50;
          box-shadow: var(--shadow-sm); /* Subtle elevation */
        }

        .topbar-left {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .menu-btn {
          background: none;
          border: none;
          cursor: pointer;
          color: var(--color-primary);
          display: none; /* Hidden on desktop */
          padding: 0.25rem;
        }

        .page-title {
          font-size: 1.25rem;
          font-weight: 600;
          color: var(--color-primary);
          letter-spacing: -0.01em;
        }

        .topbar-right {
          display: flex;
          align-items: center;
          gap: 1.5rem;
        }

        /* Context Badges */
        .context-badge {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.375rem 0.75rem;
          border-radius: var(--radius-md); /* 8px */
          font-size: var(--font-size-xs);
          font-weight: 600;
          border: 1px solid transparent;
        }

        .context-badge.hq {
          background: var(--color-primary); /* Slate 800 */
          color: white;
          border-color: var(--color-primary);
        }

        .context-badge.region {
          background: var(--color-background); /* Pale Slate */
          color: var(--color-primary);
          border-color: var(--color-border);
        }
        
        .context-badge .label {
            color: var(--color-primary-light);
            text-transform: uppercase;
            font-size: 0.7rem;
            letter-spacing: 0.05em;
        }

        .status-dot {
            width: 8px;
            height: 8px;
            border-radius: 50%;
            background: var(--color-success);
        }
        .status-dot.frozen {
            background: var(--color-warning); /* Orange for frozen */
        }

        /* User Menu */
        .user-menu-trigger {
            display: flex;
            align-items: center;
            gap: 0.75rem;
            cursor: pointer;
            padding-left: 1.5rem;
            border-left: 1px solid var(--color-border);
        }

        .avatar-circle {
            width: 36px;
            height: 36px;
            border-radius: 50%;
            background: var(--color-accent-light); /* Soft brand tint */
            color: var(--color-accent);
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: 600;
            border: 2px solid white;
            box-shadow: 0 0 0 1px var(--color-border);
        }

        .user-info {
            display: flex;
            flex-direction: column;
            line-height: 1.2;
        }

        .username {
            font-size: 0.875rem;
            font-weight: 500;
            color: var(--color-primary);
        }

        .role {
            font-size: 0.7rem;
            color: var(--color-primary-light);
            text-transform: uppercase;
        }

        @media (max-width: 768px) {
          .menu-btn {
            display: block;
          }
          .user-info {
             display: none;
          }
          .user-menu-trigger {
            padding-left: 0;
            border-left: none;
          }
        }
      `}</style>
    </header>
  );
};

export default Topbar;
