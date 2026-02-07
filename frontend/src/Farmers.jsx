import React, { useState, useEffect, useMemo } from 'react';
import { Plus, Search, Edit2, Trash2, MessageSquare, ChevronDown, ChevronRight, User, Star } from 'lucide-react';
import farmerService from './services/farmerService';
import structureService from './services/structureService';
import FarmerModal from './components/FarmerModal';
import { useAuth } from './context/AuthContext';

const Farmers = () => {
    const { user } = useAuth();
    const [farmers, setFarmers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingFarmer, setEditingFarmer] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');

    // Selection state for filtering
    const [selectedLevel, setSelectedLevel] = useState('ALL'); // ALL, REGION, AREA, CLUB
    const [selectedId, setSelectedId] = useState(null);
    const [expandedNodes, setExpandedNodes] = useState({});

    const [hierarchy, setHierarchy] = useState([]);

    useEffect(() => {
        structureService.getHierarchy()
            .then(data => setHierarchy(data))
            .catch(err => console.error('Failed to load structure', err));
    }, []);

    const fetchFarmers = async () => {
        setLoading(true);
        try {
            const data = await farmerService.getAll();
            // API now returns region_name, area_name, club_name via JOINs
            setFarmers(data);
        } catch (error) {
            console.error('Failed to load farmers', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFarmers();
    }, [user]);

    // Tree View Node Component
    const TreeNode = ({ node, level = 0 }) => {
        // Comprehensive safety checks
        if (!node) {
            console.warn('TreeNode: node is null or undefined');
            return null;
        }

        if (!node.id) {
            console.warn('TreeNode: node missing id', node);
            return null;
        }

        if (!node.name) {
            console.warn('TreeNode: node missing name', node);
            return null;
        }

        try {
            const isExpanded = expandedNodes[node.id] || false;
            const isSelected = selectedId === node.id;
            const hasChildren = Boolean(node.children && Array.isArray(node.children) && node.children.length > 0);

            const handleToggle = (e) => {
                e.stopPropagation();
                e.preventDefault();
                setExpandedNodes(prev => ({ ...prev, [node.id]: !prev[node.id] }));
            };

            const handleSelect = (e) => {
                e.stopPropagation();
                setSelectedLevel(node.type || 'ALL');
                setSelectedId(node.id);
            };

            return (
                <div className="tree-node">
                    <div
                        className={`node-content ${isSelected ? 'selected' : ''}`}
                        style={{ paddingLeft: `${level * 1.5}rem` }}
                        onClick={handleSelect}
                    >
                        {hasChildren ? (
                            <button
                                type="button"
                                className="toggle-btn"
                                onClick={handleToggle}
                            >
                                {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                            </button>
                        ) : <span className="spacer" />}

                        <span className="node-label">
                            {node.type === 'CLUB' && <Users size={14} className="node-icon" />}
                            {node.name}
                        </span>
                    </div>
                    {hasChildren && isExpanded && (
                        <div className="node-children">
                            {node.children.map(child => {
                                if (!child || !child.id) {
                                    console.warn('Invalid child node:', child);
                                    return null;
                                }
                                return <TreeNode key={child.id} node={child} level={level + 1} />;
                            })}
                        </div>
                    )}
                </div>
            );
        } catch (error) {
            console.error('TreeNode render error:', error, 'Node:', node);
            return null;
        }
    };

    // Grouping Logic
    const groupedFarmers = useMemo(() => {
        let filtered = farmers.filter(f =>
            f.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            f.last_name.toLowerCase().includes(searchTerm.toLowerCase())
        );

        // Extract numeric ID from prefixed string (e.g., 'R1' -> 1, 'A2' -> 2, 'C3' -> 3)
        const extractId = (prefixedId) => {
            if (!prefixedId) return null;
            const match = prefixedId.match(/\d+/);
            return match ? parseInt(match[0]) : null;
        };

        // Apply hierarchy filtering based on selection
        if (selectedLevel === 'REGION' && selectedId) {
            const regionId = extractId(selectedId);
            filtered = filtered.filter(f => f.region_id === regionId);
        } else if (selectedLevel === 'AREA' && selectedId) {
            const areaId = extractId(selectedId);
            filtered = filtered.filter(f => f.area_id === areaId);
        } else if (selectedLevel === 'CLUB' && selectedId) {
            const clubId = extractId(selectedId);
            filtered = filtered.filter(f => f.club_id === clubId);
        }

        // Group by Area -> Club
        const groups = {};

        filtered.forEach(f => {
            const areaKey = f.area_name || 'Unassigned Area';
            const clubKey = f.club_name || 'Unassigned Club';

            if (!groups[areaKey]) groups[areaKey] = {};
            if (!groups[areaKey][clubKey]) groups[areaKey][clubKey] = [];
            groups[areaKey][clubKey].push(f);
        });

        return groups;
    }, [farmers, searchTerm, selectedLevel, selectedId]);

    const handleAddClick = () => { setEditingFarmer(null); setIsModalOpen(true); };
    const handleEditClick = (farmer) => { setEditingFarmer(farmer); setIsModalOpen(true); };
    const handleDeleteClick = async (id) => { if (confirm('Delete?')) { await farmerService.delete(id); fetchFarmers(); } };

    const canWrite = ['HQ_ADMIN', 'REGIONAL_MANAGER', 'DATA_OFFICER'].includes(user?.role);

    return (
        <div className="farmers-page-layout">
            {/* Left Panel: Hierarchical Filters */}
            <aside className="structure-panel">
                <div className="panel-header">
                    <h3>Structure</h3>
                    <button className="btn btn-sm" onClick={() => { setSelectedLevel('ALL'); setSelectedId(null); }}>Reset</button>
                </div>
                <div className="tree-view">
                    {hierarchy.map(region => (
                        <TreeNode key={region.id} node={region} />
                    ))}
                </div>
            </aside>

            {/* Main Panel: Grouped List */}
            <main className="main-panel">
                <div className="page-header">
                    <div className="header-title">
                        <h1>Farmers Registry</h1>
                        <p className="subtitle">
                            {selectedLevel === 'ALL' ? 'All Farmers' : `Filtered by ${selectedLevel}`}
                        </p>
                    </div>
                    <div className="header-actions">
                        <div className="search-box">
                            <Search size={16} className="search-icon" />
                            <input
                                placeholder="Search..."
                                value={searchTerm}
                                onChange={e => setSearchTerm(e.target.value)}
                            />
                        </div>
                        {canWrite && (
                            <button className="btn btn-primary" onClick={handleAddClick}>
                                <Plus size={16} className="mr-2" /> Add Farmer
                            </button>
                        )}
                    </div>
                </div>

                <div className="farmers-list-container">
                    {loading ? (
                        <div className="p-4 text-center text-muted">Loading registry...</div>
                    ) : Object.keys(groupedFarmers).length === 0 ? (
                        <div className="p-8 text-center text-muted">No farmers found.</div>
                    ) : (
                        Object.entries(groupedFarmers).map(([areaName, clubs]) => (
                            <div key={areaName} className="area-group">
                                <div className="area-header">
                                    <h3>Area: {areaName}</h3>
                                </div>
                                <div className="area-content">
                                    {Object.entries(clubs).map(([clubName, members]) => (
                                        <div key={clubName} className="club-group">
                                            <div className="club-header">
                                                <h4>Club: {clubName}</h4>
                                                <span className="count-badge">{members.length} members</span>
                                            </div>
                                            <div className="members-list">
                                                {members.map(farmer => (
                                                    <div key={farmer.id} className="farmer-row card">
                                                        <div className="farmer-main">
                                                            <div className="avatar-small">
                                                                <User size={16} />
                                                            </div>
                                                            <div className="info">
                                                                <span className="name">
                                                                    {farmer.first_name} {farmer.last_name}
                                                                    {farmer.isHead && <Star size={12} className="head-icon" fill="gold" />}
                                                                </span>
                                                                <span className="mobile">{farmer.phone_number}</span>
                                                            </div>
                                                        </div>
                                                        <div className="farmer-actions">
                                                            {canWrite && (
                                                                <>
                                                                    <button className="action-btn" title="Message" onClick={() => window.location.href = `/messages?to=${farmer.id}`}>
                                                                        <MessageSquare size={16} />
                                                                    </button>
                                                                    <button className="action-btn" onClick={() => handleEditClick(farmer)}>
                                                                        <Edit2 size={16} />
                                                                    </button>
                                                                </>
                                                            )}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </main>

            <FarmerModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSuccess={fetchFarmers}
                initialData={editingFarmer}
                user={user}
                hierarchy={hierarchy}
            />

            <style jsx>{`
                .farmers-page-layout {
                    display: grid;
                    grid-template-columns: 280px 1fr;
                    gap: 1.5rem;
                    height: calc(100vh - 100px); /* Adjust based on topbar */
                    overflow: hidden;
                }

                /* Left Structure Panel */
                .structure-panel {
                    background: white;
                    border: 1px solid var(--color-border);
                    border-radius: var(--radius-lg);
                    display: flex;
                    flex-direction: column;
                    overflow: hidden;
                }

                .panel-header {
                    padding: 1rem;
                    border-bottom: 1px solid var(--color-border);
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }
                .panel-header h3 { font-size: 0.875rem; font-weight: 600; text-transform: uppercase; color: var(--color-text-muted); }

                .tree-view {
                    flex: 1;
                    overflow-y: auto;
                    padding: 0.5rem 0;
                }

                .node-content {
                    display: flex;
                    align-items: center;
                    padding: 0.5rem 1rem;
                    cursor: pointer;
                    color: var(--color-primary);
                    font-size: 0.875rem;
                    transition: all 0.2s;
                    border-left: 3px solid transparent;
                }
                .node-content:hover { background: var(--color-background); }
                .node-content.selected { 
                    background: #e0f2fe; /* Light Blue */
                    border-left-color: var(--color-accent);
                    color: var(--color-accent);
                    font-weight: 500;
                }

                .toggle-btn {
                    background: none;
                    border: none;
                    cursor: pointer;
                    padding: 0 0.25rem;
                    color: var(--color-text-muted);
                    display: flex;
                    align-items: center;
                }
                .spacer { width: 14px; margin-right: 0.25rem; }
                
                .node-label { display: flex; align-items: center; gap: 0.5rem; }
                .node-icon { color: var(--color-text-muted); }

                /* Main Panel */
                .main-panel {
                    display: flex;
                    flex-direction: column;
                    gap: 1.5rem;
                    overflow: hidden;
                }

                .page-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-end;
                    padding-bottom: 1rem;
                    border-bottom: 1px solid var(--color-border);
                }
                
                .header-title h1 { font-size: 1.5rem; font-weight: 600; color: var(--color-primary); margin-bottom: 0.25rem; }
                .subtitle { color: var(--color-text-muted); font-size: 0.875rem; }

                .header-actions { display: flex; gap: 1rem; align-items: center; }

                .search-box {
                    position: relative;
                    display: flex;
                    align-items: center;
                    width: 240px;
                }
                .search-icon { position: absolute; left: 0.75rem; color: var(--color-text-muted); }
                .search-box input {
                    width: 100%;
                    padding: 0.5rem 0.5rem 0.5rem 2.25rem;
                    border: 1px solid var(--color-border);
                    border-radius: var(--radius-md);
                    font-size: 0.875rem;
                }

                /* Grouped List */
                .farmers-list-container {
                    flex: 1;
                    overflow-y: auto;
                    padding-right: 0.5rem;
                }

                .area-group { margin-bottom: 2rem; }
                .area-header h3 { 
                    font-size: 1rem; 
                    font-weight: 600; 
                    color: var(--color-primary); 
                    margin-bottom: 1rem;
                    padding-left: 0.5rem;
                    border-left: 4px solid var(--color-accent);
                }

                .club-group { 
                    margin-bottom: 1rem; 
                    margin-left: 1rem;
                    background: white;
                    border-radius: var(--radius-lg);
                    border: 1px solid var(--color-border);
                    overflow: hidden;
                }

                .club-header {
                    padding: 0.75rem 1rem;
                    background: var(--color-background);
                    border-bottom: 1px solid var(--color-border);
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }
                .club-header h4 { font-size: 0.875rem; font-weight: 600; color: var(--color-primary); }
                .count-badge { font-size: 0.75rem; color: var(--color-text-muted); background: white; padding: 0.125rem 0.5rem; border-radius: 99px; border: 1px solid var(--color-border); }

                .members-list {
                    /* Default List View */
                }

                .farmer-row {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    padding: 0.75rem 1rem;
                    border-bottom: 1px solid var(--color-border);
                    border-radius: 0;
                    box-shadow: none;
                    transition: background 0.1s;
                }
                .farmer-row:last-child { border-bottom: none; }
                .farmer-row:hover { background: var(--color-surface-hover); }

                .farmer-main { display: flex; align-items: center; gap: 1rem; }
                
                .avatar-small {
                    width: 32px; height: 32px;
                    border-radius: 50%;
                    background: #f1f5f9;
                    display: flex; align-items: center; justify-content: center;
                    color: #64748b;
                }

                .info { display: flex; flex-direction: column; }
                .name { font-size: 0.875rem; font-weight: 500; color: var(--color-primary); display: flex; align-items: center; gap: 0.5rem; }
                .mobile { font-size: 0.75rem; color: var(--color-text-muted); }
                .head-icon { color: #eab308; }

                .farmer-actions { display: flex; gap: 0.5rem; opacity: 0; transition: opacity 0.2s; }
                .farmer-row:hover .farmer-actions { opacity: 1; }

                .action-btn {
                    padding: 0.25rem 0.5rem;
                    border: 1px solid var(--color-border);
                    background: white;
                    border-radius: var(--radius-sm);
                    cursor: pointer;
                    color: var(--color-text-muted);
                    display: flex; align-items: center; justify-content: center;
                }
                .action-btn:hover { border-color: var(--color-primary); color: var(--color-primary); }

                @media (max-width: 768px) {
                    .farmers-page-layout { grid-template-columns: 1fr; }
                    .structure-panel { display: none; /* Hide on mobile for now or make collapsible */ }
                }
            `}</style>
        </div>
    );
};

export default Farmers;
