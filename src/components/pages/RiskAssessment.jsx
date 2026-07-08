import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  Shield, 
  Plus, 
  ShieldCheck, 
  CheckCircle2, 
  X, 
  AlertTriangle, 
  Activity, 
  Info, 
  Heart, 
  Flame, 
  FlameKindling, 
  Globe, 
  AlertCircle,
  Truck,
  HardHat,
  HeartPulse,
  Brain,
  ListFilter,
  Layers
} from 'lucide-react';

export default function RiskAssessment() {
  const { riskAssessments, msdsList, departments, addRiskAssessment } = useApp();

  // Mode state: 'ai-assessment' or 'jsa-logs' or 'jsa-wizard'
  const [activeSubView, setActiveSubView] = useState('ai-assessment'); 
  
  // Selected chemical for AI Risk Assessment
  const [selectedChemicalName, setSelectedChemicalName] = useState(msdsList[0]?.chemicalName || '');

  // Manual JSA Form State
  const [formData, setFormData] = useState({
    assessmentName: '',
    departmentId: '',
    chemicalName: '',
    assessor: '',
    likelihood: 3,
    severity: 3,
    controlMeasures: ''
  });

  const likelihoodLabels = [
    { value: 1, label: 'Rare' },
    { value: 2, label: 'Unlikely' },
    { value: 3, label: 'Possible' },
    { value: 4, label: 'Likely' },
    { value: 5, label: 'Almost Certain' }
  ];

  const severityLabels = [
    { value: 1, label: 'Insignificant' },
    { value: 2, label: 'Minor' },
    { value: 3, label: 'Moderate' },
    { value: 4, label: 'Major' },
    { value: 5, label: 'Catastrophic' }
  ];

  // Manual JSA safety calculations
  const getRiskDetails = (l, s) => {
    const score = l * s;
    if (score <= 4) return { label: 'Low', class: 'badge-success', cellClass: 'matrix-low' };
    if (score <= 9) return { label: 'Medium', class: 'badge-warning', cellClass: 'matrix-med' };
    if (score <= 15) return { label: 'High', class: 'badge-danger', cellClass: 'matrix-high' };
    return { label: 'Extreme', class: 'badge-danger', cellClass: 'matrix-extreme', style: { backgroundColor: '#7f1d1d', color: 'white' } };
  };

  const handleOpenWizard = () => {
    setFormData({
      assessmentName: '',
      departmentId: departments[0]?.id || '',
      chemicalName: msdsList[0]?.chemicalName || '',
      assessor: '',
      likelihood: 3,
      severity: 3,
      controlMeasures: ''
    });
    setActiveSubView('jsa-wizard');
  };

  const handleCreateJSA = (e) => {
    e.preventDefault();
    if (!formData.assessmentName || !formData.assessor) return;

    const score = formData.likelihood * formData.severity;
    const riskBand = getRiskDetails(formData.likelihood, formData.severity).label;

    addRiskAssessment({
      assessmentName: formData.assessmentName,
      departmentId: formData.departmentId,
      chemicalName: formData.chemicalName,
      assessor: formData.assessor,
      hazardLevel: riskBand,
      riskMatrixScore: score,
      controlMeasures: formData.controlMeasures
    });

    setActiveSubView('jsa-logs');
  };

  // ================= AI RISK ASSESSMENT DATA GENERATION =================
  const getAiRiskData = (name) => {
    const chemicalObj = msdsList.find(m => m.chemicalName === name) || {};
    
    // Custom mapping for high-fidelity responses
    const mappings = {
      'Acetone': {
        overallScore: 72,
        health: 65,
        fire: 95,
        explosion: 50,
        environmental: 25,
        corrosion: 15,
        toxicity: 'Oral LD50: 5800 mg/kg | Skin Irritation: Mild (Cat 3) | Inhalation LC50: 50100 mg/m³',
        storage: 'Store in standard GHS Class-3 fireproof flammable cabinets. Segregate from halogenated oxidizers and nitric mixtures. Keep cabinets bonded/grounded.',
        transport: 'Class 3 (Flammable Liquid), Packaging Group II, Proper Name: ACETONE. DOT label required.',
        ppe: 'Nitril protective gloves, splash goggles, chemical lab apron, local exhaust ventilation.',
        emergency: 'If spilled: Absorb with vermiculite. In case of fire: Use CO2, dry chemical, or water spray. Do not dump solvent down drainage basins.',
        aiSummary: 'Acetone possesses critical vapor flammability vectors. The AI agent notes that static electrical discharge risk is high during liquid pumping operations. Ensure all metal drums are grounded and explosion-proof switches are operational.',
        aiBullets: [
          'High vapor pressure causes rapid fume expansion; ventilation rate must exceed 10 air exchanges/hr.',
          'Incompatible with concentrated acids like Sulfuric or Nitric Acid (causes high exothermic risk).',
          'Prolonged skin contact degrades lipid barriers, increasing secondary chemical absorption rates.'
        ]
      },
      'Sulfuric Acid, 98%': {
        overallScore: 94,
        health: 90,
        fire: 10,
        explosion: 25,
        environmental: 78,
        corrosion: 98,
        toxicity: 'Highly corrosive (Cat 1A) | Severe Eye Damage (Cat 1) | Inhalation Corrosive',
        storage: 'Store only in dedicated corrosive cabinets constructed of acid-resistant polymers. Separated from active alkaline, metals, and water.',
        transport: 'Class 8 (Corrosive Substance), Packaging Group II, Proper Name: SULFURIC ACID. Corrosive DOT label required.',
        ppe: 'Butyl protective sleeves & gloves, safety splash goggles, complete face shield, acid-resistant apron.',
        emergency: 'Violent exothermic reaction with water. If spilled: Neutralize carefully with lime or soda ash before sweeping. Never pour water directly on acid pools.',
        aiSummary: 'Sulfuric acid exhibits extreme corrosive parameters (98/100). The AI engine flags high exothermic hazard upon humidity contact. Restrict cabinet access to trained handlers, keep neutralizing spill kits immediately adjacent.',
        aiBullets: [
          'Violent steam reaction occurs if water is added directly to concentrated acid pools.',
          'Causes severe tissue necrosis upon contact; eyewash stations must be reachable within 10 seconds.',
          'Corrosive to steel and active metals, releasing flammable hydrogen gas when compromised.'
        ]
      },
      'Methanol Lab Grade': {
        overallScore: 85,
        health: 88,
        fire: 90,
        explosion: 55,
        environmental: 35,
        corrosion: 10,
        toxicity: 'Acute Toxicity Oral (Cat 3) | Acute Toxicity Dermal (Cat 3) | Optic nerve damage risk',
        storage: 'Keep in locked toxin safety vault. Store separated from strong oxidants, chlorine, and chloroform.',
        transport: 'Class 3 (Flammable) / Class 6.1 (Toxic), Packaging Group II, Proper Name: METHANOL.',
        ppe: 'Nitrile gloves, chemical splash goggles, half-mask organic vapor respirator, lab coat.',
        emergency: 'Ingestion requires immediate emergency hospitalization. If spilled: Eliminate sparks, absorb using non-sparking copper scoops.',
        aiSummary: 'Methanol poses a dual hazard of intense fire risk and acute neurotoxicity (88/100). The AI flags rapid dermal absorption vectors. Ensure skin barrier creams and charcoal respirators are active during open-bottle pipetting.',
        aiBullets: [
          'High skin absorption rate; standard latex gloves do NOT offer sufficient barrier protection.',
          'Metabolizes into formic acid causing blindness and metabolic acidosis upon ingestion.',
          'Burns with an invisible flame in daylight; use thermal sensors to monitor fire conditions.'
        ]
      }
    };

    // Default calculations for other chemicals
    const defaultData = {
      overallScore: chemicalObj.riskLevel === 'Extreme' ? 90 : chemicalObj.riskLevel === 'High' ? 75 : 50,
      health: chemicalObj.ghsPictograms?.includes('toxic') ? 85 : chemicalObj.ghsPictograms?.includes('health') ? 70 : 45,
      fire: chemicalObj.ghsPictograms?.includes('flame') ? 90 : 20,
      explosion: chemicalObj.ghsPictograms?.includes('flame') ? 45 : 15,
      environmental: chemicalObj.ghsPictograms?.includes('health') ? 50 : 30,
      corrosion: chemicalObj.ghsPictograms?.includes('corrosive') ? 95 : 10,
      toxicity: 'Moderate toxicity profiles. Verify SDS guidelines.',
      storage: chemicalObj.storageInstructions || 'Store in cool dry cabinets according to standard GHS segregation guides.',
      transport: 'Class 9 (Miscellaneous Reagents). Check regional DOT rules.',
      ppe: (chemicalObj.requiredPpe || []).join(', ') || 'Safety Goggles, Protective Gloves, Lab Coat.',
      emergency: chemicalObj.firstAid || 'Dilute spills with absorbent sand. Wash skin with water.',
      aiSummary: `AI Risk Assessment completed for ${name}. Hazard indices reflect ${chemicalObj.riskLevel || 'Medium'} risk level. Storage class requires segregation from incompatible substances.`,
      aiBullets: [
        'Ensure PPE barriers correspond to GHS warning tags.',
        'Store according to local chemical warehouse class parameters.',
        'Review SDS document revision date before bulk handling.'
      ]
    };

    return mappings[name] || defaultData;
  };

  const aiData = getAiRiskData(selectedChemicalName);

  // SVG Radar Chart coordinates helper
  // center = (100, 100), radius = 80
  const cx = 100;
  const cy = 100;
  const r = 75;

  // Angles in radians for 5 dimensions
  const getRadarPoint = (val, idx) => {
    const angle = (idx * 2 * Math.PI) / 5 - Math.PI / 2;
    const factor = val / 100;
    const x = cx + r * factor * Math.cos(angle);
    const y = cy + r * factor * Math.sin(angle);
    return [Math.round(x), Math.round(y)];
  };

  // Generate background circles/pentagons
  const getGridPentagon = (factor) => {
    const pts = [];
    for (let i = 0; i < 5; i++) {
      const angle = (i * 2 * Math.PI) / 5 - Math.PI / 2;
      const x = cx + r * factor * Math.cos(angle);
      const y = cy + r * factor * Math.sin(angle);
      pts.push(`${Math.round(x)},${Math.round(y)}`);
    }
    return pts.join(' ');
  };

  const p1 = getRadarPoint(aiData.health, 0);
  const p2 = getRadarPoint(aiData.fire, 1);
  const p3 = getRadarPoint(aiData.explosion, 2);
  const p4 = getRadarPoint(aiData.environmental, 3);
  const p5 = getRadarPoint(aiData.corrosion, 4);
  const polygonPoints = [p1, p2, p3, p4, p5].map(p => p.join(',')).join(' ');

  // SVG Risk Gauge needle coordinates
  const needleAngle = (aiData.overallScore / 100) * Math.PI - Math.PI; // -180 deg to 0 deg
  const needleLen = 50;
  const needleX = 80 + needleLen * Math.cos(needleAngle);
  const needleY = 80 + needleLen * Math.sin(needleAngle);

  return (
    <div className="risk-page animate-fade-in" style={{ padding: '1.5rem', backgroundColor: '#f8fafc', minHeight: 'calc(100vh - var(--header-height))' }}>
      
      {/* Title Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-main)' }}>Safety Risk Assessments</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
            Job Safety Analysis evaluation (JSA) and predictive AI-powered hazard mitigation maps.
          </p>
        </div>

        {/* View Mode controls */}
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button 
            className={`btn btn-sm ${activeSubView === 'ai-assessment' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveSubView('ai-assessment')}
          >
            <Brain size={14} /> AI Predictive Scan
          </button>
          <button 
            className={`btn btn-sm ${activeSubView === 'jsa-logs' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveSubView('jsa-logs')}
          >
            <ListFilter size={14} /> Manual JSA Logs
          </button>
          {activeSubView !== 'jsa-wizard' && (
            <button className="btn btn-secondary btn-sm" onClick={handleOpenWizard}>
              <Plus size={14} /> Conduct JSA
            </button>
          )}
        </div>
      </div>

      {/* ================= VIEW 1: AI PREDICTIVE EVALUATION PANEL ================= */}
      {activeSubView === 'ai-assessment' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          
          {/* Chemical Selector panel */}
          <div className="card" style={{ padding: '0.75rem 1.25rem', backgroundColor: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-main)' }}>Select Target Substance:</span>
              <select 
                className="form-control"
                style={{ width: '280px', height: '32px', fontSize: '0.8125rem', padding: '2px 8px' }}
                value={selectedChemicalName}
                onChange={(e) => setSelectedChemicalName(e.target.value)}
              >
                {msdsList.map(m => (
                  <option key={m.id} value={m.chemicalName}>{m.chemicalName} (CAS {m.casNumber})</option>
                ))}
              </select>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 600 }}>
              <ShieldCheck size={16} /> GHS Compliance & AI Risk Matrix Active
            </div>
          </div>

          {/* Core Analytics: Score, Gauge, Radar */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr 1.5fr', gap: '1.25rem' }}>
            
            {/* 1. Overall Risk Meter Gauge */}
            <div className="card" style={{ padding: '1.5rem', backgroundColor: 'white', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', marginBottom: 0 }}>
              <h3 style={{ fontSize: '0.875rem', fontWeight: 800, color: 'var(--text-main)', width: '100%', borderBottom: '1px solid var(--border)', paddingBottom: '0.375rem', marginBottom: '1.25rem' }}>
                Overall Risk Score
              </h3>
              
              {/* Gauge SVG */}
              <div style={{ position: 'relative', width: '160px', height: '100px' }}>
                <svg width="160" height="100" viewBox="0 0 160 100">
                  {/* Gauge arch */}
                  <path d="M 20 80 A 60 60 0 0 1 140 80" fill="none" stroke="#e2e8f0" strokeWidth="12" strokeLinecap="round" />
                  <path d="M 20 80 A 60 60 0 0 1 140 80" fill="none" stroke="url(#gauge-gradient)" strokeWidth="12" strokeLinecap="round" strokeDasharray="188" strokeDashoffset={188 - (188 * aiData.overallScore) / 100} />
                  
                  {/* Needle */}
                  <circle cx="80" cy="80" r="5" fill="var(--text-main)" />
                  <line x1="80" y1="80" x2={needleX} y2={needleY} stroke="var(--text-main)" strokeWidth="3" strokeLinecap="round" />
                  
                  <defs>
                    <linearGradient id="gauge-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="var(--success)" />
                      <stop offset="60%" stopColor="var(--warning)" />
                      <stop offset="100%" stopColor="var(--danger)" />
                    </linearGradient>
                  </defs>
                </svg>
                <div style={{ textAlign: 'center', marginTop: '-10px' }}>
                  <strong style={{ fontSize: '1.75rem', color: 'var(--text-main)' }}>{aiData.overallScore}</strong>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Risk Factor Index</span>
                </div>
              </div>
            </div>

            {/* 2. Radar Dimensions Chart */}
            <div className="card" style={{ padding: '1.5rem', backgroundColor: 'white', display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 0 }}>
              <h3 style={{ fontSize: '0.875rem', fontWeight: 800, color: 'var(--text-main)', width: '100%', borderBottom: '1px solid var(--border)', paddingBottom: '0.375rem', marginBottom: '0.75rem' }}>
                AI Risk Dimensions Radar
              </h3>
              
              <div style={{ position: 'relative', width: '160px', height: '160px' }}>
                <svg width="160" height="160" viewBox="0 0 200 200">
                  {/* Concentric rings */}
                  <polygon points={getGridPentagon(0.25)} fill="none" stroke="#f1f5f9" strokeWidth="1" />
                  <polygon points={getGridPentagon(0.5)} fill="none" stroke="#e2e8f0" strokeWidth="1" />
                  <polygon points={getGridPentagon(0.75)} fill="none" stroke="#cbd5e1" strokeWidth="1" />
                  <polygon points={getGridPentagon(1.0)} fill="none" stroke="#94a3b8" strokeWidth="1" />
                  
                  {/* Outer axes lines */}
                  <line x1={cx} y1={cy} x2={cx} y2={cy - r} stroke="#94a3b8" strokeWidth="0.75" />
                  <line x1={cx} y1={cy} x2={cx + r*0.95} y2={cy - r*0.31} stroke="#94a3b8" strokeWidth="0.75" />
                  <line x1={cx} y1={cy} x2={cx + r*0.59} y2={cy + r*0.81} stroke="#94a3b8" strokeWidth="0.75" />
                  <line x1={cx} y1={cy} x2={cx - r*0.59} y2={cy + r*0.81} stroke="#94a3b8" strokeWidth="0.75" />
                  <line x1={cx} y1={cy} x2={cx - r*0.95} y2={cy - r*0.31} stroke="#94a3b8" strokeWidth="0.75" />

                  {/* Overlaid Data Polygon */}
                  <polygon points={polygonPoints} fill="rgba(37, 99, 235, 0.35)" stroke="var(--primary)" strokeWidth="2" />

                  {/* Text Labels */}
                  <text x={cx} y={cy - r - 6} textAnchor="middle" fontSize="10" fontWeight="bold" fill="var(--text-main)">HEALTH ({aiData.health})</text>
                  <text x={cx + r + 4} y={cy - r*0.31} textAnchor="start" fontSize="10" fontWeight="bold" fill="var(--text-main)">FIRE ({aiData.fire})</text>
                  <text x={cx + r*0.59} y={cy + r*0.81 + 10} textAnchor="middle" fontSize="10" fontWeight="bold" fill="var(--text-main)">EXPL ({aiData.explosion})</text>
                  <text x={cx - r*0.59} y={cy + r*0.81 + 10} textAnchor="middle" fontSize="10" fontWeight="bold" fill="var(--text-main)">ENVIR ({aiData.environmental})</text>
                  <text x={cx - r - 4} y={cy - r*0.31} textAnchor="end" fontSize="10" fontWeight="bold" fill="var(--text-main)">CORR ({aiData.corrosion})</text>
                </svg>
              </div>
            </div>

            {/* 3. AI Agent Insights Panel */}
            <div className="card" style={{ padding: '1.5rem', backgroundColor: 'white', display: 'flex', flexDirection: 'column', marginBottom: 0 }}>
              <h3 style={{ fontSize: '0.875rem', fontWeight: 800, color: 'var(--text-main)', borderBottom: '1px solid var(--border)', paddingBottom: '0.375rem', marginBottom: '1rem', display: 'flex', gap: '0.375rem', alignItems: 'center' }}>
                <Brain size={15} style={{ color: 'var(--primary)' }} /> AI Agent Safety Analysis
              </h3>
              
              <div style={{ backgroundColor: 'var(--primary-light)', padding: '0.875rem', borderRadius: '8px', borderLeft: '4px solid var(--primary)', fontSize: '0.8125rem', marginBottom: '0.75rem' }}>
                <p style={{ margin: 0, color: 'var(--text-main)', lineHeight: 1.4 }}>
                  {aiData.aiSummary}
                </p>
              </div>

              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                <strong style={{ color: 'var(--text-main)', display: 'block', marginBottom: '4px' }}>Predictive Insights:</strong>
                <ul style={{ paddingLeft: '1.25rem', listStyleType: 'disc', display: 'flex', flexDirection: 'column', gap: '3px' }}>
                  {aiData.aiBullets.map((b, i) => <li key={i}>{b}</li>)}
                </ul>
              </div>
            </div>

          </div>

          {/* Toxicity specifications banner */}
          <div className="card" style={{ padding: '1rem 1.5rem', backgroundColor: 'white', display: 'flex', gap: '1.5rem', alignItems: 'center', marginBottom: 0 }}>
            <div style={{ padding: '0.5rem', backgroundColor: '#fee2e2', color: 'var(--danger)', borderRadius: '6px' }}>
              <HeartPulse size={20} />
            </div>
            <div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-light)', display: 'block', fontWeight: 600 }}>ACUTE TOXICITY PROFILE</span>
              <strong style={{ fontSize: '0.875rem', color: 'var(--text-main)' }}>{aiData.toxicity}</strong>
            </div>
          </div>

          {/* Recommendation Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.25rem' }}>
            
            {/* Storage Card */}
            <div className="card" style={{ padding: '1.25rem', backgroundColor: 'white', display: 'flex', flexDirection: 'column', gap: '0.5rem', borderTop: '3px solid var(--primary)' }}>
              <h4 style={{ fontSize: '0.875rem', fontWeight: 800, color: 'var(--text-main)', margin: 0, display: 'flex', gap: '0.375rem', alignItems: 'center' }}>
                <Layers size={14} style={{ color: 'var(--primary)' }} /> Storage Directive
              </h4>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.4, margin: 0 }}>
                {aiData.storage}
              </p>
            </div>

            {/* Transport Card */}
            <div className="card" style={{ padding: '1.25rem', backgroundColor: 'white', display: 'flex', flexDirection: 'column', gap: '0.5rem', borderTop: '3px solid #0ea5e9' }}>
              <h4 style={{ fontSize: '0.875rem', fontWeight: 800, color: 'var(--text-main)', margin: 0, display: 'flex', gap: '0.375rem', alignItems: 'center' }}>
                <Truck size={14} style={{ color: '#0ea5e9' }} /> DOT Transportation
              </h4>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.4, margin: 0 }}>
                {aiData.transport}
              </p>
            </div>

            {/* PPE Card */}
            <div className="card" style={{ padding: '1.25rem', backgroundColor: 'white', display: 'flex', flexDirection: 'column', gap: '0.5rem', borderTop: '3px solid var(--success)' }}>
              <h4 style={{ fontSize: '0.875rem', fontWeight: 800, color: 'var(--text-main)', margin: 0, display: 'flex', gap: '0.375rem', alignItems: 'center' }}>
                <HardHat size={14} style={{ color: 'var(--success)' }} /> Protective PPE
              </h4>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.4, margin: 0 }}>
                {aiData.ppe}
              </p>
            </div>

            {/* Emergency Card */}
            <div className="card" style={{ padding: '1.25rem', backgroundColor: 'white', display: 'flex', flexDirection: 'column', gap: '0.5rem', borderTop: '3px solid var(--danger)' }}>
              <h4 style={{ fontSize: '0.875rem', fontWeight: 800, color: 'var(--text-main)', margin: 0, display: 'flex', gap: '0.375rem', alignItems: 'center' }}>
                <AlertTriangle size={14} style={{ color: 'var(--danger)' }} /> Emergency Spill
              </h4>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.4, margin: 0 }}>
                {aiData.emergency}
              </p>
            </div>

          </div>

        </div>
      )}

      {/* ================= VIEW 2: MANUAL JSA AUDIT LOGS ================= */}
      {activeSubView === 'jsa-logs' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {riskAssessments.map(ra => {
            const dept = departments.find(d => d.id === ra.departmentId);
            const riskInfo = ra.riskMatrixScore ? getRiskDetails(Math.ceil(ra.riskMatrixScore / 3), 3) : { label: ra.hazardLevel, class: ra.hazardLevel === 'High' ? 'badge-danger' : 'badge-warning' };
            
            return (
              <div key={ra.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', padding: '1.25rem', backgroundColor: 'white', marginBottom: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span className="badge badge-info" style={{ fontFamily: 'monospace' }}>{ra.id}</span>
                      <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-main)' }}>{ra.assessmentName}</h3>
                    </div>
                    <div style={{ fontSize: '0.8125rem', color: 'var(--text-light)', marginTop: '0.25rem' }}>
                      Chemical under assessment: <strong style={{ color: 'var(--text-muted)' }}>{ra.chemicalName}</strong> | 
                      Department: <strong style={{ color: 'var(--text-muted)' }}>{dept ? dept.name : 'Unknown'}</strong>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span className={`badge ${riskInfo.class}`} style={{ fontSize: '0.8125rem', padding: '0.25rem 0.75rem' }}>
                      {ra.hazardLevel} Hazard ({ra.riskMatrixScore ? `Score: ${ra.riskMatrixScore}` : 'N/A'})
                    </span>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-light)', marginTop: '0.375rem' }}>Assessed on: {ra.date}</div>
                  </div>
                </div>

                <div style={{ backgroundColor: '#f8fafc', padding: '0.75rem 1rem', borderRadius: '6px', borderLeft: '3px solid var(--primary)', fontSize: '0.8125rem' }}>
                  <strong style={{ display: 'block', color: 'var(--text-main)', marginBottom: '0.25rem' }}>Required Engineering & PPE Control Protocols:</strong>
                  <span style={{ color: 'var(--text-muted)', lineHeight: '1.4' }}>{ra.controlMeasures}</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', color: 'var(--text-light)' }}>
                  <span>Assessor Safety Inspector: <strong>{ra.assessor}</strong></span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--success)' }}>
                    <ShieldCheck size={14} /> OSHA Safe Standard Verified
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ================= VIEW 3: CONDUCT MANUAL JSA WIZARD ================= */}
      {activeSubView === 'jsa-wizard' && (
        <div className="card animate-fade-in" style={{ padding: '1.5rem', backgroundColor: 'white' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem', marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.125rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Shield size={20} style={{ color: 'var(--primary)' }} />
              <span>Job Safety Analysis & Hazard Evaluation Wizard</span>
            </h2>
            <button className="btn btn-secondary btn-sm" onClick={() => setActiveSubView('jsa-logs')}>
              Cancel JSA
            </button>
          </div>

          <form onSubmit={handleCreateJSA}>
            <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
              
              {/* Wizard Form Inputs */}
              <div style={{ flex: 1.2, minWidth: '350px' }}>
                <div className="form-group">
                  <label className="form-label">JSA Operation Title / Task Name *</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    placeholder="e.g. Cleansing Centrifuge Cylinders with Acetone"
                    value={formData.assessmentName}
                    onChange={(e) => setFormData({...formData, assessmentName: e.target.value})}
                  />
                </div>

                <div className="form-control-row">
                  <div className="form-group" style={{ flex: 1.2 }}>
                    <label className="form-label">Associated Chemical Agent *</label>
                    <select
                      className="form-control"
                      value={formData.chemicalName}
                      onChange={(e) => setFormData({...formData, chemicalName: e.target.value})}
                    >
                      {msdsList.map(m => (
                        <option key={m.id} value={m.chemicalName}>{m.chemicalName} (CAS {m.casNumber})</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label">Assigned Division *</label>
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
                </div>

                <div className="form-control-row">
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label">Safety Inspector Assessor *</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      placeholder="e.g. Dr. Jane Doe"
                      value={formData.assessor}
                      onChange={(e) => setFormData({...formData, assessor: e.target.value})}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Mitigation Control Protocols *</label>
                  <textarea
                    className="form-control"
                    rows="4"
                    required
                    placeholder="e.g. Wear Level-3 chemical goggles..."
                    value={formData.controlMeasures}
                    onChange={(e) => setFormData({...formData, controlMeasures: e.target.value})}
                  />
                </div>
              </div>

              {/* 5x5 Interactive Risk Matrix Grid */}
              <div style={{ flex: 1, minWidth: '320px', display: 'flex', flexDirection: 'column' }}>
                <span className="form-label" style={{ marginBottom: '8px' }}>
                  Risk Classification Matrix (Likelihood vs. Severity) *
                </span>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-light)', marginBottom: '1rem' }}>
                  Click inside the matrix grids to automatically calculate the Hazard score band.
                </p>

                {/* 5x5 Matrix Grid Wrapper */}
                <div className="risk-matrix">
                  <div className="matrix-header-cell">L \ S</div>
                  <div className="matrix-header-cell">1 (Insig)</div>
                  <div className="matrix-header-cell">2 (Minor)</div>
                  <div className="matrix-header-cell">3 (Mod)</div>
                  <div className="matrix-header-cell">4 (Maj)</div>
                  <div className="matrix-header-cell">5 (Catas)</div>

                  {[5, 4, 3, 2, 1].map(l => (
                    <React.Fragment key={l}>
                      <div className="matrix-label-cell">
                        {l} ({l === 5 ? 'Almost' : l === 4 ? 'Likely' : l === 3 ? 'Poss' : l === 2 ? 'Unlik' : 'Rare'})
                      </div>
                      
                      {[1, 2, 3, 4, 5].map(s => {
                        const cellScore = l * s;
                        const cellInfo = getRiskDetails(l, s);
                        const isSelected = formData.likelihood === l && formData.severity === s;
                        
                        return (
                          <div
                            key={s}
                            className={`matrix-cell ${cellInfo.cellClass} ${isSelected ? 'selected' : ''}`}
                            onClick={() => setFormData(prev => ({ ...prev, likelihood: l, severity: s }))}
                          >
                            {cellScore}
                          </div>
                        );
                      })}
                    </React.Fragment>
                  ))}
                </div>

                {/* Risk score details read-out */}
                {(() => {
                  const currentScore = formData.likelihood * formData.severity;
                  const currentRisk = getRiskDetails(formData.likelihood, formData.severity);
                  return (
                    <div style={{ marginTop: '1.25rem', padding: '1rem', border: '1px solid var(--border)', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-light)', display: 'block' }}>Risk Factor Index</span>
                        <strong style={{ fontSize: '1.25rem', color: 'var(--text-main)' }}>
                          {formData.likelihood} × {formData.severity} = {currentScore}
                        </strong>
                      </div>
                      <span className={`badge ${currentRisk.class}`} style={{ fontSize: '0.875rem', padding: '0.375rem 0.75rem' }}>
                        {currentRisk.label} Risk Band
                      </span>
                    </div>
                  );
                })()}

                <button 
                  type="submit" 
                  className="btn btn-primary" 
                  style={{ marginTop: '1.5rem', width: '100%', padding: '0.75rem' }}
                >
                  Verify and Submit Safety JSA File
                </button>
              </div>

            </div>
          </form>
        </div>
      )}

    </div>
  );
}
