import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  ArrowLeft, 
  Printer, 
  Download, 
  Paperclip, 
  MessageSquare, 
  Clock, 
  Activity, 
  ShieldAlert, 
  Info, 
  FileText, 
  CheckCircle, 
  AlertTriangle,
  Send,
  Plus
} from 'lucide-react';

export default function MsdsDetails({ msdsId, setActiveTab, setActiveMsdsId, setSelectedChemicalForLabel }) {
  const { msdsList, addMsdsComment, currentUser, triggerNotification } = useApp();
  const [activeSubTab, setActiveSubTab] = useState('general'); // 'general', 'hazards', 'handling', 'transport', 'history'
  const [commentText, setCommentText] = useState('');
  const [attachments, setAttachments] = useState([
    { id: 1, name: 'certificate_of_analysis_reagent.pdf', size: '1.2 MB', date: '2026-07-01' },
    { id: 2, name: 'epa_disposal_permit_manifest.pdf', size: '420 KB', date: '2026-07-04' }
  ]);

  const chemical = msdsList.find(m => m.id === msdsId);

  if (!chemical) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <h3 style={{ color: 'var(--danger)' }}>Error: Chemical SDS Record Not Found</h3>
        <button className="btn btn-secondary" style={{ marginTop: '1rem' }} onClick={() => { setActiveMsdsId(null); setActiveTab('MSDS Repository'); }}>
          Back to Repository
        </button>
      </div>
    );
  }

  // Handle download simulation
  const handleDownloadPdf = () => {
    triggerNotification('PDF Export Started', `Downloading safety data sheet PDF manifest for ${chemical.chemicalName}...`, 'Info');
    const pdfUrl = `data:text/plain;charset=utf-8,${encodeURIComponent(`SAFETY DATA SHEET (SDS)\n\nChemical Name: ${chemical.chemicalName}\nCAS Number: ${chemical.casNumber}\nFormula: ${chemical.formula}\nUN Number: ${chemical.unNumber}\nManufacturer: ${chemical.manufacturer}\n\nPHYSICAL PROPERTIES\nBoiling Point: ${chemical.boilingPoint}\nMelting Point: ${chemical.meltingPoint}\nFlash Point: ${chemical.flashPoint}\n\nEMERGENCY & STORAGE\nFirst Aid: ${chemical.firstAid}\nStorage Instructions: ${chemical.storageInstructions}`)}`;
    const anchor = document.createElement('a');
    anchor.setAttribute('href', pdfUrl);
    anchor.setAttribute('download', `SDS_${chemical.chemicalName.replace(/\s+/g, '_')}.txt`);
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  };

  // Handle print layout
  const handlePrint = () => {
    window.print();
  };

  // Handle comment submit
  const handleSendComment = (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    addMsdsComment(chemical.id, commentText);
    setCommentText('');
  };

  // Handle attachment add
  const handleAddAttachment = () => {
    const names = ['waste_disposal_record.pdf', 'chemical_lab_test.docx', 'storage_compatibility_guide.pdf'];
    const randomName = names[Math.floor(Math.random() * names.length)];
    const newAttach = {
      id: attachments.length + 1,
      name: randomName,
      size: '850 KB',
      date: new Date().toISOString().split('T')[0]
    };
    setAttachments([...attachments, newAttach]);
    triggerNotification('Attachment Added', `File ${randomName} successfully attached to ${chemical.chemicalName} profile.`, 'Info');
  };

  const isExpired = chemical.expiryDate && new Date(chemical.expiryDate) < new Date('2026-07-07');

  return (
    <div className="msds-details-view animate-fade-in" style={{ padding: '1.5rem', backgroundColor: '#f8fafc', minHeight: 'calc(100vh - var(--header-height))' }}>
      
      {/* Header bar controls */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <button 
          className="btn btn-secondary btn-sm" 
          onClick={() => { setActiveMsdsId(null); setActiveTab('MSDS Repository'); }}
          style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontWeight: 600 }}
        >
          <ArrowLeft size={14} /> Back to Repository
        </button>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button className="btn btn-secondary btn-sm" onClick={handlePrint}>
            <Printer size={14} /> Print SDS
          </button>
          <button className="btn btn-secondary btn-sm" onClick={handleDownloadPdf}>
            <Download size={14} /> Download PDF
          </button>
          <button 
            className="btn btn-primary btn-sm" 
            onClick={() => { 
              setSelectedChemicalForLabel(chemical); 
              setActiveTab('Label Generator'); 
              setActiveMsdsId(null);
            }}
          >
            Generate Label
          </button>
        </div>
      </div>

      {/* Main Identity Banner Card */}
      <div className="card" style={{ padding: '1.5rem', borderLeft: '5px solid var(--primary)', backgroundColor: 'white', marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '4px' }}>
              <span className="badge badge-success" style={{ fontSize: '0.7rem', padding: '3px 8px' }}>
                SDS ID: {chemical.id}
              </span>
              <span className={`badge ${
                chemical.status === 'Approved' ? 'badge-success' : chemical.status === 'Draft' ? 'badge-info' : 'badge-warning'
              }`} style={{ fontSize: '0.7rem', padding: '3px 8px' }}>
                {chemical.status}
              </span>
              {isExpired && (
                <span className="badge badge-danger" style={{ fontSize: '0.7rem', padding: '3px 8px' }}>
                  ⚠️ EXPIRED SHELF LIFE
                </span>
              )}
            </div>
            <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-main)', marginTop: '0.25rem' }}>
              {chemical.chemicalName}
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '4px', maxWidth: '800px' }}>
              {chemical.description}
            </p>
          </div>

          <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center', flexWrap: 'nowrap' }}>
            <div style={{ textAlign: 'right' }}>
              <span style={{ fontSize: '0.6875rem', color: 'var(--text-light)', display: 'block', fontWeight: 600 }}>CAS REGISTRY</span>
              <strong style={{ fontSize: '1rem', fontFamily: 'monospace', color: 'var(--text-main)' }}>{chemical.casNumber}</strong>
            </div>
            <div style={{ textAlign: 'right', borderLeft: '1px solid var(--border)', paddingLeft: '1.5rem' }}>
              <span style={{ fontSize: '0.6875rem', color: 'var(--text-light)', display: 'block', fontWeight: 600 }}>UN HAZARDOUS</span>
              <strong style={{ fontSize: '1rem', fontFamily: 'monospace', color: 'var(--text-main)' }}>{chemical.unNumber || 'N/A'}</strong>
            </div>
            <div style={{ textAlign: 'right', borderLeft: '1px solid var(--border)', paddingLeft: '1.5rem' }}>
              <span style={{ fontSize: '0.6875rem', color: 'var(--text-light)', display: 'block', fontWeight: 600 }}>MOLECULAR FORMULA</span>
              <strong style={{ fontSize: '1rem', color: 'var(--text-main)' }}>{chemical.formula || 'N/A'}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs bar */}
      <div style={{ display: 'flex', borderBottom: '2px solid var(--border)', marginBottom: '1.25rem', gap: '1.5rem', flexWrap: 'wrap' }}>
        <button 
          onClick={() => setActiveSubTab('general')}
          style={{
            background: 'none',
            border: 'none',
            padding: '0.75rem 0.5rem',
            fontSize: '0.875rem',
            fontWeight: 700,
            cursor: 'pointer',
            color: activeSubTab === 'general' ? 'var(--primary)' : 'var(--text-muted)',
            borderBottom: activeSubTab === 'general' ? '3px solid var(--primary)' : '3px solid transparent',
            marginBottom: '-2px'
          }}
        >
          General & Physical State
        </button>
        <button 
          onClick={() => setActiveSubTab('hazards')}
          style={{
            background: 'none',
            border: 'none',
            padding: '0.75rem 0.5rem',
            fontSize: '0.875rem',
            fontWeight: 700,
            cursor: 'pointer',
            color: activeSubTab === 'hazards' ? 'var(--primary)' : 'var(--text-muted)',
            borderBottom: activeSubTab === 'hazards' ? '3px solid var(--primary)' : '3px solid transparent',
            marginBottom: '-2px'
          }}
        >
          Hazards & Personal Protection
        </button>
        <button 
          onClick={() => setActiveSubTab('handling')}
          style={{
            background: 'none',
            border: 'none',
            padding: '0.75rem 0.5rem',
            fontSize: '0.875rem',
            fontWeight: 700,
            cursor: 'pointer',
            color: activeSubTab === 'handling' ? 'var(--primary)' : 'var(--text-muted)',
            borderBottom: activeSubTab === 'handling' ? '3px solid var(--primary)' : '3px solid transparent',
            marginBottom: '-2px'
          }}
        >
          Storage & Emergency Procedures
        </button>
        <button 
          onClick={() => setActiveSubTab('transport')}
          style={{
            background: 'none',
            border: 'none',
            padding: '0.75rem 0.5rem',
            fontSize: '0.875rem',
            fontWeight: 700,
            cursor: 'pointer',
            color: activeSubTab === 'transport' ? 'var(--primary)' : 'var(--text-muted)',
            borderBottom: activeSubTab === 'transport' ? '3px solid var(--primary)' : '3px solid transparent',
            marginBottom: '-2px'
          }}
        >
          Transport & Disposal
        </button>
        <button 
          onClick={() => setActiveSubTab('history')}
          style={{
            background: 'none',
            border: 'none',
            padding: '0.75rem 0.5rem',
            fontSize: '0.875rem',
            fontWeight: 700,
            cursor: 'pointer',
            color: activeSubTab === 'history' ? 'var(--primary)' : 'var(--text-muted)',
            borderBottom: activeSubTab === 'history' ? '3px solid var(--primary)' : '3px solid transparent',
            marginBottom: '-2px'
          }}
        >
          Compliance, Change History & Notes
        </button>
      </div>

      {/* ================= TAB 1 CONTENT: GENERAL & PHYSICAL ================= */}
      {activeSubTab === 'general' && (
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.25rem' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            
            {/* Section 1: Chemical Information */}
            <div className="card" style={{ padding: '1.5rem', backgroundColor: 'white' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 800, borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem', marginBottom: '1rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <Info size={16} style={{ color: 'var(--primary)' }} /> Section 1: Chemical Product Information
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem', fontSize: '0.875rem' }}>
                <div><span style={{ color: 'var(--text-light)', display: 'block', marginBottom: '2px' }}>Proper Product Name</span><strong>{chemical.chemicalName}</strong></div>
                <div><span style={{ color: 'var(--text-light)', display: 'block', marginBottom: '2px' }}>CAS Registry Number</span><strong style={{ fontFamily: 'monospace' }}>{chemical.casNumber}</strong></div>
                <div><span style={{ color: 'var(--text-light)', display: 'block', marginBottom: '2px' }}>UN Hazard Code Number</span><strong style={{ fontFamily: 'monospace' }}>{chemical.unNumber || 'N/A'}</strong></div>
                <div><span style={{ color: 'var(--text-light)', display: 'block', marginBottom: '2px' }}>Molecular Formulation</span><strong>{chemical.formula || 'N/A'}</strong></div>
                <div style={{ gridColumn: 'span 2' }}><span style={{ color: 'var(--text-light)', display: 'block', marginBottom: '2px' }}>Synonyms & Chemical Trade Names</span><strong>{chemical.synonyms || 'N/A'}</strong></div>
                <div style={{ gridColumn: 'span 2' }}><span style={{ color: 'var(--text-light)', display: 'block', marginBottom: '2px' }}>Manufacturer / Supplier Details</span><strong>{chemical.manufacturer}</strong></div>
              </div>
            </div>

            {/* Section 2: Physical Properties */}
            <div className="card" style={{ padding: '1.5rem', backgroundColor: 'white' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 800, borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem', marginBottom: '1rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <Activity size={16} style={{ color: 'var(--primary)' }} /> Section 2: Physical & Chemical Properties
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem', fontSize: '0.875rem' }}>
                <div style={{ gridColumn: 'span 2' }}><span style={{ color: 'var(--text-light)', display: 'block', marginBottom: '2px' }}>Appearance (State, Color, Odor)</span><strong>{chemical.appearance || 'Colorless liquid.'}</strong></div>
                <div><span style={{ color: 'var(--text-light)', display: 'block', marginBottom: '2px' }}>Boiling Point</span><strong>{chemical.boilingPoint || 'N/A'}</strong></div>
                <div><span style={{ color: 'var(--text-light)', display: 'block', marginBottom: '2px' }}>Melting Point</span><strong>{chemical.meltingPoint || 'N/A'}</strong></div>
                <div><span style={{ color: 'var(--text-light)', display: 'block', marginBottom: '2px' }}>Relative Density</span><strong>{chemical.density || 'N/A'}</strong></div>
                <div><span style={{ color: 'var(--text-light)', display: 'block', marginBottom: '2px' }}>Flash Point Temperature</span><strong style={{ color: chemical.flashPoint && chemical.flashPoint.includes('-') ? 'var(--danger)' : 'var(--text-main)' }}>{chemical.flashPoint || 'N/A'}</strong></div>
              </div>
            </div>

          </div>

          {/* Attachments panel */}
          <div>
            <div className="card" style={{ padding: '1.25rem', backgroundColor: 'white' }}>
              <div style={{ display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem', marginBottom: '1rem' }}>
                <h3 style={{ fontSize: '0.875rem', fontWeight: 800, margin: 0, display: 'flex', gap: '0.375rem', alignItems: 'center' }}>
                  <Paperclip size={14} /> Attachments ({attachments.length})
                </h3>
                <button type="button" className="btn btn-secondary btn-sm" style={{ padding: '2px 8px', fontSize: '0.7rem' }} onClick={handleAddAttachment}>
                  <Plus size={10} /> Attach
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {attachments.map(att => (
                  <div key={att.id} style={{ display: 'flex', alignItems: 'center', justifySelf: 'stretch', justifyContent: 'space-between', padding: '0.5rem', border: '1px solid var(--border)', borderRadius: '6px', fontSize: '0.75rem' }}>
                    <div style={{ display: 'flex', gap: '0.375rem', alignItems: 'center' }}>
                      <FileText size={14} style={{ color: 'var(--text-light)' }} />
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontWeight: 600, maxWidth: '160px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={att.name}>{att.name}</span>
                        <span style={{ fontSize: '0.625rem', color: 'var(--text-light)' }}>{att.size} • {att.date}</span>
                      </div>
                    </div>
                    <button className="btn btn-secondary btn-sm" style={{ padding: '2px' }} onClick={() => triggerNotification('File Downloaded', `Successfully retrieved file ${att.name}`, 'Info')}>
                      <Download size={10} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 2 CONTENT: HAZARDS & PPE ================= */}
      {activeSubTab === 'hazards' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 2fr', gap: '1.25rem' }}>
          
          {/* Diamonds Panel */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            
            {/* NFPA Card */}
            <div className="card" style={{ padding: '1.5rem', backgroundColor: 'white', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <h3 style={{ fontSize: '0.9375rem', fontWeight: 800, alignSelf: 'flex-start', borderBottom: '1px solid var(--border)', paddingBottom: '0.375rem', marginBottom: '1.5rem', width: '100%' }}>
                NFPA 704 Safety Diamond
              </h3>
              <div className="nfpa-diamond" style={{ transform: 'scale(1.2)', margin: '1.5rem 0' }}>
                <div className="nfpa-quadrant nfpa-health"><span className="nfpa-label">H</span><span className="nfpa-text">{chemical.nfpaRating.health}</span></div>
                <div className="nfpa-quadrant nfpa-flammability"><span className="nfpa-label">F</span><span className="nfpa-text">{chemical.nfpaRating.flammability}</span></div>
                <div className="nfpa-quadrant nfpa-instability"><span className="nfpa-label">I</span><span className="nfpa-text">{chemical.nfpaRating.instability}</span></div>
                <div className="nfpa-quadrant nfpa-special"><span className="nfpa-label">S</span><span className="nfpa-text">{chemical.nfpaRating.special || '—'}</span></div>
              </div>
            </div>

            {/* GHS Pictograms */}
            <div className="card" style={{ padding: '1.5rem', backgroundColor: 'white' }}>
              <h3 style={{ fontSize: '0.9375rem', fontWeight: 800, borderBottom: '1px solid var(--border)', paddingBottom: '0.375rem', marginBottom: '1rem' }}>
                GHS Hazard Pictograms
              </h3>
              <div className="ghs-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem' }}>
                {['flame', 'corrosive', 'toxic', 'health', 'exclamation'].map(picto => {
                  const isActive = chemical.ghsPictograms.includes(picto);
                  return (
                    <div 
                      key={picto} 
                      className={`ghs-picto-card ${isActive ? 'active' : ''}`}
                      style={{ 
                        opacity: isActive ? 1 : 0.2, 
                        border: isActive ? '1px solid #ef4444' : '1px solid var(--border)',
                        padding: '0.5rem'
                      }}
                    >
                      <div className="ghs-picto-diamond" style={{ border: isActive ? '2px solid #ef4444' : '2px solid var(--text-light)' }}>
                        <span className="ghs-picto-icon" style={{ fontSize: '0.8rem', color: '#ef4444' }}>⚠️</span>
                      </div>
                      <span className="ghs-picto-label" style={{ fontSize: '0.625rem', textTransform: 'capitalize', marginTop: '4px' }}>{picto}</span>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>

          {/* Classification & Statements Panel */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            
            {/* GHS Details */}
            <div className="card" style={{ padding: '1.5rem', backgroundColor: 'white' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 800, borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem', marginBottom: '1rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <ShieldAlert size={16} style={{ color: 'var(--danger)' }} /> Section 3: Hazard Identification
              </h3>

              <div style={{ marginBottom: '1.25rem' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-light)', display: 'block', marginBottom: '6px', fontWeight: 600 }}>GHS Hazard Classifications</span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem' }}>
                  {chemical.hazardClassification.map((cls, i) => (
                    <span key={i} className="badge badge-danger" style={{ fontSize: '0.7rem', padding: '3px 8px' }}>
                      {cls}
                    </span>
                  ))}
                </div>
              </div>

              <div style={{ marginBottom: '1.25rem' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-light)', display: 'block', marginBottom: '4px', fontWeight: 600 }}>Hazard Statements (H-Codes)</span>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-main)', borderLeft: '3px solid var(--danger)', paddingLeft: '8px', lineHeight: 1.4 }}>
                  {chemical.description}
                </p>
              </div>

              <div style={{ marginBottom: '1.25rem' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-light)', display: 'block', marginBottom: '4px', fontWeight: 600 }}>Precautionary Statements (P-Codes)</span>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-main)', borderLeft: '3px solid var(--primary)', paddingLeft: '8px', lineHeight: 1.4 }}>
                  {chemical.precautions}
                </p>
              </div>

              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-light)', display: 'block', marginBottom: '4px', fontWeight: 600 }}>Environmental Hazard Indicators</span>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
                  {chemical.environmentalHazards || 'Not classified as toxic to soils or aquatic zones.'}
                </p>
              </div>
            </div>

            {/* Required PPE */}
            <div className="card" style={{ padding: '1.5rem', backgroundColor: 'white' }}>
              <h3 style={{ fontSize: '0.9375rem', fontWeight: 800, borderBottom: '1px solid var(--border)', paddingBottom: '0.375rem', marginBottom: '1rem' }}>
                Required Personal Protective Equipment (PPE)
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.75rem' }}>
                {(chemical.requiredPpe || ['Splash Goggles', 'Nitrile Gloves']).map((ppe, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 0.75rem', border: '1px solid var(--border)', borderRadius: '6px', backgroundColor: 'var(--bg-card)' }}>
                    <CheckCircle size={14} style={{ color: 'var(--success)' }} />
                    <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-main)' }}>{ppe}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>
      )}

      {/* ================= TAB 3 CONTENT: STORAGE & EMERGENCY ================= */}
      {activeSubTab === 'handling' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
          
          {/* Storage Information */}
          <div className="card" style={{ padding: '1.5rem', backgroundColor: 'white' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 800, borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem', marginBottom: '1rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <Info size={16} style={{ color: 'var(--primary)' }} /> Storage & Shelf Guidelines
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', fontSize: '0.875rem' }}>
              <div>
                <span style={{ color: 'var(--text-light)', display: 'block', marginBottom: '2px', fontWeight: 600 }}>Storage Climate Temperature</span>
                <strong>{chemical.storageTemp || '15°C to 25°C'}</strong>
              </div>
              <div>
                <span style={{ color: 'var(--text-light)', display: 'block', marginBottom: '2px', fontWeight: 600 }}>Chemical Storage Instructions</span>
                <p style={{ lineHeight: 1.4, color: 'var(--text-main)', margin: 0 }}>{chemical.storageInstructions}</p>
              </div>
              <div>
                <span style={{ color: 'var(--text-light)', display: 'block', marginBottom: '2px', fontWeight: 600 }}>Incompatible Chemicals Groupings</span>
                <p style={{ color: 'var(--danger)', fontWeight: 600, margin: 0 }}>{chemical.incompatibleChemicals || 'Strong oxidizers.'}</p>
              </div>
              <div>
                <span style={{ color: 'var(--text-light)', display: 'block', marginBottom: '2px', fontWeight: 600 }}>Safety Shelf Life Range</span>
                <strong>{chemical.shelfLife || '36 Months'}</strong>
              </div>
            </div>
          </div>

          {/* Emergency Procedures */}
          <div className="card" style={{ padding: '1.5rem', backgroundColor: 'white' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 800, borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem', marginBottom: '1rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <AlertTriangle size={16} style={{ color: 'var(--warning)' }} /> Emergency Response Measures
            </h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', fontSize: '0.875rem' }}>
              <div>
                <span style={{ color: 'var(--text-light)', display: 'block', marginBottom: '2px', fontWeight: 600 }}>First Aid Protocol Measures</span>
                <p style={{ lineHeight: 1.4, color: 'var(--text-main)', borderLeft: '3px solid var(--success)', paddingLeft: '8px', margin: 0 }}>
                  {chemical.firstAid}
                </p>
              </div>
              <div>
                <span style={{ color: 'var(--text-light)', display: 'block', marginBottom: '2px', fontWeight: 600 }}>Fire Fighting Operations</span>
                <p style={{ lineHeight: 1.4, color: 'var(--text-main)', borderLeft: '3px solid var(--danger)', paddingLeft: '8px', margin: 0 }}>
                  {chemical.fireFighting || 'Standard water mist, CO2 dry extinguishers.'}
                </p>
              </div>
              <div>
                <span style={{ color: 'var(--text-light)', display: 'block', marginBottom: '2px', fontWeight: 600 }}>Accidental Spillage Containment & Cleanup</span>
                <p style={{ lineHeight: 1.4, color: 'var(--text-main)', borderLeft: '3px solid var(--warning)', paddingLeft: '8px', margin: 0 }}>
                  {chemical.accidentalRelease} <br />
                  <strong style={{ display: 'block', marginTop: '4px' }}>Cleanup Action:</strong> {chemical.spillCleanup}
                </p>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* ================= TAB 4 CONTENT: TRANSPORT & DISPOSAL ================= */}
      {activeSubTab === 'transport' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
          
          {/* Transport Info */}
          <div className="card" style={{ padding: '1.5rem', backgroundColor: 'white' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 800, borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem', marginBottom: '1rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <FileText size={16} style={{ color: 'var(--primary)' }} /> Transport Regulation Information (DOT / IATA)
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', fontSize: '0.875rem' }}>
              <div>
                <span style={{ color: 'var(--text-light)', display: 'block', marginBottom: '2px' }}>Proper Shipping Compound Name</span>
                <strong>{chemical.transportInfo?.shippingName || chemical.chemicalName.toUpperCase()}</strong>
              </div>
              <div>
                <span style={{ color: 'var(--text-light)', display: 'block', marginBottom: '2px' }}>UN Hazardous Transport Class</span>
                <strong>{chemical.transportInfo?.class || 'Class 9 (Miscellaneous)'}</strong>
              </div>
              <div>
                <span style={{ color: 'var(--text-light)', display: 'block', marginBottom: '2px' }}>DOT Packing Classification Group</span>
                <strong>{chemical.transportInfo?.packingGroup || 'Packing Group III'}</strong>
              </div>
            </div>
          </div>

          {/* Disposal Info */}
          <div className="card" style={{ padding: '1.5rem', backgroundColor: 'white' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 800, borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem', marginBottom: '1rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <Info size={16} style={{ color: 'var(--primary)' }} /> Safe Disposal Instructions
            </h3>
            <div style={{ fontSize: '0.875rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <span style={{ color: 'var(--text-light)', display: 'block', marginBottom: '2px', fontWeight: 600 }}>Waste Treatment Manifest Actions</span>
                <p style={{ lineHeight: 1.4, color: 'var(--text-main)', margin: 0 }}>
                  {chemical.disposalInstructions}
                </p>
              </div>
              <div>
                <span style={{ color: 'var(--text-light)', display: 'block', marginBottom: '2px', fontWeight: 600 }}>EPA Hazardous Code Standards</span>
                <strong style={{ fontFamily: 'monospace', color: 'var(--danger)', fontSize: '0.9375rem' }}>
                  {chemical.disposalInstructions.includes('RCRA Code') 
                    ? chemical.disposalInstructions.split('RCRA Code:')[1].trim()
                    : 'D001 / D002 (Flammable/Corrosive)'}
                </strong>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* ================= TAB 5 CONTENT: COMPLIANCE, CHANGE HISTORY & NOTES ================= */}
      {activeSubTab === 'history' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 2fr', gap: '1.25rem' }}>
          
          {/* History Timelines */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            
            {/* Approvals history */}
            <div className="card" style={{ padding: '1.5rem', backgroundColor: 'white' }}>
              <h3 style={{ fontSize: '0.9375rem', fontWeight: 800, borderBottom: '1px solid var(--border)', paddingBottom: '0.375rem', marginBottom: '1rem', display: 'flex', gap: '0.375rem', alignItems: 'center' }}>
                <CheckCircle size={15} style={{ color: 'var(--success)' }} /> Board Approval Sign-Offs
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {chemical.approvalHistory && chemical.approvalHistory.length > 0 ? (
                  chemical.approvalHistory.map((hist, i) => (
                    <div key={i} style={{ borderLeft: '2px solid var(--success-border)', paddingLeft: '8px', position: 'relative' }}>
                      <span style={{ fontSize: '0.6875rem', color: 'var(--text-light)', display: 'block' }}>{hist.date}</span>
                      <strong style={{ fontSize: '0.8125rem', color: 'var(--text-main)' }}>{hist.action}</strong>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>By Safety Inspector: {hist.user}</span>
                    </div>
                  ))
                ) : (
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-light)', fontStyle: 'italic' }}>No audit record mapped. Standard import verification.</span>
                )}
              </div>
            </div>

            {/* Version timeline */}
            <div className="card" style={{ padding: '1.5rem', backgroundColor: 'white' }}>
              <h3 style={{ fontSize: '0.9375rem', fontWeight: 800, borderBottom: '1px solid var(--border)', paddingBottom: '0.375rem', marginBottom: '1rem', display: 'flex', gap: '0.375rem', alignItems: 'center' }}>
                <Clock size={15} style={{ color: 'var(--primary)' }} /> SDS Version Controls
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {chemical.versionHistory && chemical.versionHistory.length > 0 ? (
                  chemical.versionHistory.map((ver, i) => (
                    <div key={i} style={{ borderLeft: '2px solid var(--primary-border)', paddingLeft: '8px' }}>
                      <div style={{ display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between', fontSize: '0.75rem' }}>
                        <strong style={{ fontFamily: 'monospace' }}>{ver.version}</strong>
                        <span style={{ fontSize: '0.6875rem', color: 'var(--text-light)' }}>{ver.date}</span>
                      </div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-main)', display: 'block' }}>{ver.changes}</span>
                      <span style={{ fontSize: '0.6875rem', color: 'var(--text-light)', display: 'block' }}>Author: {ver.author}</span>
                    </div>
                  ))
                ) : (
                  <div style={{ borderLeft: '2px solid var(--primary-border)', paddingLeft: '8px' }}>
                    <div style={{ display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between', fontSize: '0.75rem' }}>
                      <strong style={{ fontFamily: 'monospace' }}>Ver {chemical.version}</strong>
                      <span style={{ fontSize: '0.6875rem', color: 'var(--text-light)' }}>{chemical.revisionDate}</span>
                    </div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-main)', display: 'block' }}>Document Scanned Upload</span>
                    <span style={{ fontSize: '0.6875rem', color: 'var(--text-light)', display: 'block' }}>Author: Safety Board Admin</span>
                  </div>
                )}
              </div>
            </div>

          </div>

          {/* Comments panel */}
          <div className="card" style={{ padding: '1.5rem', backgroundColor: 'white', display: 'flex', flexDirection: 'column' }}>
            <h3 style={{ fontSize: '0.9375rem', fontWeight: 800, borderBottom: '1px solid var(--border)', paddingBottom: '0.375rem', marginBottom: '1rem', display: 'flex', gap: '0.375rem', alignItems: 'center' }}>
              <MessageSquare size={15} /> Reviewer Comments & Audit Notes
            </h3>

            {/* Comments Thread */}
            <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1rem', maxHeight: '250px' }}>
              {chemical.comments && chemical.comments.length > 0 ? (
                chemical.comments.map(c => (
                  <div key={c.id} style={{ padding: '0.75rem', backgroundColor: 'var(--bg-card)', borderRadius: '6px', border: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '4px' }}>
                      <strong style={{ color: 'var(--primary)' }}>{c.user}</strong>
                      <span style={{ color: 'var(--text-light)' }}>{c.date}</span>
                    </div>
                    <p style={{ fontSize: '0.8125rem', color: 'var(--text-main)', margin: 0, lineHeight: 1.3 }}>{c.text}</p>
                  </div>
                ))
              ) : (
                <div style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--text-light)', fontSize: '0.8125rem', fontStyle: 'italic' }}>
                  No administrative annotations logged yet.
                </div>
              )}
            </div>

            {/* Add Comment input */}
            <form onSubmit={handleSendComment} style={{ display: 'flex', gap: '0.5rem', borderTop: '1px solid var(--border)', paddingTop: '0.75rem' }}>
              <input 
                type="text" 
                className="form-control" 
                style={{ fontSize: '0.8125rem', height: '36px' }} 
                placeholder="Log a reviewer audit note..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
              />
              <button type="submit" className="btn btn-primary" style={{ padding: '0 1rem' }}>
                <Send size={14} />
              </button>
            </form>
          </div>

        </div>
      )}

    </div>
  );
}
