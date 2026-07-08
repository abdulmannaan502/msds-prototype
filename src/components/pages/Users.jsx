import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { UserPlus, UserCheck, UserX, Shield, Mail, Key, ShieldCheck, History, Award, Check, Settings, Trash, Eye } from 'lucide-react';

export default function Users() {
  const { users: contextUsers, departments, auditLogs, toggleUserStatus, addUser } = useApp();
  
  // Tabs: 'registry' or 'matrix' or 'login-history'
  const [activeTab, setActiveTab] = useState('registry');

  // Selected user for details panel
  const [selectedUserId, setSelectedUserId] = useState('USR-01');

  // Register user modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'Employee',
    departmentId: 'DEP-01',
    status: 'Active'
  });

  // Enrich context users locally with full requested role models and statuses
  const [localUsers, setLocalUsers] = useState([
    { id: 'USR-01', name: 'Arjun Mehta', email: 'arjun.mehta@gov.safety.org', role: 'Admin', status: 'Active', departmentId: 'All' },
    { id: 'USR-02', name: 'Dr. Aadhya Sharma', email: 'a.sharma@gov.chemistry.org', role: 'Quality Manager', status: 'Active', departmentId: 'DEP-01' },
    { id: 'USR-03', name: 'Prof. Vihaan Patel', email: 'v.patel@gov.materials.org', role: 'Quality Manager', status: 'Active', departmentId: 'DEP-02' },
    { id: 'USR-04', name: 'Rohan Deshmukh', email: 'r.deshmukh@gov.environ.org', role: 'Safety Officer', status: 'Active', departmentId: 'DEP-04' },
    { id: 'USR-05', name: 'Aditya Deshpande', email: 'a.deshpande@gov.warehouse.org', role: 'Warehouse Staff', status: 'Awaiting Training', departmentId: 'DEP-02' },
    { id: 'USR-06', name: 'Saanvi Iyer', email: 's.iyer@gov.employee.org', role: 'Employee', status: 'Suspended', departmentId: 'DEP-01' }
  ]);

  // Sync state between local and context additions
  const mergedUsers = useMemo(() => {
    // Add any context users that are not in localUsers
    const localIds = localUsers.map(u => u.id);
    const contextAdditions = contextUsers
      .filter(cu => !localIds.includes(cu.id))
      .map(cu => ({
        ...cu,
        // map context roles to the standard requested roles
        role: cu.role === 'Safety Administrator' ? 'Admin' : cu.role === 'Department Head' ? 'Quality Manager' : cu.role
      }));
    return [...localUsers, ...contextAdditions];
  }, [localUsers, contextUsers]);

  const selectedUser = mergedUsers.find(u => u.id === selectedUserId) || mergedUsers[0];

  // Actions handlers
  const handleToggleStatus = (id, newStatus) => {
    setLocalUsers(prev => prev.map(u => u.id === id ? { ...u, status: newStatus } : u));
    // Trigger context sync for compatibility
    toggleUserStatus(id);
  };

  const handleOpenAddModal = () => {
    setFormData({
      name: '',
      email: '',
      role: 'Employee',
      departmentId: departments[0]?.id || '',
      status: 'Active'
    });
    setIsModalOpen(true);
  };

  const handleAddLocalUser = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email) return;

    const newId = `USR-${String(mergedUsers.length + 1).padStart(2, '0')}`;
    const newUser = {
      id: newId,
      name: formData.name,
      email: formData.email,
      role: formData.role,
      departmentId: formData.role === 'Admin' ? 'All' : formData.departmentId,
      status: formData.status
    };

    setLocalUsers(prev => [...prev, newUser]);
    // Sync into context
    addUser({
      name: formData.name,
      email: formData.email,
      role: formData.role === 'Admin' ? 'Safety Administrator' : formData.role === 'Quality Manager' ? 'Department Head' : formData.role,
      departmentId: newUser.departmentId
    });

    setIsModalOpen(false);
  };

  // 1. Roles & Permissions matrix layout definition
  const permissionsList = [
    { key: 'read_msds', name: 'Read MSDS Sheets', desc: 'Permits browsing and opening chemical safety sheets.' },
    { key: 'upload_msds', name: 'Upload MSDS Drafts', desc: 'Allows uploading safety sheets and setting drafts.' },
    { key: 'approve_msds', name: 'Approve & Publish MSDS', desc: 'Authorizes safety sign-offs, final lock-ups and publishing.' },
    { key: 'manage_inventory', name: 'Manage Warehouse Stock', desc: 'Permits adjustments, rack allocation and register drums.' },
    { key: 'admin_users', name: 'User Access Controls', desc: 'Allows user suspension, training audits, and role modifications.' }
  ];

  const rolePermissions = {
    'Admin': ['read_msds', 'upload_msds', 'approve_msds', 'manage_inventory', 'admin_users'],
    'Safety Officer': ['read_msds', 'upload_msds', 'approve_msds', 'manage_inventory'],
    'Quality Manager': ['read_msds', 'upload_msds', 'manage_inventory'],
    'Warehouse Staff': ['read_msds', 'manage_inventory'],
    'Employee': ['read_msds']
  };

  // 2. Mock Login History
  const loginHistoryLogs = [
    { id: 'LOG-901', name: 'Arjun Mehta', role: 'Admin', date: '2026-07-08 09:12 AM', ip: '10.142.45.109', action: 'Login Success', method: 'Agency SSO Verified' },
    { id: 'LOG-902', name: 'Dr. Aadhya Sharma', role: 'Quality Manager', date: '2026-07-08 08:44 AM', ip: '10.142.48.12', action: 'Login Success', method: 'Agency SSO Verified' },
    { id: 'LOG-903', name: 'Rohan Deshmukh', role: 'Safety Officer', date: '2026-07-08 08:30 AM', ip: '10.142.45.201', action: 'Login Success', method: '2FA Auth' },
    { id: 'LOG-904', name: 'Aditya Deshpande', role: 'Warehouse Staff', date: '2026-07-07 02:15 PM', ip: '10.142.49.54', action: 'Session Restored', method: 'Agency SSO Verified' },
    { id: 'LOG-905', name: 'Saanvi Iyer', role: 'Employee', date: '2026-07-06 10:10 AM', ip: '10.142.48.33', action: 'Login Blocked', method: 'Access Suspended Alert' }
  ];

  // 3. User Audit logs (Activity)
  const userActivities = useMemo(() => {
    if (!selectedUser) return [];
    
    // Custom activities list if audit log is clean
    const activitiesMap = {
      'USR-01': [
        { id: 'ACT-01', action: 'Approve MSDS Step', date: '2026-07-08 10:12 AM', desc: 'Approved Safety stage for Toluene procurement APP-301.' },
        { id: 'ACT-02', action: 'Export Safety Report', date: '2026-07-08 09:15 AM', desc: 'Downloaded High Risk Chemicals Matrix Excel sheet.' },
        { id: 'ACT-03', action: 'Active Session Start', date: '2026-07-08 09:12 AM', desc: 'Authenticated via gov intranet portal.' }
      ],
      'USR-02': [
        { id: 'ACT-04', action: 'Draft MSDS File', date: '2026-07-07 04:30 PM', desc: 'Initiated draft upload for Acetone SDS revision.' },
        { id: 'ACT-05', action: 'Add Chemical Comment', date: '2026-07-07 02:10 PM', desc: 'Added ground precautions comment to Acetone profile.' }
      ],
      'USR-03': [
        { id: 'ACT-06', action: 'Conduct Risk JSA', date: '2026-07-06 01:30 PM', desc: 'Submitted chemical catalysis safety matrix RA-202.' }
      ],
      'USR-04': [
        { id: 'ACT-07', action: 'Register Container', date: '2026-07-07 10:45 AM', desc: 'Registered Methanol lab drum in Safe D-01.' }
      ]
    };

    return activitiesMap[selectedUser.id] || [
      { id: 'ACT-00', action: 'Registry Browse', date: '2026-07-08 11:00 AM', desc: 'Checked safety labels repository.' }
    ];
  }, [selectedUser]);

  return (
    <div className="users-page animate-fade-in" style={{ padding: '1.25rem', backgroundColor: '#f8fafc', minHeight: 'calc(100vh - var(--header-height))', display: 'flex', flexDirection: 'column' }}>
      
      {/* Page Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-main)' }}>User Access & Clearances</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
            Manage agency user roles, permission metrics, login logs, and safety training status definitions.
          </p>
        </div>
        
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button 
            className={`btn btn-sm ${activeTab === 'registry' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ fontSize: '0.75rem', height: '32px' }}
            onClick={() => setActiveTab('registry')}
          >
            <UserCheck size={14} /> Accounts Registry
          </button>
          <button 
            className={`btn btn-sm ${activeTab === 'matrix' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ fontSize: '0.75rem', height: '32px' }}
            onClick={() => setActiveTab('matrix')}
          >
            <ShieldCheck size={14} /> Permissions Matrix
          </button>
          <button 
            className={`btn btn-sm ${activeTab === 'login-history' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ fontSize: '0.75rem', height: '32px' }}
            onClick={() => setActiveTab('login-history')}
          >
            <History size={14} /> Sign-in Logs
          </button>
          {activeTab === 'registry' && (
            <button className="btn btn-secondary btn-sm" style={{ fontSize: '0.75rem', height: '32px' }} onClick={handleOpenAddModal}>
              <UserPlus size={14} /> Add User
            </button>
          )}
        </div>
      </div>

      {/* ================= TAB 1: ACCOUNTS REGISTRY LAYOUT (SPLIT SCREEN VIEW) ================= */}
      {activeTab === 'registry' && (
        <div style={{ display: 'flex', gap: '1.25rem', flex: 1 }}>
          
          {/* Left Table Panel */}
          <div className="card" style={{ flex: 1.5, padding: '1.25rem', backgroundColor: 'white', marginBottom: 0, display: 'flex', flexDirection: 'column' }}>
            <span className="form-label" style={{ fontWeight: 800, marginBottom: '0.75rem' }}>Agency Accounts</span>
            
            <div className="table-container" style={{ flex: 1 }}>
              <table className="enterprise-table">
                <thead>
                  <tr>
                    <th>UserID</th>
                    <th>Full Name</th>
                    <th>Security Role</th>
                    <th>Dept clearance</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {mergedUsers.map(user => {
                    const dept = departments.find(d => d.id === user.departmentId);
                    const isSelected = selectedUserId === user.id;
                    return (
                      <tr 
                        key={user.id} 
                        onClick={() => setSelectedUserId(user.id)}
                        style={{ 
                          cursor: 'pointer',
                          backgroundColor: isSelected ? 'var(--primary-light)' : 'transparent',
                          transition: 'background-color 0.1s ease'
                        }}
                      >
                        <td style={{ fontWeight: 700 }}>{user.id}</td>
                        <td>
                          <strong>{user.name}</strong>
                          <span style={{ fontSize: '0.7rem', color: 'var(--text-light)', display: 'block' }}>{user.email}</span>
                        </td>
                        <td>
                          <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-main)' }}>{user.role}</span>
                        </td>
                        <td>
                          <span className="badge badge-info" style={{ fontSize: '0.6875rem' }}>
                            {user.role === 'Admin' ? 'All Areas' : dept ? dept.code : 'Limited'}
                          </span>
                        </td>
                        <td>
                          <span className={`badge ${
                            user.status === 'Active' ? 'badge-success' : user.status === 'Suspended' ? 'badge-danger' : 'badge-warning'
                          }`} style={{ fontSize: '0.6875rem' }}>
                            {user.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right Details Panel (Profile Card & Activity) */}
          <div style={{ width: '380px', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {selectedUser ? (
              <div className="card animate-fade-in" style={{ padding: '1.25rem', backgroundColor: 'white', display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: 0 }}>
                
                {/* Profile Avatar & Header */}
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem' }}>
                  <div style={{ width: '46px', height: '46px', borderRadius: '50%', backgroundColor: 'var(--primary-light)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1.15rem' }}>
                    {selectedUser.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <h3 style={{ fontSize: '0.9375rem', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>{selectedUser.name}</h3>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-light)', fontFamily: 'monospace' }}>ID Reference: {selectedUser.id}</span>
                  </div>
                </div>

                {/* Profile Details metadata */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  <div>Email: <strong style={{ color: 'var(--text-main)' }}>{selectedUser.email}</strong></div>
                  <div>Assigned Role: <strong style={{ color: 'var(--text-main)' }}>{selectedUser.role}</strong></div>
                  <div>Status: <span className={`badge ${selectedUser.status === 'Active' ? 'badge-success' : selectedUser.status === 'Suspended' ? 'badge-danger' : 'badge-warning'}`} style={{ marginLeft: '4px' }}>{selectedUser.status}</span></div>
                  
                  {/* Digital handwriting signature preview */}
                  <div style={{ marginTop: '0.5rem', padding: '0.5rem', border: '1px dashed var(--border)', borderRadius: '4px', backgroundColor: '#f8fafc', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <span style={{ fontSize: '0.625rem', color: 'var(--text-light)', display: 'block' }}>E-SIGNATURE TEMPLATE</span>
                      <span style={{ fontFamily: "'Brush Script MT', cursive, sans-serif", fontSize: '1.15rem', color: 'var(--primary)' }}>
                        {selectedUser.name.split(' ').map((n, i) => i === 0 ? n[0] + '.' : n).join(' ')}
                      </span>
                    </div>
                    <span style={{ fontSize: '0.55rem', fontFamily: 'monospace', color: 'var(--text-light)' }}>Certified SHA-256</span>
                  </div>
                </div>

                {/* Actions toggling status */}
                <div style={{ borderTop: '1px solid var(--border)', paddingTop: '0.75rem', display: 'flex', gap: '0.5rem' }}>
                  {selectedUser.status !== 'Active' && (
                    <button className="btn btn-primary btn-sm" style={{ flex: 1, height: '28px', fontSize: '0.7rem' }} onClick={() => handleToggleStatus(selectedUser.id, 'Active')}>
                      Activate Account
                    </button>
                  )}
                  {selectedUser.status !== 'Awaiting Training' && (
                    <button className="btn btn-secondary btn-sm" style={{ flex: 1, height: '28px', fontSize: '0.7rem' }} onClick={() => handleToggleStatus(selectedUser.id, 'Awaiting Training')}>
                      Require Training
                    </button>
                  )}
                  {selectedUser.status !== 'Suspended' && (
                    <button className="btn btn-danger btn-sm" style={{ flex: 1, height: '28px', fontSize: '0.7rem' }} onClick={() => handleToggleStatus(selectedUser.id, 'Suspended')}>
                      Suspend Access
                    </button>
                  )}
                </div>

                {/* Activity Feed timeline logs */}
                <div style={{ borderTop: '1px solid var(--border)', paddingTop: '0.75rem' }}>
                  <span className="form-label" style={{ fontWeight: 800, marginBottom: '0.5rem' }}>Recent Security Activities</span>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {userActivities.map(act => (
                      <div key={act.id} style={{ display: 'flex', gap: '8px', fontSize: '0.75rem' }}>
                        <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--primary)', marginTop: '5px', flexShrink: 0 }} />
                        <div>
                          <div style={{ color: 'var(--text-main)', fontWeight: 700 }}>{act.action}</div>
                          <div style={{ color: 'var(--text-light)', fontSize: '0.65rem', margin: '1px 0' }}>{act.date}</div>
                          <div style={{ color: 'var(--text-muted)', lineHeight: 1.3 }}>{act.desc}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            ) : (
              <div className="card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-light)', backgroundColor: 'white' }}>
                Select an account from the table list to open profile configurations.
              </div>
            )}
          </div>

        </div>
      )}

      {/* ================= TAB 2: INTERACTIVE PERMISSIONS MATRIX GRID ================= */}
      {activeTab === 'matrix' && (
        <div className="card animate-fade-in" style={{ padding: '1.5rem', backgroundColor: 'white', marginBottom: 0 }}>
          <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem', marginBottom: '1.25rem' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>Security Matrix: Role Permissions Limits</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '2px' }}>
              Shows active compliance parameters authorized for each user role class. Modified via System Configs.
            </p>
          </div>

          <div className="table-container">
            <table className="enterprise-table">
              <thead>
                <tr>
                  <th>Clearance Action / Capability</th>
                  <th style={{ textAlign: 'center' }}>Admin</th>
                  <th style={{ textAlign: 'center' }}>Safety Officer</th>
                  <th style={{ textAlign: 'center' }}>Quality Manager</th>
                  <th style={{ textAlign: 'center' }}>Warehouse Staff</th>
                  <th style={{ textAlign: 'center' }}>Employee</th>
                </tr>
              </thead>
              <tbody>
                {permissionsList.map(perm => (
                  <tr key={perm.key}>
                    <td>
                      <strong>{perm.name}</strong>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-light)', display: 'block', marginTop: '2px' }}>{perm.desc}</span>
                    </td>
                    {['Admin', 'Safety Officer', 'Quality Manager', 'Warehouse Staff', 'Employee'].map(r => {
                      const hasPerm = rolePermissions[r].includes(perm.key);
                      return (
                        <td key={r} style={{ textAlign: 'center' }}>
                          <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '20px', height: '20px', borderRadius: '50%', backgroundColor: hasPerm ? '#ecfdf5' : '#f1f5f9' }}>
                            {hasPerm ? (
                              <Check size={12} style={{ color: 'var(--success)', strokeWidth: 3 }} />
                            ) : (
                              <span style={{ width: '4px', height: '4px', borderRadius: '50%', backgroundColor: '#94a3b8' }} />
                            )}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= TAB 3: SIGN-IN HISTORY LOGS QUEUE ================= */}
      {activeTab === 'login-history' && (
        <div className="card animate-fade-in" style={{ padding: '1.25rem', backgroundColor: 'white', marginBottom: 0 }}>
          <span className="form-label" style={{ fontWeight: 800, marginBottom: '0.75rem' }}>Login History</span>
          
          <div className="table-container">
            <table className="enterprise-table">
              <thead>
                <tr>
                  <th>Log ID</th>
                  <th>Username</th>
                  <th>Security Role</th>
                  <th>Sign-in Timestamp</th>
                  <th>IP Address</th>
                  <th>Access status</th>
                  <th>Verification Method</th>
                </tr>
              </thead>
              <tbody>
                {loginHistoryLogs.map(log => (
                  <tr key={log.id}>
                    <td style={{ fontWeight: 700 }}>{log.id}</td>
                    <td><strong>{log.name}</strong></td>
                    <td>{log.role}</td>
                    <td>{log.date}</td>
                    <td style={{ fontFamily: 'monospace' }}>{log.ip}</td>
                    <td>
                      <span className={`badge ${log.action.includes('Success') || log.action.includes('Restored') ? 'badge-success' : 'badge-danger'}`}>
                        {log.action}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{log.method}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= REGISTER ACCOUNT MODAL ================= */}
      {isModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-content" style={{ width: '450px' }}>
            <div className="modal-header">
              <h3 style={{ fontSize: '1.125rem', fontWeight: 800 }}>Register Agency User Profile</h3>
              <button style={{ background: 'none', border: 'none', cursor: 'pointer' }} onClick={() => setIsModalOpen(false)}>
                <span style={{ fontSize: '1.25rem' }}>×</span>
              </button>
            </div>
            
            <form onSubmit={handleAddLocalUser}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Full Name *</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    placeholder="e.g. Dr. Arthur Pendelton"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Agency Email Address *</label>
                  <input
                    type="email"
                    className="form-control"
                    required
                    placeholder="e.g. a.pendelton@gov.safety.org"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Access Clearance Role *</label>
                  <select
                    className="form-control"
                    value={formData.role}
                    onChange={(e) => setFormData({...formData, role: e.target.value})}
                  >
                    <option value="Admin">Admin</option>
                    <option value="Safety Officer">Safety Officer</option>
                    <option value="Quality Manager">Quality Manager</option>
                    <option value="Warehouse Staff">Warehouse Staff</option>
                    <option value="Employee">Employee</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Operational Department Scope *</label>
                  <select
                    className="form-control"
                    value={formData.departmentId}
                    onChange={(e) => setFormData({...formData, departmentId: e.target.value})}
                  >
                    {departments.map(d => (
                      <option key={d.id} value={d.id}>{d.name} ({d.code})</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Training Clearance Status *</label>
                  <select
                    className="form-control"
                    value={formData.status}
                    onChange={(e) => setFormData({...formData, status: e.target.value})}
                  >
                    <option value="Active">Active Clearance</option>
                    <option value="Awaiting Training">Awaiting Training</option>
                    <option value="Suspended">Suspended / Blocked</option>
                  </select>
                </div>

              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Create Profile</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
