import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  ShieldAlert, 
  Plus, 
  RefreshCw, 
  AlertTriangle, 
  AlertCircle, 
  CheckCircle, 
  Package, 
  Barcode, 
  QrCode, 
  Layers, 
  Map, 
  Activity, 
  Eye, 
  ArrowUpRight, 
  ArrowDownLeft,
  X,
  ArrowUp,
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  Search
} from 'lucide-react';

export default function ChemicalInventory() {
  const { inventory, msdsList, departments, addInventory, updateInventoryQuantity, triggerNotification, addAuditLog, currentUser } = useApp();

  // Selected container drawer
  const [selectedContainer, setSelectedContainer] = useState(null);
  
  // Dialog & Form states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [adjustingItem, setAdjustingItem] = useState(null);
  const [adjustQty, setAdjustQty] = useState('');
  
  // Table search & filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All'); // 'All', 'In Stock', 'Low Stock', 'Expired'
  const [selectedRoom, setSelectedRoom] = useState(null);

  // Sorting State
  const [sortField, setSortField] = useState('id');
  const [sortDirection, setSortDirection] = useState('asc');

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 5;

  // Form states and validation errors
  const [formData, setFormData] = useState({
    msdsId: '',
    location: 'Chemical Storage Flammable Room A',
    rackLocation: 'Rack A-Row 2',
    quantity: '',
    minQuantity: '',
    maxCapacity: '',
    unit: 'Liters',
    departmentId: '',
    supplier: 'Sigma-Aldrich Chemical Corp',
    expiryDate: '',
    storageCondition: 'Dry Vented Flammable Cabinet',
    shelfLife: '36 Months',
    batchNumber: 'BAT-2026-FL01'
  });
  const [formErrors, setFormErrors] = useState({});

  // Dynamic Movement Logs State
  const [movementLogs, setMovementLogs] = useState([
    { id: 'LOG-801', timestamp: '2026-07-07T09:12:00', containerId: 'CNT-901-AC', chemicalName: 'Acetone', action: 'Stock Level Adjusted', qty: '+5.0 L', operator: 'Dr. Aadhya Sharma', status: 'Increase' },
    { id: 'LOG-802', timestamp: '2026-07-07T08:15:30', containerId: 'CNT-909-HA', chemicalName: 'Hydrochloric Acid, 37%', action: 'Container Registered', qty: '35.0 L', operator: 'Prof. Vihaan Patel', status: 'Register' },
    { id: 'LOG-803', timestamp: '2026-07-06T14:22:11', containerId: 'CNT-905-FA', chemicalName: 'Formaldehyde Solution, 37%', action: 'Stock Level Adjusted', qty: '-3.0 L', operator: 'Dr. Meera Nair', status: 'Decrease' },
    { id: 'LOG-804', timestamp: '2026-07-05T11:05:42', containerId: 'CNT-908-THF', chemicalName: 'Tetrahydrofuran (THF)', action: 'Low Stock Flag Alert', qty: 'System Scan', operator: 'Safety System Daemon', status: 'Alert' }
  ]);

  const currentDate = new Date('2026-07-07');

  // Blueprint room sectors
  const roomSectors = [
    { name: 'Chemical Storage Flammable Room A', shortName: 'Room A (Flammables)', color: '#fee2e2', border: '#ef4444' },
    { name: 'Chemical Storage Acid Locker B', shortName: 'Locker B (Acids)', color: '#ffedd5', border: '#f97316' },
    { name: 'Chemical Storage Solid Shelf C', shortName: 'Shelf C (Solids)', color: '#dcfce7', border: '#22c55e' },
    { name: 'Toxin Storage Safe D', shortName: 'Safe D (Toxics)', color: '#f3e8ff', border: '#a855f7' },
    { name: 'Organic Chemistry Lab 204 Fumehood', shortName: 'Lab 204 Fumehood', color: '#e0f2fe', border: '#0ea5e9' },
    { name: 'Histology Pathology Lab 102 Locker', shortName: 'Pathology Locker', color: '#f1f5f9', border: '#64748b' }
  ];

  // Helper formatting display fields
  const getContainerDisplay = (item) => {
    const shortName = item.chemicalName.substring(0, 2).toUpperCase();
    const containerNumber = `CNT-${item.id.split('-')[1]}-${shortName}`;
    const minQty = item.minQuantity || Math.round(item.maxCapacity * 0.15);
    const rack = item.rackLocation || (item.location.includes('Room A') ? 'Rack A-02' : item.location.includes('Locker B') ? 'Locker B-01' : 'Shelf C-03');
    const batch = item.batchNumber || 'BAT-2026-REG01';
    const condition = item.storageCondition || (item.location.includes('Room A') ? 'Ventilated cabinet' : 'Dry shelf');
    const shelf = item.shelfLife || '36 Months';
    return { containerNumber, minQty, rack, batch, condition, shelf };
  };

  // Filter & Sort Logic
  const filteredAndSortedInventory = useMemo(() => {
    // 1. Filter
    const filtered = inventory.filter(item => {
      const display = getContainerDisplay(item);
      const isExpired = new Date(item.expiryDate) < currentDate;
      const isLow = item.quantity <= display.minQty;
      const currentStatus = isExpired ? 'Expired' : isLow ? 'Low Stock' : 'In Stock';

      const matchesSearch = 
        item.chemicalName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.casNumber.includes(searchTerm) ||
        item.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        display.containerNumber.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesRoom = !selectedRoom || item.location === selectedRoom;

      let matchesStatus = true;
      if (statusFilter === 'In Stock') matchesStatus = currentStatus === 'In Stock';
      else if (statusFilter === 'Low Stock') matchesStatus = currentStatus === 'Low Stock';
      else if (statusFilter === 'Expired') matchesStatus = currentStatus === 'Expired';

      return matchesSearch && matchesRoom && matchesStatus;
    });

    // 2. Sort
    filtered.sort((a, b) => {
      let aVal = a[sortField] || '';
      let bVal = b[sortField] || '';

      if (sortField === 'quantity' || sortField === 'maxCapacity') {
        aVal = parseFloat(aVal);
        bVal = parseFloat(bVal);
      } else if (sortField === 'expiryDate') {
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
  }, [inventory, searchTerm, statusFilter, selectedRoom, sortField, sortDirection]);

  // Pagination bounds
  const totalPages = Math.ceil(filteredAndSortedInventory.length / rowsPerPage) || 1;
  const paginatedInventory = useMemo(() => {
    const start = (currentPage - 1) * rowsPerPage;
    return filteredAndSortedInventory.slice(start, start + rowsPerPage);
  }, [filteredAndSortedInventory, currentPage]);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
    setCurrentPage(1);
  };

  // Conflict calculations
  const locationConflicts = useMemo(() => {
    const locationGroups = {};
    inventory.forEach(item => {
      if (!locationGroups[item.location]) {
        locationGroups[item.location] = [];
      }
      locationGroups[item.location].push(item);
    });

    const conflictsMap = {};
    Object.entries(locationGroups).forEach(([loc, items]) => {
      const conflicts = [];
      const hasAcid = items.some(i => i.chemicalName.toLowerCase().includes('acid'));
      const hasBase = items.some(i => i.chemicalName.toLowerCase().includes('hydroxide') || i.chemicalName.toLowerCase().includes('base'));
      if (hasAcid && hasBase) {
        conflicts.push('Acid/Base Conflict: Acids and bases react violently and must be stored in segregated cabinets.');
      }
      const hasFlammable = items.some(i => {
        const msds = msdsList.find(m => m.id === i.msdsId);
        return msds && (msds.nfpaRating.flammability >= 3 || msds.ghsPictograms.includes('flame'));
      });
      const hasCorrosiveAcid = items.some(i => {
        const msds = msdsList.find(m => m.id === i.msdsId);
        return msds && i.chemicalName.toLowerCase().includes('acid') && (msds.ghsPictograms.includes('corrosive'));
      });
      if (hasFlammable && hasCorrosiveAcid) {
        conflicts.push('Flammable/Corrosive Segregation: Keep flammable solvents separated from concentrated corrosive acids.');
      }
      if (conflicts.length > 0) {
        conflictsMap[loc] = conflicts;
      }
    });
    return conflictsMap;
  }, [inventory, msdsList]);

  // Conflict counts
  const totalContainers = inventory.length;
  const expiredContainers = inventory.filter(item => new Date(item.expiryDate) < currentDate).length;
  const lowStockContainers = inventory.filter(item => {
    const { minQty } = getContainerDisplay(item);
    return item.quantity <= minQty;
  }).length;
  const conflictCount = Object.keys(locationConflicts).length;

  const handleOpenAddModal = () => {
    setFormData({
      msdsId: msdsList[0]?.id || '',
      location: 'Chemical Storage Flammable Room A',
      rackLocation: 'Rack A-Row 2',
      quantity: '',
      minQuantity: '',
      maxCapacity: '',
      unit: 'Liters',
      departmentId: departments[0]?.id || '',
      supplier: 'Sigma-Aldrich Chemical Corp',
      expiryDate: '',
      storageCondition: 'Dry Vented Flammable Cabinet',
      shelfLife: '36 Months',
      batchNumber: 'BAT-2026-FL01'
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  // Form Validation
  const validateForm = () => {
    const errors = {};
    if (!formData.quantity || parseFloat(formData.quantity) <= 0) {
      errors.quantity = 'Positive quantity is required';
    }
    if (!formData.maxCapacity || parseFloat(formData.maxCapacity) <= 0) {
      errors.maxCapacity = 'Positive capacity is required';
    }
    if (parseFloat(formData.quantity) > parseFloat(formData.maxCapacity)) {
      errors.quantity = 'Quantity cannot exceed capacity limit';
    }
    if (!formData.rackLocation.trim()) {
      errors.rackLocation = 'Rack location is required';
    }
    if (!formData.batchNumber.trim()) {
      errors.batchNumber = 'Batch code is required';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleCreateInventory = (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const msds = msdsList.find(m => m.id === formData.msdsId);
    const newInv = addInventory({
      msdsId: formData.msdsId,
      location: formData.location,
      quantity: parseFloat(formData.quantity),
      maxCapacity: parseFloat(formData.maxCapacity),
      unit: formData.unit,
      departmentId: formData.departmentId,
      supplier: formData.supplier,
      expiryDate: formData.expiryDate || new Date(Date.now() + 365*24*60*60*1000).toISOString().split('T')[0],
      rackLocation: formData.rackLocation,
      minQuantity: parseFloat(formData.minQuantity || Math.round(formData.maxCapacity * 0.15)),
      storageCondition: formData.storageCondition,
      shelfLife: formData.shelfLife,
      batchNumber: formData.batchNumber
    });

    const displayInfo = getContainerDisplay(newInv);

    const newLog = {
      id: `LOG-${movementLogs.length + 801}`,
      timestamp: new Date().toISOString(),
      containerId: displayInfo.containerNumber,
      chemicalName: msds ? msds.chemicalName : 'Registered Chemical',
      action: 'Container Registered',
      qty: `${formData.quantity} ${formData.unit}`,
      operator: currentUser.name,
      status: 'Register'
    };
    setMovementLogs(prev => [newLog, ...prev]);
    setIsModalOpen(false);
  };

  const handleOpenAdjust = (item, e) => {
    e.stopPropagation();
    setAdjustingItem(item);
    setAdjustQty(item.quantity.toString());
  };

  const handleSaveAdjust = () => {
    if (adjustingItem && adjustQty !== '') {
      const prevQty = adjustingItem.quantity;
      const nextQty = parseFloat(adjustQty);
      if (nextQty < 0 || nextQty > adjustingItem.maxCapacity) {
        alert(`Invalid stock volume. Range is 0 to ${adjustingItem.maxCapacity} ${adjustingItem.unit}`);
        return;
      }
      
      updateInventoryQuantity(adjustingItem.id, adjustQty);
      
      const displayInfo = getContainerDisplay(adjustingItem);
      const isIncrease = nextQty > prevQty;
      
      const newLog = {
        id: `LOG-${movementLogs.length + 801}`,
        timestamp: new Date().toISOString(),
        containerId: displayInfo.containerNumber,
        chemicalName: adjustingItem.chemicalName,
        action: 'Stock Level Adjusted',
        qty: `${isIncrease ? '+' : ''}${(nextQty - prevQty).toFixed(1)} ${adjustingItem.unit}`,
        operator: currentUser.name,
        status: isIncrease ? 'Increase' : 'Decrease'
      };
      setMovementLogs(prev => [newLog, ...prev]);
      setAdjustingItem(null);
      
      if (selectedContainer && selectedContainer.id === adjustingItem.id) {
        setSelectedContainer({ ...adjustingItem, quantity: nextQty });
      }
    }
  };

  const totalStockVolume = inventory.reduce((acc, curr) => acc + curr.quantity, 0);
  const totalMaxCapacity = inventory.reduce((acc, curr) => acc + curr.maxCapacity, 0);
  const capacityPct = Math.round((totalStockVolume / totalMaxCapacity) * 100) || 0;

  return (
    <div className="inventory-page animate-fade-in" style={{ padding: '1.25rem', backgroundColor: '#f8fafc', minHeight: 'calc(100vh - var(--header-height))', display: 'flex', flexDirection: 'column' }}>
      
      {/* Title Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexShrink: 0 }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-main)' }}>Chemical Inventory Workspace</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
            Real-time stock container audit registry, storage segregation maps, and warehouse capacity utilization logs.
          </p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={handleOpenAddModal} style={{ height: '32px' }}>
          <Plus size={14} /> Register Container
        </button>
      </div>

      {/* KPI Cards section */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '1rem', flexShrink: 0 }}>
        <div className="card" style={{ padding: '0.875rem 1rem', backgroundColor: 'white', display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: 0 }}>
          <div style={{ padding: '0.5rem', backgroundColor: 'var(--primary-light)', borderRadius: '6px', color: 'var(--primary)' }}>
            <Package size={20} />
          </div>
          <div>
            <span style={{ fontSize: '0.6875rem', color: 'var(--text-light)', display: 'block', fontWeight: 600 }}>ACTIVE CONTAINERS</span>
            <strong style={{ fontSize: '1.125rem', color: 'var(--text-main)' }}>{totalContainers} drums</strong>
          </div>
        </div>

        <div className="card" style={{ padding: '0.875rem 1rem', backgroundColor: 'white', display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: 0 }}>
          <div style={{ padding: '0.5rem', backgroundColor: '#fee2e2', borderRadius: '6px', color: 'var(--danger)' }}>
            <AlertCircle size={20} />
          </div>
          <div>
            <span style={{ fontSize: '0.6875rem', color: 'var(--text-light)', display: 'block', fontWeight: 600 }}>LOW STOCK ALERTS</span>
            <strong style={{ fontSize: '1.125rem', color: 'var(--danger)' }}>{lowStockContainers} items</strong>
          </div>
        </div>

        <div className="card" style={{ padding: '0.875rem 1rem', backgroundColor: 'white', display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: 0 }}>
          <div style={{ padding: '0.5rem', backgroundColor: '#fef3c7', borderRadius: '6px', color: 'var(--warning)' }}>
            <AlertTriangle size={20} />
          </div>
          <div>
            <span style={{ fontSize: '0.6875rem', color: 'var(--text-light)', display: 'block', fontWeight: 600 }}>EXPIRED SHELF-LIVES</span>
            <strong style={{ fontSize: '1.125rem', color: 'var(--warning)' }}>{expiredContainers} drums</strong>
          </div>
        </div>

        <div className="card" style={{ padding: '0.875rem 1rem', backgroundColor: 'white', display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: 0 }}>
          <div style={{ padding: '0.5rem', backgroundColor: '#ffedd5', borderRadius: '6px', color: '#f97316' }}>
            <ShieldAlert size={20} />
          </div>
          <div>
            <span style={{ fontSize: '0.6875rem', color: 'var(--text-light)', display: 'block', fontWeight: 600 }}>SEGREGATION ALERTS</span>
            <strong style={{ fontSize: '1.125rem', color: '#f97316' }}>{conflictCount} vaults</strong>
          </div>
        </div>
      </div>

      {/* Segregation Banner alerts */}
      {Object.keys(locationConflicts).length > 0 && (
        <div className="card animate-fade-in" style={{ borderLeft: '4px solid #f97316', backgroundColor: '#fff7ed', padding: '0.75rem 1rem', marginBottom: '1rem', flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, color: '#c2410c', marginBottom: '0.25rem', fontSize: '0.8125rem' }}>
            <ShieldAlert size={14} />
            <span>Active Chemical Storage Segregation Violations ({Object.keys(locationConflicts).length})</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
            {Object.entries(locationConflicts).map(([loc, conflicts]) => (
              <div key={loc}>
                <strong style={{ color: 'var(--text-main)' }}>{loc}</strong>: {conflicts.join(' | ')}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Blueprint Floorplan Map and Capacity charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.25rem', marginBottom: '1rem', flexShrink: 0 }}>
        
        {/* Floorplan blueprints */}
        <div className="card" style={{ padding: '1rem 1.25rem', backgroundColor: 'white', marginBottom: 0 }}>
          <h3 style={{ fontSize: '0.875rem', fontWeight: 800, color: 'var(--text-main)', borderBottom: '1px solid var(--border)', paddingBottom: '0.375rem', marginBottom: '0.5rem', display: 'flex', gap: '0.375rem', alignItems: 'center' }}>
            <Map size={14} style={{ color: 'var(--primary)' }} /> Interactive Blueprint Locations Map
          </h3>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem', height: '110px' }}>
            {roomSectors.map(room => {
              const isActive = selectedRoom === room.name;
              const count = inventory.filter(i => i.location === room.name).length;
              const hasConflict = locationConflicts[room.name] !== undefined;

              return (
                <div 
                  key={room.name}
                  onClick={() => { setSelectedRoom(isActive ? null : room.name); setCurrentPage(1); }}
                  style={{
                    backgroundColor: isActive ? 'var(--primary-light)' : room.color,
                    border: `1.5px solid ${isActive ? 'var(--primary)' : room.border}`,
                    borderRadius: '6px',
                    padding: '0.5rem',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <strong style={{ fontSize: '0.7rem', color: 'var(--text-main)', lineHeight: 1.1 }}>{room.shortName}</strong>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="badge badge-success" style={{ fontSize: '0.6rem', padding: '1px 4px' }}>{count} drums</span>
                    {hasConflict && <span style={{ fontSize: '0.7rem' }}>⚠️</span>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Capacity Gauges */}
        <div className="card" style={{ padding: '1rem 1.25rem', backgroundColor: 'white', marginBottom: 0, display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ fontSize: '0.875rem', fontWeight: 800, color: 'var(--text-main)', borderBottom: '1px solid var(--border)', paddingBottom: '0.375rem', marginBottom: '0.5rem', display: 'flex', gap: '0.375rem', alignItems: 'center' }}>
            <Activity size={14} style={{ color: 'var(--primary)' }} /> Storage Capacity Index
          </h3>
          
          <div style={{ display: 'flex', flex: 1, alignItems: 'center', justifyContent: 'center', gap: '1.5rem' }}>
            <div style={{ position: 'relative', width: '64px', height: '64px' }}>
              <svg width="64" height="64" viewBox="0 0 36 36">
                <circle cx="18" cy="18" r="15.9155" fill="none" stroke="#e2e8f0" strokeWidth="3" />
                <circle cx="18" cy="18" r="15.9155" fill="none" stroke="var(--primary)" strokeWidth="3.5" strokeDasharray={`${capacityPct}, 100`} />
              </svg>
              <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ fontSize: '0.8125rem', fontWeight: 'bold' }}>{capacityPct}%</span>
              </div>
            </div>
            <div style={{ fontSize: '0.7rem', display: 'flex', flexDirection: 'column', gap: '3px' }}>
              <div>Volume: <strong>{totalStockVolume.toFixed(1)} L</strong></div>
              <div>Capacity: <strong>{totalMaxCapacity.toFixed(1)} L</strong></div>
            </div>
          </div>
        </div>

      </div>

      {/* Search and Filters panel */}
      <div className="card" style={{ padding: '0.75rem 1.25rem', backgroundColor: 'white', display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center', marginBottom: '1rem', flexShrink: 0 }}>
        
        {/* Search */}
        <div style={{ flex: 1.5, minWidth: '220px', position: 'relative' }}>
          <Search size={14} style={{ position: 'absolute', left: '8px', top: '9px', color: 'var(--text-light)' }} />
          <input 
            type="text" 
            className="form-control" 
            placeholder="Search container ID, name, CAS..." 
            style={{ paddingLeft: '1.75rem', height: '30px', fontSize: '0.75rem' }} 
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
          />
        </div>

        {/* Status Filter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Status:</span>
          <select 
            className="form-control" 
            style={{ width: '120px', height: '30px', fontSize: '0.75rem', padding: '2px' }}
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
          >
            <option value="All">All Statuses</option>
            <option value="In Stock">In Stock</option>
            <option value="Low Stock">Low Stock</option>
            <option value="Expired">Expired</option>
          </select>
        </div>

        {/* Selected blueprint filter indicator */}
        {selectedRoom && (
          <span style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 600 }}>
            Blueprint Filter: <strong>{selectedRoom.split(' ').slice(-2).join(' ')}</strong>
          </span>
        )}

      </div>

      {/* Main Containers Registry Table */}
      <div className="card" style={{ padding: '1.25rem', backgroundColor: 'white', flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', marginBottom: '1rem' }}>
        <div className="table-container" style={{ flex: 1, overflowY: 'auto' }}>
          <table className="enterprise-table" style={{ minWidth: '1100px' }}>
            <thead>
              <tr>
                <th style={{ cursor: 'pointer' }} onClick={() => handleSort('id')}>
                  ID {sortField === 'id' && (sortDirection === 'asc' ? <ArrowUp size={12} style={{ display: 'inline' }} /> : <ArrowDown size={12} style={{ display: 'inline' }} />)}
                </th>
                <th>Container ID</th>
                <th style={{ cursor: 'pointer' }} onClick={() => handleSort('chemicalName')}>
                  Chemical Name {sortField === 'chemicalName' && (sortDirection === 'asc' ? <ArrowUp size={12} style={{ display: 'inline' }} /> : <ArrowDown size={12} style={{ display: 'inline' }} />)}
                </th>
                <th style={{ cursor: 'pointer' }} onClick={() => handleSort('casNumber')}>
                  CAS Number {sortField === 'casNumber' && (sortDirection === 'asc' ? <ArrowUp size={12} style={{ display: 'inline' }} /> : <ArrowDown size={12} style={{ display: 'inline' }} />)}
                </th>
                <th style={{ cursor: 'pointer' }} onClick={() => handleSort('location')}>
                  Location {sortField === 'location' && (sortDirection === 'asc' ? <ArrowUp size={12} style={{ display: 'inline' }} /> : <ArrowDown size={12} style={{ display: 'inline' }} />)}
                </th>
                <th>Rack Location</th>
                <th style={{ cursor: 'pointer' }} onClick={() => handleSort('quantity')}>
                  Current Stock {sortField === 'quantity' && (sortDirection === 'asc' ? <ArrowUp size={12} style={{ display: 'inline' }} /> : <ArrowDown size={12} style={{ display: 'inline' }} />)}
                </th>
                <th>Stock Status</th>
                <th>Supplier</th>
                <th style={{ cursor: 'pointer' }} onClick={() => handleSort('expiryDate')}>
                  Expiry Date {sortField === 'expiryDate' && (sortDirection === 'asc' ? <ArrowUp size={12} style={{ display: 'inline' }} /> : <ArrowDown size={12} style={{ display: 'inline' }} />)}
                </th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedInventory.map(item => {
                const displayInfo = getContainerDisplay(item);
                const capPct = (item.quantity / item.maxCapacity) * 100;
                const isExpired = new Date(item.expiryDate) < currentDate;
                const isLow = item.quantity <= displayInfo.minQty;
                const currentStatus = isExpired ? 'Expired' : isLow ? 'Low Stock' : 'In Stock';
                const isSelected = selectedContainer?.id === item.id;

                return (
                  <tr 
                    key={item.id} 
                    onClick={() => setSelectedContainer(item)}
                    style={{ cursor: 'pointer', backgroundColor: isSelected ? 'var(--primary-light)' : 'transparent' }}
                  >
                    <td style={{ fontWeight: 600, color: 'var(--text-muted)', fontFamily: 'monospace' }}>{item.id}</td>
                    <td style={{ fontWeight: 700, fontFamily: 'monospace' }}>{displayInfo.containerNumber}</td>
                    <td style={{ fontWeight: 600 }}>{item.chemicalName}</td>
                    <td style={{ fontFamily: 'monospace', fontSize: '0.8125rem' }}>{item.casNumber}</td>
                    <td style={{ fontSize: '0.8125rem' }}>{item.location.replace('Chemical Storage ', '')}</td>
                    <td style={{ fontSize: '0.8125rem' }}>{displayInfo.rack}</td>
                    <td style={{ width: '150px' }}>
                      <div style={{ display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between', fontSize: '0.6875rem', marginBottom: '2px' }}>
                        <span>{item.quantity} / {item.maxCapacity} {item.unit}</span>
                        <span>{Math.round(capPct)}%</span>
                      </div>
                      <div style={{ width: '100%', height: '5px', backgroundColor: '#e2e8f0', borderRadius: '3px', overflow: 'hidden' }}>
                        <div style={{ 
                          width: `${Math.min(capPct, 100)}%`, 
                          height: '100%', 
                          backgroundColor: currentStatus === 'Expired' ? 'var(--warning)' : currentStatus === 'Low Stock' ? 'var(--danger)' : 'var(--primary)',
                          borderRadius: '3px' 
                        }}></div>
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${
                        currentStatus === 'In Stock' ? 'badge-success' : currentStatus === 'Expired' ? 'badge-warning' : 'badge-danger'
                      }`} style={{ fontSize: '0.65rem' }}>
                        {currentStatus}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.8125rem' }}>{item.supplier.split(' ')[0]}</td>
                    <td style={{ 
                      fontSize: '0.8125rem',
                      color: isExpired ? 'var(--danger)' : 'var(--text-main)',
                      fontWeight: isExpired ? 700 : 400
                    }}>
                      {item.expiryDate} {isExpired && '⚠️'}
                    </td>
                    <td style={{ textAlign: 'right' }} onClick={(e) => e.stopPropagation()}>
                      <div style={{ display: 'flex', gap: '0.25rem', justifyContent: 'flex-end' }}>
                        <button className="btn btn-secondary btn-sm" style={{ padding: '2px 6px' }} onClick={() => setSelectedContainer(item)}>
                          <Eye size={12} />
                        </button>
                        <button className="btn btn-secondary btn-sm" style={{ padding: '2px 6px' }} onClick={(e) => handleOpenAdjust(item, e)}>
                          Adjust
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {paginatedInventory.length === 0 && (
                <tr>
                  <td colSpan="11" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-light)' }}>
                    No matching stock containers registered.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border)' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-light)' }}>
            Showing <strong>{Math.min((currentPage - 1) * rowsPerPage + 1, filteredAndSortedInventory.length)}</strong> to <strong>{Math.min(currentPage * rowsPerPage, filteredAndSortedInventory.length)}</strong> of <strong>{filteredAndSortedInventory.length}</strong> containers
          </span>
          <div style={{ display: 'flex', gap: '0.25rem', alignItems: 'center' }}>
            <button className="btn btn-secondary btn-sm" style={{ width: '28px', height: '28px', padding: 0 }} disabled={currentPage === 1} onClick={() => setCurrentPage(prev => prev - 1)}>
              <ChevronLeft size={14} />
            </button>
            {Array.from({ length: totalPages }, (_, i) => (
              <button key={i + 1} className={`btn btn-sm ${currentPage === i + 1 ? 'btn-primary' : 'btn-secondary'}`} style={{ width: '28px', height: '28px', padding: 0 }} onClick={() => setCurrentPage(i + 1)}>
                {i + 1}
              </button>
            ))}
            <button className="btn btn-secondary btn-sm" style={{ width: '28px', height: '28px', padding: 0 }} disabled={currentPage === totalPages} onClick={() => setCurrentPage(prev => prev + 1)}>
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* ================= BOTTOM SECTION: INVENTORY MOVEMENT LOGS ================= */}
      <div className="card" style={{ padding: '1.25rem', backgroundColor: 'white', flexShrink: 0 }}>
        <h3 style={{ fontSize: '0.9375rem', fontWeight: 800, color: 'var(--text-main)', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem', marginBottom: '1rem' }}>
          Real-time Inventory Movement & Log Auditing
        </h3>
        <div className="table-container" style={{ maxHeight: '180px', overflowY: 'auto' }}>
          <table className="enterprise-table">
            <thead>
              <tr>
                <th>Log ID</th>
                <th>Timestamp</th>
                <th>Container Number</th>
                <th>Chemical Name</th>
                <th>Transaction Action</th>
                <th>Volume Delta</th>
                <th>Operator</th>
              </tr>
            </thead>
            <tbody>
              {movementLogs.map(log => (
                <tr key={log.id}>
                  <td style={{ fontFamily: 'monospace', fontWeight: 600, color: 'var(--text-light)' }}>{log.id}</td>
                  <td>{log.timestamp.slice(0, 19).replace('T', ' ')}</td>
                  <td style={{ fontFamily: 'monospace', fontWeight: 700 }}>{log.containerId}</td>
                  <td style={{ fontWeight: 600 }}>{log.chemicalName}</td>
                  <td>
                    <span style={{ 
                      fontWeight: 600, 
                      color: log.status === 'Register' ? 'var(--primary)' : log.status === 'Increase' ? 'var(--success)' : log.status === 'Decrease' ? '#64748b' : 'var(--danger)' 
                    }}>
                      {log.action}
                    </span>
                  </td>
                  <td style={{ fontFamily: 'monospace', fontWeight: 700 }}>{log.qty}</td>
                  <td>{log.operator}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ================= ADJUST STOCK MODAL ================= */}
      {adjustingItem && (
        <div className="modal-backdrop">
          <div className="modal-content" style={{ width: '400px' }}>
            <div className="modal-header">
              <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>Adjust Stock Level</h3>
              <button style={{ background: 'none', border: 'none', cursor: 'pointer' }} onClick={() => setAdjustingItem(null)}>
                <X size={18} />
              </button>
            </div>
            <div className="modal-body">
              <div style={{ marginBottom: '1rem' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-light)', display: 'block' }}>Chemical Compound</span>
                <strong>{adjustingItem.chemicalName} ({adjustingItem.id})</strong>
              </div>
              <div className="form-group">
                <label className="form-label">Active Quantity ({adjustingItem.unit})</label>
                <input
                  type="number"
                  className="form-control"
                  value={adjustQty}
                  onChange={(e) => setAdjustQty(e.target.value)}
                  max={adjustingItem.maxCapacity}
                  min="0"
                  step="0.1"
                />
                <span style={{ fontSize: '0.75rem', color: 'var(--text-light)', marginTop: '4px', display: 'block' }}>
                  Max Capacity: {adjustingItem.maxCapacity} {adjustingItem.unit}
                </span>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setAdjustingItem(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSaveAdjust}>Update Level</button>
            </div>
          </div>
        </div>
      )}

      {/* ================= REGISTER CONTAINER MODAL WITH VALIDATION ================= */}
      {isModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-content" style={{ width: '600px', maxWidth: '90vw' }}>
            <div className="modal-header">
              <h3 style={{ fontSize: '1.125rem', fontWeight: 700 }}>Register Inventory Container</h3>
              <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-light)' }} onClick={() => setIsModalOpen(false)}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleCreateInventory}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Chemical Registry Association *</label>
                  <select 
                    className="form-control"
                    value={formData.msdsId}
                    onChange={(e) => setFormData({...formData, msdsId: e.target.value})}
                  >
                    {msdsList.map(m => (
                      <option key={m.id} value={m.id}>{m.chemicalName} (CAS {m.casNumber})</option>
                    ))}
                  </select>
                </div>

                <div className="form-control-row">
                  <div className="form-group" style={{ flex: 1.2 }}>
                    <label className="form-label">Storage Location Vault *</label>
                    <select
                      className="form-control"
                      value={formData.location}
                      onChange={(e) => setFormData({...formData, location: e.target.value})}
                    >
                      {roomSectors.map(r => <option key={r.name} value={r.name}>{r.name}</option>)}
                    </select>
                  </div>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label">Rack Location *</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      style={{ border: formErrors.rackLocation ? '1px solid var(--danger)' : '1px solid var(--border)' }}
                      value={formData.rackLocation} 
                      onChange={(e) => {
                        setFormData({...formData, rackLocation: e.target.value});
                        if (e.target.value.trim()) setFormErrors(prev => ({ ...prev, rackLocation: null }));
                      }} 
                    />
                    {formErrors.rackLocation && (
                      <span style={{ color: 'var(--danger)', fontSize: '0.6875rem', marginTop: '2px', display: 'block' }}>{formErrors.rackLocation}</span>
                    )}
                  </div>
                </div>

                <div className="form-control-row">
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label">Quantity *</label>
                    <input
                      type="number"
                      className="form-control"
                      style={{ border: formErrors.quantity ? '1px solid var(--danger)' : '1px solid var(--border)' }}
                      min="0"
                      step="0.1"
                      placeholder="e.g. 5"
                      value={formData.quantity}
                      onChange={(e) => {
                        setFormData({...formData, quantity: e.target.value});
                        if (e.target.value.trim()) setFormErrors(prev => ({ ...prev, quantity: null }));
                      }}
                    />
                    {formErrors.quantity && (
                      <span style={{ color: 'var(--danger)', fontSize: '0.6875rem', marginTop: '2px', display: 'block' }}>{formErrors.quantity}</span>
                    )}
                  </div>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label">Min Stock Threshold</label>
                    <input
                      type="number"
                      className="form-control"
                      min="0"
                      step="0.1"
                      placeholder="e.g. 1.5"
                      value={formData.minQuantity}
                      onChange={(e) => setFormData({...formData, minQuantity: e.target.value})}
                    />
                  </div>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label">Max Capacity *</label>
                    <input
                      type="number"
                      className="form-control"
                      style={{ border: formErrors.maxCapacity ? '1px solid var(--danger)' : '1px solid var(--border)' }}
                      min="0"
                      step="0.1;;"
                      placeholder="e.g. 10"
                      value={formData.maxCapacity}
                      onChange={(e) => {
                        setFormData({...formData, maxCapacity: e.target.value});
                        if (e.target.value.trim()) setFormErrors(prev => ({ ...prev, maxCapacity: null }));
                      }}
                    />
                    {formErrors.maxCapacity && (
                      <span style={{ color: 'var(--danger)', fontSize: '0.6875rem', marginTop: '2px', display: 'block' }}>{formErrors.maxCapacity}</span>
                    )}
                  </div>
                  <div className="form-group" style={{ flex: 0.8 }}>
                    <label className="form-label">Units</label>
                    <select
                      className="form-control"
                      value={formData.unit}
                      onChange={(e) => setFormData({...formData, unit: e.target.value})}
                    >
                      <option value="Liters">Liters</option>
                      <option value="Kilograms">Kilograms</option>
                      <option value="Cylinders">Cylinders</option>
                    </select>
                  </div>
                </div>

                <div className="form-control-row">
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label">Supplier Vendor</label>
                    <input type="text" className="form-control" value={formData.supplier} onChange={(e) => setFormData({...formData, supplier: e.target.value})} />
                  </div>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label">Batch Number *</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      style={{ border: formErrors.batchNumber ? '1px solid var(--danger)' : '1px solid var(--border)' }}
                      value={formData.batchNumber} 
                      onChange={(e) => {
                        setFormData({...formData, batchNumber: e.target.value});
                        if (e.target.value.trim()) setFormErrors(prev => ({ ...prev, batchNumber: null }));
                      }} 
                    />
                    {formErrors.batchNumber && (
                      <span style={{ color: 'var(--danger)', fontSize: '0.6875rem', marginTop: '2px', display: 'block' }}>{formErrors.batchNumber}</span>
                    )}
                  </div>
                </div>

                <div className="form-control-row">
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label">Storage Condition</label>
                    <input type="text" className="form-control" value={formData.storageCondition} onChange={(e) => setFormData({...formData, storageCondition: e.target.value})} />
                  </div>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label">Shelf Life</label>
                    <input type="text" className="form-control" value={formData.shelfLife} onChange={(e) => setFormData({...formData, shelfLife: e.target.value})} />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Expiration Date</label>
                  <input
                    type="date"
                    className="form-control"
                    value={formData.expiryDate}
                    onChange={(e) => setFormData({...formData, expiryDate: e.target.value})}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Add Stock</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= CONTAINER DETAILS DRAWER ================= */}
      {selectedContainer && (() => {
        const displayInfo = getContainerDisplay(selectedContainer);
        const isExpired = new Date(selectedContainer.expiryDate) < currentDate;
        const isLow = selectedContainer.quantity <= displayInfo.minQty;
        const currentStatus = isExpired ? 'Expired' : isLow ? 'Low Stock' : 'In Stock';
        
        return (
          <>
            <div className="drawer-backdrop" onClick={() => setSelectedContainer(null)} />
            <div className="drawer">
              <div className="drawer-header">
                <div>
                  <h3 style={{ fontSize: '1.125rem', fontWeight: 700 }}>Container Stock Profile</h3>
                  <span style={{ color: 'var(--text-light)', fontSize: '0.75rem' }}>ID: {selectedContainer.id} ({displayInfo.containerNumber})</span>
                </div>
                <button style={{ background: 'none', border: 'none', cursor: 'pointer' }} onClick={() => setSelectedContainer(null)}>
                  <X size={20} />
                </button>
              </div>
              <div className="drawer-body">
                
                {/* Visual Barcode & QR Code card */}
                <div className="card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', backgroundColor: 'white', alignItems: 'center' }}>
                  <div style={{ display: 'flex', width: '100%', gap: '1rem', justifySelf: 'stretch', justifyContent: 'space-between', alignItems: 'center' }}>
                    
                    {/* CSS Barcode lines */}
                    <div style={{ flex: 1.5 }}>
                      <span style={{ fontSize: '0.625rem', color: 'var(--text-light)', display: 'block', marginBottom: '4px', fontWeight: 700 }}>SYSTEM BARCODE</span>
                      <div style={{ display: 'flex', height: '40px', backgroundColor: 'white', padding: '4px', border: '1px solid var(--border)', borderRadius: '4px', gap: '1.5px', justifyContent: 'center' }}>
                        {[2, 1, 3, 1, 2, 4, 1, 2, 3, 1, 2, 1, 4, 1, 2, 2, 1, 3, 1, 4, 2, 1, 3, 1, 2].map((w, idx) => (
                          <div key={idx} style={{ width: `${w}px`, height: '100%', backgroundColor: 'black' }} />
                        ))}
                      </div>
                      <span style={{ fontSize: '0.625rem', color: 'var(--text-muted)', fontFamily: 'monospace', display: 'block', textAlign: 'center', marginTop: '2px' }}>
                        *{selectedContainer.id}*{displayInfo.containerNumber}*
                      </span>
                    </div>

                    {/* SVG QR Code */}
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.625rem', color: 'var(--text-light)', display: 'block', marginBottom: '4px', fontWeight: 700 }}>QR SCAN</span>
                      <div style={{ width: '48px', height: '48px', border: '1px solid var(--border)', padding: '2px', borderRadius: '4px', backgroundColor: 'white' }}>
                        <svg width="42" height="42" viewBox="0 0 29 29" style={{ display: 'block' }}>
                          <path fill="black" d="M0,0 h7 v7 h-7 z M22,0 h7 v7 h-7 z M0,22 h7 v7 h-7 z M9,2 h2 v2 h-2 z M13,0 h3 v2 h-3 z M17,2 h3 v3 h-3 z M9,9 h3 v3 h-3 z M15,9 h3 v3 h-3 z M2,9 h3 v2 h-3 z M22,9 h2 v2 h-2 z M9,16 h2 v2 h-2 z M13,16 h4 v3 h-4 z M20,16 h2 v4 h-2 z M25,16 h3 v2 h-3 z M22,25 h4 v3 h-4 z M13,24 h3 v3 h-3 z" />
                        </svg>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Details list */}
                <div className="card" style={{ padding: '1rem', backgroundColor: 'white' }}>
                  <h4 style={{ fontSize: '0.8125rem', fontWeight: 700, borderBottom: '1px solid var(--border)', paddingBottom: '0.375rem', marginBottom: '0.75rem' }}>Stock Details & Location</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem', fontSize: '0.8125rem' }}>
                    
                    <div style={{ display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-light)' }}>Chemical Name</span>
                      <strong>{selectedContainer.chemicalName}</strong>
                    </div>

                    <div style={{ display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-light)' }}>CAS Registry</span>
                      <strong style={{ fontFamily: 'monospace' }}>{selectedContainer.casNumber}</strong>
                    </div>

                    <div style={{ display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-light)' }}>Stock Status</span>
                      <span className={`badge ${
                        currentStatus === 'In Stock' ? 'badge-success' : currentStatus === 'Expired' ? 'badge-warning' : 'badge-danger'
                      }`} style={{ fontSize: '0.65rem' }}>
                        {currentStatus}
                      </span>
                    </div>

                    <div style={{ display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-light)' }}>Current Volume</span>
                      <strong>{selectedContainer.quantity} / {selectedContainer.maxCapacity} {selectedContainer.unit}</strong>
                    </div>

                    <div style={{ display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-light)' }}>Min Safety Threshold</span>
                      <strong>{displayInfo.minQty} {selectedContainer.unit}</strong>
                    </div>

                    <div style={{ display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-light)' }}>Room Sector</span>
                      <strong>{selectedContainer.location.replace('Chemical Storage ', '')}</strong>
                    </div>

                    <div style={{ display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-light)' }}>Rack Location</span>
                      <strong>{displayInfo.rack}</strong>
                    </div>

                    <div style={{ display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-light)' }}>Batch Reference</span>
                      <strong style={{ fontFamily: 'monospace' }}>{displayInfo.batch}</strong>
                    </div>

                    <div style={{ display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-light)' }}>Supplier Vendor</span>
                      <strong>{selectedContainer.supplier}</strong>
                    </div>

                    <div style={{ display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-light)' }}>Storage Condition</span>
                      <strong>{displayInfo.condition}</strong>
                    </div>

                    <div style={{ display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-light)' }}>Shelf Life Range</span>
                      <strong>{displayInfo.shelf}</strong>
                    </div>

                    <div style={{ display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-light)' }}>Expiration Date</span>
                      <strong style={{ color: isExpired ? 'var(--danger)' : 'var(--text-main)' }}>{selectedContainer.expiryDate}</strong>
                    </div>

                  </div>
                </div>

              </div>
              <div className="drawer-footer" style={{ display: 'flex', gap: '0.5rem' }}>
                <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setSelectedContainer(null)}>Close Profile</button>
                <button className="btn btn-primary" style={{ flex: 1 }} onClick={(e) => handleOpenAdjust(selectedContainer, e)}>
                  Adjust Stock
                </button>
              </div>
            </div>
          </>
        );
      })()}

    </div>
  );
}
