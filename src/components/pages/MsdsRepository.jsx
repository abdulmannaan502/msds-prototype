import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  Search, 
  Plus, 
  Eye, 
  Download, 
  Printer, 
  FileSpreadsheet, 
  Trash2, 
  CheckCircle, 
  Upload, 
  X, 
  FileText, 
  Check, 
  ArrowRight,
  RefreshCw,
  FolderOpen,
  ArrowUp,
  ArrowDown,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

export default function MsdsRepository({ setActiveTab, setSelectedChemicalForLabel, setActiveMsdsId }) {
  const { 
    msdsList, 
    addMsds, 
    deleteMultipleMsds, 
    approveMultipleMsds, 
    bulkImportMsds, 
    uploadHistory,
    addUploadHistory,
    submitRequestForApproval,
    triggerNotification,
    users
  } = useApp();
  
  // Grid Selection state
  const [selectedIds, setSelectedIds] = useState([]);
  
  // Drawer & Upload Modal states
  const [selectedMsds, setSelectedMsds] = useState(null);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [uploadStep, setUploadStep] = useState(1); // 1 = Dropzone & OCR, 2 = Metadata Form

  // Drag and Drop simulation states
  const [droppedFiles, setDroppedFiles] = useState([]);
  const [activeFileIndex, setActiveFileIndex] = useState(null);
  const [ocrLog, setOcrLog] = useState([]);
  const [ocrProgress, setOcrProgress] = useState({}); // fileIndex -> progress percentage

  // Sorting State
  const [sortField, setSortField] = useState('chemicalName');
  const [sortDirection, setSortDirection] = useState('asc'); // 'asc' or 'desc'

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 5;

  // Form Validation State
  const [formData, setFormData] = useState({
    chemicalName: '',
    casNumber: '',
    unNumber: '',
    formula: '',
    manufacturer: 'Sigma-Aldrich Chemical Corp',
    revisionNumber: 'Rev 1.0',
    version: '1.0',
    expiryDate: '',
    departmentName: 'Organic Chemistry Research',
    riskLevel: 'Medium',
    storageLocation: 'Chemical Storage Flammable Room A',
    storageClass: 'Flammable Liquid',
    hazardCategory: 'Category 2',
    reviewer: 'Rohan Deshmukh',
    approver: 'Arjun Mehta',
    description: '',
    precautions: '',
    firstAid: '',
    storageInstructions: '',
    health: 0,
    flammability: 0,
    instability: 0,
    special: '',
    pictograms: []
  });
  const [formErrors, setFormErrors] = useState({});

  // ================= 6 FILTER STATES =================
  const [filterName, setFilterName] = useState('');
  const [filterDept, setFilterDept] = useState('All');
  const [filterHazard, setFilterHazard] = useState('All');
  const [filterManufacturer, setFilterManufacturer] = useState('All');
  const [filterExpiry, setFilterExpiry] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');

  // Constants
  const departmentsList = [
    'Organic Chemistry Research',
    'Materials Characterization Lab',
    'Pathology & Histology Studies',
    'Environmental Analytics Center'
  ];

  const manufacturersList = [
    'Sigma-Aldrich Chemical Corp',
    'Fisher Scientific LLC',
    'Merck Group Ltd',
    'Alfa Aesar Corp',
    'Pharmco-Aaper Inc'
  ];

  const availablePictograms = [
    { key: 'flame', label: 'Flammable' },
    { key: 'corrosive', label: 'Corrosive' },
    { key: 'toxic', label: 'Acute Toxicity' },
    { key: 'health', label: 'Health Hazard' },
    { key: 'exclamation', label: 'Irritant' }
  ];

  const storageClasses = [
    'Flammable Liquid',
    'Corrosive Acidic Liquid',
    'Corrosive Solid',
    'Oxidizing Chemical',
    'Toxic Reagent',
    'Organic Peroxide Formers'
  ];

  const hazardCategories = [
    'Category 1 (Extreme)',
    'Category 2 (High)',
    'Category 3 (Moderate)',
    'Category 4 (Low)'
  ];

  // ================= FILTERING & SORTING LOGIC =================
  const currentDate = new Date('2026-07-07');
  const date90DaysAhead = new Date('2026-10-05');

  const filteredAndSortedMsds = useMemo(() => {
    // 1. Filter
    const filtered = msdsList.filter(item => {
      const matchesName = 
        item.chemicalName.toLowerCase().includes(filterName.toLowerCase()) ||
        item.casNumber.includes(filterName) ||
        (item.unNumber && item.unNumber.includes(filterName));

      const matchesDept = filterDept === 'All' || item.departmentName === filterDept;
      const matchesHazard = filterHazard === 'All' || (item.ghsPictograms && item.ghsPictograms.includes(filterHazard));
      const matchesManuf = filterManufacturer === 'All' || item.manufacturer === filterManufacturer;

      let matchesExpiry = true;
      if (item.expiryDate) {
        const expDate = new Date(item.expiryDate);
        if (filterExpiry === 'Expired') {
          matchesExpiry = expDate < currentDate;
        } else if (filterExpiry === 'Expiring90') {
          matchesExpiry = expDate >= currentDate && expDate <= date90DaysAhead;
        } else if (filterExpiry === 'Active') {
          matchesExpiry = expDate >= currentDate;
        }
      }

      const matchesStatus = filterStatus === 'All' || item.status === filterStatus;

      return matchesName && matchesDept && matchesHazard && matchesManuf && matchesExpiry && matchesStatus;
    });

    // 2. Sort
    filtered.sort((a, b) => {
      let aVal = a[sortField] || '';
      let bVal = b[sortField] || '';

      if (sortField === 'expiryDate' || sortField === 'revisionDate') {
        aVal = new Date(aVal);
        bVal = new Date(bVal);
      } else {
        aVal = aVal.toString().toLowerCase();
        bVal = bVal.toString().toLowerCase();
      }

      if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    return filtered;
  }, [msdsList, filterName, filterDept, filterHazard, filterManufacturer, filterExpiry, filterStatus, sortField, sortDirection]);

  // Pagination bounds
  const totalPages = Math.ceil(filteredAndSortedMsds.length / rowsPerPage) || 1;
  const paginatedMsds = useMemo(() => {
    const start = (currentPage - 1) * rowsPerPage;
    return filteredAndSortedMsds.slice(start, start + rowsPerPage);
  }, [filteredAndSortedMsds, currentPage]);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
    setCurrentPage(1);
  };

  // ================= CHECKBOX HANDLERS =================
  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedIds(filteredAndSortedMsds.map(item => item.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectRow = (e, id) => {
    e.stopPropagation();
    if (e.target.checked) {
      setSelectedIds(prev => [...prev, id]);
    } else {
      setSelectedIds(prev => prev.filter(item => item !== id));
    }
  };

  // ================= OCR SCANNER SIMULATION =================
  const handleOpenUpload = () => {
    setFormData({
      chemicalName: '',
      casNumber: '',
      unNumber: '',
      formula: '',
      manufacturer: manufacturersList[0],
      revisionNumber: 'Rev 1.0',
      version: '1.0',
      expiryDate: '',
      departmentName: departmentsList[0],
      riskLevel: 'Medium',
      storageLocation: 'Chemical Storage Flammable Room A',
      storageClass: 'Flammable Liquid',
      hazardCategory: 'Category 2 (High)',
      reviewer: 'Rohan Deshmukh',
      approver: 'Arjun Mehta',
      description: '',
      precautions: '',
      firstAid: '',
      storageInstructions: '',
      health: 0,
      flammability: 0,
      instability: 0,
      special: '',
      pictograms: []
    });
    setFormErrors({});
    setDroppedFiles([]);
    setOcrProgress({});
    setOcrLog([]);
    setUploadStep(1);
    setIsUploadOpen(true);
  };

  const handleSimulateDrop = (fileName, sizeStr) => {
    const newFile = {
      name: fileName,
      size: sizeStr,
      ocrStatus: 'Pending',
      progress: 0,
      version: 'N/A',
      revDate: 'N/A'
    };
    setDroppedFiles(prev => [...prev, newFile]);
  };

  const startOcrScan = (fileIndex) => {
    setActiveFileIndex(fileIndex);
    setOcrLog(['Initializing document scanner connection...']);
    
    let progress = 0;
    const interval = setInterval(() => {
      progress += 20;
      setOcrProgress(prev => ({ ...prev, [fileIndex]: progress }));

      if (progress === 20) {
        setOcrLog(prev => [...prev, 'Reading PDF characters matrices...']);
      } else if (progress === 40) {
        setOcrLog(prev => [...prev, 'Section 1: GHS identification scanned.']);
      } else if (progress === 60) {
        setOcrLog(prev => [...prev, 'Section 2: NFPA Ratings and CAS numbers isolated.']);
      } else if (progress === 80) {
        const file = droppedFiles[fileIndex];
        const isToluene = file.name.toLowerCase().includes('toluene');
        const isMethanol = file.name.toLowerCase().includes('methanol');
        
        const detectedVer = isToluene ? 'Ver 2.0' : isMethanol ? 'Ver 3.1' : 'Ver 1.0';
        const detectedRev = isToluene ? '2026-06-20' : isMethanol ? '2026-06-25' : '2026-07-02';

        setOcrLog(prev => [
          ...prev,
          `Version Detected: ${detectedVer}`,
          `Revision Date Detected: ${detectedRev}`
        ]);
        
        setDroppedFiles(prev => prev.map((f, i) => i === fileIndex ? { ...f, version: detectedVer, revDate: detectedRev } : f));
      } else if (progress >= 100) {
        clearInterval(interval);
        setOcrLog(prev => [...prev, 'OCR Metadata Extraction Completed successfully.']);
        setDroppedFiles(prev => prev.map((f, i) => i === fileIndex ? { ...f, ocrStatus: 'Completed' } : f));
      }
    }, 300);
  };

  const handleProceedToForm = (fileIndex) => {
    const file = droppedFiles[fileIndex];
    const isToluene = file.name.toLowerCase().includes('toluene');
    const isMethanol = file.name.toLowerCase().includes('methanol');

    if (isToluene) {
      setFormData({
        chemicalName: 'Toluene Reagent',
        casNumber: '108-88-3',
        unNumber: 'UN 1294',
        formula: 'C7H8',
        manufacturer: 'Alfa Aesar Corp',
        revisionNumber: 'Rev 1.0',
        version: '1.0',
        expiryDate: '2029-06-20',
        departmentName: 'Organic Chemistry Research',
        riskLevel: 'Medium',
        storageLocation: 'Chemical Storage Flammable Room A',
        storageClass: 'Flammable Liquid',
        hazardCategory: 'Category 2 (High)',
        reviewer: 'Rohan Deshmukh',
        approver: 'Arjun Mehta',
        description: 'Toluene Reagent clear solvent liquid.',
        precautions: 'Avoid fire sparks. Keep tightly closed.',
        firstAid: 'Flush eyes immediately with copius water.',
        storageInstructions: 'Flammable hazard cabinet.',
        health: 2,
        flammability: 3,
        instability: 0,
        special: '',
        pictograms: ['flame', 'health']
      });
    } else if (isMethanol) {
      setFormData({
        chemicalName: 'Methanol Lab Grade',
        casNumber: '67-56-1',
        unNumber: 'UN 1230',
        formula: 'CH4O',
        manufacturer: 'Fisher Scientific LLC',
        revisionNumber: 'Rev 1.2',
        version: '1.0',
        expiryDate: '2026-08-01',
        departmentName: 'Environmental Analytics Center',
        riskLevel: 'High',
        storageLocation: 'Toxin Storage Safe D',
        storageClass: 'Toxic Reagent',
        hazardCategory: 'Category 3 (Moderate)',
        reviewer: 'Rohan Deshmukh',
        approver: 'Arjun Mehta',
        description: 'Highly toxic flammable methanol alcohol reagent.',
        precautions: 'Use respirator protection. Prevent ingestion.',
        firstAid: 'Induce vomiting if conscious, wash skin thoroughly.',
        storageInstructions: 'Locked toxics safe room.',
        health: 3,
        flammability: 3,
        instability: 0,
        special: '',
        pictograms: ['flame', 'toxic']
      });
    } else {
      setFormData({
        chemicalName: 'Isopropyl Alcohol Spec',
        casNumber: '67-63-0',
        unNumber: 'UN 1219',
        formula: 'C3H8O',
        manufacturer: 'Sigma-Aldrich Chemical Corp',
        revisionNumber: 'Rev 1.0',
        version: '1.0',
        expiryDate: '2029-07-02',
        departmentName: 'Organic Chemistry Research',
        riskLevel: 'Medium',
        storageLocation: 'Chemical Storage Flammable Room A',
        storageClass: 'Flammable Liquid',
        hazardCategory: 'Category 2 (High)',
        reviewer: 'Rohan Deshmukh',
        approver: 'Arjun Mehta',
        description: 'Clear rubbing alcohol solution.',
        precautions: 'Eliminate ignition paths. Irritating vapor.',
        firstAid: 'Move target to fresh air.',
        storageInstructions: 'Store in cool flammables shelf.',
        health: 1,
        flammability: 3,
        instability: 0,
        special: '',
        pictograms: ['flame', 'exclamation']
      });
    }
    setUploadStep(2);
  };

  // ================= SAVE ACTIONS & FORM VALIDATION =================
  const validateForm = () => {
    const errors = {};
    if (!formData.chemicalName.trim()) {
      errors.chemicalName = 'Chemical Name is required';
    }
    if (!formData.casNumber.trim()) {
      errors.casNumber = 'CAS Number is required';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSaveDraft = () => {
    if (!validateForm()) return;
    
    addMsds({
      ...formData,
      status: 'Draft',
      hazardClassification: [formData.storageClass, formData.hazardCategory]
    });

    const file = droppedFiles[activeFileIndex] || { name: 'manual_entry.pdf', size: '150 KB', version: '1.0' };
    addUploadHistory({
      fileName: file.name,
      fileSize: file.size,
      ocrStatus: 'Completed',
      versionDetected: file.version || 'Ver 1.0',
      status: 'Draft'
    });

    setIsUploadOpen(false);
    triggerNotification('Draft Saved', `Draft sheet for ${formData.chemicalName} stored in repository.`, 'Info');
  };

  const handleSubmitForApproval = () => {
    if (!validateForm()) return;

    submitRequestForApproval({
      ...formData,
      hazardClassification: [formData.storageClass, formData.hazardCategory]
    });

    const file = droppedFiles[activeFileIndex] || { name: 'manual_entry.pdf', size: '150 KB', version: '1.0' };
    addUploadHistory({
      fileName: file.name,
      fileSize: file.size,
      ocrStatus: 'Completed',
      versionDetected: file.version || 'Ver 1.0',
      status: 'Pending Approval'
    });

    setIsUploadOpen(false);
  };

  // Bulk actions
  const handleDownload = () => {
    if (selectedIds.length === 0) return;
    triggerNotification('Download Executed', `Compiled PDF bundles for ${selectedIds.length} MSDS documents exported.`, 'Info');
  };

  const handlePrint = () => {
    if (selectedIds.length === 0) return;
    triggerNotification('Print Spooler Initiated', `Sent ${selectedIds.length} MSDS specification sheets to safety printers queue.`, 'Info');
  };

  const handleExport = () => {
    if (selectedIds.length === 0) return;
    const exportRows = msdsList.filter(m => selectedIds.includes(m.id));
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(exportRows, null, 2))}`;
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', jsonString);
    downloadAnchor.setAttribute('download', `SDS_Export_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleBulkImport = () => {
    const importData = [
      {
        chemicalName: 'Nitric Acid, 70%',
        casNumber: '7697-37-2',
        unNumber: 'UN 2031',
        revisionNumber: 'Rev 2.0',
        version: '1.2',
        manufacturer: 'Fisher Scientific LLC',
        revisionDate: '2026-04-10',
        expiryDate: '2029-04-10',
        departmentName: 'Organic Chemistry Research',
        status: 'Approved',
        riskLevel: 'Extreme',
        storageLocation: 'Chemical Storage Acid Locker B',
        formula: 'HNO3',
        hazardClassification: ['Oxidizing Liquid (Cat 3)', 'Skin Corrosion (Cat 1A)'],
        description: 'Strong corrosive mineral acid. Oxidizer.',
        precautions: 'Separate from flammable agents.',
        firstAid: 'Flush skin with water immediately.',
        storageInstructions: 'Keep in glass acid-safe cabinets.',
        nfpaRating: { health: 4, flammability: 0, instability: 1, special: 'OX' },
        ghsPictograms: ['corrosive']
      }
    ];
    bulkImportMsds(importData);
    triggerNotification('Bulk Import Success', ' Nitric Acid record imported successfully.', 'Success');
  };

  const handleBulkDelete = () => {
    if (selectedIds.length === 0) return;
    if (window.confirm(`Are you sure you want to permanently delete the ${selectedIds.length} selected chemical sheets?`)) {
      deleteMultipleMsds(selectedIds);
      setSelectedIds([]);
    }
  };

  const handleBulkApprove = () => {
    if (selectedIds.length === 0) return;
    approveMultipleMsds(selectedIds);
    setSelectedIds([]);
  };

  return (
    <div className="msds-page animate-fade-in" style={{ padding: '1.25rem', backgroundColor: '#f8fafc', minHeight: 'calc(100vh - var(--header-height))', display: 'flex', flexDirection: 'column' }}>
      
      {/* Title */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-main)' }}>Enterprise MSDS Registry</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
            Centralized document datagrid mapping molecular profiles, revision histories, and verification statuses.
          </p>
        </div>
      </div>

      {/* ================= DATAGRID ACTION OPERATION BUTTONS ================= */}
      <div className="card" style={{ padding: '0.75rem 1rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center', backgroundColor: 'white', marginBottom: '1rem', flexShrink: 0 }}>
        <button className="btn btn-primary btn-sm" onClick={handleOpenUpload}>
          <Plus size={14} /> Upload Sheet
        </button>
        <button className="btn btn-secondary btn-sm" onClick={handleBulkImport}>
          <Upload size={14} /> Bulk Import
        </button>
        
        <div style={{ width: '1px', height: '20px', backgroundColor: 'var(--border)', margin: '0 4px' }} />

        <button className="btn btn-secondary btn-sm" onClick={handleDownload} disabled={selectedIds.length === 0}>
          <Download size={14} /> Download PDF ({selectedIds.length})
        </button>
        <button className="btn btn-secondary btn-sm" onClick={handlePrint} disabled={selectedIds.length === 0}>
          <Printer size={14} /> Print Sheets ({selectedIds.length})
        </button>
        <button className="btn btn-secondary btn-sm" onClick={handleExport} disabled={selectedIds.length === 0}>
          <FileSpreadsheet size={14} /> Export JSON ({selectedIds.length})
        </button>

        <div style={{ width: '1px', height: '20px', backgroundColor: 'var(--border)', margin: '0 4px' }} />

        <button className="btn btn-danger btn-sm" onClick={handleBulkDelete} disabled={selectedIds.length === 0}>
          <Trash2 size={14} /> Bulk Delete ({selectedIds.length})
        </button>
        <button 
          className="btn btn-secondary btn-sm" 
          style={{ borderColor: 'var(--success-border)', color: 'var(--success)' }}
          onClick={handleBulkApprove} 
          disabled={selectedIds.length === 0}
        >
          <CheckCircle size={14} /> Bulk Approve ({selectedIds.length})
        </button>
      </div>

      {/* ================= 6 SEARCH FILTERS PANEL ================= */}
      <div className="card" style={{ padding: '1rem', display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '0.75rem', marginBottom: '1rem', backgroundColor: 'white', flexShrink: 0 }}>
        <div>
          <label className="form-label" style={{ fontSize: '0.75rem' }}>Name / CAS / UN</label>
          <div style={{ position: 'relative' }}>
            <Search size={14} style={{ position: 'absolute', left: '8px', top: '8px', color: 'var(--text-light)' }} />
            <input 
              type="text" 
              className="form-control" 
              style={{ paddingLeft: '1.75rem', height: '30px', fontSize: '0.75rem' }} 
              placeholder="Filter text..."
              value={filterName}
              onChange={(e) => { setFilterName(e.target.value); setCurrentPage(1); }}
            />
          </div>
        </div>
        <div>
          <label className="form-label" style={{ fontSize: '0.75rem' }}>Division</label>
          <select className="form-control" style={{ height: '30px', fontSize: '0.75rem', padding: '2px' }} value={filterDept} onChange={(e) => { setFilterDept(e.target.value); setCurrentPage(1); }}>
            <option value="All">All Divisions</option>
            {departmentsList.map(d => <option key={d} value={d}>{d.split(' ')[0]}</option>)}
          </select>
        </div>
        <div>
          <label className="form-label" style={{ fontSize: '0.75rem' }}>Hazard Class</label>
          <select className="form-control" style={{ height: '30px', fontSize: '0.75rem', padding: '2px' }} value={filterHazard} onChange={(e) => { setFilterHazard(e.target.value); setCurrentPage(1); }}>
            <option value="All">All Hazards</option>
            <option value="flame">Flammable</option>
            <option value="corrosive">Corrosive</option>
            <option value="toxic">Highly Toxic</option>
            <option value="exclamation">Irritant</option>
          </select>
        </div>
        <div>
          <label className="form-label" style={{ fontSize: '0.75rem' }}>Manufacturer</label>
          <select className="form-control" style={{ height: '30px', fontSize: '0.75rem', padding: '2px' }} value={filterManufacturer} onChange={(e) => { setFilterManufacturer(e.target.value); setCurrentPage(1); }}>
            <option value="All">All Vendors</option>
            {manufacturersList.map(m => <option key={m} value={m}>{m.split(' ')[0]}</option>)}
          </select>
        </div>
        <div>
          <label className="form-label" style={{ fontSize: '0.75rem' }}>Shelf Expiry</label>
          <select className="form-control" style={{ height: '30px', fontSize: '0.75rem', padding: '2px' }} value={filterExpiry} onChange={(e) => { setFilterExpiry(e.target.value); setCurrentPage(1); }}>
            <option value="All">All Dates</option>
            <option value="Active">Active Sheets</option>
            <option value="Expired">Expired Sheets</option>
            <option value="Expiring90">Expiring in 90 Days</option>
          </select>
        </div>
        <div>
          <label className="form-label" style={{ fontSize: '0.75rem' }}>Approval Status</label>
          <select className="form-control" style={{ height: '30px', fontSize: '0.75rem', padding: '2px' }} value={filterStatus} onChange={(e) => { setFilterStatus(e.target.value); setCurrentPage(1); }}>
            <option value="All">All Statuses</option>
            <option value="Approved">Approved</option>
            <option value="Draft">Draft</option>
            <option value="Under Review">Under Review</option>
          </select>
        </div>
      </div>

      {/* ================= DATAGRID CONTAINER ================= */}
      <div className="card" style={{ padding: '1.25rem', backgroundColor: 'white', flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', marginBottom: '1rem' }}>
        <div className="table-container" style={{ flex: 1, overflowY: 'auto' }}>
          <table className="enterprise-table" style={{ minWidth: '1300px' }}>
            <thead>
              <tr>
                <th style={{ width: '30px', padding: '0.5rem 0.75rem' }}>
                  <input 
                    type="checkbox" 
                    checked={filteredAndSortedMsds.length > 0 && selectedIds.length === filteredAndSortedMsds.length}
                    onChange={handleSelectAll}
                  />
                </th>
                <th style={{ cursor: 'pointer' }} onClick={() => handleSort('chemicalName')}>
                  Chemical Name {sortField === 'chemicalName' && (sortDirection === 'asc' ? <ArrowUp size={12} style={{ display: 'inline' }} /> : <ArrowDown size={12} style={{ display: 'inline' }} />)}
                </th>
                <th style={{ cursor: 'pointer' }} onClick={() => handleSort('casNumber')}>
                  CAS Number {sortField === 'casNumber' && (sortDirection === 'asc' ? <ArrowUp size={12} style={{ display: 'inline' }} /> : <ArrowDown size={12} style={{ display: 'inline' }} />)}
                </th>
                <th style={{ cursor: 'pointer' }} onClick={() => handleSort('unNumber')}>
                  UN Number {sortField === 'unNumber' && (sortDirection === 'asc' ? <ArrowUp size={12} style={{ display: 'inline' }} /> : <ArrowDown size={12} style={{ display: 'inline' }} />)}
                </th>
                <th style={{ cursor: 'pointer' }} onClick={() => handleSort('manufacturer')}>
                  Manufacturer {sortField === 'manufacturer' && (sortDirection === 'asc' ? <ArrowUp size={12} style={{ display: 'inline' }} /> : <ArrowDown size={12} style={{ display: 'inline' }} />)}
                </th>
                <th>Rev</th>
                <th>Ver</th>
                <th style={{ cursor: 'pointer' }} onClick={() => handleSort('revisionDate')}>
                  Rev Date {sortField === 'revisionDate' && (sortDirection === 'asc' ? <ArrowUp size={12} style={{ display: 'inline' }} /> : <ArrowDown size={12} style={{ display: 'inline' }} />)}
                </th>
                <th style={{ cursor: 'pointer' }} onClick={() => handleSort('expiryDate')}>
                  Expiry Date {sortField === 'expiryDate' && (sortDirection === 'asc' ? <ArrowUp size={12} style={{ display: 'inline' }} /> : <ArrowDown size={12} style={{ display: 'inline' }} />)}
                </th>
                <th style={{ cursor: 'pointer' }} onClick={() => handleSort('departmentName')}>
                  Department {sortField === 'departmentName' && (sortDirection === 'asc' ? <ArrowUp size={12} style={{ display: 'inline' }} /> : <ArrowDown size={12} style={{ display: 'inline' }} />)}
                </th>
                <th style={{ cursor: 'pointer' }} onClick={() => handleSort('status')}>
                  Status {sortField === 'status' && (sortDirection === 'asc' ? <ArrowUp size={12} style={{ display: 'inline' }} /> : <ArrowDown size={12} style={{ display: 'inline' }} />)}
                </th>
                <th style={{ cursor: 'pointer' }} onClick={() => handleSort('riskLevel')}>
                  Risk Level {sortField === 'riskLevel' && (sortDirection === 'asc' ? <ArrowUp size={12} style={{ display: 'inline' }} /> : <ArrowDown size={12} style={{ display: 'inline' }} />)}
                </th>
                <th>Storage Location</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedMsds.map(item => {
                const isSelected = selectedIds.includes(item.id);
                const isExpired = item.expiryDate && new Date(item.expiryDate) < currentDate;
                const isNearExpiry = item.expiryDate && new Date(item.expiryDate) >= currentDate && new Date(item.expiryDate) <= date90DaysAhead;

                return (
                  <tr 
                    key={item.id} 
                    onClick={() => { setActiveMsdsId(item.id); setActiveTab('MSDS Details'); }} 
                    style={{ 
                      cursor: 'pointer',
                      backgroundColor: isSelected ? '#eff6ff' : 'transparent'
                    }}
                  >
                    <td onClick={(e) => e.stopPropagation()} style={{ padding: '0.5rem 0.75rem' }}>
                      <input type="checkbox" checked={isSelected} onChange={(e) => handleSelectRow(e, item.id)} />
                    </td>
                    <td style={{ fontWeight: 600 }}>{item.chemicalName}</td>
                    <td style={{ fontFamily: 'monospace' }}>{item.casNumber}</td>
                    <td style={{ fontFamily: 'monospace', fontSize: '0.8125rem' }}>{item.unNumber || 'N/A'}</td>
                    <td style={{ fontSize: '0.8125rem' }}>{(item.manufacturer || 'Unknown').split(' ')[0]}</td>
                    <td style={{ fontSize: '0.8125rem', fontFamily: 'monospace' }}>{item.revisionNumber || 'Rev 1.0'}</td>
                    <td style={{ fontSize: '0.8125rem', fontFamily: 'monospace' }}>{item.version || '1.0'}</td>
                    <td style={{ fontSize: '0.8125rem' }}>{item.revisionDate}</td>
                    <td style={{ 
                      fontSize: '0.8125rem', 
                      color: isExpired ? 'var(--danger)' : isNearExpiry ? 'var(--warning)' : 'var(--text-main)',
                      fontWeight: isExpired || isNearExpiry ? 700 : 400
                    }}>
                      {item.expiryDate || 'N/A'} {isExpired && '⚠️'} {isNearExpiry && '⏳'}
                    </td>
                    <td style={{ fontSize: '0.8125rem' }}>{(item.departmentName || 'Unknown').split(' ')[0]}</td>
                    <td>
                      <span className={`badge ${
                        item.status === 'Approved' ? 'badge-success' : item.status === 'Draft' ? 'badge-info' : 'badge-warning'
                      }`} style={{ fontSize: '0.65rem' }}>
                        {item.status}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${
                        item.riskLevel === 'Extreme' ? 'badge-danger' : item.riskLevel === 'High' ? 'badge-warning' : 'badge-success'
                      }`} style={{ fontSize: '0.65rem' }}>
                        {item.riskLevel}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.8125rem' }}>{item.storageLocation.replace('Chemical Storage ', '')}</td>
                    <td style={{ textAlign: 'right' }} onClick={(e) => e.stopPropagation()}>
                      <div style={{ display: 'flex', gap: '0.25rem', justifyContent: 'flex-end' }}>
                        <button className="btn btn-secondary btn-sm" style={{ padding: '2px 6px' }} onClick={() => { setActiveMsdsId(item.id); setActiveTab('MSDS Details'); }}>
                          <Eye size={12} />
                        </button>
                        <button className="btn btn-secondary btn-sm" style={{ padding: '2px 6px' }} onClick={() => {
                          setSelectedChemicalForLabel(item);
                          setActiveTab('Label Generator');
                        }}>
                          Label
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {paginatedMsds.length === 0 && (
                <tr>
                  <td colSpan="14" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-light)' }}>
                    No matching chemical records found. Adjust active filter controls.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION CONTROLLER BAR */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border)' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-light)' }}>
            Showing <strong>{Math.min((currentPage - 1) * rowsPerPage + 1, filteredAndSortedMsds.length)}</strong> to <strong>{Math.min(currentPage * rowsPerPage, filteredAndSortedMsds.length)}</strong> of <strong>{filteredAndSortedMsds.length}</strong> records
          </span>
          
          <div style={{ display: 'flex', gap: '0.25rem', alignItems: 'center' }}>
            <button 
              className="btn btn-secondary btn-sm" 
              style={{ width: '28px', height: '28px', padding: 0 }} 
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(prev => prev - 1)}
            >
              <ChevronLeft size={14} />
            </button>
            
            {Array.from({ length: totalPages }, (_, i) => (
              <button
                key={i + 1}
                className={`btn btn-sm ${currentPage === i + 1 ? 'btn-primary' : 'btn-secondary'}`}
                style={{ width: '28px', height: '28px', padding: 0 }}
                onClick={() => setCurrentPage(i + 1)}
              >
                {i + 1}
              </button>
            ))}

            <button 
              className="btn btn-secondary btn-sm" 
              style={{ width: '28px', height: '28px', padding: 0 }} 
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(prev => prev + 1)}
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* ================= PERSISTENT UPLOAD HISTORY REGISTRY CARD ================= */}
      <div className="card" style={{ backgroundColor: 'white', padding: '1.25rem', flexShrink: 0 }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-main)', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem', marginBottom: '1rem' }}>
          Document Upload History
        </h3>
        <div className="table-container">
          <table className="enterprise-table">
            <thead>
              <tr>
                <th>History ID</th>
                <th>File Name</th>
                <th>File Size</th>
                <th>Upload Date</th>
                <th>OCR Status</th>
                <th>Version Detected</th>
                <th>Approval State</th>
              </tr>
            </thead>
            <tbody>
              {uploadHistory.map(log => (
                <tr key={log.id}>
                  <td style={{ fontWeight: 600, color: 'var(--text-muted)', fontFamily: 'monospace' }}>{log.id}</td>
                  <td style={{ fontWeight: 600 }}>{log.fileName}</td>
                  <td>{log.fileSize}</td>
                  <td>{log.uploadDate}</td>
                  <td>
                    <span className="badge badge-success" style={{ fontSize: '0.65rem' }}>{log.ocrStatus}</span>
                  </td>
                  <td style={{ fontFamily: 'monospace', fontSize: '0.8125rem' }}>{log.versionDetected}</td>
                  <td>
                    <span className={`badge ${
                      log.status === 'Approved' ? 'badge-success' : log.status === 'Draft' ? 'badge-info' : 'badge-warning'
                    }`} style={{ fontSize: '0.65rem' }}>
                      {log.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ================= MULTI-STEP UPLOAD & OCR CONSOLE MODAL ================= */}
      {isUploadOpen && (
        <div className="modal-backdrop">
          <div className="modal-content" style={{ width: '700px', maxWidth: '95vw' }}>
            <div className="modal-header">
              <h3 style={{ fontSize: '1.125rem', fontWeight: 700 }}>MSDS Upload & OCR Extraction Console</h3>
              <button style={{ background: 'none', border: 'none', cursor: 'pointer' }} onClick={() => setIsUploadOpen(false)}>
                <X size={20} />
              </button>
            </div>
            
            {/* STEP 1: DROPZONE AND OCR PANEL */}
            {uploadStep === 1 && (
              <div className="modal-body">
                <div 
                  style={{
                    border: '2px dashed var(--primary)',
                    borderRadius: '10px',
                    padding: '2rem',
                    textAlign: 'center',
                    backgroundColor: 'var(--primary-light)',
                    cursor: 'pointer',
                    marginBottom: '1rem'
                  }}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    handleSimulateDrop('toluene_sds_board.pdf', '1.4 MB');
                  }}
                >
                  <Upload size={32} style={{ color: 'var(--primary)', marginBottom: '8px' }} />
                  <h4 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-main)' }}>Drag and drop MSDS PDF/DOC files here</h4>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>Supports PDF and Word formats up to 10MB</p>
                </div>

                <div style={{ marginBottom: '1rem' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-light)', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Simulate Document Drops:</span>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleSimulateDrop('toluene_sds_board.pdf', '1.4 MB')}>
                      Drop Toluene PDF
                    </button>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleSimulateDrop('methanol_safety_rev.docx', '2.1 MB')}>
                      Drop Methanol DOCX
                    </button>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleSimulateDrop('isopropanol_spec.pdf', '820 KB')}>
                      Drop Isopropanol PDF
                    </button>
                  </div>
                </div>

                {droppedFiles.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
                    <h4 style={{ fontSize: '0.8125rem', fontWeight: 700 }}>Scanned Document Queue ({droppedFiles.length})</h4>
                    {droppedFiles.map((file, i) => {
                      const progressVal = ocrProgress[i] || 0;
                      return (
                        <div key={i} className="card" style={{ padding: '0.75rem', marginBottom: 0, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                              <FileText size={18} style={{ color: 'var(--primary)' }} />
                              <div>
                                <strong style={{ fontSize: '0.8125rem' }}>{file.name}</strong>
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-light)', marginLeft: '6px' }}>({file.size})</span>
                              </div>
                            </div>
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                              {file.ocrStatus === 'Pending' && (
                                <button type="button" className="btn btn-primary btn-sm" style={{ padding: '2px 8px', fontSize: '0.75rem' }} onClick={() => startOcrScan(i)}>
                                  Extract Metadata
                                </button>
                              )}
                              {file.ocrStatus === 'Completed' && (
                                <button type="button" className="btn btn-secondary btn-sm" style={{ padding: '2px 8px', fontSize: '0.75rem', borderColor: 'var(--success-border)', color: 'var(--success)' }} onClick={() => handleProceedToForm(i)}>
                                  Configure Fields <ArrowRight size={12} style={{ marginLeft: '4px' }} />
                                </button>
                              )}
                            </div>
                          </div>
                          {progressVal > 0 && progressVal < 100 && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                              <div style={{ flex: 1, height: '6px', backgroundColor: '#e2e8f0', borderRadius: '3px', overflow: 'hidden' }}>
                                <div style={{ width: `${progressVal}%`, height: '100%', backgroundColor: 'var(--primary)' }}></div>
                              </div>
                              <span style={{ fontSize: '0.75rem', color: 'var(--text-light)' }}>{progressVal}%</span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {ocrLog.length > 0 && (
                  <div style={{ marginTop: '1rem', backgroundColor: '#0f172a', color: '#38bdf8', padding: '0.75rem', borderRadius: '6px', fontFamily: 'monospace', fontSize: '0.75rem', maxHeight: '120px', overflowY: 'auto' }}>
                    <div style={{ borderBottom: '1px solid #1e293b', paddingBottom: '4px', marginBottom: '4px', color: '#94a3b8', fontWeight: 'bold' }}>OCR Live Engine Scanner:</div>
                    {ocrLog.map((log, idx) => <div key={idx} style={{ padding: '1px 0' }}><span style={{ color: '#4ade80' }}>▶</span> {log}</div>)}
                  </div>
                )}
              </div>
            )}

            {/* STEP 2: METADATA EDIT FORM WITH VALIDATION */}
            {uploadStep === 2 && (
              <form onSubmit={(e) => e.preventDefault()}>
                <div className="modal-body">
                  <h4 style={{ fontSize: '0.875rem', fontWeight: 700, marginBottom: '1rem', color: 'var(--primary)' }}>Verify Extracted SDS Metadata</h4>
                  
                  <div className="form-control-row">
                    <div className="form-group" style={{ flex: 1.5 }}>
                      <label className="form-label">Chemical Name *</label>
                      <input 
                        type="text" 
                        className="form-control" 
                        style={{ border: formErrors.chemicalName ? '1px solid var(--danger)' : '1px solid var(--border)' }}
                        value={formData.chemicalName} 
                        onChange={(e) => {
                          setFormData({...formData, chemicalName: e.target.value});
                          if (e.target.value.trim()) setFormErrors(prev => ({ ...prev, chemicalName: null }));
                        }} 
                      />
                      {formErrors.chemicalName && (
                        <span style={{ color: 'var(--danger)', fontSize: '0.6875rem', marginTop: '2px', display: 'block' }}>{formErrors.chemicalName}</span>
                      )}
                    </div>
                    <div className="form-group" style={{ flex: 1 }}>
                      <label className="form-label">CAS Number *</label>
                      <input 
                        type="text" 
                        className="form-control" 
                        style={{ border: formErrors.casNumber ? '1px solid var(--danger)' : '1px solid var(--border)' }}
                        value={formData.casNumber} 
                        onChange={(e) => {
                          setFormData({...formData, casNumber: e.target.value});
                          if (e.target.value.trim()) setFormErrors(prev => ({ ...prev, casNumber: null }));
                        }} 
                      />
                      {formErrors.casNumber && (
                        <span style={{ color: 'var(--danger)', fontSize: '0.6875rem', marginTop: '2px', display: 'block' }}>{formErrors.casNumber}</span>
                      )}
                    </div>
                  </div>

                  <div className="form-control-row">
                    <div className="form-group" style={{ flex: 1.2 }}>
                      <label className="form-label">Manufacturer *</label>
                      <input type="text" className="form-control" value={formData.manufacturer} onChange={(e) => setFormData({...formData, manufacturer: e.target.value})} required />
                    </div>
                    <div className="form-group" style={{ flex: 1 }}>
                      <label className="form-label">Department *</label>
                      <select className="form-control" value={formData.departmentName} onChange={(e) => setFormData({...formData, departmentName: e.target.value})}>
                        {departmentsList.map(d => <option key={d} value={d}>{d}</option>)}
                      </select>
                    </div>
                  </div>

                  <div className="form-control-row">
                    <div className="form-group" style={{ flex: 1 }}>
                      <label className="form-label">Revision Date</label>
                      <input type="date" className="form-control" value={formData.revisionDate} onChange={(e) => setFormData({...formData, revisionDate: e.target.value})} />
                    </div>
                    <div className="form-group" style={{ flex: 1 }}>
                      <label className="form-label">Expiry Date</label>
                      <input type="date" className="form-control" value={formData.expiryDate} onChange={(e) => setFormData({...formData, expiryDate: e.target.value})} />
                    </div>
                  </div>

                  <div className="form-control-row">
                    <div className="form-group" style={{ flex: 1 }}>
                      <label className="form-label">Storage Class</label>
                      <select className="form-control" value={formData.storageClass} onChange={(e) => setFormData({...formData, storageClass: e.target.value})}>
                        {storageClasses.map(sc => <option key={sc} value={sc}>{sc}</option>)}
                      </select>
                    </div>
                    <div className="form-group" style={{ flex: 1 }}>
                      <label className="form-label">Hazard Category</label>
                      <select className="form-control" value={formData.hazardCategory} onChange={(e) => setFormData({...formData, hazardCategory: e.target.value})}>
                        {hazardCategories.map(hc => <option key={hc} value={hc}>{hc}</option>)}
                      </select>
                    </div>
                  </div>

                  <div className="form-control-row">
                    <div className="form-group" style={{ flex: 1 }}>
                      <label className="form-label">Reviewer Inspector</label>
                      <select className="form-control" value={formData.reviewer} onChange={(e) => setFormData({...formData, reviewer: e.target.value})}>
                        {users.map(u => <option key={u.id} value={u.name}>{u.name} ({u.role})</option>)}
                      </select>
                    </div>
                    <div className="form-group" style={{ flex: 1 }}>
                      <label className="form-label">Approver Authority</label>
                      <select className="form-control" value={formData.approver} onChange={(e) => setFormData({...formData, approver: e.target.value})}>
                        {users.map(u => <option key={u.id} value={u.name}>{u.name} ({u.role})</option>)}
                      </select>
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Handling Precautions</label>
                    <textarea className="form-control" rows="2" value={formData.precautions} onChange={(e) => setFormData({...formData, precautions: e.target.value})} />
                  </div>

                </div>
                
                <div className="modal-footer" style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <button type="button" className="btn btn-secondary" onClick={() => setUploadStep(1)}>
                    Back to Files
                  </button>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button type="button" className="btn btn-secondary" onClick={handleSaveDraft}>
                      Save Draft
                    </button>
                    <button type="button" className="btn btn-primary" onClick={handleSubmitForApproval}>
                      Submit For Approval
                    </button>
                  </div>
                </div>
              </form>
            )}

          </div>
        </div>
      )}

    </div>
  );
}
