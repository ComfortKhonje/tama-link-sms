import React from 'react';

const ConfirmationModal = ({ isOpen, onClose, onConfirm, summary, loading }) => {
    if (!isOpen) return null;

    return (
        <div className="modal-overlay">
            <div className="modal-card">
                <div className="modal-header">
                    <h2 className="text-xl text-danger">Confirm Message Send</h2>
                    <button onClick={onClose} className="btn-close">&times;</button>
                </div>

                <div className="modal-body">
                    <p className="mb-4 text-muted">Please review the details below. This action cannot be undone.</p>

                    <div className="summary-box">
                        <div className="summary-item">
                            <span className="label">Recipients:</span>
                            <span className="value font-bold">{summary.recipientCount} Farmers</span>
                        </div>
                        <div className="summary-item">
                            <span className="label">Segments:</span>
                            <span className="value">{summary.segments} (approx cost)</span>
                        </div>
                        <div className="summary-item">
                            <span className="label">Region Context:</span>
                            <span className="value">{summary.region || 'Global/Mixed'}</span>
                        </div>
                    </div>

                    <div className="preview-box">
                        <span className="label">Message Preview:</span>
                        <p className="preview-text">{summary.content}</p>
                    </div>
                </div>

                <div className="modal-footer">
                    <button onClick={onClose} className="btn btn-outline mr-2" disabled={loading}>Cancel</button>
                    <button onClick={onConfirm} className="btn btn-danger" disabled={loading}>
                        {loading ? 'Sending...' : 'Confirm & Send'}
                    </button>
                </div>
            </div>

            <style jsx>{`
        .modal-overlay {
           position: fixed; inset: 0; background: rgba(0,0,0,0.5); 
           display: flex; align-items: center; justify-content: center; z-index: 70;
        }
        .modal-card { background: white; padding: 1.5rem; border-radius: var(--radius-md); width: 100%; max-width: 450px; }
        .modal-header { display: flex; justify-content: space-between; margin-bottom: 1rem; }
        .text-danger { color: var(--color-danger); }
        .btn-close { border: none; background: none; font-size: 1.5rem; cursor: pointer; }
        .mb-4 { margin-bottom: 1rem; }
        
        .summary-box { background: #f8fafc; padding: 1rem; border-radius: var(--radius-sm); margin-bottom: 1rem; }
        .summary-item { display: flex; justify-content: space-between; margin-bottom: 0.5rem; }
        .label { color: var(--color-text-muted); font-size: 0.875rem; }
        .font-bold { font-weight: 600; }
        
        .preview-box { margin-bottom: 1.5rem; }
        .preview-text { 
           margin-top: 0.25rem; 
           padding: 0.75rem; 
           border: 1px dashed var(--color-border); 
           border-radius: var(--radius-sm); 
           background: #fff;
           font-family: monospace;
           font-size: 0.875rem;
           white-space: pre-wrap;
        }
        .mr-2 { margin-right: 0.5rem; }
      `}</style>
        </div>
    );
};

export default ConfirmationModal;
