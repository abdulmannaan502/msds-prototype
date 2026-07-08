import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';

// Pages import
import Dashboard from './components/pages/Dashboard';
import MsdsRepository from './components/pages/MsdsRepository';
import ChemicalInventory from './components/pages/ChemicalInventory';
import Departments from './components/pages/Departments';
import RiskAssessment from './components/pages/RiskAssessment';
import LabelGenerator from './components/pages/LabelGenerator';
import Approvals from './components/pages/Approvals';
import Reports from './components/pages/Reports';
import AuditLogs from './components/pages/AuditLogs';
import Users from './components/pages/Users';
import Notifications from './components/pages/Notifications';
import Settings from './components/pages/Settings';
import MsdsDetails from './components/pages/MsdsDetails';
import IntelligentSearch from './components/pages/IntelligentSearch';
import AiAssistant from './components/pages/AiAssistant';

// Icons
import {
  LayoutDashboard,
  FileText,
  FlaskConical,
  Landmark,
  ShieldAlert,
  Tag,
  ClipboardCheck,
  BarChart3,
  History,
  Users as UsersIcon,
  Bell,
  Settings as SettingsIcon,
  Menu,
  ChevronLeft,
  ChevronRight,
  Search,
  MessageSquare,
  User,
  LogOut,
  ChevronDown
} from 'lucide-react';

function AppContent() {
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [activeMsdsId, setActiveMsdsId] = useState(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [selectedChemicalForLabel, setSelectedChemicalForLabel] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const { notifications, approvals, settings, users, currentUser, setCurrentUser, addAuditLog } = useApp();

  const unreadNotifCount = notifications.filter(n => !n.read).length;
  const pendingApprovalsCount = approvals.filter(a => a.status === 'Pending').length;

  // Sidebar Menu Items
  const menuItems = [
    { name: 'Dashboard', icon: <LayoutDashboard size={20} /> },
    { name: 'Intelligent Search', icon: <Search size={20} /> },
    { name: 'AI Assistant', icon: <MessageSquare size={20} /> },
    { name: 'MSDS Repository', icon: <FileText size={20} /> },
    { name: 'Chemical Inventory', icon: <FlaskConical size={20} /> },
    { name: 'Departments', icon: <Landmark size={20} /> },
    { name: 'Risk Assessment', icon: <ShieldAlert size={20} /> },
    { name: 'Label Generator', icon: <Tag size={20} /> },
    { 
      name: 'Approvals', 
      icon: <ClipboardCheck size={20} />, 
      badge: pendingApprovalsCount > 0 ? pendingApprovalsCount : null 
    },
    { name: 'Reports', icon: <BarChart3 size={20} /> },
    { name: 'Audit Logs', icon: <History size={20} /> },
    { name: 'Users', icon: <UsersIcon size={20} /> },
    { 
      name: 'Notifications', 
      icon: <Bell size={20} />, 
      badge: unreadNotifCount > 0 ? unreadNotifCount : null 
    },
    { name: 'Settings', icon: <SettingsIcon size={20} /> }
  ];

  // Render the selected page component
  const renderPage = () => {
    if (activeTab === 'MSDS Details' && activeMsdsId) {
      return (
        <MsdsDetails 
          msdsId={activeMsdsId} 
          setActiveTab={setActiveTab} 
          setActiveMsdsId={setActiveMsdsId} 
          setSelectedChemicalForLabel={setSelectedChemicalForLabel} 
        />
      );
    }

    switch (activeTab) {
      case 'Dashboard':
        return <Dashboard setActiveTab={setActiveTab} />;
      case 'Intelligent Search':
        return (
          <IntelligentSearch 
            searchQuery={searchQuery} 
            setSearchQuery={setSearchQuery} 
            setActiveTab={setActiveTab} 
            setActiveMsdsId={setActiveMsdsId} 
          />
        );
      case 'AI Assistant':
        return <AiAssistant setActiveTab={setActiveTab} setActiveMsdsId={setActiveMsdsId} />;
      case 'MSDS Repository':
        return (
          <MsdsRepository 
            setActiveTab={setActiveTab} 
            setSelectedChemicalForLabel={setSelectedChemicalForLabel} 
            setActiveMsdsId={setActiveMsdsId}
          />
        );
      case 'Chemical Inventory':
        return <ChemicalInventory />;
      case 'Departments':
        return <Departments />;
      case 'Risk Assessment':
        return <RiskAssessment />;
      case 'Label Generator':
        return <LabelGenerator selectedChemicalForLabel={selectedChemicalForLabel} />;
      case 'Approvals':
        return <Approvals />;
      case 'Reports':
        return <Reports />;
      case 'Audit Logs':
        return <AuditLogs />;
      case 'Users':
        return <Users />;
      case 'Notifications':
        return <Notifications setActiveTab={setActiveTab} setActiveMsdsId={setActiveMsdsId} />;
      case 'Settings':
        return <Settings />;
      default:
        return <Dashboard setActiveTab={setActiveTab} />;
    }
  };

  const handleRoleSwap = (user) => {
    setCurrentUser(user);
    setUserDropdownOpen(false);
    addAuditLog('Swap Profile Persona', 'Auth', `Swapped active security persona to ${user.name} (${user.role}).`);
  };

  const currentSidebarItem = activeTab === 'MSDS Details' ? 'MSDS Repository' : activeTab;

  return (
    <div className="app-container">
      
      {/* ================= SIDEBAR SYSTEM ================= */}
      <aside 
        style={{
          width: sidebarCollapsed ? 'var(--sidebar-collapsed-width)' : 'var(--sidebar-width)',
          backgroundColor: 'var(--bg-sidebar)',
          borderRight: '1px solid var(--border)',
          display: 'flex',
          flexDirection: 'column',
          transition: 'width 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
          position: 'sticky',
          top: 0,
          height: '100vh',
          zIndex: 100
        }}
      >
        {/* Sidebar Title Header */}
        <div style={{
          height: 'var(--header-height)',
          display: 'flex',
          alignItems: 'center',
          padding: sidebarCollapsed ? '0 1rem' : '0 1.5rem',
          borderBottom: '1px solid var(--border)',
          gap: '0.75rem',
          overflow: 'hidden',
          whiteSpace: 'nowrap'
        }}>
          <div style={{
            backgroundColor: 'var(--primary)',
            color: 'white',
            fontWeight: 800,
            fontSize: '1.2rem',
            width: '36px',
            height: '36px',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
          }}>
            M
          </div>
          {!sidebarCollapsed && (
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontWeight: 800, color: 'var(--text-main)', fontSize: '0.9375rem', letterSpacing: '-0.02em' }}>MSDS MANAGER</span>
              <span style={{ fontSize: '0.625rem', color: 'var(--text-light)', fontWeight: 600 }}>GOVT COMPLIANCE</span>
            </div>
          )}
        </div>

        {/* Sidebar Nav Links */}
        <nav style={{ flex: 1, padding: '0.75rem 0.5rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          {menuItems.map(item => {
            const isActive = currentSidebarItem === item.name;
            return (
              <button
                key={item.name}
                onClick={() => {
                  setActiveTab(item.name);
                  setActiveMsdsId(null);
                  if (item.name !== 'Label Generator' && item.name !== 'MSDS Repository') {
                    setSelectedChemicalForLabel(null);
                  }
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  padding: '0.625rem 0.875rem',
                  borderRadius: '8px',
                  border: 'none',
                  cursor: 'pointer',
                  width: '100%',
                  textAlign: 'left',
                  backgroundColor: isActive ? 'var(--primary-light)' : 'transparent',
                  color: isActive ? 'var(--primary)' : 'var(--text-muted)',
                  fontWeight: isActive ? 600 : 500,
                  fontSize: '0.8125rem',
                  position: 'relative',
                  transition: 'background-color 0.15s ease'
                }}
                title={sidebarCollapsed ? item.name : ''}
              >
                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{item.icon}</span>
                {!sidebarCollapsed && <span style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>{item.name}</span>}
                
                {item.badge !== undefined && item.badge !== null && (
                  <span style={{
                    position: sidebarCollapsed ? 'absolute' : 'static',
                    right: sidebarCollapsed ? '4px' : '0.875rem',
                    top: sidebarCollapsed ? '4px' : 'auto',
                    marginLeft: sidebarCollapsed ? 0 : 'auto',
                    backgroundColor: 'var(--danger)',
                    color: 'white',
                    fontSize: '0.65rem',
                    fontWeight: 700,
                    borderRadius: '999px',
                    height: '16px',
                    minWidth: '16px',
                    padding: '0 4px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Collapse Toggle */}
        <div style={{ padding: '0.75rem 0.5rem', borderTop: '1px solid var(--border)' }}>
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: sidebarCollapsed ? 'center' : 'space-between',
              width: '100%',
              padding: '0.5rem 0.75rem',
              borderRadius: '6px',
              border: '1px solid var(--border)',
              backgroundColor: 'white',
              cursor: 'pointer',
              color: 'var(--text-light)',
              fontSize: '0.75rem'
            }}
          >
            {!sidebarCollapsed && <span>Minimize Menu</span>}
            {sidebarCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        </div>
      </aside>

      {/* ================= MAIN CONTAINER SYSTEM ================= */}
      <main className="main-content">
        
        {/* Sticky Header Top navigation */}
        <header style={{
          height: 'var(--header-height)',
          backgroundColor: 'white',
          borderBottom: '1px solid var(--border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 1.5rem',
          position: 'sticky',
          top: 0,
          zIndex: 90
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span style={{ fontSize: '0.8125rem', color: 'var(--text-light)', textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.05em' }}>
              MSDS Portal
            </span>
            <span style={{ color: 'var(--border)' }}>/</span>
            <span style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-main)' }}>
              {activeTab === 'MSDS Details' ? 'MSDS Details Profile' : activeTab}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
            
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', borderRight: '1px solid var(--border)', paddingRight: '1.25rem' }}>
              <span style={{ fontSize: '0.6875rem', color: 'var(--text-light)', fontWeight: 600 }}>COMPLIANCE STANDARD</span>
              <span style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 700 }}>
                {settings.complianceStandard.split('/')[0]}
              </span>
            </div>

            <div style={{ display: 'flex', position: 'relative', width: '220px' }}>
              <Search size={16} style={{ position: 'absolute', left: '8px', top: '8px', color: 'var(--text-light)' }} />
              <input
                type="text"
                className="form-control"
                placeholder="Database Quick Search..."
                style={{ height: '32px', fontSize: '0.75rem', paddingLeft: '2rem' }}
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setActiveTab('Intelligent Search');
                  setActiveMsdsId(null);
                }}
              />
            </div>

            <button 
              onClick={() => { setActiveTab('Notifications'); setActiveMsdsId(null); }}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: 'var(--text-muted)',
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '4px'
              }}
            >
              <Bell size={20} />
              {unreadNotifCount > 0 && (
                <span style={{
                  position: 'absolute',
                  top: '0',
                  right: '0',
                  width: '8px',
                  height: '8px',
                  backgroundColor: 'var(--danger)',
                  borderRadius: '50%'
                }} />
              )}
            </button>

            <div style={{ position: 'relative' }}>
              <button 
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '4px 8px',
                  borderRadius: '8px',
                  backgroundColor: userDropdownOpen ? 'var(--primary-light)' : 'transparent',
                  transition: 'background-color 0.15s ease'
                }}
              >
                <div style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifySelf: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '0.75rem' }}>
                  {currentUser.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', textAlign: 'left' }}>
                  <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-main)' }}>{currentUser.name}</span>
                  <span style={{ fontSize: '0.625rem', color: 'var(--text-light)' }}>{currentUser.role}</span>
                </div>
                <ChevronDown size={14} style={{ color: 'var(--text-light)' }} />
              </button>

              {userDropdownOpen && (
                <>
                  <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', zIndex: 110 }} onClick={() => setUserDropdownOpen(false)} />
                  <div style={{
                    position: 'absolute',
                    top: '100%',
                    right: 0,
                    marginTop: '8px',
                    width: '260px',
                    backgroundColor: 'white',
                    border: '1px solid var(--border)',
                    borderRadius: '8px',
                    boxShadow: 'var(--shadow-lg)',
                    zIndex: 120,
                    padding: '0.5rem 0'
                  }}>
                    <div style={{ padding: '0.5rem 1rem', borderBottom: '1px solid var(--border)', fontSize: '0.75rem', color: 'var(--text-light)', fontWeight: 600 }}>
                      SWITCH ROLES Clearance
                    </div>
                    {users.map(u => (
                      <button
                        key={u.id}
                        onClick={() => handleRoleSwap(u)}
                        style={{
                          width: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem',
                          padding: '0.5rem 1rem',
                          border: 'none',
                          background: 'none',
                          cursor: 'pointer',
                          textAlign: 'left',
                          fontSize: '0.8125rem',
                          color: currentUser.id === u.id ? 'var(--primary)' : 'var(--text-main)',
                          backgroundColor: currentUser.id === u.id ? 'var(--primary-light)' : 'transparent',
                          fontWeight: currentUser.id === u.id ? 600 : 400
                        }}
                      >
                        <User size={14} />
                        <div>
                          <div>{u.name}</div>
                          <div style={{ fontSize: '0.65rem', color: 'var(--text-light)' }}>{u.role}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

          </div>
        </header>

        {/* Scrollable Main View Workspace */}
        <div style={{ flex: 1, overflowY: 'auto' }}>
          {renderPage()}
        </div>
      </main>

    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
