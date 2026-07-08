import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { Search, Shield, Filter, ClipboardList, ArrowUp, ArrowDown, ChevronLeft, ChevronRight } from 'lucide-react';

export default function AuditLogs() {
  const { auditLogs } = useApp();
  
  // Search / Filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [filterModule, setFilterModule] = useState('All');
  const [filterSeverity, setFilterSeverity] = useState('All');

  // Sorting State
  const [sortField, setSortField] = useState('timestamp');
  const [sortDirection, setSortDirection] = useState('desc'); // default newest logs first

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 10;

  // Filtering & Sorting Logs logic
  const filteredAndSortedLogs = useMemo(() => {
    // 1. Filter
    const filtered = auditLogs.filter(log => {
      const matchesSearch = 
        log.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.details.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.id.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesModule = filterModule === 'All' || log.module === filterModule;
      
      const matchesSeverity = filterSeverity === 'All' || 
        (filterSeverity === 'Success' && log.status === 'Success') ||
        (filterSeverity === 'Warning' && log.status === 'Warning') ||
        (filterSeverity === 'Failed' && log.status === 'Failed');
        
      return matchesSearch && matchesModule && matchesSeverity;
    });

    // 2. Sort
    filtered.sort((a, b) => {
      let aVal = a[sortField] || '';
      let bVal = b[sortField] || '';

      if (sortField === 'timestamp') {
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
  }, [auditLogs, searchTerm, filterModule, filterSeverity, sortField, sortDirection]);

  // Pagination limits
  const totalPages = Math.ceil(filteredAndSortedLogs.length / rowsPerPage) || 1;
  const paginatedLogs = useMemo(() => {
    const start = (currentPage - 1) * rowsPerPage;
    return filteredAndSortedLogs.slice(start, start + rowsPerPage);
  }, [filteredAndSortedLogs, currentPage]);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
    setCurrentPage(1);
  };

  return (
    <div className="audit-logs-page animate-fade-in" style={{ padding: '1.25rem', backgroundColor: '#f8fafc', minHeight: 'calc(100vh - var(--header-height))', display: 'flex', flexDirection: 'column' }}>
      
      {/* Page Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexShrink: 0 }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-main)' }}>System Audit Logs</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
            Cryptographically sealed immutable log recording administrative changes, login attempts, approvals, and chemical edits.
          </p>
        </div>
      </div>

      {/* Filters Card */}
      <div className="card" style={{ padding: '0.75rem 1.25rem', display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', flexShrink: 0, backgroundColor: 'white' }}>
        
        {/* Search Input */}
        <div style={{ display: 'flex', flex: 1.5, minWidth: '280px', position: 'relative' }}>
          <Search size={14} style={{ position: 'absolute', left: '10px', top: '9px', color: 'var(--text-light)' }} />
          <input
            type="text"
            className="form-control"
            placeholder="Search log logs by actor, action, or details..."
            style={{ paddingLeft: '2rem', height: '32px', fontSize: '0.75rem' }}
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
          />
        </div>

        {/* Modules filter */}
        <div style={{ display: 'flex', gap: '1rem', flex: 1, minWidth: '300px', justifyContent: 'flex-end' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Module:</span>
            <select className="form-control" style={{ width: '140px', height: '32px', fontSize: '0.75rem', padding: '2px' }} value={filterModule} onChange={(e) => { setFilterModule(e.target.value); setCurrentPage(1); }}>
              <option value="All">All Modules</option>
              <option value="MSDS Repository">MSDS Registry</option>
              <option value="Chemical Inventory">Inventory</option>
              <option value="Risk Assessment">Risk (JSA)</option>
              <option value="Approvals">Approvals Queue</option>
              <option value="Users">User Accounts</option>
              <option value="Settings">System Config</option>
              <option value="Auth">Security / Auth</option>
            </select>
          </div>

          {/* Severity filter */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Status:</span>
            <select className="form-control" style={{ width: '120px', height: '32px', fontSize: '0.75rem', padding: '2px' }} value={filterSeverity} onChange={(e) => { setFilterSeverity(e.target.value); setCurrentPage(1); }}>
              <option value="All">All Statuses</option>
              <option value="Success">Success (Info)</option>
              <option value="Warning">Warning / Reject</option>
              <option value="Failed">Failed logins</option>
            </select>
          </div>
        </div>

      </div>

      {/* Logs datagrid card container */}
      <div className="card" style={{ padding: '1.25rem', backgroundColor: 'white', flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', marginBottom: 0 }}>
        <div className="table-container" style={{ flex: 1, overflowY: 'auto' }}>
          <table className="enterprise-table">
            <thead>
              <tr>
                <th style={{ cursor: 'pointer' }} onClick={() => handleSort('id')}>
                  Log ID {sortField === 'id' && (sortDirection === 'asc' ? <ArrowUp size={12} style={{ display: 'inline' }} /> : <ArrowDown size={12} style={{ display: 'inline' }} />)}
                </th>
                <th style={{ cursor: 'pointer' }} onClick={() => handleSort('timestamp')}>
                  Timestamp {sortField === 'timestamp' && (sortDirection === 'asc' ? <ArrowUp size={12} style={{ display: 'inline' }} /> : <ArrowDown size={12} style={{ display: 'inline' }} />)}
                </th>
                <th style={{ cursor: 'pointer' }} onClick={() => handleSort('username')}>
                  Operator Details {sortField === 'username' && (sortDirection === 'asc' ? <ArrowUp size={12} style={{ display: 'inline' }} /> : <ArrowDown size={12} style={{ display: 'inline' }} />)}
                </th>
                <th style={{ cursor: 'pointer' }} onClick={() => handleSort('action')}>
                  Action Triggered {sortField === 'action' && (sortDirection === 'asc' ? <ArrowUp size={12} style={{ display: 'inline' }} /> : <ArrowDown size={12} style={{ display: 'inline' }} />)}
                </th>
                <th style={{ cursor: 'pointer' }} onClick={() => handleSort('module')}>
                  Module {sortField === 'module' && (sortDirection === 'asc' ? <ArrowUp size={12} style={{ display: 'inline' }} /> : <ArrowDown size={12} style={{ display: 'inline' }} />)}
                </th>
                <th style={{ cursor: 'pointer' }} onClick={() => handleSort('status')}>
                  Outcome {sortField === 'status' && (sortDirection === 'asc' ? <ArrowUp size={12} style={{ display: 'inline' }} /> : <ArrowDown size={12} style={{ display: 'inline' }} />)}
                </th>
                <th>Host IP Address</th>
                <th style={{ width: '30%' }}>Context Details</th>
              </tr>
            </thead>
            <tbody>
              {paginatedLogs.map(log => (
                <tr key={log.id}>
                  <td style={{ fontFamily: 'monospace', fontWeight: 600, color: 'var(--text-muted)' }}>{log.id}</td>
                  <td style={{ fontSize: '0.8125rem', whiteSpace: 'nowrap' }}>
                    {log.timestamp.replace('T', ' ')}
                  </td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{log.username}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-light)' }}>{log.userRole}</div>
                  </td>
                  <td style={{ fontWeight: 600, fontSize: '0.8125rem' }}>{log.action}</td>
                  <td>
                    <span className="badge badge-info" style={{ fontSize: '0.6875rem' }}>{log.module}</span>
                  </td>
                  <td>
                    <span className={`badge ${
                      log.status === 'Success' ? 'badge-success' : log.status === 'Warning' ? 'badge-warning' : 'badge-danger'
                    }`} style={{ fontSize: '0.6875rem' }}>
                      {log.status}
                    </span>
                  </td>
                  <td style={{ fontFamily: 'monospace', fontSize: '0.75rem' }}>{log.ipAddress}</td>
                  <td style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', lineHeight: '1.3' }}>{log.details}</td>
                </tr>
              ))}

              {paginatedLogs.length === 0 && (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-light)' }}>
                    No system audit records match the search filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination controls */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border)' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-light)' }}>
            Showing <strong>{Math.min((currentPage - 1) * rowsPerPage + 1, filteredAndSortedLogs.length)}</strong> to <strong>{Math.min(currentPage * rowsPerPage, filteredAndSortedLogs.length)}</strong> of <strong>{filteredAndSortedLogs.length}</strong> logs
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

    </div>
  );
}
