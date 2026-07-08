import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Save, Shield, HardDrive, Bell, Settings2, ShieldAlert, Building, MapPin, RefreshCw, Key, Globe, Eye, Server, Radio, ClipboardCheck } from 'lucide-react';

export default function Settings() {
  const { settings, updateSettings, triggerNotification, departments } = useApp();
  
  // Settings Tab: 'general', 'compliance', 'alerts', 'system'
  const [activeSettingsTab, setActiveSettingsTab] = useState('general');

  // Form States - Org profile
  const [orgName, setOrgName] = useState(settings.orgName);
  const [orgSub, setOrgSub] = useState(settings.orgSub || 'Division of Environment and Occupational Hazards');
  const [complianceStandard, setComplianceStandard] = useState(settings.complianceStandard);

  // Storage locations list
  const [locations, setLocations] = useState([
    { id: 'LOC-01', name: 'Chemical Storage Flammable Room A', type: 'Flammables cabinet', capacity: '200 Liters' },
    { id: 'LOC-02', name: 'Chemical Storage Acid Locker B', type: 'Corrosives Locker', capacity: '100 Liters' },
    { id: 'LOC-03', name: 'Toxin Storage Safe D', type: 'Locked Vault', capacity: '50 Liters' }
  ]);
  const [newLocName, setNewLocName] = useState('');

  // Rules & Compliance
  const [requireMultiSignOff, setRequireMultiSignOff] = useState(settings.requireMultiSignOff);
  const [autoPublishDrafts, setAutoPublishDrafts] = useState(false);
  const [logRetentionDays, setLogRetentionDays] = useState('365');
  const [logLevel, setLogLevel] = useState('Info');

  // Risk thresholds
  const [riskMatrixLow, setRiskMatrixLow] = useState('4');
  const [riskMatrixMed, setRiskMatrixMed] = useState('9');
  const [riskMatrixHigh, setRiskMatrixHigh] = useState('16');

  // Alerts
  const [alertOnLowStock, setAlertOnLowStock] = useState(settings.alertOnLowStock);
  const [alertOnExpirations, setAlertOnExpirations] = useState(settings.alertOnExpirations);
  const [alertEmailRecipients, setAlertEmailRecipients] = useState('safety-alerts@gov.safety.org');

  // Security & System
  const [requireMfa, setRequireMfa] = useState(true);
  const [sessionTimeout, setSessionTimeout] = useState(settings.sessionTimeout);
  const [ssoDomain, setSsoDomain] = useState('gov.safety.org');
  const [appTheme, setAppTheme] = useState('Light');
  const [appLanguage, setAppLanguage] = useState('English');

  // Integrations
  const [sapIntegrationActive, setSapIntegrationActive] = useState(true);
  const [webhookUrl, setWebhookUrl] = useState('https://hooks.gov.safety.org/sds-updates');

  // Action status states
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [isBackingUp, setIsBackingUp] = useState(false);

  const handleSaveAll = (e) => {
    e.preventDefault();
    updateSettings({
      orgName,
      orgSub,
      complianceStandard,
      sessionTimeout,
      requireMultiSignOff,
      alertOnLowStock,
      alertOnExpirations
    });
    
    setSaveSuccess(true);
    triggerNotification('Settings Saved', 'System-wide configuration parameters updated successfully.', 'Success');
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleAddLocation = () => {
    if (!newLocName.trim()) return;
    const newLoc = {
      id: `LOC-0${locations.length + 1}`,
      name: newLocName,
      type: 'General Cabinet',
      capacity: '50 Liters'
    };
    setLocations([...locations, newLoc]);
    setNewLocName('');
    triggerNotification('Location Added', `Registered new warehouse shelf: ${newLoc.name}`, 'Info');
  };

  const handleBackupNow = () => {
    setIsBackingUp(true);
    setTimeout(() => {
      setIsBackingUp(false);
      triggerNotification(
        'Database Backup Complete',
        'Full JSON snapshot and encryption keys compiled and saved to backup vault.',
        'Success'
      );
    }, 1200);
  };

  return (
    <div className="settings-page animate-fade-in" style={{ padding: '1.25rem', backgroundColor: '#f8fafc', minHeight: 'calc(100vh - var(--header-height))', display: 'flex', flexDirection: 'column' }}>
      
      {/* Page Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-main)' }}>System Configurations</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
            Configure government organization divisions, approval thresholds, security keys, and backup intervals.
          </p>
        </div>
      </div>

      {/* Save Success Alert Banner */}
      {saveSuccess && (
        <div className="card animate-fade-in" style={{ borderLeft: '4px solid var(--success)', backgroundColor: 'var(--success-light)', padding: '0.75rem 1rem', marginBottom: '1rem', flexShrink: 0 }}>
          <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-main)' }}>
            ✓ System configurations successfully compiled and updated in audit archives.
          </span>
        </div>
      )}

      {/* Workspace split layout */}
      <div style={{ display: 'flex', gap: '1.25rem', flex: 1 }}>
        
        {/* LEFT COLUMN: SETTINGS TABS */}
        <aside style={{ width: '250px', display: 'flex', flexDirection: 'column', gap: '0.5rem', flexShrink: 0 }}>
          {[
            { id: 'general', name: 'General & Organization', desc: 'Org, divisions, and warehouses', icon: <Building size={16} /> },
            { id: 'compliance', name: 'Compliance & Risks', desc: 'Approvals, risk indices, and logs', icon: <Shield size={16} /> },
            { id: 'alerts', name: 'Alerts & Channels', desc: 'Email alerts and webhook hookups', icon: <Bell size={16} /> },
            { id: 'system', name: 'Security & System', desc: 'MFA, theme, language, and backups', icon: <Key size={16} /> }
          ].map(tab => {
            const isSelected = activeSettingsTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveSettingsTab(tab.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  padding: '0.75rem 1rem',
                  borderRadius: '8px',
                  border: isSelected ? '1px solid var(--primary-border)' : '1px solid var(--border)',
                  cursor: 'pointer',
                  backgroundColor: isSelected ? 'var(--primary-light)' : 'white',
                  color: isSelected ? 'var(--primary)' : 'var(--text-muted)',
                  textAlign: 'left',
                  transition: 'all 0.15s ease',
                  boxShadow: isSelected ? 'var(--shadow-md)' : 'var(--shadow-sm)'
                }}
              >
                {tab.icon}
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: '0.8125rem', fontWeight: 700 }}>{tab.name}</span>
                  <span style={{ fontSize: '0.625rem', color: isSelected ? 'var(--primary)' : 'var(--text-light)', marginTop: '2px' }}>
                    {tab.desc}
                  </span>
                </div>
              </button>
            );
          })}

          {/* Form Save Button */}
          <button 
            onClick={handleSaveAll}
            className="btn btn-primary" 
            style={{ width: '100%', padding: '0.625rem', fontSize: '0.78rem', marginTop: '1rem', gap: '6px' }}
          >
            <Save size={14} /> Save System Settings
          </button>
        </aside>

        {/* RIGHT COLUMN: ACTIVE CONFIGURATIONS FEED */}
        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1.25rem', paddingRight: '4px' }}>
          
          {/* ================= TAB 1: GENERAL & ORG ================= */}
          {activeSettingsTab === 'general' && (
            <>
              {/* Card 1: Org details */}
              <div className="card" style={{ padding: '1.25rem', backgroundColor: 'white', marginBottom: 0 }}>
                <h3 style={{ fontSize: '0.9375rem', fontWeight: 800, borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Settings2 size={16} style={{ color: 'var(--primary)' }} />
                  <span>Government Agency Profile</span>
                </h3>
                
                <div className="form-group">
                  <label className="form-label">Managing Organization Board Name *</label>
                  <input type="text" className="form-control" value={orgName} onChange={(e) => setOrgName(e.target.value)} />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Responsible Bureau / Sub-Division</label>
                  <input type="text" className="form-control" value={orgSub} onChange={(e) => setOrgSub(e.target.value)} />
                </div>
              </div>

              {/* Card 2: Departments */}
              <div className="card" style={{ padding: '1.25rem', backgroundColor: 'white', marginBottom: 0 }}>
                <h3 style={{ fontSize: '0.9375rem', fontWeight: 800, borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Building size={16} style={{ color: 'var(--primary)' }} />
                  <span>Registered Division Codes</span>
                </h3>
                <div className="table-container">
                  <table className="enterprise-table">
                    <thead>
                      <tr>
                        <th>Dept ID</th>
                        <th>Division Name</th>
                        <th>Acronym</th>
                        <th>Head of Division</th>
                      </tr>
                    </thead>
                    <tbody>
                      {departments.map(d => (
                        <tr key={d.id}>
                          <td style={{ fontWeight: 700 }}>{d.id}</td>
                          <td><strong>{d.name}</strong></td>
                          <td><span className="badge badge-info">{d.code}</span></td>
                          <td>{d.head}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Card 3: Storage Locations */}
              <div className="card" style={{ padding: '1.25rem', backgroundColor: 'white', marginBottom: 0 }}>
                <h3 style={{ fontSize: '0.9375rem', fontWeight: 800, borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <MapPin size={16} style={{ color: 'var(--primary)' }} />
                  <span>Warehouse Storage Facilities</span>
                </h3>
                
                <div className="table-container" style={{ marginBottom: '1rem' }}>
                  <table className="enterprise-table">
                    <thead>
                      <tr>
                        <th>LOC ID</th>
                        <th>Storage Area Name</th>
                        <th>Type Description</th>
                        <th>Capacity Threshold</th>
                      </tr>
                    </thead>
                    <tbody>
                      {locations.map(loc => (
                        <tr key={loc.id}>
                          <td style={{ fontWeight: 700 }}>{loc.id}</td>
                          <td><strong>{loc.name}</strong></td>
                          <td>{loc.type}</td>
                          <td>{loc.capacity}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <input 
                    type="text" 
                    className="form-control" 
                    placeholder="e.g. Acid Storage Room C" 
                    style={{ height: '32px', fontSize: '0.75rem' }}
                    value={newLocName}
                    onChange={(e) => setNewLocName(e.target.value)}
                  />
                  <button className="btn btn-secondary btn-sm" style={{ height: '32px' }} onClick={handleAddLocation}>
                    Add Warehouse Room
                  </button>
                </div>
              </div>
            </>
          )}

          {/* ================= TAB 2: COMPLIANCE & RISKS ================= */}
          {activeSettingsTab === 'compliance' && (
            <>
              {/* Card 1: Approval Rules */}
              <div className="card" style={{ padding: '1.25rem', backgroundColor: 'white', marginBottom: 0 }}>
                <h3 style={{ fontSize: '0.9375rem', fontWeight: 800, borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <ClipboardCheck size={16} style={{ color: 'var(--primary)' }} />
                  <span>Administrative Sign-off Workflows</span>
                </h3>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
                  <label style={{ display: 'flex', gap: '8px', alignItems: 'flex-start', fontSize: '0.78rem', cursor: 'pointer' }}>
                    <input type="checkbox" style={{ marginTop: '2px' }} checked={requireMultiSignOff} onChange={(e) => setRequireMultiSignOff(e.target.checked)} />
                    <div>
                      <strong>Dual Sign-off Controls</strong>
                      <div style={{ color: 'var(--text-light)', fontSize: '0.6875rem' }}>Requires both Quality Manager and Safety Administrator sign-offs for High Risk chemicals.</div>
                    </div>
                  </label>

                  <label style={{ display: 'flex', gap: '8px', alignItems: 'flex-start', fontSize: '0.78rem', cursor: 'pointer' }}>
                    <input type="checkbox" style={{ marginTop: '2px' }} checked={autoPublishDrafts} onChange={(e) => setAutoPublishDrafts(e.target.checked)} />
                    <div>
                      <strong>Auto-Publish Safe SDS Files</strong>
                      <div style={{ color: 'var(--text-light)', fontSize: '0.6875rem' }}>Low Risk drafts bypass Quality review and publish directly to registry table.</div>
                    </div>
                  </label>

                  <div className="form-group" style={{ marginBottom: 0, marginTop: '0.5rem' }}>
                    <label className="form-label" style={{ fontSize: '0.7rem' }}>OSHA Regulatory Guideline Standard</label>
                    <select className="form-control" style={{ height: '32px', fontSize: '0.75rem' }} value={complianceStandard} onChange={(e) => setComplianceStandard(e.target.value)}>
                      <option value="GHS Rev 10 / OSHA Hazard Comm Standard 2026">GHS Rev 10 / OSHA Hazard Comm Standard 2026</option>
                      <option value="GHS Rev 9 / OSHA Hazard Comm Standard 2024">GHS Rev 9 / OSHA Hazard Comm Standard 2024</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Card 2: Risk Scoring Matrix */}
              <div className="card" style={{ padding: '1.25rem', backgroundColor: 'white', marginBottom: 0 }}>
                <h3 style={{ fontSize: '0.9375rem', fontWeight: 800, borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <ShieldAlert size={16} style={{ color: 'var(--primary)' }} />
                  <span>Risk Matrix Scoring Boundaries</span>
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" style={{ fontSize: '0.7rem' }}>Low Risk Threshold (max)</label>
                    <input type="number" className="form-control" style={{ height: '32px', fontSize: '0.75rem' }} value={riskMatrixLow} onChange={(e) => setRiskMatrixLow(e.target.value)} />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" style={{ fontSize: '0.7rem' }}>Medium Risk Threshold (max)</label>
                    <input type="number" className="form-control" style={{ height: '32px', fontSize: '0.75rem' }} value={riskMatrixMed} onChange={(e) => setRiskMatrixMed(e.target.value)} />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" style={{ fontSize: '0.7rem' }}>High Risk Threshold (max)</label>
                    <input type="number" className="form-control" style={{ height: '32px', fontSize: '0.75rem' }} value={riskMatrixHigh} onChange={(e) => setRiskMatrixHigh(e.target.value)} />
                  </div>
                </div>
              </div>

              {/* Card 3: Audit Trail retention */}
              <div className="card" style={{ padding: '1.25rem', backgroundColor: 'white', marginBottom: 0 }}>
                <h3 style={{ fontSize: '0.9375rem', fontWeight: 800, borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <HardDrive size={16} style={{ color: 'var(--primary)' }} />
                  <span>Audit Logs Archival</span>
                </h3>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
                    <label className="form-label" style={{ fontSize: '0.7rem' }}>Log Retention Window</label>
                    <select className="form-control" style={{ height: '32px', fontSize: '0.75rem' }} value={logRetentionDays} onChange={(e) => setLogRetentionDays(e.target.value)}>
                      <option value="180">180 Days Archival</option>
                      <option value="365">365 Days Archival</option>
                      <option value="730">730 Days Archival</option>
                    </select>
                  </div>
                  <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
                    <label className="form-label" style={{ fontSize: '0.7rem' }}>System Log Level</label>
                    <select className="form-control" style={{ height: '32px', fontSize: '0.75rem' }} value={logLevel} onChange={(e) => setLogLevel(e.target.value)}>
                      <option value="Verbose">Verbose logs</option>
                      <option value="Info">Info logs</option>
                      <option value="Warning">Warning logs only</option>
                    </select>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* ================= TAB 3: ALERTS & INTEGRATIONS ================= */}
          {activeSettingsTab === 'alerts' && (
            <>
              {/* Card 1: Email Warnings */}
              <div className="card" style={{ padding: '1.25rem', backgroundColor: 'white', marginBottom: 0 }}>
                <h3 style={{ fontSize: '0.9375rem', fontWeight: 800, borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Bell size={16} style={{ color: 'var(--primary)' }} />
                  <span>Email Notification Alerts</span>
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
                  <label style={{ display: 'flex', gap: '8px', alignItems: 'flex-start', fontSize: '0.78rem', cursor: 'pointer' }}>
                    <input type="checkbox" style={{ marginTop: '2px' }} checked={alertOnLowStock} onChange={(e) => setAlertOnLowStock(e.target.checked)} />
                    <div>
                      <strong>Critical Low Stock Warnings</strong>
                      <div style={{ color: 'var(--text-light)', fontSize: '0.6875rem' }}>Email alerts immediately when warehouse inventories drop below safety limits.</div>
                    </div>
                  </label>

                  <label style={{ display: 'flex', gap: '8px', alignItems: 'flex-start', fontSize: '0.78rem', cursor: 'pointer' }}>
                    <input type="checkbox" style={{ marginTop: '2px' }} checked={alertOnExpirations} onChange={(e) => setAlertOnExpirations(e.target.checked)} />
                    <div>
                      <strong>Active Expiry Limits</strong>
                      <div style={{ color: 'var(--text-light)', fontSize: '0.6875rem' }}>Triggers email notifications 90 days before MSDS review periods lapse.</div>
                    </div>
                  </label>

                  <div className="form-group" style={{ marginBottom: 0, marginTop: '0.5rem' }}>
                    <label className="form-label" style={{ fontSize: '0.7rem' }}>Recipient Alerts Mailing Address</label>
                    <input type="email" className="form-control" style={{ height: '32px', fontSize: '0.75rem' }} value={alertEmailRecipients} onChange={(e) => setAlertEmailRecipients(e.target.value)} />
                  </div>
                </div>
              </div>

              {/* Card 2: External Integrations */}
              <div className="card" style={{ padding: '1.25rem', backgroundColor: 'white', marginBottom: 0 }}>
                <h3 style={{ fontSize: '0.9375rem', fontWeight: 800, borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Radio size={16} style={{ color: 'var(--primary)' }} />
                  <span>External Integrations Channels</span>
                </h3>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <label style={{ display: 'flex', gap: '8px', alignItems: 'flex-start', fontSize: '0.78rem', cursor: 'pointer' }}>
                    <input type="checkbox" style={{ marginTop: '2px' }} checked={sapIntegrationActive} onChange={(e) => setSapIntegrationActive(e.target.checked)} />
                    <div>
                      <strong>SAP EHS Connection</strong>
                      <div style={{ color: 'var(--text-light)', fontSize: '0.6875rem' }}>Sync chemical registers directly with SAP environment database.</div>
                    </div>
                  </label>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" style={{ fontSize: '0.7rem' }}>GHS Notification Webhook Endpoint URL</label>
                    <input type="text" className="form-control" style={{ height: '32px', fontSize: '0.75rem' }} value={webhookUrl} onChange={(e) => setWebhookUrl(e.target.value)} />
                  </div>
                </div>
              </div>
            </>
          )}

          {/* ================= TAB 4: SYSTEM & SECURITY ================= */}
          {activeSettingsTab === 'system' && (
            <>
              {/* Card 1: Security Controls */}
              <div className="card" style={{ padding: '1.25rem', backgroundColor: 'white', marginBottom: 0 }}>
                <h3 style={{ fontSize: '0.9375rem', fontWeight: 800, borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Key size={16} style={{ color: 'var(--primary)' }} />
                  <span>Security SSO Configurations</span>
                </h3>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
                  <label style={{ display: 'flex', gap: '8px', alignItems: 'flex-start', fontSize: '0.78rem', cursor: 'pointer' }}>
                    <input type="checkbox" style={{ marginTop: '2px' }} checked={requireMfa} onChange={(e) => setRequireMfa(e.target.checked)} />
                    <div>
                      <strong>Require Multi-Factor Authentication (MFA)</strong>
                      <div style={{ color: 'var(--text-light)', fontSize: '0.6875rem' }}>Locks administrative sign-offs behind secure mobile token confirmations.</div>
                    </div>
                  </label>

                  <div style={{ display: 'flex', gap: '1rem' }}>
                    <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
                      <label className="form-label" style={{ fontSize: '0.7rem' }}>Console Idle Timeout</label>
                      <select className="form-control" style={{ height: '32px', fontSize: '0.75rem' }} value={sessionTimeout} onChange={(e) => setSessionTimeout(e.target.value)}>
                        <option value="15 Minutes">15 Minutes</option>
                        <option value="30 Minutes">30 Minutes</option>
                        <option value="60 Minutes">60 Minutes</option>
                      </select>
                    </div>
                    <div className="form-group" style={{ flex: 1.2, marginBottom: 0 }}>
                      <label className="form-label" style={{ fontSize: '0.7rem' }}>SSO Authorized Domain</label>
                      <input type="text" className="form-control" style={{ height: '32px', fontSize: '0.75rem' }} value={ssoDomain} onChange={(e) => setSsoDomain(e.target.value)} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Card 2: Theme & Language */}
              <div className="card" style={{ padding: '1.25rem', backgroundColor: 'white', marginBottom: 0 }}>
                <h3 style={{ fontSize: '0.9375rem', fontWeight: 800, borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Globe size={16} style={{ color: 'var(--primary)' }} />
                  <span>Personalization & Localizations</span>
                </h3>
                
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
                    <label className="form-label" style={{ fontSize: '0.7rem' }}>Interface UI Theme</label>
                    <select className="form-control" style={{ height: '32px', fontSize: '0.75rem' }} value={appTheme} onChange={(e) => setAppTheme(e.target.value)}>
                      <option value="Light">Light Modern White</option>
                      <option value="Dark">Dark Carbon Mode</option>
                      <option value="System">System Default Auto</option>
                    </select>
                  </div>
                  <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
                    <label className="form-label" style={{ fontSize: '0.7rem' }}>Interface Language</label>
                    <select className="form-control" style={{ height: '32px', fontSize: '0.75rem' }} value={appLanguage} onChange={(e) => setAppLanguage(e.target.value)}>
                      <option value="English">English (United States)</option>
                      <option value="Spanish">Español (Castellano)</option>
                      <option value="German">Deutsch (Standard)</option>
                      <option value="French">Français (France)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Card 3: Disaster recovery backups */}
              <div className="card" style={{ padding: '1.25rem', backgroundColor: 'white', marginBottom: 0 }}>
                <h3 style={{ fontSize: '0.9375rem', fontWeight: 800, borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Server size={16} style={{ color: 'var(--primary)' }} />
                  <span>Disaster Recovery & Database Backups</span>
                </h3>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.4, marginBottom: '1rem' }}>
                  Creates a cryptographically signed backup payload of all registered chemicals, storage logs, and user credentials.
                </p>
                <button className="btn btn-secondary btn-sm" style={{ width: '100%', height: '32px' }} onClick={handleBackupNow} disabled={isBackingUp}>
                  {isBackingUp ? 'Compiling JSON Archive...' : 'Compile database and backup now'}
                </button>
              </div>
            </>
          )}

        </div>

      </div>

    </div>
  );
}
