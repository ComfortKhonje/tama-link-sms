import React, { useState } from 'react';
import LoginModal from './components/LoginModal';
import logo from './assets/logo.png';

const LandingPage = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="landing-container">
      <div className="landing-grid container">
        {/* Left Section - Branding */}
        <div className="brand-section">
          <div className="brand-content">
            <img src={logo} alt="Tama Farmers Trust" className="brand-logo" />
            <h1 className="brand-title">TAMA-Link SMS</h1>
            <h2 className="brand-subtitle">Internal Communication Platform <br /> Tama Farmers Trust</h2>
            <p className="brand-descriptor">
              Secure, centralized messaging and farmer data management system.
            </p>
          </div>
        </div>

        {/* Right Section - Access Card */}
        <div className="access-section">
          <div className="access-card">
            <div className="access-header">
              <h3 className="text-lg text-primary font-bold">Access System</h3>
              <div className="access-badge">Authorized Personnel Only</div>
            </div>

            <div className="access-body">
              <p className="text-sm text-muted mb-4">
                Please authenticate to access your workplace dashboard.
              </p>

              <button
                className="btn btn-primary btn-lg w-full justify-between group"
                onClick={() => setIsModalOpen(true)}
              >
                <span>Log in to Workplace</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="opacity-70 group-hover:translate-x-1 transition-transform">
                  <path d="M5 12h14"></path>
                  <path d="M12 5l7 7-7 7"></path>
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Login Modal */}
      {isModalOpen && <LoginModal onClose={() => setIsModalOpen(false)} />}

      <style jsx>{`
                .landing-container {
                    height: 100vh;
                    width: 100vw;
                    background-color: var(--color-background);
                    display: flex;
                    align-items: center;
                    overflow: hidden;
                }
                
                .landing-grid {
                    display: grid;
                    grid-template-columns: 1fr;
                    width: 100%;
                    height: 100%;
                }

                @media (min-width: 1024px) {
                    .landing-grid {
                        grid-template-columns: 1fr 1fr;
                        align-items: center;
                        gap: 4rem;
                    }
                }

                .brand-section {
                    display: flex;
                    flex-direction: column;
                    justify-content: center;
                    padding: 2rem;
                }

                .brand-logo {
                    height: 64px;
                    width: auto;
                    margin-bottom: 2rem;
                    display: block;
                }

                .brand-title {
                    font-size: 2.5rem;
                    font-weight: 700;
                    color: var(--color-primary);
                    margin-bottom: 0.5rem;
                    letter-spacing: -0.03em;
                    line-height: 1.1;
                }

                .brand-subtitle {
                    font-size: 1.25rem;
                    font-weight: 500;
                    color: var(--color-primary-light);
                    margin-bottom: 0.5rem;
                    line-height: 1.5;
                }

                .brand-descriptor {
                    font-size: 1rem;
                    color: var(--color-primary-light);
                    max-width: 480px;
                    opacity: 0.8;
                }

                .access-section {
                    display: flex;
                    flex-direction: column;
                    justify-content: center;
                    align-items: center;
                    padding: 1rem;
                }

                .access-card {
                    background: var(--color-surface);
                    border: 1px solid var(--color-border);
                    border-radius: var(--radius-lg);
                    box-shadow: var(--shadow-md);
                    width: 100%;
                    
                    overflow: hidden;
                }

                .access-header {
                    padding: 1.5rem;
                    border-bottom: 1px solid var(--color-border);
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    background: var(--color-background);
                }

                .access-badge {
                    font-size: 0.5rem;
                    font-weight: 600;
                    color: var(--color-accent);
                    background: var(--color-accent-bg);
                    padding: 0.5rem 1rem;
                    border-radius: 9999px;
                    text-transform: uppercase;
                    letter-spacing: 0.05em;
                }

                .access-body {
                    padding: 2rem;
                    display: flex;
                    flex-direction: column;
                    gap: 1.2rem;
                }

                /* Mobile Handling */
                @media (max-width: 768px) {
                    .brand-title { font-size: 2rem; }
                    .brand-subtitle { font-size: 1.125rem; }
                    .landing-container { overflow-y: auto; height: auto; min-height: 100vh; }
                    .landing-grid { display: flex; flex-direction: column; padding-bottom: 2rem; }
                    .access-section { width: 100%; padding: 1rem; }
                }
            `}</style>
    </div>
  );
};

export default LandingPage;
