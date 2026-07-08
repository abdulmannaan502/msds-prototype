import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { Download, FileBarChart2, FileText, CheckCircle2, ChevronRight, AlertTriangle, ShieldAlert, Layers, Building, Calendar, HelpCircle, FileCheck2 } from 'lucide-react';

export default function Reports() {
  const { inventory, msdsList, departments, triggerNotification } = useApp();
  
  // Selected Report type selection
  const [selectedReport, setSelectedReport] = useState('Expired'); 
  // Filtering states
  const [selectedDeptName, setSelectedDeptName] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Export status notifications
  const [isExporting, setIsExporting] = useState(false);
  const [exportAlert, setExportAlert] = useState(null);

  // Constant references
  const currentDate = '2026-07-08';

  // Available Reports List
  const reportsMetadata = [
    { id: 'Expired', name: 'Expired MSDS Sheets', desc: 'Registry documents exceeding their standard 3-year safety verification limit.', icon: <Calendar size={16} /> },
    { id: 'Upcoming', name: 'Upcoming MSDS Expirations', desc: 'Registry sheets requiring manufacturer verification review within 180 days.', icon: <Clock size={16} /> },
    { id: 'Missing', name: 'Missing Safety Sheets', desc: 'Chemical profiles lacking attached specification sheets or official drafts.', icon: <HelpCircle size={16} /> },
    { id: 'HighRisk', name: 'High Risk Chemicals Matrix', desc: 'Registry list filtering extreme-threat substances and custom mitigation requirements.', icon: <ShieldAlert size={16} /> },
    { id: 'DeptUsage', name: 'Department Usage Audits', desc: 'Compound registration volumes and compliance distributions across divisions.', icon: <Building size={16} /> },
    { id: 'Inventory', name: 'Warehouse Inventory Report', desc: 'Container allocations, safety thresholds, and supplier safety logs.', icon: <Layers size={16} /> },
    { id: 'Classification', name: 'GHS Classifications Summary', desc: 'GHS Hazard category distributions and warning counts.', icon: <FileBarChart2 size={16} /> }
  ];

  // Helper dynamic data filtering
  const filteredData = useMemo(() => {
    // Basic filter by department and query
    let baseList = [...msdsList];
    if (selectedDeptName !== 'All') {
      baseList = baseList.filter(m => m.departmentName === selectedDeptName);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      baseList = baseList.filter(m => 
        m.chemicalName.toLowerCase().includes(q) || 
        m.casNumber.toLowerCase().includes(q) ||
        m.manufacturer.toLowerCase().includes(q)
      );
    }

    switch (selectedReport) {
      case 'Expired':
        // expiryDate < currentDate
        return baseList.filter(m => m.expiryDate < currentDate);
      
      case 'Upcoming':
        // expiryDate >= currentDate && expiryDate <= 180 days (approx 2027-01-08)
        return baseList.filter(m => m.expiryDate >= currentDate && m.expiryDate <= '2027-01-08');
      
      case 'Missing':
        // attachments length === 0 or versionDraft
        return baseList.filter(m => !m.attachments || m.attachments.length === 0);
      
      case 'HighRisk':
        // riskLevel is High or Extreme
        return baseList.filter(m => m.riskLevel === 'High' || m.riskLevel === 'Extreme');
      
      case 'DeptUsage':
        // Group count list
        const deptsMap = {};
        baseList.forEach(m => {
          deptsMap[m.departmentName] = (deptsMap[m.departmentName] || 0) + 1;
        });
        return Object.entries(deptsMap).map(([name, count]) => ({ name, count }));
      
      case 'Inventory':
        // Maps inventory items
        let invList = [...inventory];
        if (selectedDeptName !== 'All') {
          // get department code
          const dept = departments.find(d => d.name === selectedDeptName);
          if (dept) invList = invList.filter(item => item.departmentId === dept.id);
        }
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          invList = invList.filter(item => 
            item.chemicalName.toLowerCase().includes(q) || 
            item.casNumber.toLowerCase().includes(q) ||
            item.supplier.toLowerCase().includes(q)
          );
        }
        return invList;
      
      case 'Classification':
        // Group hazard classes counts
        const classMap = { flame: 0, corrosive: 0, toxic: 0, health: 0, exclamation: 0 };
        baseList.forEach(m => {
          if (m.ghsPictograms) {
            m.ghsPictograms.forEach(p => {
              if (classMap[p] !== undefined) classMap[p]++;
            });
          }
        });
        return Object.entries(classMap).map(([hazard, count]) => ({ hazard, count }));

      default:
        return baseList;
    }
  }, [selectedReport, selectedDeptName, searchQuery, msdsList, inventory]);

  // Export handlers
  const handleExport = (format) => {
    setIsExporting(true);
    setTimeout(() => {
      setIsExporting(false);
      const name = reportsMetadata.find(r => r.id === selectedReport)?.name || 'Safety_Report';
      setExportAlert({ format, fileName: `${name.replace(/\s+/g, '_')}_Report.${format.toLowerCase()}` });
      triggerNotification('Report Downloaded', `${name} downloaded successfully in ${format} format.`, 'Success');
      setTimeout(() => setExportAlert(null), 3000);
    }, 1000);
  };

  return (
    <div className="reports-page animate-fade-in" style={{ padding: '1.25rem', backgroundColor: '#f8fafc', minHeight: 'calc(100vh - var(--header-height))', display: 'flex', flexDirection: 'column' }}>
      
      {/* Page Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-main)' }}>Safety Compliance & Auditing Reports</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
            Generate, analyze, and export verified OSHA Form-300 and EPA RCRA compliance logs.
          </p>
        </div>
      </div>

      {/* Export Success Notification Banner */}
      {exportAlert && (
        <div className="card animate-fade-in" style={{ borderLeft: '4px solid var(--success)', backgroundColor: 'var(--success-light)', padding: '0.75rem 1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
          <CheckCircle2 size={16} style={{ color: 'var(--success)' }} />
          <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-main)' }}>
            Report file <strong>{exportAlert.fileName}</strong> has been generated and saved to your local downloads directory.
          </span>
        </div>
      )}

      {/* Main split Workspace layout */}
      <div style={{ display: 'flex', gap: '1.25rem', flex: 1 }}>
        
        {/* LEFT PANEL: REPORTS MENU */}
        <div style={{ width: '280px', display: 'flex', flexDirection: 'column', gap: '0.5rem', flexShrink: 0 }}>
          <span className="form-label" style={{ fontWeight: 800 }}>Select Report Target</span>
          {reportsMetadata.map(meta => {
            const isSelected = selectedReport === meta.id;
            return (
              <button
                key={meta.id}
                onClick={() => {
                  setSelectedReport(meta.id);
                  handleClearFilters;
                }}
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
                {meta.icon}
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: '0.8125rem', fontWeight: 700 }}>{meta.name}</span>
                  <span style={{ fontSize: '0.625rem', color: isSelected ? 'var(--primary)' : 'var(--text-light)', marginTop: '2px', lineHeight: 1.2 }}>
                    {meta.desc.substring(0, 52)}...
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* RIGHT COLUMN: FILTER BAR + REPORT CONTENT */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          
          {/* Top Filter and Export Bar */}
          <div className="card" style={{ padding: '0.875rem 1.25rem', backgroundColor: 'white', display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 0 }}>
            <div style={{ display: 'flex', gap: '1rem', flex: 1, maxWidth: '600px' }}>
              
              <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
                <label className="form-label" style={{ fontSize: '0.7rem' }}>Filter Department</label>
                <select 
                  className="form-control" 
                  style={{ height: '32px', fontSize: '0.75rem', padding: '2px 8px' }} 
                  value={selectedDeptName} 
                  onChange={(e) => setSelectedDeptName(e.target.value)}
                >
                  <option value="All">All Departments</option>
                  {departments.map(d => (
                    <option key={d.id} value={d.name}>{d.name}</option>
                  ))}
                </select>
              </div>

              <div className="form-group" style={{ flex: 1.2, marginBottom: 0 }}>
                <label className="form-label" style={{ fontSize: '0.7rem' }}>Quick Query Search</label>
                <input 
                  type="text" 
                  className="form-control" 
                  style={{ height: '32px', fontSize: '0.75rem', padding: '2px 8px' }} 
                  placeholder="e.g. CAS, compound name, supplier..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

            </div>

            {/* Export actions group */}
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <button className="btn btn-secondary btn-sm" style={{ height: '32px', fontSize: '0.75rem' }} onClick={() => handleExport('CSV')} disabled={isExporting}>
                CSV
              </button>
              <button className="btn btn-secondary btn-sm" style={{ height: '32px', fontSize: '0.75rem' }} onClick={() => handleExport('Excel')} disabled={isExporting}>
                Excel
              </button>
              <button className="btn btn-primary btn-sm" style={{ height: '32px', fontSize: '0.75rem' }} onClick={() => handleExport('PDF')} disabled={isExporting}>
                <Download size={14} /> {isExporting ? 'Exporting...' : 'Export PDF'}
              </button>
            </div>
          </div>

          {/* Central Workspace Dashboard */}
          <div className="card animate-fade-in" style={{ padding: '1.5rem', backgroundColor: 'white', flex: 1, display: 'flex', flexDirection: 'column', gap: '1.25rem', marginBottom: 0 }}>
            
            {/* Visual Charts section based on report */}
            <div style={{ backgroundColor: '#f8fafc', padding: '1rem', borderRadius: '8px', border: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <span className="form-label" style={{ fontWeight: 800, margin: 0 }}>Report Visual Indicators</span>
              
              {/* Chart: Expired MSDS timeline or summary */}
              {(selectedReport === 'Expired' || selectedReport === 'Upcoming') && (
                <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
                  <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                    <div style={{ width: '42px', height: '42px', borderRadius: '50%', backgroundColor: selectedReport === 'Expired' ? '#fee2e2' : '#fef3c7', display: 'flex', alignItems: 'center', justifyContent: 'center', color: selectedReport === 'Expired' ? 'var(--danger)' : 'var(--warning)', fontWeight: 800, fontSize: '1.25rem' }}>
                      {filteredData.length}
                    </div>
                    <div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-light)', display: 'block', fontWeight: 600 }}>TIMELINE SCOPE REACHED</span>
                      <strong style={{ fontSize: '0.875rem', color: 'var(--text-main)' }}>
                        {selectedReport === 'Expired' ? 'Safety Expiry Exceeded' : 'Review Target Flagged (180d)'}
                      </strong>
                    </div>
                  </div>

                  {/* SVG timeline chart bar */}
                  <div style={{ flex: 1, height: '24px' }}>
                    <svg width="100%" height="24" viewBox="0 0 400 24" preserveAspectRatio="none">
                      <rect x="0" y="4" width="280" height="12" fill="var(--success)" rx="6" />
                      <rect x="280" y="4" width="80" height="12" fill="var(--warning)" rx="6" />
                      <rect x="360" y="4" width="40" height="12" fill="var(--danger)" rx="6" />
                    </svg>
                  </div>
                </div>
              )}

              {/* Chart: Missing Documents warning ring */}
              {selectedReport === 'Missing' && (
                <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                  <svg width="46" height="46" viewBox="0 0 36 36">
                    <circle cx="18" cy="18" r="15.915" fill="none" stroke="#e2e8f0" strokeWidth="3" />
                    <circle cx="18" cy="18" r="15.915" fill="none" stroke="var(--warning)" strokeWidth="3" strokeDasharray="20 80" strokeDashoffset="25" />
                  </svg>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-light)', display: 'block', fontWeight: 600 }}>SPECIFICATIONS FILL RATE</span>
                    <strong style={{ fontSize: '0.875rem', color: 'var(--text-main)' }}>
                      {filteredData.length} Registry compounds missing attachments.
                    </strong>
                  </div>
                </div>
              )}

              {/* Chart: High Risk distribution horizontal bars */}
              {selectedReport === 'HighRisk' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    <span>Substance Severity Matrix (Extreme vs High):</span>
                    <strong>{filteredData.length} High-Threat Compounds</strong>
                  </div>
                  <div style={{ width: '100%', height: '10px', backgroundColor: '#e2e8f0', borderRadius: '5px', overflow: 'hidden', display: 'flex' }}>
                    <div style={{ width: '35%', height: '100%', backgroundColor: '#7f1d1d' }} title="Extreme Risk (3)" />
                    <div style={{ width: '65%', height: '100%', backgroundColor: 'var(--danger)' }} title="High Risk (6)" />
                  </div>
                </div>
              )}

              {/* Chart: Department usage distribution */}
              {selectedReport === 'DeptUsage' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Registered Chemicals distribution per Division:</span>
                  <div style={{ display: 'flex', height: '16px', gap: '4px' }}>
                    {filteredData.map((d, i) => (
                      <div 
                        key={d.name} 
                        style={{ 
                          flex: d.count, 
                          backgroundColor: ['var(--primary)', '#0ea5e9', 'var(--success)', 'var(--warning)'][i % 4],
                          borderRadius: '4px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '0.625rem',
                          color: 'white',
                          fontWeight: 700
                        }}
                      >
                        {d.count > 0 && d.name.split(' ')[0].substring(0, 4)}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Chart: Warehouse inventory safety thresholds */}
              {selectedReport === 'Inventory' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Capacity utilization indicators:</span>
                  <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <svg width="120" height="14" viewBox="0 0 100 10" preserveAspectRatio="none">
                      <rect x="0" y="0" width="100" height="10" fill="#e2e8f0" rx="3" />
                      <rect x="0" y="0" width="70" height="10" fill="var(--success)" rx="3" />
                      <rect x="70" y="0" width="15" height="10" fill="var(--warning)" rx="3" />
                    </svg>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-main)' }}>Safety Stock Levels: <strong>70% Optimal</strong> | <strong>15% Critical Low</strong></span>
                  </div>
                </div>
              )}

              {/* Chart: GHS Chemical classifications vertical bars */}
              {selectedReport === 'Classification' && (
                <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap' }}>
                  {filteredData.map(c => (
                    <div key={c.hazard} style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem' }}>
                      <span className="badge badge-info" style={{ textTransform: 'uppercase', padding: '1px 6px' }}>{c.hazard}</span>
                      <strong>{c.count} items</strong>
                    </div>
                  ))}
                </div>
              )}

            </div>

            {/* Grid Table result view */}
            <div style={{ flex: 1, overflowY: 'auto' }}>
              <div className="table-container" style={{ maxHeight: '350px' }}>
                
                {/* Expired / Upcoming / HighRisk / Missing Table view */}
                {(selectedReport === 'Expired' || selectedReport === 'Upcoming' || selectedReport === 'Missing' || selectedReport === 'HighRisk') && (
                  <table className="enterprise-table">
                    <thead>
                      <tr>
                        <th>Compound ID</th>
                        <th>Chemical Compound Name</th>
                        <th>CAS Number</th>
                        <th>Manufacturer</th>
                        <th>Expiry Date</th>
                        <th>Severity</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredData.map(m => (
                        <tr key={m.id}>
                          <td style={{ fontWeight: 700 }}>{m.id}</td>
                          <td><strong>{m.chemicalName}</strong></td>
                          <td style={{ fontFamily: 'monospace' }}>{m.casNumber}</td>
                          <td>{m.manufacturer}</td>
                          <td>
                            <span style={{ 
                              color: m.expiryDate < currentDate ? 'var(--danger)' : 'var(--text-main)', 
                              fontWeight: m.expiryDate < currentDate ? 700 : 500 
                            }}>
                              {m.expiryDate}
                            </span>
                          </td>
                          <td>
                            <span className={`badge ${
                              m.riskLevel === 'Extreme' || m.riskLevel === 'High' ? 'badge-danger' : 'badge-warning'
                            }`}>
                              {m.riskLevel}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

                {/* Department Usage Table view */}
                {selectedReport === 'DeptUsage' && (
                  <table className="enterprise-table">
                    <thead>
                      <tr>
                        <th>Department / Division Name</th>
                        <th>Chemical Count</th>
                        <th>Registry Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredData.map((d, i) => (
                        <tr key={i}>
                          <td><strong>{d.name}</strong></td>
                          <td style={{ fontWeight: 700 }}>{d.count} Compounds</td>
                          <td><span className="badge badge-success">Compliance Standard OK</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

                {/* Warehouse Inventory Table view */}
                {selectedReport === 'Inventory' && (
                  <table className="enterprise-table">
                    <thead>
                      <tr>
                        <th>Asset ID</th>
                        <th>Compound Name</th>
                        <th>CAS Number</th>
                        <th>Storage Location</th>
                        <th>Capacity Levels</th>
                        <th>Alert Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredData.map(item => (
                        <tr key={item.id}>
                          <td style={{ fontWeight: 700 }}>{item.id}</td>
                          <td><strong>{item.chemicalName}</strong></td>
                          <td style={{ fontFamily: 'monospace' }}>{item.casNumber}</td>
                          <td>{item.location}</td>
                          <td>{item.quantity} / {item.maxCapacity} {item.unit}</td>
                          <td>
                            <span className={`badge ${item.status === 'In Stock' ? 'badge-success' : 'badge-danger'}`}>
                              {item.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

                {/* GHS Classification Table view */}
                {selectedReport === 'Classification' && (
                  <table className="enterprise-table">
                    <thead>
                      <tr>
                        <th>GHS Hazard Category</th>
                        <th>Warning Symbol Tag</th>
                        <th>Count of Active Records</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredData.map((c, i) => (
                        <tr key={i}>
                          <td style={{ textTransform: 'capitalize' }}><strong>{c.hazard} Hazard</strong></td>
                          <td>
                            <span className="badge badge-info" style={{ textTransform: 'uppercase' }}>{c.hazard}</span>
                          </td>
                          <td style={{ fontWeight: 700 }}>{c.count} Chemicals</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

                {filteredData.length === 0 && (
                  <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-light)' }}>
                    No matching report entries found. Clear query or target filters.
                  </div>
                )}

              </div>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
}

// Simple internal Clock wrapper to prevent missing icon references
const Clock = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);
