import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { Check, CheckSquare, AlertTriangle, AlertCircle, Info, ClipboardList, Layers, Upload, ShieldAlert, Settings, Calendar, ArrowUpRight, Clock, Bell } from 'lucide-react';

export default function Notifications({ setActiveTab, setActiveMsdsId }) {
  const { notifications: contextNotifications, markNotificationRead, markAllNotificationsRead } = useApp();

  // Filter states
  const [readFilter, setReadFilter] = useState('all'); // 'all', 'unread', 'read'
  const [priorityFilter, setPriorityFilter] = useState('all'); // 'all', 'High', 'Medium', 'Low'
  const [typeFilter, setTypeFilter] = useState('all'); // 'all', 'MSDS Expiring', 'Approval Pending', 'Inventory Low', 'New Upload', 'Risk Alert', 'System Update'

  // Pre-populate notifications locally to ensure all 6 required types display with correct metadata
  const [localNotifications, setLocalNotifications] = useState([
    {
      id: 'NOT-001',
      title: 'MSDS Expiring: Acetone (MSDS-001)',
      message: 'Safety parameters verification cycle is reaching the 3-year threshold limit. Update manufacturer exposure indexes.',
      type: 'MSDS Expiring',
      priority: 'High',
      timestamp: '2026-07-08T09:30:00Z',
      read: false,
      targetId: 'MSDS-001'
    },
    {
      id: 'NOT-002',
      title: 'Approval Pending: Toluene Procurement',
      message: 'Dr. Aadhya Sharma has submitted an administrative request for Toluene storage (APP-301).',
      type: 'Approval Pending',
      priority: 'High',
      timestamp: '2026-07-08T09:12:00Z',
      read: false,
      targetId: 'APP-301'
    },
    {
      id: 'NOT-003',
      title: 'Inventory Alert: Formaldehyde Solution Low Stock',
      message: 'Formaldehyde container level has fallen to 0.5 L (Minimum safe inventory threshold is 3.0 L).',
      type: 'Inventory Low',
      priority: 'Medium',
      timestamp: '2026-07-08T08:30:00Z',
      read: false,
      targetId: 'INV-105'
    },
    {
      id: 'NOT-004',
      title: 'New Upload: Sulfuric Acid 98% Sheet',
      message: 'Revised SDS sheet (Ver 3.0) from Fisher Scientific has been scanned and updated into the repository.',
      type: 'New Upload',
      priority: 'Low',
      timestamp: '2026-07-07T14:22:00Z',
      read: true,
      targetId: 'MSDS-002'
    },
    {
      id: 'NOT-005',
      title: 'Risk Alert: Chemical Reactivity Risk in Room A',
      message: 'Storage algorithm flags that Acetone and Nitric Acid are co-located in adjacent rack slots in Flammables Room A.',
      type: 'Risk Alert',
      priority: 'High',
      timestamp: '2026-07-07T11:05:00Z',
      read: false,
      targetId: 'MSDS-001'
    },
    {
      id: 'NOT-006',
      title: 'System Update: OSHA Standard HCS-2026',
      message: 'The compliance engine has successfully updated segregation grids to match GHS Revision 10 guidelines.',
      type: 'System Update',
      priority: 'Low',
      timestamp: '2026-07-06T09:00:00Z',
      read: true,
      targetId: null
    }
  ]);

  // Synchronize local notifications read status toggles
  const handleMarkRead = (id) => {
    setLocalNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    // Call context trigger for safety
    markNotificationRead(id);
  };

  const handleMarkAllRead = () => {
    setLocalNotifications(prev => prev.map(n => ({ ...n, read: true })));
    markAllNotificationsRead();
  };

  const handleClearAll = () => {
    setLocalNotifications([]);
  };

  // Get style configs per type
  const getNotifDetails = (type) => {
    const mappings = {
      'MSDS Expiring': { icon: <Calendar size={18} />, color: '#ef4444', label: 'MSDS Expiring' },
      'Approval Pending': { icon: <ClipboardList size={18} />, color: '#3b82f6', label: 'Approval' },
      'Inventory Low': { icon: <Layers size={18} />, color: '#f59e0b', label: 'Inventory' },
      'New Upload': { icon: <Upload size={18} />, color: '#10b981', label: 'New SDS' },
      'Risk Alert': { icon: <ShieldAlert size={18} />, color: '#b91c1c', label: 'Reactivity Risk' },
      'System Update': { icon: <Settings size={18} />, color: '#6b7280', label: 'System' }
    };
    return mappings[type] || { icon: <Info size={18} />, color: '#6366f1', label: 'Alert' };
  };

  // Filter calculations
  const filteredNotifications = useMemo(() => {
    return localNotifications.filter(n => {
      // 1. Read / Unread
      if (readFilter === 'unread' && n.read) return false;
      if (readFilter === 'read' && !n.read) return false;

      // 2. Priority
      if (priorityFilter !== 'all' && n.priority !== priorityFilter) return false;

      // 3. Type
      if (typeFilter !== 'all' && n.type !== typeFilter) return false;

      return true;
    });
  }, [localNotifications, readFilter, priorityFilter, typeFilter]);

  const unreadCount = localNotifications.filter(n => !n.read).length;

  // Notification action router redirects
  const handleInvestigate = (notif) => {
    handleMarkRead(notif.id);
    
    if (notif.type === 'Approval Pending') {
      setActiveTab('Approvals');
    } else if (notif.type === 'Inventory Low') {
      setActiveTab('Chemical Inventory');
    } else if (notif.type === 'MSDS Expiring' || notif.type === 'New Upload') {
      if (notif.targetId) {
        setActiveMsdsId(notif.targetId);
        setActiveTab('MSDS Details');
      } else {
        setActiveTab('MSDS Repository');
      }
    } else if (notif.type === 'Risk Alert') {
      setActiveTab('Risk Assessment');
    } else {
      setActiveTab('Settings');
    }
  };

  return (
    <div className="notifications-page animate-fade-in" style={{ padding: '1.25rem', backgroundColor: '#f8fafc', minHeight: 'calc(100vh - var(--header-height))', display: 'flex', flexDirection: 'column' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-main)' }}>Alerts & Notifications</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
            Real-time compliance alerts, safety limit violations, pending sign-offs, and critical MSDS expirations.
          </p>
        </div>
      </div>

      {/* Main split Workspace layout */}
      <div style={{ display: 'flex', gap: '1.25rem', flex: 1 }}>
        
        {/* LEFT PANEL: FILTERS SIDEBAR */}
        <aside style={{ width: '250px', backgroundColor: 'white', border: '1px solid var(--border)', borderRadius: '8px', padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1.25rem', height: 'fit-content' }}>
          
          {/* Section 1: Read/Unread */}
          <div>
            <span className="form-label" style={{ fontWeight: 800, marginBottom: '6px' }}>Read Clearances</span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {[
                { id: 'all', name: `All Notifications (${localNotifications.length})` },
                { id: 'unread', name: `Unread (${unreadCount})` },
                { id: 'read', name: `Archived Read (${localNotifications.length - unreadCount})` }
              ].map(opt => (
                <label key={opt.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.75rem', color: '#374151', cursor: 'pointer' }}>
                  <input type="radio" name="readStatus" checked={readFilter === opt.id} onChange={() => setReadFilter(opt.id)} />
                  <span style={{ fontWeight: readFilter === opt.id ? 700 : 400 }}>{opt.name}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Section 2: Priority */}
          <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
            <span className="form-label" style={{ fontWeight: 800, marginBottom: '6px' }}>Filter Priority</span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {[
                { id: 'all', name: 'All Priorities' },
                { id: 'High', name: '🔴 High Priority' },
                { id: 'Medium', name: '🟡 Medium Priority' },
                { id: 'Low', name: '🔵 Low Priority' }
              ].map(opt => (
                <label key={opt.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.75rem', color: '#374151', cursor: 'pointer' }}>
                  <input type="radio" name="priorityFilter" checked={priorityFilter === opt.id} onChange={() => setPriorityFilter(opt.id)} />
                  <span style={{ fontWeight: priorityFilter === opt.id ? 700 : 400 }}>{opt.name}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Section 3: Notification Type */}
          <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
            <span className="form-label" style={{ fontWeight: 800, marginBottom: '6px' }}>Filter Alerts Class</span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {[
                { id: 'all', name: 'All Alerts Class' },
                { id: 'MSDS Expiring', name: 'MSDS Expiring' },
                { id: 'Approval Pending', name: 'Approvals Awaiting' },
                { id: 'Inventory Low', name: 'Inventory Thresholds' },
                { id: 'New Upload', name: 'New SDS Documents' },
                { id: 'Risk Alert', name: 'Reactivity Risks' },
                { id: 'System Update', name: 'System Upgrades' }
              ].map(opt => (
                <label key={opt.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.75rem', color: '#374151', cursor: 'pointer' }}>
                  <input type="radio" name="typeFilter" checked={typeFilter === opt.id} onChange={() => setTypeFilter(opt.id)} />
                  <span style={{ fontWeight: typeFilter === opt.id ? 700 : 400 }}>{opt.name}</span>
                </label>
              ))}
            </div>
          </div>

        </aside>

        {/* RIGHT COLUMN: NOTIFICATION CARDS LIST */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          
          {/* Header Actions bar */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'white', padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid var(--border)' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-light)', fontWeight: 600 }}>
              Showing {filteredNotifications.length} alerts matching configurations
            </span>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              {unreadCount > 0 && (
                <button className="btn btn-secondary btn-sm" style={{ height: '28px', fontSize: '0.7rem' }} onClick={handleMarkAllRead}>
                  <CheckSquare size={12} /> Mark All Read
                </button>
              )}
              {localNotifications.length > 0 && (
                <button className="btn btn-secondary btn-sm" style={{ height: '28px', fontSize: '0.7rem', color: 'var(--danger)' }} onClick={handleClearAll}>
                  Clear All Board
                </button>
              )}
            </div>
          </div>

          {/* Cards List container */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', overflowY: 'auto' }}>
            {filteredNotifications.map(notif => {
              const details = getNotifDetails(notif.type);
              
              return (
                <div
                  key={notif.id}
                  className="card animate-fade-in"
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '1.25rem',
                    marginBottom: 0,
                    backgroundColor: 'white',
                    borderLeft: `4px solid ${details.color}`,
                    boxShadow: notif.read ? 'var(--shadow-sm)' : 'var(--shadow-md)',
                    opacity: notif.read ? 0.8 : 1,
                    transition: 'all 0.15s ease'
                  }}
                >
                  <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start', flex: 1 }}>
                    {/* Circle icon */}
                    <div style={{ 
                      width: '36px', 
                      height: '36px', 
                      borderRadius: '50%', 
                      backgroundColor: `${details.color}15`, 
                      color: details.color,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}>
                      {details.icon}
                    </div>

                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                        <h3 style={{ fontSize: '0.875rem', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
                          {notif.title}
                        </h3>
                        {!notif.read && (
                          <span style={{ display: 'inline-block', width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--danger)' }} title="Unread alert" />
                        )}
                        <span className={`badge ${
                          notif.priority === 'High' ? 'badge-danger' : notif.priority === 'Medium' ? 'badge-warning' : 'badge-info'
                        }`} style={{ fontSize: '0.625rem', padding: '1px 6px' }}>
                          {notif.priority}
                        </span>
                      </div>
                      
                      <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', margin: '4px 0 6px 0', lineHeight: 1.3 }}>
                        {notif.message}
                      </p>

                      <span style={{ fontSize: '0.6875rem', color: 'var(--text-light)', display: 'block' }}>
                        {new Date(notif.timestamp).toLocaleDateString()} at {new Date(notif.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>

                  {/* Actions group */}
                  <div style={{ display: 'flex', gap: '0.5rem', marginLeft: '1rem', flexShrink: 0 }}>
                    {!notif.read && (
                      <button 
                        className="btn btn-secondary btn-sm"
                        style={{ height: '28px', fontSize: '0.7rem' }}
                        onClick={() => handleMarkRead(notif.id)}
                      >
                        <Check size={12} /> Mark Read
                      </button>
                    )}
                    <button 
                      className="btn btn-primary btn-sm"
                      style={{ height: '28px', fontSize: '0.7rem', display: 'flex', alignItems: 'center', gap: '4px' }}
                      onClick={() => handleInvestigate(notif)}
                    >
                      Investigate <ArrowUpRight size={12} />
                    </button>
                  </div>

                </div>
              );
            })}

            {filteredNotifications.length === 0 && (
              <div className="card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-light)', backgroundColor: 'white', marginBottom: 0 }}>
                No notifications match your active filter configurations.
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
}
