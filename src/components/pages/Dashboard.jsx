import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  FileText, 
  FlaskConical, 
  ClipboardCheck, 
  AlertTriangle, 
  Activity, 
  Landmark, 
  Upload, 
  Search, 
  Tag, 
  ShieldAlert, 
  BarChart3, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  Bell,
  ChevronRight,
  TrendingUp
} from 'lucide-react';

export default function Dashboard({ setActiveTab }) {
  const { msdsList, inventory, riskAssessments, approvals, notifications, auditLogs, departments } = useApp();
  const [activeActivityTab, setActiveActivityTab] = useState('Uploaded');

  // ================= KPI CALCULATIONS =================
  const totalChemicals = inventory.length;
  const activeMsds = msdsList.filter(m => m.status === 'Approved').length;
  const pendingApprovalsCount = approvals.filter(a => a.status === 'Pending').length;
  
  // Expired MSDS or Inventory Items (Past July 2026)
  const currentDate = new Date('2026-07-07');
  const expiredInventoryCount = inventory.filter(i => new Date(i.expiryDate) < currentDate).length;
  
  // High Risk: Health >= 3 or Flammability >= 3 or Instability >= 2
  const highRiskCount = msdsList.filter(m => 
    m.nfpaRating.health >= 3 || 
    m.nfpaRating.flammability >= 3 || 
    m.nfpaRating.instability >= 2
  ).length;

  const totalDepts = departments.length;

  // ================= 1. MONTHLY UPLOAD TREND DATA (Line Chart) =================
  const uploadTrendData = [
    { month: 'Jan', count: 4 },
    { month: 'Feb', count: 5 },
    { month: 'Mar', count: 3 },
    { month: 'Apr', count: 6 },
    { month: 'May', count: 7 },
    { month: 'Jun', count: 8 },
    { month: 'Jul', count: msdsList.length } // Dynamic current count
  ];
  
  const maxTrendVal = 10;
  const trendWidth = 460;
  const trendHeight = 150;
  
  const trendPoints = uploadTrendData.map((d, i) => {
    const x = (i / (uploadTrendData.length - 1)) * (trendWidth - 60) + 40;
    const y = trendHeight - (d.count / maxTrendVal) * (trendHeight - 40) - 20;
    return { x, y, label: d.month, val: d.count };
  });

  let trendPath = `M ${trendPoints[0].x} ${trendPoints[0].y}`;
  for (let i = 1; i < trendPoints.length; i++) {
    // Generate curved line (cubic bezier interpolation approximation)
    const prev = trendPoints[i - 1];
    const curr = trendPoints[i];
    const cpX1 = prev.x + (curr.x - prev.x) / 2;
    const cpY1 = prev.y;
    const cpX2 = prev.x + (curr.x - prev.x) / 2;
    const cpY2 = curr.y;
    trendPath += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${curr.x} ${curr.y}`;
  }
  const trendFillPath = `${trendPath} L ${trendPoints[trendPoints.length - 1].x} ${trendHeight - 20} L ${trendPoints[0].x} ${trendHeight - 20} Z`;

  // ================= 2. CHEMICAL CATEGORIES DATA (Vertical Bar Chart) =================
  // Parse inventory to categorize chemicals
  let categoryCounts = { Solvents: 0, Acids: 0, Bases: 0, Toxins: 0 };
  inventory.forEach(item => {
    const name = item.chemicalName.toLowerCase();
    if (name.includes('acetone') || name.includes('ethanol') || name.includes('benzene') || name.includes('tetrahydrofuran') || name.includes('toluene')) {
      categoryCounts.Solvents += 1;
    } else if (name.includes('acid')) {
      categoryCounts.Acids += 1;
    } else if (name.includes('hydroxide')) {
      categoryCounts.Bases += 1;
    } else {
      categoryCounts.Toxins += 1;
    }
  });

  const categoryData = [
    { label: 'Solvents', count: categoryCounts.Solvents, color: '#3b82f6' },
    { label: 'Acids', count: categoryCounts.Acids, color: '#ef4444' },
    { label: 'Bases', count: categoryCounts.Bases, color: '#f59e0b' },
    { label: 'Toxins', count: categoryCounts.Toxins, color: '#10b981' }
  ];

  const catHeight = 150;
  const catWidth = 460;
  const maxCatVal = Math.max(...categoryData.map(d => d.count), 1) + 1;

  // ================= 3. HAZARD CLASSIFICATION DATA (Donut Chart) =================
  let hazardCounts = { Flammables: 0, Corrosives: 0, Toxics: 0, Irritants: 0 };
  msdsList.forEach(m => {
    if (m.ghsPictograms.includes('flame')) hazardCounts.Flammables += 1;
    if (m.ghsPictograms.includes('corrosive')) hazardCounts.Corrosives += 1;
    if (m.ghsPictograms.includes('toxic')) hazardCounts.Toxics += 1;
    if (m.ghsPictograms.includes('exclamation')) hazardCounts.Irritants += 1;
  });

  const hazardTotal = Object.values(hazardCounts).reduce((a, b) => a + b, 0) || 1;
  const hazardPcts = {
    flam: (hazardCounts.Flammables / hazardTotal) * 100,
    corr: (hazardCounts.Corrosives / hazardTotal) * 100,
    tox: (hazardCounts.Toxics / hazardTotal) * 100,
    irr: (hazardCounts.Irritants / hazardTotal) * 100
  };

  // ================= 4. APPROVAL STATUS DATA (Horizontal Segment Chart) =================
  const appApproved = approvals.filter(a => a.status === 'Approved').length;
  const appPending = approvals.filter(a => a.status === 'Pending').length;
  const appRejected = approvals.filter(a => a.status === 'Rejected').length;
  const appTotal = appApproved + appPending + appRejected || 1;

  const appApprovedPct = (appApproved / appTotal) * 100;
  const appPendingPct = (appPending / appTotal) * 100;
  const appRejectedPct = (appRejected / appTotal) * 100;

  // ================= 5. STORAGE LOCATION DISTRIBUTION (Horizontal Bar Chart) =================
  const locCounts = {};
  inventory.forEach(i => {
    const locShort = i.location.replace('Chemical Storage ', '').replace(' Lab', '');
    locCounts[locShort] = (locCounts[locShort] || 0) + 1;
  });

  const locData = Object.entries(locCounts).map(([loc, count]) => ({ loc, count })).sort((a,b) => b.count - a.count);
  const maxLocVal = Math.max(...locData.map(d => d.count), 1);

  // ================= RECENT ACTIVITIES STREAMS =================
  const recentlyUploaded = msdsList.slice(-4).reverse();
  const recentlyApproved = approvals.filter(a => a.status === 'Approved').slice(-4).reverse();
  const pendingReviews = approvals.filter(a => a.status === 'Pending').slice(-4);
  const recentAlerts = notifications.slice(0, 4);

  return (
    <div className="dashboard-page animate-fade-in" style={{ padding: '1.5rem', backgroundColor: '#f1f5f9', minHeight: 'calc(100vh - var(--header-height))' }}>
      
      {/* Visual Banner Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Activity size={24} style={{ color: 'var(--primary)' }} />
            <span>National Chemical Safety & Compliance Center</span>
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
            Command Analytics dashboard mapping chemical registry indices, storage segregation, and hazard validation loops.
          </p>
        </div>
        <div style={{ fontSize: '0.75rem', fontWeight: 700, backgroundColor: 'white', padding: '0.5rem 1rem', borderRadius: '8px', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <TrendingUp size={16} style={{ color: 'var(--primary)' }} />
          <span>Compliance Index: <strong style={{ color: 'var(--success)' }}>98.4% Secure</strong></span>
        </div>
      </div>

      {/* ================= TOP 6 KPI CARDS GRID ================= */}
      <div className="grid grid-cols-6" style={{ marginBottom: '1.5rem', gap: '1rem' }}>
        
        {/* Card 1: Total Chemicals */}
        <div className="card" style={{ padding: '1rem', borderTop: '4px solid #3b82f6', marginBottom: 0, display: 'flex', flexDirection: 'column', justifyBetween: 'true' }}>
          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-light)', textTransform: 'uppercase' }}>Total Chemicals</span>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: '0.5rem' }}>
            <strong style={{ fontSize: '1.625rem', fontWeight: 800 }}>{totalChemicals}</strong>
            <FlaskConical size={20} style={{ color: '#3b82f6', opacity: 0.8 }} />
          </div>
          <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', marginTop: '4px' }}>In registered containers</span>
        </div>

        {/* Card 2: Active MSDS */}
        <div className="card" style={{ padding: '1rem', borderTop: '4px solid #10b981', marginBottom: 0, display: 'flex', flexDirection: 'column', justifyBetween: 'true' }}>
          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-light)', textTransform: 'uppercase' }}>Active MSDS</span>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: '0.5rem' }}>
            <strong style={{ fontSize: '1.625rem', fontWeight: 800 }}>{activeMsds}</strong>
            <FileText size={20} style={{ color: '#10b981', opacity: 0.8 }} />
          </div>
          <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', marginTop: '4px' }}>OSHA GHS compliant</span>
        </div>

        {/* Card 3: Pending Approvals */}
        <div className="card" style={{ padding: '1rem', borderTop: '4px solid #f59e0b', marginBottom: 0, display: 'flex', flexDirection: 'column', justifyBetween: 'true' }}>
          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-light)', textTransform: 'uppercase' }}>Pending Review</span>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: '0.5rem' }}>
            <strong style={{ fontSize: '1.625rem', fontWeight: 800 }}>{pendingApprovalsCount}</strong>
            <ClipboardCheck size={20} style={{ color: '#f59e0b', opacity: 0.8 }} />
          </div>
          <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', marginTop: '4px' }}>Awaiting board sign-off</span>
        </div>

        {/* Card 4: Expired Chemicals */}
        <div className="card" style={{ padding: '1rem', borderTop: '4px solid #ef4444', marginBottom: 0, display: 'flex', flexDirection: 'column', justifyBetween: 'true' }}>
          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-light)', textTransform: 'uppercase' }}>Expired Stocks</span>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: '0.5rem' }}>
            <strong style={{ fontSize: '1.625rem', fontWeight: 800, color: expiredInventoryCount > 0 ? 'var(--danger)' : 'var(--text-main)' }}>
              {expiredInventoryCount}
            </strong>
            <AlertTriangle size={20} style={{ color: '#ef4444', opacity: 0.8 }} />
          </div>
          <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', marginTop: '4px' }}>Past container lifespan</span>
        </div>

        {/* Card 5: High Risk Chemicals */}
        <div className="card" style={{ padding: '1rem', borderTop: '4px solid #8b5cf6', marginBottom: 0, display: 'flex', flexDirection: 'column', justifyBetween: 'true' }}>
          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-light)', textTransform: 'uppercase' }}>High Risk Profiles</span>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: '0.5rem' }}>
            <strong style={{ fontSize: '1.625rem', fontWeight: 800 }}>{highRiskCount}</strong>
            <ShieldAlert size={20} style={{ color: '#8b5cf6', opacity: 0.8 }} />
          </div>
          <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', marginTop: '4px' }}>NFPA Fire/Health Rating ≥3</span>
        </div>

        {/* Card 6: Total Departments */}
        <div className="card" style={{ padding: '1rem', borderTop: '4px solid #64748b', marginBottom: 0, display: 'flex', flexDirection: 'column', justifyBetween: 'true' }}>
          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-light)', textTransform: 'uppercase' }}>Total Divisions</span>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: '0.5rem' }}>
            <strong style={{ fontSize: '1.625rem', fontWeight: 800 }}>{totalDepts}</strong>
            <Landmark size={20} style={{ color: '#64748b', opacity: 0.8 }} />
          </div>
          <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', marginTop: '4px' }}>Audited research centers</span>
        </div>

      </div>

      {/* ================= CHARTS ROW 1 (MSDS Trend & Categories) ================= */}
      <div className="grid grid-cols-2" style={{ marginBottom: '1.5rem' }}>
        
        {/* Chart 1: Monthly Upload Trend */}
        <div className="card" style={{ marginBottom: 0 }}>
          <div className="card-title" style={{ borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem', marginBottom: '0.75rem' }}>
            <span style={{ fontSize: '0.875rem', fontWeight: 700 }}>Monthly MSDS Upload Trend</span>
            <span className="badge badge-info">Vite Database Tracker</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <svg width="100%" height={trendHeight} viewBox={`0 0 ${trendWidth} ${trendHeight}`} style={{ overflow: 'visible' }}>
              <defs>
                <linearGradient id="trendGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              
              {/* Grid lines */}
              {[0, 3, 6, 9].map((val) => {
                const y = trendHeight - (val / maxTrendVal) * (trendHeight - 40) - 20;
                return (
                  <g key={val}>
                    <line x1="40" y1={y} x2={trendWidth - 20} y2={y} stroke="#f1f5f9" strokeWidth="1.5" />
                    <text x="30" y={y + 3} textAnchor="end" fontSize="9" fill="#94a3b8">{val}</text>
                  </g>
                );
              })}

              {/* Paths */}
              <path d={trendFillPath} fill="url(#trendGradient)" />
              <path d={trendPath} fill="none" stroke="#3b82f6" strokeWidth="2.5" strokeLinecap="round" />

              {/* Dots and values */}
              {trendPoints.map((p, i) => (
                <g key={i}>
                  <circle cx={p.x} cy={p.y} r="4" fill="white" stroke="#3b82f6" strokeWidth="2" />
                  <text x={p.x} y={p.y - 8} textAnchor="middle" fontSize="9" fontWeight="700" fill="#1e293b">{p.val}</text>
                  <text x={p.x} y={trendHeight - 3} textAnchor="middle" fontSize="9" fill="#64748b">{p.label}</text>
                </g>
              ))}
            </svg>
          </div>
        </div>

        {/* Chart 2: Chemical Categories */}
        <div className="card" style={{ marginBottom: 0 }}>
          <div className="card-title" style={{ borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem', marginBottom: '0.75rem' }}>
            <span style={{ fontSize: '0.875rem', fontWeight: 700 }}>Chemical Inventory Categories</span>
            <span className="badge badge-success">Live Stocking</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <svg width="100%" height={catHeight} viewBox={`0 0 ${catWidth} ${catHeight}`} style={{ overflow: 'visible' }}>
              {/* Grid lines */}
              {[0, 2, 4, 6].map((val) => {
                const y = catHeight - (val / maxCatVal) * (catHeight - 40) - 20;
                return (
                  <g key={val}>
                    <line x1="40" y1={y} x2={catWidth - 20} y2={y} stroke="#f1f5f9" />
                    <text x="30" y={y + 3} textAnchor="end" fontSize="9" fill="#94a3b8">{val}</text>
                  </g>
                );
              })}

              {/* Columns */}
              {categoryData.map((d, i) => {
                const colWidth = 45;
                const gap = (catWidth - 60 - (categoryData.length * colWidth)) / (categoryData.length - 1);
                const x = 50 + i * (colWidth + gap);
                const barHeight = (d.count / maxCatVal) * (catHeight - 40);
                const y = catHeight - barHeight - 20;
                
                return (
                  <g key={i}>
                    {/* Bar graphic */}
                    <rect x={x} y={y} width={colWidth} height={barHeight} fill={d.color} rx="4" />
                    
                    {/* Bar label and values */}
                    <text x={x + colWidth/2} y={y - 6} textAnchor="middle" fontSize="9" fontWeight="700" fill="#1e293b">{d.count}</text>
                    <text x={x + colWidth/2} y={catHeight - 3} textAnchor="middle" fontSize="9" fill="#64748b">{d.label}</text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

      </div>

      {/* ================= CHARTS ROW 2 (Hazard Class, Approval, Storage) ================= */}
      <div className="grid grid-cols-3" style={{ marginBottom: '1.5rem' }}>
        
        {/* Chart 3: Hazard Class (Radial Ring) */}
        <div className="card" style={{ marginBottom: 0 }}>
          <div className="card-title" style={{ borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem', marginBottom: '0.75rem' }}>
            <span style={{ fontSize: '0.875rem', fontWeight: 700 }}>GHS Hazard Density</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around', height: '120px' }}>
            <svg width="90" height="90" viewBox="-1 -1 2 2" style={{ transform: 'rotate(-90deg)' }}>
              {/* Flammables */}
              <circle cx="0" cy="0" r="0.75" fill="none" stroke="#ef4444" strokeWidth="0.3"
                strokeDasharray={`${hazardPcts.flam * 2 * Math.PI * 0.75 / 100} 999`} />
              
              {/* Corrosives */}
              <circle cx="0" cy="0" r="0.75" fill="none" stroke="#f59e0b" strokeWidth="0.3"
                strokeDasharray={`${hazardPcts.corr * 2 * Math.PI * 0.75 / 100} 999`}
                transform={`rotate(${hazardPcts.flam * 3.6})`} />
              
              {/* Toxics */}
              <circle cx="0" cy="0" r="0.75" fill="none" stroke="#8b5cf6" strokeWidth="0.3"
                strokeDasharray={`${hazardPcts.tox * 2 * Math.PI * 0.75 / 100} 999`}
                transform={`rotate(${(hazardPcts.flam + hazardPcts.corr) * 3.6})`} />

              {/* Irritants */}
              <circle cx="0" cy="0" r="0.75" fill="none" stroke="#3b82f6" strokeWidth="0.3"
                strokeDasharray={`${hazardPcts.irr * 2 * Math.PI * 0.75 / 100} 999`}
                transform={`rotate(${(hazardPcts.flam + hazardPcts.corr + hazardPcts.tox) * 3.6})`} />
                
              <circle cx="0" cy="0" r="0.55" fill="white" />
            </svg>

            {/* Custom Legend */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <span style={{ display: 'block', width: '8px', height: '8px', borderRadius: '2px', backgroundColor: '#ef4444' }}></span>
                <span>Flam: <strong>{hazardCounts.Flammables}</strong></span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <span style={{ display: 'block', width: '8px', height: '8px', borderRadius: '2px', backgroundColor: '#f59e0b' }}></span>
                <span>Corr: <strong>{hazardCounts.Corrosives}</strong></span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <span style={{ display: 'block', width: '8px', height: '8px', borderRadius: '2px', backgroundColor: '#8b5cf6' }}></span>
                <span>Tox: <strong>{hazardCounts.Toxics}</strong></span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <span style={{ display: 'block', width: '8px', height: '8px', borderRadius: '2px', backgroundColor: '#3b82f6' }}></span>
                <span>Irrit: <strong>{hazardCounts.Irritants}</strong></span>
              </div>
            </div>
          </div>
        </div>

        {/* Chart 4: Approval Status (Segmented Line) */}
        <div className="card" style={{ marginBottom: 0 }}>
          <div className="card-title" style={{ borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem', marginBottom: '0.75rem' }}>
            <span style={{ fontSize: '0.875rem', fontWeight: 700 }}>Approvals Outcomes</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', height: '120px', gap: '0.75rem' }}>
            
            {/* Split layout bar */}
            <div style={{ display: 'flex', width: '100%', height: '14px', borderRadius: '7px', overflow: 'hidden' }}>
              {appApprovedPct > 0 && <div style={{ width: `${appApprovedPct}%`, backgroundColor: 'var(--success)' }} title="Approved" />}
              {appPendingPct > 0 && <div style={{ width: `${appPendingPct}%`, backgroundColor: 'var(--warning)' }} title="Pending" />}
              {appRejectedPct > 0 && <div style={{ width: `${appRejectedPct}%`, backgroundColor: 'var(--danger)' }} title="Rejected" />}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '4px', textAlign: 'center', fontSize: '0.75rem' }}>
              <div>
                <span style={{ color: 'var(--success)', fontWeight: 800 }}>Approved</span>
                <div style={{ fontWeight: 700, color: 'var(--text-main)', marginTop: '2px' }}>{appApproved} ({Math.round(appApprovedPct)}%)</div>
              </div>
              <div>
                <span style={{ color: 'var(--warning)', fontWeight: 800 }}>Pending</span>
                <div style={{ fontWeight: 700, color: 'var(--text-main)', marginTop: '2px' }}>{appPending} ({Math.round(appPendingPct)}%)</div>
              </div>
              <div>
                <span style={{ color: 'var(--danger)', fontWeight: 800 }}>Rejected</span>
                <div style={{ fontWeight: 700, color: 'var(--text-main)', marginTop: '2px' }}>{appRejected} ({Math.round(appRejectedPct)}%)</div>
              </div>
            </div>

          </div>
        </div>

        {/* Chart 5: Storage Distribution */}
        <div className="card" style={{ marginBottom: 0 }}>
          <div className="card-title" style={{ borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem', marginBottom: '0.75rem' }}>
            <span style={{ fontSize: '0.875rem', fontWeight: 700 }}>Containers per Storage Space</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', justifyContent: 'center', height: '120px', overflowY: 'auto' }}>
            {locData.slice(0, 3).map((d, i) => {
              const widthPct = (d.count / maxLocVal) * 100;
              return (
                <div key={i}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '2px' }}>
                    <span style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', maxWidth: '170px' }}>{d.loc}</span>
                    <strong>{d.count}</strong>
                  </div>
                  <div style={{ width: '100%', height: '6px', backgroundColor: '#f1f5f9', borderRadius: '3px' }}>
                    <div style={{ width: `${widthPct}%`, height: '100%', backgroundColor: 'var(--primary)', borderRadius: '3px' }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* ================= RECENT ACTIVITIES (2/3 width) & QUICK ACTIONS (1/3 width) ================= */}
      <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
        
        {/* LEFT CARD: TABBED RECENT SAFETY LOGS */}
        <div className="card" style={{ flex: 2, minWidth: '400px', marginBottom: 0, padding: '1.25rem' }}>
          
          {/* Fiori-style Tabs Headers */}
          <div style={{ display: 'flex', borderBottom: '1px solid var(--border)', gap: '1rem', paddingBottom: '0.5rem', marginBottom: '1rem', overflowX: 'auto' }}>
            {[
              { key: 'Uploaded', label: 'Uploaded MSDS' },
              { key: 'Approved', label: 'Approved Docs' },
              { key: 'Pending', label: 'Pending Reviews' },
              { key: 'Alerts', label: 'Latest Alerts' }
            ].map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveActivityTab(tab.key)}
                style={{
                  border: 'none',
                  background: 'none',
                  cursor: 'pointer',
                  fontWeight: 700,
                  fontSize: '0.8125rem',
                  color: activeActivityTab === tab.key ? 'var(--primary)' : 'var(--text-light)',
                  borderBottom: activeActivityTab === tab.key ? '2px solid var(--primary)' : 'none',
                  paddingBottom: '0.5rem',
                  whiteSpace: 'nowrap'
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Lists Switch Content */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', minHeight: '180px' }}>
            
            {/* Uploads Tab */}
            {activeActivityTab === 'Uploaded' && recentlyUploaded.map(m => (
              <div key={m.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '0.625rem', borderBottom: '1px solid #f1f5f9' }}>
                <div>
                  <strong style={{ fontSize: '0.8125rem', color: 'var(--text-main)' }}>{m.chemicalName}</strong>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-light)', marginTop: '2px' }}>CAS: {m.casNumber} | Manufacturer: {m.manufacturer}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span className="badge badge-success" style={{ fontSize: '0.65rem' }}>{m.id}</span>
                  <div style={{ fontSize: '0.6875rem', color: 'var(--text-light)', marginTop: '2px' }}>{m.revisionDate}</div>
                </div>
              </div>
            ))}

            {/* Approved Tab */}
            {activeActivityTab === 'Approved' && recentlyApproved.map(a => (
              <div key={a.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '0.625rem', borderBottom: '1px solid #f1f5f9' }}>
                <div>
                  <strong style={{ fontSize: '0.8125rem', color: 'var(--text-main)' }}>{a.chemicalName}</strong>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-light)', marginTop: '2px' }}>Cleared for: {a.requester} | {a.requestType}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span className="badge badge-success" style={{ fontSize: '0.65rem' }}>Approved</span>
                  <div style={{ fontSize: '0.6875rem', color: 'var(--text-light)', marginTop: '2px' }}>{a.requestDate}</div>
                </div>
              </div>
            ))}

            {/* Pending Tab */}
            {activeActivityTab === 'Pending' && pendingReviews.map(a => (
              <div key={a.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '0.625rem', borderBottom: '1px solid #f1f5f9' }}>
                <div>
                  <strong style={{ fontSize: '0.8125rem', color: 'var(--text-main)' }}>{a.chemicalName}</strong>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-light)', marginTop: '2px' }}>Requested by: {a.requester} | CAS: {a.casNumber}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span className="badge badge-warning" style={{ fontSize: '0.65rem' }}>Pending</span>
                  <button className="btn btn-secondary btn-sm" style={{ padding: '1px 5px', fontSize: '0.65rem', marginLeft: '6px' }} onClick={() => setActiveTab('Approvals')}>
                    Review
                  </button>
                </div>
              </div>
            ))}
            {activeActivityTab === 'Pending' && pendingReviews.length === 0 && (
              <div style={{ textAlign: 'center', color: 'var(--text-light)', padding: '2rem' }}>No pending reviews queue.</div>
            )}

            {/* Alerts Tab */}
            {activeActivityTab === 'Alerts' && recentAlerts.map(alert => (
              <div key={alert.id} style={{ display: 'flex', gap: '0.5rem', paddingBottom: '0.625rem', borderBottom: '1px solid #f1f5f9' }}>
                <span style={{ color: alert.type === 'Alert' || alert.type === 'Warning' ? 'var(--danger)' : 'var(--primary)', marginTop: '1px' }}>⚠️</span>
                <div>
                  <strong style={{ fontSize: '0.8125rem', color: 'var(--text-main)' }}>{alert.title}</strong>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{alert.message}</p>
                </div>
              </div>
            ))}

          </div>
        </div>

        {/* RIGHT CARD: SAP FIORI-STYLE QUICK ACTIONS */}
        <div className="card" style={{ flex: 1, minWidth: '240px', marginBottom: 0, padding: '1.25rem' }}>
          <h3 style={{ fontSize: '0.875rem', fontWeight: 800, color: 'var(--text-main)', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem', marginBottom: '1rem' }}>
            Fiori Compliance Tiles
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            
            <button 
              className="btn btn-secondary" 
              style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.625rem 0.875rem', border: '1px solid var(--border)', borderRadius: '8px' }}
              onClick={() => setActiveTab('MSDS Repository')}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Upload size={16} style={{ color: 'var(--primary)' }} />
                <span style={{ fontSize: '0.8125rem', fontWeight: 600 }}>Upload MSDS</span>
              </div>
              <ChevronRight size={14} style={{ color: 'var(--text-light)' }} />
            </button>

            <button 
              className="btn btn-secondary" 
              style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.625rem 0.875rem', border: '1px solid var(--border)', borderRadius: '8px' }}
              onClick={() => setActiveTab('MSDS Repository')}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Search size={16} style={{ color: 'var(--primary)' }} />
                <span style={{ fontSize: '0.8125rem', fontWeight: 600 }}>Search Chemical</span>
              </div>
              <ChevronRight size={14} style={{ color: 'var(--text-light)' }} />
            </button>

            <button 
              className="btn btn-secondary" 
              style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.625rem 0.875rem', border: '1px solid var(--border)', borderRadius: '8px' }}
              onClick={() => setActiveTab('Label Generator')}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Tag size={16} style={{ color: 'var(--primary)' }} />
                <span style={{ fontSize: '0.8125rem', fontWeight: 600 }}>Generate Label</span>
              </div>
              <ChevronRight size={14} style={{ color: 'var(--text-light)' }} />
            </button>

            <button 
              className="btn btn-secondary" 
              style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.625rem 0.875rem', border: '1px solid var(--border)', borderRadius: '8px' }}
              onClick={() => setActiveTab('Risk Assessment')}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <ShieldAlert size={16} style={{ color: 'var(--primary)' }} />
                <span style={{ fontSize: '0.8125rem', fontWeight: 600 }}>Risk Assessment</span>
              </div>
              <ChevronRight size={14} style={{ color: 'var(--text-light)' }} />
            </button>

            <button 
              className="btn btn-secondary" 
              style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.625rem 0.875rem', border: '1px solid var(--border)', borderRadius: '8px' }}
              onClick={() => setActiveTab('Reports')}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <BarChart3 size={16} style={{ color: 'var(--primary)' }} />
                <span style={{ fontSize: '0.8125rem', fontWeight: 600 }}>Generate Report</span>
              </div>
              <ChevronRight size={14} style={{ color: 'var(--text-light)' }} />
            </button>

          </div>
        </div>

      </div>

    </div>
  );
}
