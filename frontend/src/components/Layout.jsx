import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

const Layout = () => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

    // Handle Resize
    useEffect(() => {
        const handleResize = () => {
            const mobile = window.innerWidth <= 768;
            setIsMobile(mobile);
            if (!mobile) {
                setIsSidebarOpen(true); // Always open on desktop
            } else {
                setIsSidebarOpen(false); // Closed by default on mobile
            }
        };

        // Initial check
        handleResize();

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    return (
        <div className="layout">
            <Topbar onMenuClick={() => setIsSidebarOpen(!isSidebarOpen)} />

            <Sidebar
                isOpen={isSidebarOpen}
                onClose={() => setIsSidebarOpen(false)}
                isMobile={isMobile}
            />

            <main className={`main-content ${isSidebarOpen && !isMobile ? 'shifted' : ''}`}>
                <div className="content-container">
                    <Outlet />
                </div>
            </main>

            <style jsx>{`
        .layout {
          min-height: 100vh;
          background: var(--color-background);
        }

        .main-content {
          padding-top: 64px; /* Topbar height */
          transition: margin-left 0.3s ease;
          min-height: 100vh;
        }

        .main-content.shifted {
          margin-left: 240px; /* Sidebar width */
        }

        .content-container {
          padding: 2rem;
          max-width: 1200px;
          margin: 0 auto;
        }

        @media (max-width: 768px) {
          .content-container {
            padding: 1rem;
          }
        }
      `}</style>
        </div>
    );
};

export default Layout;
