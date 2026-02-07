import React, { useState } from 'react';

// Mock Data for MVP
const MOCK_LOGS = [
    { id: 101, sent_at: '2023-10-27 10:30', recipient: 'Multiple (142)', content: 'Season updates: Fertilizer distribution starts next week at Club centers.', status: 'DELIVERED', type: 'BATCH' },
    { id: 102, sent_at: '2023-10-27 09:15', recipient: 'John Phiri', content: 'Please verify your ID number with the area clerk.', status: 'SENT', type: 'DIRECT' },
    { id: 103, sent_at: '2023-10-26 14:20', recipient: 'North Region (850)', content: 'Weather Alert: Heavy rains expected. Secure storage.', status: 'FAILED', type: 'BATCH' },
];

const MessageLogs = () => {
    const [logs] = useState(MOCK_LOGS);

    return (
        <div className="card p-0 overflow-hidden">
            <table className="w-full text-left border-collapse">
                <thead>
                    <tr className="bg-slate-50 border-b border-border text-xs uppercase text-muted">
                        <th className="p-4 font-semibold">Timestamp</th>
                        <th className="p-4 font-semibold">Type</th>
                        <th className="p-4 font-semibold">Recipient</th>
                        <th className="p-4 font-semibold">Content</th>
                        <th className="p-4 font-semibold text-right">Status</th>
                    </tr>
                </thead>
                <tbody>
                    {logs.map(log => (
                        <tr key={log.id} className="border-b border-border hover:bg-slate-50">
                            <td className="p-4 text-sm text-muted">{log.sent_at}</td>
                            <td className="p-4">
                                <span className={`badge ${log.type === 'BATCH' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                                    {log.type}
                                </span>
                            </td>
                            <td className="p-4 font-medium">{log.recipient}</td>
                            <td className="p-4 text-sm max-w-md truncate">{log.content}</td>
                            <td className="p-4 text-right">
                                <span className={`badge ${log.status === 'DELIVERED' ? 'bg-green-100 text-green-700' :
                                        log.status === 'SENT' ? 'bg-blue-100 text-blue-700' :
                                            'bg-red-100 text-red-700'
                                    }`}>
                                    {log.status}
                                </span>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default MessageLogs;
