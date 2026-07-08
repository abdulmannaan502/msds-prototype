import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { Printer, Shield, Eye, Settings, RefreshCw, Layers, Download, Phone, AlertTriangle } from 'lucide-react';

// GHS SVG Diamond Components
const GhsDiamond = ({ children }) => (
  <div style={{
    width: '45px',
    height: '45px',
    border: '2px solid #ef4444',
    transform: 'rotate(45deg)',
    backgroundColor: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
  }}>
    <div style={{ transform: 'rotate(-45deg)', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%' }}>
      {children}
    </div>
  </div>
);

const FlameSvg = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="black">
    <path d="M17.5 11.2c-.3-.4-.7-.8-1.2-1.1-.9-.6-1.5-1.5-1.8-2.6-.3-1.1-.1-2.2.4-3.2-2.1.8-3.4 2.8-3.5 5-.1.6.1 1.2.4 1.8.3.5.7.9.7 1.6 0 .8-.5 1.5-1.2 1.7-.7.2-1.5-.1-1.8-.8-.5-.9-.3-2.1.3-3 .2-.3.4-.6.3-.9 0-.3-.3-.6-.6-.7s-.7.1-.9.4c-.9 1.1-1.3 2.5-1.1 3.9.2 1.5 1 2.8 2.2 3.6 1.2.8 2.7 1 4.1.7 2.2-.5 3.8-2.5 3.8-4.8.1-.5-.1-.9-.4-1.3z" />
  </svg>
);

const CorrosiveSvg = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="black" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 18h20" />
    <path d="M4 18v-3l4-2 3 2 5-3 4 2v4" />
    <line x1="6" y1="4" x2="8" y2="12" />
    <line x1="18" y1="4" x2="16" y2="12" />
    <circle cx="12" cy="11" r="1.5" fill="black" />
  </svg>
);

const ToxicSvg = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="black" strokeWidth="2">
    {/* Skull shape */}
    <circle cx="12" cy="11" r="5" fill="black" />
    <rect x="10" y="14" width="4" height="3" rx="1" fill="black" />
    {/* Crossed bones */}
    <path d="M4 4l16 16" strokeWidth="2.5" />
    <path d="M20 4L4 20" strokeWidth="2.5" />
  </svg>
);

const HealthSvg = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="black">
    <path d="M12 2C9 5 8 7 8 10C8 13.5 9 15 12 17.5C15 15 16 13.5 16 10C16 7 15 5 12 2z" />
    <path d="M12 8l1.5 3h3.5l-2.5 2 1 3.5-3.5-2-3.5 2 1-3.5-2.5-2h3.5z" fill="white" />
  </svg>
);

const ExclamationSvg = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="black" strokeWidth="3.5" strokeLinecap="round">
    <line x1="12" y1="5" x2="12" y2="13" />
    <circle cx="12" cy="18" r="1" fill="black" stroke="black" />
  </svg>
);

export default function LabelGenerator({ selectedChemicalForLabel }) {
  const { msdsList, triggerNotification } = useApp();

  // Configurations State
  const [selectedChemId, setSelectedChemId] = useState('');
  const [chemicalName, setChemicalName] = useState('');
  const [casNumber, setCasNumber] = useState('');
  const [signalWord, setSignalWord] = useState('DANGER');
  const [customText, setCustomText] = useState('Authorized personnel access only.');
  
  // Custom emergency info and storage instructions
  const [emergencyContact, setEmergencyContact] = useState('CHEMTREC Emergency Hotline: 1-800-424-9300');
  const [storageInstructions, setStorageInstructions] = useState('');
  
  // Label size
  const [labelSize, setLabelSize] = useState('standard'); // 'standard' (4x6), 'drum' (8.5x11), 'vial' (2x3)

  // NFPA ratings
  const [health, setHealth] = useState(0);
  const [flammability, setFlammability] = useState(0);
  const [instability, setInstability] = useState(0);
  const [special, setSpecial] = useState('');

  // Pictograms selection
  const [pictograms, setPictograms] = useState([]);

  // GHS Pictogram choices
  const availablePictograms = [
    { key: 'flame', label: 'Flammable', comp: <FlameSvg /> },
    { key: 'corrosive', label: 'Corrosive', comp: <CorrosiveSvg /> },
    { key: 'toxic', label: 'Acute Toxicity', comp: <ToxicSvg /> },
    { key: 'health', label: 'Health Hazard', comp: <HealthSvg /> },
    { key: 'exclamation', label: 'Irritant', comp: <ExclamationSvg /> }
  ];

  // Auto populate on dropdown change or when prop changes
  const populateChemical = (chem) => {
    if (!chem) return;
    setChemicalName(chem.chemicalName);
    setCasNumber(chem.casNumber);
    setHealth(chem.nfpaRating.health);
    setFlammability(chem.nfpaRating.flammability);
    setInstability(chem.nfpaRating.instability);
    setSpecial(chem.nfpaRating.special || '');
    setPictograms(chem.ghsPictograms);
    
    // Choose signal word based on hazard levels
    if (chem.nfpaRating.health >= 3 || chem.nfpaRating.flammability >= 3 || chem.ghsPictograms.includes('toxic')) {
      setSignalWord('DANGER');
    } else {
      setSignalWord('WARNING');
    }

    setCustomText(chem.precautions || 'Keep container tightly closed. Avoid contact with eyes, skin, and clothing.');
    setStorageInstructions(chem.storageInstructions || 'Store in standard cool dry flammables cabinet.');
  };

  useEffect(() => {
    if (selectedChemicalForLabel) {
      setSelectedChemId(selectedChemicalForLabel.id);
      populateChemical(selectedChemicalForLabel);
    } else if (msdsList.length > 0) {
      setSelectedChemId(msdsList[0].id);
      populateChemical(msdsList[0]);
    }
  }, [selectedChemicalForLabel, msdsList]);

  const handleSelectChange = (e) => {
    const id = e.target.value;
    setSelectedChemId(id);
    const chem = msdsList.find(m => m.id === id);
    populateChemical(chem);
  };

  const handlePictoToggle = (key) => {
    setPictograms(prev => 
      prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]
    );
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPdf = () => {
    triggerNotification('PDF Export Started', `Generating printable PDF container label for ${chemicalName} (Size: ${labelSize})...`, 'Info');
    const labelData = `GHS CONTAINER LABEL\n\nChemical: ${chemicalName}\nCAS: ${casNumber}\nSignal Word: ${signalWord}\nSize Spec: ${labelSize}\nPrecautions: ${customText}\nStorage: ${storageInstructions}\nHotline: ${emergencyContact}`;
    const txtUrl = `data:text/plain;charset=utf-8,${encodeURIComponent(labelData)}`;
    const anchor = document.createElement('a');
    anchor.setAttribute('href', txtUrl);
    anchor.setAttribute('download', `Label_${chemicalName.replace(/\s+/g, '_')}_${labelSize}.txt`);
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  };

  // Size styling maps
  const sizeStyles = {
    standard: {
      width: '420px',
      height: '370px',
      padding: '1rem',
      fontSize: '0.8125rem'
    },
    drum: {
      width: '540px',
      height: '470px',
      padding: '1.5rem',
      fontSize: '0.9375rem'
    },
    vial: {
      width: '280px',
      height: '220px',
      padding: '0.5rem',
      fontSize: '0.6875rem'
    }
  };

  const currentStyle = sizeStyles[labelSize];

  return (
    <div className="label-generator-page animate-fade-in" style={{ padding: '1.5rem', backgroundColor: '#f8fafc', minHeight: 'calc(100vh - var(--header-height))' }}>
      
      {/* Inject print stylesheet overrides dynamically */}
      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          body * {
            visibility: hidden !important;
          }
          #printable-sds-label, #printable-sds-label * {
            visibility: visible !important;
          }
          #printable-sds-label {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: ${labelSize === 'drum' ? '7.5in' : labelSize === 'standard' ? '5.5in' : '3in'} !important;
            height: ${labelSize === 'drum' ? '9.5in' : labelSize === 'standard' ? '3.8in' : '2in'} !important;
            border: 4px solid #000 !important;
            box-shadow: none !important;
            margin: 0 !important;
            padding: ${labelSize === 'drum' ? '2rem' : '1rem'} !important;
          }
        }
      `}} />

      {/* Page Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-main)' }}>GHS Safety Label Generator</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
            Generate, customize GHS Warning Labels, barcodes, and trigger spools for chemical containers.
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
        
        {/* LEFT COLUMN: DESIGN CONTROLS CARD */}
        <div className="card" style={{ flex: 1, minWidth: '350px', marginBottom: 0, backgroundColor: 'white' }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 800, borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Settings size={18} style={{ color: 'var(--primary)' }} />
            <span>Label Configurations</span>
          </h3>

          {/* Select Chemical Registry */}
          <div className="form-group">
            <label className="form-label">Autofill from chemical registry</label>
            <select className="form-control" value={selectedChemId} onChange={handleSelectChange}>
              {msdsList.map(m => (
                <option key={m.id} value={m.id}>{m.chemicalName} (CAS {m.casNumber})</option>
              ))}
            </select>
          </div>

          <div className="form-control-row">
            <div className="form-group" style={{ flex: 1.5 }}>
              <label className="form-label">Chemical Name</label>
              <input type="text" className="form-control" value={chemicalName} onChange={(e) => setChemicalName(e.target.value)} />
            </div>
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label">CAS Number</label>
              <input type="text" className="form-control" value={casNumber} onChange={(e) => setCasNumber(e.target.value)} />
            </div>
          </div>

          <div className="form-control-row">
            <div className="form-group" style={{ flex: 1.2 }}>
              <label className="form-label">Caution Signal Word</label>
              <select className="form-control" value={signalWord} onChange={(e) => setSignalWord(e.target.value)}>
                <option value="DANGER">DANGER</option>
                <option value="WARNING">WARNING</option>
                <option value="NOTICE">NOTICE</option>
                <option value="CAUTION">CAUTION</option>
              </select>
            </div>
            <div className="form-group" style={{ flex: 1.5 }}>
              <label className="form-label">Label Size Dimension</label>
              <select className="form-control" value={labelSize} onChange={(e) => setLabelSize(e.target.value)}>
                <option value="standard">Standard Shipping Container (4" x 6")</option>
                <option value="drum">Heavy Duty Chemical Drum (8.5" x 11")</option>
                <option value="vial">Microscope Vial / Test Tube (2" x 3")</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Precautionary Safety Statements</label>
            <textarea
              className="form-control"
              rows="2"
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Storage Instructions</label>
            <textarea
              className="form-control"
              rows="2"
              value={storageInstructions}
              onChange={(e) => setStorageInstructions(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Emergency Safety Contact Hotline</label>
            <input type="text" className="form-control" value={emergencyContact} onChange={(e) => setEmergencyContact(e.target.value)} />
          </div>

          {/* NFPA Ratings */}
          <span className="form-label" style={{ display: 'block', marginBottom: '6px' }}>NFPA Ratings</span>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.5rem', marginBottom: '1.25rem' }}>
            <div className="form-group">
              <label className="form-label" style={{ color: '#2563eb', fontSize: '0.7rem' }}>Health</label>
              <select className="form-control" style={{ padding: '2px' }} value={health} onChange={(e) => setHealth(parseInt(e.target.value))}>
                {[0,1,2,3,4].map(n => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label" style={{ color: '#ef4444', fontSize: '0.7rem' }}>Fire</label>
              <select className="form-control" style={{ padding: '2px' }} value={flammability} onChange={(e) => setFlammability(parseInt(e.target.value))}>
                {[0,1,2,3,4].map(n => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label" style={{ color: '#f59e0b', fontSize: '0.7rem' }}>Instab</label>
              <select className="form-control" style={{ padding: '2px' }} value={instability} onChange={(e) => setInstability(parseInt(e.target.value))}>
                {[0,1,2,3,4].map(n => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label" style={{ fontSize: '0.7rem' }}>Spec</label>
              <input type="text" className="form-control" style={{ padding: '4px' }} maxLength="3" placeholder="W / OX" value={special} onChange={(e) => setSpecial(e.target.value.toUpperCase())} />
            </div>
          </div>

          {/* GHS Toggle selections */}
          <div className="form-group">
            <label className="form-label">Toggle GHS Warnings</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {availablePictograms.map(pic => {
                const isActive = pictograms.includes(pic.key);
                return (
                  <button
                    key={pic.key}
                    type="button"
                    className="btn"
                    style={{
                      flex: '1 0 100px',
                      fontSize: '0.75rem',
                      padding: '0.375rem 0.5rem',
                      backgroundColor: isActive ? 'var(--danger-light)' : 'white',
                      borderColor: isActive ? 'var(--danger-border)' : 'var(--border)',
                      color: isActive ? 'var(--danger)' : 'var(--text-muted)'
                    }}
                    onClick={() => handlePictoToggle(pic.key)}
                  >
                    {isActive ? '✅' : '➕'} {pic.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: HIGH FIDELITY PRINT PREVIEW */}
        <div style={{ flex: 1.2, minWidth: '400px', display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'center' }}>
          
          <span className="form-label" style={{ alignSelf: 'flex-start' }}>Print Preview Canvas ({labelSize.toUpperCase()} SIZE)</span>
          
          {/* Label Container Card */}
          <div 
            id="printable-sds-label"
            className="card animate-fade-in" 
            style={{ 
              backgroundColor: 'white', 
              border: '4px solid #000', 
              borderRadius: '8px', 
              display: 'flex', 
              flexDirection: 'column', 
              justifyContent: 'space-between',
              position: 'relative',
              marginBottom: 0,
              boxShadow: 'var(--shadow-lg)',
              fontFamily: 'Inter, Arial, sans-serif',
              boxSizing: 'border-box',
              ...currentStyle
            }}
          >
            {/* Top Border black Band */}
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '8px', backgroundColor: '#000' }} />

            {/* Chemical Header details */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginTop: '4px', gap: '0.5rem' }}>
              <div>
                <h2 style={{ 
                  fontSize: labelSize === 'vial' ? '1rem' : labelSize === 'standard' ? '1.5rem' : '1.85rem', 
                  fontWeight: 800, 
                  color: '#000', 
                  letterSpacing: '-0.02em', 
                  textTransform: 'uppercase',
                  margin: 0
                }}>
                  {chemicalName || 'CHEMICAL NAME'}
                </h2>
                <div style={{ fontSize: labelSize === 'vial' ? '0.65rem' : '0.8125rem', fontWeight: 600, color: '#334155', fontFamily: 'monospace', marginTop: '2px' }}>
                  CAS: {casNumber || 'N/A'}
                </div>
              </div>

              {/* NFPA diamond displays (Hidden on Vial size to fit standard fields) */}
              {labelSize !== 'vial' && (
                <div className="nfpa-diamond" style={{ transform: labelSize === 'standard' ? 'scale(0.8)' : 'scale(1.0)', margin: '0 0 0 auto', flexShrink: 0 }}>
                  <div className="nfpa-quadrant nfpa-health"><span className="nfpa-label">H</span><span className="nfpa-text">{health}</span></div>
                  <div className="nfpa-quadrant nfpa-flammability"><span className="nfpa-label">F</span><span className="nfpa-text">{flammability}</span></div>
                  <div className="nfpa-quadrant nfpa-instability"><span className="nfpa-label">R</span><span className="nfpa-text">{instability}</span></div>
                  <div className="nfpa-quadrant nfpa-special"><span className="nfpa-label">S</span><span className="nfpa-text">{special || '—'}</span></div>
                </div>
              )}
            </div>

            {/* Signal Word Banner */}
            <div 
              style={{ 
                backgroundColor: signalWord === 'DANGER' ? '#ef4444' : '#f59e0b', 
                color: 'white', 
                fontWeight: 900, 
                fontSize: labelSize === 'vial' ? '0.75rem' : labelSize === 'standard' ? '1.1rem' : '1.3rem', 
                padding: labelSize === 'vial' ? '2px 4px' : '4px 8px', 
                borderRadius: '4px',
                textAlign: 'center',
                margin: labelSize === 'vial' ? '0.375rem 0' : '0.75rem 0',
                letterSpacing: '0.05em',
                flexShrink: 0
              }}
            >
              {signalWord}
            </div>

            {/* GHS Pictograms and hazard lines */}
            <div style={{ 
              display: 'flex', 
              gap: labelSize === 'vial' ? '0.5rem' : '1.25rem', 
              minHeight: labelSize === 'vial' ? '45px' : '70px',
              flex: 1, 
              overflow: 'hidden', 
              alignItems: 'flex-start' 
            }}>
              {/* Active Pictograms Diamond list */}
              {pictograms.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', width: labelSize === 'vial' ? '50px' : labelSize === 'standard' ? '135px' : '145px', justifyContent: 'center', flexShrink: 0 }}>
                  {pictograms.map(key => {
                    const pic = availablePictograms.find(p => p.key === key);
                    return pic && (
                      <div key={key} style={{ transform: labelSize === 'vial' ? 'scale(0.7)' : 'scale(1)', margin: labelSize === 'vial' ? '-4px' : '0' }}>
                        <GhsDiamond>
                          {pic.comp}
                        </GhsDiamond>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Text precautions details */}
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.375rem', overflow: 'hidden' }}>
                <div style={{ fontSize: labelSize === 'vial' ? '0.625rem' : '0.75rem', color: '#1e293b', lineHeight: 1.3 }}>
                  <strong style={{ color: '#000', display: labelSize === 'vial' ? 'inline' : 'block' }}>Precautions: </strong>
                  <span>{customText}</span>
                </div>
                {/* Storage Instructions display (Hidden on Vial to maintain layout ratios) */}
                {labelSize !== 'vial' && (
                  <div style={{ fontSize: '0.75rem', color: '#1e293b', lineHeight: 1.3 }}>
                    <strong style={{ color: '#000', display: 'block' }}>Storage Guidelines:</strong>
                    <span>{storageInstructions}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Hotlines Banner (Hidden on Vial size to fit standard fields) */}
            {labelSize !== 'vial' && (
              <div style={{ display: 'flex', gap: '6px', alignItems: 'center', backgroundColor: '#f1f5f9', padding: '0.5rem', borderRadius: '4px', borderLeft: '3px solid var(--primary)', margin: '0.5rem 0', flexShrink: 0 }}>
                <Phone size={14} style={{ color: 'var(--primary)', flexShrink: 0 }} />
                <span style={{ fontSize: '0.6875rem', color: 'var(--text-main)', fontWeight: 600 }}>
                  {emergencyContact}
                </span>
              </div>
            )}

            {/* Footer Barcode / QR Section */}
            <div style={{ borderTop: '2px solid #000', paddingTop: '0.5rem', display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
              <div style={{ fontSize: '0.55rem', color: '#64748b' }}>
                <div style={{ fontWeight: 'bold' }}>National Safety Board</div>
                {labelSize === 'vial' && <div>Hotline: 1-800-424-9300</div>}
                {labelSize !== 'vial' && <div>Compliance Standard GHS-LBL-2026.4</div>}
              </div>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                {/* CSS Barcode Lines (Hidden on Vial size) */}
                {labelSize !== 'vial' && (
                  <div style={{ display: 'flex', height: '22px', backgroundColor: 'white', padding: '2px', border: '1px solid #000', borderRadius: '2px', gap: '1px', justifyContent: 'center' }}>
                    {[1, 2, 1, 3, 1, 2, 4, 1, 2, 1, 3, 1, 2, 1].map((w, idx) => (
                      <div key={idx} style={{ width: `${w}px`, height: '100%', backgroundColor: 'black' }} />
                    ))}
                  </div>
                )}

                {/* SVG QR Code */}
                <svg width="28" height="28" viewBox="0 0 29 29" style={{ border: '1px solid #000', padding: '1px', backgroundColor: 'white' }}>
                  <path fill="black" d="M0,0 h7 v7 h-7 z M22,0 h7 v7 h-7 z M0,22 h7 v7 h-7 z M9,2 h2 v2 h-2 z M13,0 h3 v2 h-3 z M17,2 h3 v3 h-3 z M9,9 h3 v3 h-3 z M15,9 h3 v3 h-3 z M2,9 h3 v2 h-3 z M22,9 h2 v2 h-2 z M9,16 h2 v2 h-2 z M13,16 h4 v3 h-4 z M20,16 h2 v4 h-2 z M25,16 h3 v2 h-3 z M22,25 h4 v3 h-4 z M13,24 h3 v3 h-3 z" />
                </svg>
              </div>
            </div>
          </div>

          {/* Action Row */}
          <div style={{ display: 'flex', gap: '0.75rem', width: '100%', maxWidth: '540px' }}>
            <button className="btn btn-secondary" style={{ flex: 1 }} onClick={handleDownloadPdf}>
              <Download size={16} /> Download Label
            </button>
            <button className="btn btn-primary" style={{ flex: 1.5 }} onClick={handlePrint}>
              <Printer size={16} /> Print Container Label
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
