import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { Check, X, Clock, CheckCircle, FilePlus2, User, ShieldCheck, FileCheck2, AlertOctagon, HelpCircle, PenTool, Hash } from 'lucide-react';

export default function Approvals() {
  const { approvals, approveRequest, rejectRequest, departments, currentUser, triggerNotification } = useApp();
  const [activeSubTab, setActiveSubTab] = useState('Pending');
  const [selectedReqId, setSelectedReqId] = useState('');
  
  // Interactive Sign-off action states
  const [signOffComment, setSignOffComment] = useState('');
  const [signName, setSignName] = useState('');
  const [isSignChecked, setIsSignChecked] = useState(false);

  // Initial rich workflows data map
  const [workflows, setWorkflows] = useState({
    'APP-301': [
      { stage: 'Draft', status: 'Completed', actor: 'Dr. Aadhya Sharma', date: '2026-07-01 09:30 AM', comment: 'MSDS draft compiled from manufacturer safety sheets.', signature: 'A. Sharma', hash: 'SHA256-4b8c2d1a8e9f7a6b' },
      { stage: 'Under Review', status: 'Completed', actor: 'Arjun Mehta', date: '2026-07-02 11:15 AM', comment: 'Registry availability checked. No prior overlapping records.', signature: 'A. Mehta', hash: 'SHA256-9e8d7c6b5a4b3c2d' },
      { stage: 'Quality Review', status: 'Completed', actor: 'Dr. Meera Nair', date: '2026-07-03 02:40 PM', comment: 'NFPA and GHS hazard categories matched. Density values accurate.', signature: 'M. Nair', hash: 'SHA256-5a4b3c2d1e0f9a8b' },
      { stage: 'Safety Approval', status: 'Active', actor: 'Arjun Mehta', date: null, comment: null, signature: null, hash: null },
      { stage: 'Final Approval', status: 'Pending', actor: 'Board Director', date: null, comment: null, signature: null, hash: null },
      { stage: 'Published', status: 'Pending', actor: 'System Auto-Publish', date: null, comment: null, signature: null, hash: null }
    ],
    'APP-302': [
      { stage: 'Draft', status: 'Completed', actor: 'Prof. Vihaan Patel', date: '2026-07-03 10:00 AM', comment: 'Revised cancer definitions integrated based on 2026 guidelines.', signature: 'V. Patel', hash: 'SHA256-1a2b3c4d5e6f7a8b' },
      { stage: 'Under Review', status: 'Active', actor: 'Arjun Mehta', date: null, comment: null, signature: null, hash: null },
      { stage: 'Quality Review', status: 'Pending', actor: 'Dr. Meera Nair', date: null, comment: null, signature: null, hash: null },
      { stage: 'Safety Approval', status: 'Pending', actor: 'Safety Administrator', date: null, comment: null, signature: null, hash: null },
      { stage: 'Final Approval', status: 'Pending', actor: 'Board Director', date: null, comment: null, signature: null, hash: null },
      { stage: 'Published', status: 'Pending', actor: 'System Auto-Publish', date: null, comment: null, signature: null, hash: null }
    ],
    'APP-303': [
      { stage: 'Draft', status: 'Completed', actor: 'Rohan Deshmukh', date: '2026-06-20 08:30 AM', comment: 'HPLC calibration grade solvent entry.', signature: 'R. Deshmukh', hash: 'SHA256-9a8b7c6d5e4d3c2b' },
      { stage: 'Under Review', status: 'Completed', actor: 'Arjun Mehta', date: '2026-06-22 10:15 AM', comment: 'Inventory logs validated for Safe D allocation.', signature: 'A. Mehta', hash: 'SHA256-5e4d3c2b1a0f9e8d' },
      { stage: 'Quality Review', status: 'Completed', actor: 'Dr. Meera Nair', date: '2026-06-23 01:45 PM', comment: 'Flashpoint parameters verified (9.7°C).', signature: 'M. Nair', hash: 'SHA256-1f2e3d4c5b6a7a8b' },
      { stage: 'Safety Approval', status: 'Completed', actor: 'Prof. Vihaan Patel', date: '2026-06-24 11:30 AM', comment: 'Cabinet ventilation compatibility checks verified.', signature: 'V. Patel', hash: 'SHA256-7a8b9c0d1e2f3a4b' },
      { stage: 'Final Approval', status: 'Completed', actor: 'Arjun Mehta', date: '2026-06-25 04:00 PM', comment: 'Approved for integration into Safe D. Ensure fire guidelines are met.', signature: 'A. Mehta', hash: 'SHA256-3b2c1d0a9f8e7d6c' },
      { stage: 'Published', status: 'Completed', actor: 'System Auto-Publish', date: '2026-06-25 04:05 PM', comment: 'Document published in registry database.', signature: 'SYSTEM', hash: 'SHA256-fedcba9876543210' }
    ]
  });

  // Filter list by tab
  const filteredApprovals = approvals.filter(item => {
    if (activeSubTab === 'Pending') return item.status === 'Pending';
    return item.status === 'Approved' || item.status === 'Rejected';
  });

  // Auto select first item when list or tab updates
  useEffect(() => {
    if (filteredApprovals.length > 0) {
      // Keep selected if still in the filtered list
      const exists = filteredApprovals.some(r => r.id === selectedReqId);
      if (!exists) {
        setSelectedReqId(filteredApprovals[0].id);
      }
    } else {
      setSelectedReqId('');
    }
  }, [activeSubTab, approvals]);

  // Selected request object
  const selectedRequest = approvals.find(r => r.id === selectedReqId) || filteredApprovals[0];

  const currentWorkflowSteps = selectedRequest ? workflows[selectedRequest.id] || [
    { stage: 'Draft', status: 'Completed', actor: selectedRequest.requester, date: selectedRequest.requestDate, comment: 'Initial request submitted.', signature: selectedRequest.requester, hash: 'SHA256-DEFAULT' },
    { stage: 'Under Review', status: 'Active', actor: 'Safety Committee', date: null, comment: null, signature: null, hash: null }
  ] : [];

  // Active step in the workflow progress chain
  const activeStepIdx = currentWorkflowSteps.findIndex(s => s.status === 'Active');
  const activeStep = activeStepIdx !== -1 ? currentWorkflowSteps[activeStepIdx] : null;

  // Handle Approving a step
  const handleApproveStep = () => {
    if (!selectedRequest || !activeStep || !signName || !isSignChecked) return;

    const updatedSteps = [...currentWorkflowSteps];
    const stepToComplete = updatedSteps[activeStepIdx];
    
    // Complete current step
    stepToComplete.status = 'Completed';
    stepToComplete.date = new Date().toISOString().replace('T', ' ').slice(0, 16);
    stepToComplete.comment = signOffComment || 'Safety parameters validated and sign-off approved.';
    stepToComplete.signature = signName;
    stepToComplete.hash = `SHA256-${Math.random().toString(16).substring(2, 10)}${Math.random().toString(16).substring(2, 10)}`;

    // Advance to next step
    if (activeStepIdx + 1 < updatedSteps.length) {
      updatedSteps[activeStepIdx + 1].status = 'Active';
      // If we advanced to the Final Publish stage, complete the request!
      if (updatedSteps[activeStepIdx + 1].stage === 'Published') {
        updatedSteps[activeStepIdx + 1].status = 'Completed';
        updatedSteps[activeStepIdx + 1].date = new Date().toISOString().replace('T', ' ').slice(0, 16);
        updatedSteps[activeStepIdx + 1].comment = 'Document published to chemical registry.';
        updatedSteps[activeStepIdx + 1].signature = 'SYSTEM';
        updatedSteps[activeStepIdx + 1].hash = `SHA256-AUTO${Math.random().toString(16).substring(2, 10)}`;
        
        // Approve request in context
        approveRequest(selectedRequest.id, signOffComment);
        triggerNotification('Workflow Completed', `${selectedRequest.chemicalName} has been fully approved and published in the database.`, 'Success');
      } else {
        triggerNotification('Step Approved', `Safety workflow advanced to ${updatedSteps[activeStepIdx + 1].stage} step.`, 'Info');
      }
    }

    setWorkflows(prev => ({
      ...prev,
      [selectedRequest.id]: updatedSteps
    }));

    // Reset action form
    setSignOffComment('');
    setSignName('');
    setIsSignChecked(false);
  };

  // Handle Rejecting a step
  const handleRejectStep = () => {
    if (!selectedRequest || !activeStep || !signName || !isSignChecked) return;

    const updatedSteps = [...currentWorkflowSteps];
    
    // Set all remaining steps to pending/canceled
    updatedSteps.forEach((s, idx) => {
      if (idx >= activeStepIdx) {
        s.status = idx === activeStepIdx ? 'Rejected' : 'Canceled';
        s.date = idx === activeStepIdx ? new Date().toISOString().replace('T', ' ').slice(0, 16) : null;
        s.comment = idx === activeStepIdx ? (signOffComment || 'Request rejected during safety analysis.') : null;
        s.signature = idx === activeStepIdx ? signName : null;
        s.hash = idx === activeStepIdx ? `SHA256-REJ${Math.random().toString(16).substring(2, 8)}` : null;
      }
    });

    setWorkflows(prev => ({
      ...prev,
      [selectedRequest.id]: updatedSteps
    }));

    // Reject request in context
    rejectRequest(selectedRequest.id, signOffComment);
    triggerNotification('Request Rejected', `${selectedRequest.chemicalName} sign-off rejected by safety board.`, 'Warning');

    // Reset action form
    setSignOffComment('');
    setSignName('');
    setIsSignChecked(false);
  };

  return (
    <div className="approvals-page animate-fade-in" style={{ padding: '1.25rem', backgroundColor: '#f8fafc', minHeight: 'calc(100vh - var(--header-height))', display: 'flex', flexDirection: 'column' }}>
      
      {/* Page Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-main)' }}>Safety Workflows & Approvals</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
            Board sign-offs and regulatory approval queue for introducing chemical agents or revised safety data sheets.
          </p>
        </div>
      </div>

      {/* Sub Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem', marginBottom: '1rem' }}>
        <button 
          className={`btn ${activeSubTab === 'Pending' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ fontSize: '0.75rem', padding: '0.375rem 0.75rem', height: '32px' }}
          onClick={() => setActiveSubTab('Pending')}
        >
          <Clock size={14} /> Pending Review ({approvals.filter(a => a.status === 'Pending').length})
        </button>
        <button 
          className={`btn ${activeSubTab === 'History' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ fontSize: '0.75rem', padding: '0.375rem 0.75rem', height: '32px' }}
          onClick={() => setActiveSubTab('History')}
        >
          <CheckCircle size={14} /> Approval History ({approvals.filter(a => a.status !== 'Pending').length})
        </button>
      </div>

      {/* Split Layout Workspace */}
      <div style={{ display: 'flex', gap: '1.25rem', flex: 1 }}>
        
        {/* LEFT COLUMN: REQUESTS QUEUE */}
        <div style={{ width: '380px', display: 'flex', flexDirection: 'column', gap: '0.75rem', overflowY: 'auto' }}>
          {filteredApprovals.map(req => {
            const isSelected = selectedRequest?.id === req.id;
            const dept = departments.find(d => d.id === req.departmentId);
            
            return (
              <div 
                key={req.id} 
                className="card animate-fade-in" 
                onClick={() => setSelectedReqId(req.id)}
                style={{ 
                  padding: '1rem', 
                  backgroundColor: 'white', 
                  borderLeft: isSelected ? '4px solid var(--primary)' : '1px solid var(--border)', 
                  cursor: 'pointer',
                  boxShadow: isSelected ? 'var(--shadow-md)' : 'var(--shadow-sm)',
                  marginBottom: 0,
                  transition: 'all 0.15s ease'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.375rem' }}>
                  <span style={{ fontSize: '0.7rem', fontWeight: 700, padding: '1px 6px', backgroundColor: 'var(--primary-light)', color: 'var(--primary)', borderRadius: '4px', fontFamily: 'monospace' }}>
                    {req.id}
                  </span>
                  <span className={`badge ${
                    req.status === 'Pending' ? 'badge-warning' : req.status === 'Approved' ? 'badge-success' : 'badge-danger'
                  }`} style={{ fontSize: '0.6875rem' }}>
                    {req.status}
                  </span>
                </div>
                
                <h3 style={{ fontSize: '0.875rem', fontWeight: 800, color: 'var(--text-main)', margin: '0 0 0.25rem 0' }}>
                  {req.chemicalName}
                </h3>
                
                <span className="badge badge-info" style={{ fontSize: '0.6875rem', display: 'inline-block', marginBottom: '0.5rem' }}>{req.requestType}</span>

                <div style={{ fontSize: '0.75rem', color: 'var(--text-light)', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                  <div>CAS: <strong>{req.casNumber || 'N/A'}</strong></div>
                  <div>Requester: <strong>{req.requester}</strong> on {req.requestDate}</div>
                </div>
              </div>
            );
          })}

          {filteredApprovals.length === 0 && (
            <div className="card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-light)', backgroundColor: 'white' }}>
              No chemical approvals recorded under this section.
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: WORKFLOW INSPECTOR */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {selectedRequest ? (
            <div className="card animate-fade-in" style={{ padding: '1.5rem', backgroundColor: 'white', flex: 1, display: 'flex', flexDirection: 'column', gap: '1.25rem', marginBottom: 0 }}>
              
              {/* Selected Chemical details */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem' }}>
                <div>
                  <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
                    {selectedRequest.chemicalName}
                  </h2>
                  <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', margin: '0.25rem 0 0 0' }}>
                    {selectedRequest.description}
                  </p>
                </div>
                <div style={{ textAlign: 'right', fontSize: '0.75rem', color: 'var(--text-light)' }}>
                  <div>Registry Reference: <strong>{selectedRequest.id}</strong></div>
                  <div>Request Type: <strong>{selectedRequest.requestType}</strong></div>
                </div>
              </div>

              {/* HORIZONTAL WORKFLOW OVERVIEW TIMELINE */}
              <div style={{ backgroundColor: '#f8fafc', padding: '1rem', borderRadius: '8px', border: '1px solid var(--border)' }}>
                <span className="form-label" style={{ display: 'block', marginBottom: '1rem', fontWeight: 700 }}>Workflow Progression Path</span>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'relative', padding: '0 0.5rem' }}>
                  {/* Connecting background bar */}
                  <div style={{ position: 'absolute', top: '15px', left: '1.5rem', right: '1.5rem', height: '3px', backgroundColor: '#e2e8f0', zIndex: 1 }} />
                  
                  {currentWorkflowSteps.map((step, idx) => {
                    const isCompleted = step.status === 'Completed';
                    const isActive = step.status === 'Active';
                    const isRejected = step.status === 'Rejected';
                    const isCanceled = step.status === 'Canceled';
                    
                    let dotColor = '#cbd5e1'; // Grey
                    if (isCompleted) dotColor = 'var(--success)';
                    else if (isActive) dotColor = 'var(--primary)';
                    else if (isRejected) dotColor = 'var(--danger)';
                    else if (isCanceled) dotColor = '#ef4444';

                    return (
                      <div key={step.stage} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 2, flex: 1, position: 'relative' }}>
                        {/* Status Circle */}
                        <div style={{ 
                          width: '32px', 
                          height: '32px', 
                          borderRadius: '50%', 
                          backgroundColor: 'white', 
                          border: `3px solid ${dotColor}`, 
                          display: 'flex', 
                          alignItems: 'center', 
                          justifyContent: 'center',
                          boxShadow: 'var(--shadow-sm)'
                        }}>
                          {isCompleted ? (
                            <Check size={14} style={{ color: 'var(--success)', strokeWidth: 3 }} />
                          ) : isRejected ? (
                            <X size={14} style={{ color: 'var(--danger)', strokeWidth: 3 }} />
                          ) : isActive ? (
                            <div className="pulse-dot" style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--primary)' }} />
                          ) : (
                            <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#94a3b8' }} />
                          )}
                        </div>
                        {/* Step Label */}
                        <span style={{ 
                          fontSize: '0.6875rem', 
                          fontWeight: isCompleted || isActive ? 700 : 500, 
                          color: isCompleted ? 'var(--success)' : isActive ? 'var(--primary)' : isRejected ? 'var(--danger)' : 'var(--text-light)', 
                          marginTop: '0.375rem',
                          textAlign: 'center',
                          whiteSpace: 'nowrap'
                        }}>
                          {step.stage}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* VERTICAL AUDIT TRAIL LOGS */}
              <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.75rem', paddingRight: '4px' }}>
                <span className="form-label" style={{ fontWeight: 700, margin: 0 }}>Workflow Activity Audit Trail</span>

                {currentWorkflowSteps.map((step, idx) => {
                  const isCompleted = step.status === 'Completed';
                  const isActive = step.status === 'Active';
                  const isRejected = step.status === 'Rejected';
                  const isCanceled = step.status === 'Canceled';

                  if (isCanceled) return null;

                  return (
                    <div key={step.stage} style={{ display: 'flex', gap: '1rem', position: 'relative' }}>
                      {/* Left icon line indicator */}
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        <div style={{ 
                          width: '24px', 
                          height: '24px', 
                          borderRadius: '50%', 
                          backgroundColor: isCompleted ? '#ecfdf5' : isActive ? '#eff6ff' : isRejected ? '#fef2f2' : '#f1f5f9',
                          border: `2px solid ${isCompleted ? 'var(--success)' : isActive ? 'var(--primary)' : isRejected ? 'var(--danger)' : '#cbd5e1'}`,
                          display: 'flex', 
                          alignItems: 'center', 
                          justifyContent: 'center',
                          flexShrink: 0
                        }}>
                          {isCompleted ? <FileCheck2 size={12} style={{ color: 'var(--success)' }} /> : isRejected ? <AlertOctagon size={12} style={{ color: 'var(--danger)' }} /> : <Clock size={12} style={{ color: 'var(--primary)' }} />}
                        </div>
                        {idx !== currentWorkflowSteps.length - 1 && (
                          <div style={{ width: '2px', flex: 1, backgroundColor: '#e2e8f0', margin: '4px 0' }} />
                        )}
                      </div>

                      {/* Right Details box */}
                      <div style={{ 
                        flex: 1, 
                        padding: '0.75rem 1rem', 
                        borderRadius: '6px', 
                        border: '1px solid var(--border)',
                        backgroundColor: isActive ? '#f0f7ff' : '#ffffff',
                        borderLeft: `3px solid ${isCompleted ? 'var(--success)' : isActive ? 'var(--primary)' : isRejected ? 'var(--danger)' : '#cbd5e1'}`
                      }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <strong style={{ fontSize: '0.8125rem', color: 'var(--text-main)' }}>
                            {step.stage} Status: <span style={{ color: isCompleted ? 'var(--success)' : isActive ? 'var(--primary)' : 'var(--danger)' }}>{step.status}</span>
                          </strong>
                          {step.date && (
                            <span style={{ fontSize: '0.7rem', color: 'var(--text-light)' }}>{step.date}</span>
                          )}
                        </div>

                        {isCompleted || isRejected ? (
                          <div style={{ marginTop: '0.375rem', fontSize: '0.75rem' }}>
                            <div style={{ color: 'var(--text-muted)', fontStyle: 'italic', marginBottom: '0.5rem' }}>
                              "{step.comment}"
                            </div>
                            
                            {/* Electronic Signature Badge */}
                            {step.signature && (
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', backgroundColor: '#f8fafc', padding: '4px 8px', borderRadius: '4px', border: '1px solid #e2e8f0', display: 'inline-flex' }}>
                                <ShieldCheck size={14} style={{ color: 'var(--success)' }} />
                                <span style={{ color: 'var(--text-light)', fontWeight: 600 }}>Digitally Certified:</span>
                                <span style={{ 
                                  fontFamily: "'Brush Script MT', cursive, sans-serif", 
                                  fontSize: '0.9375rem', 
                                  color: 'var(--primary)',
                                  paddingRight: '6px',
                                  borderRight: '1px solid #dadce0'
                                }}>
                                  {step.signature}
                                </span>
                                <span style={{ fontFamily: 'monospace', fontSize: '0.625rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '2px' }}>
                                  <Hash size={10} /> {step.hash.substring(0, 14)}...
                                </span>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-light)', marginTop: '0.25rem' }}>
                            Awaiting validation from: <strong>{step.actor}</strong>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* INTERACTIVE ADMINISTRATIVE ACTION PANEL */}
              {selectedRequest.status === 'Pending' && activeStep && (
                <div style={{ borderTop: '2px solid var(--border)', paddingTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <PenTool size={16} style={{ color: 'var(--primary)' }} />
                    <span style={{ fontSize: '0.8125rem', fontWeight: 800, color: 'var(--text-main)' }}>Awaiting Your Administrative Sign-off ({activeStep.stage})</span>
                  </div>

                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label" style={{ fontSize: '0.7rem' }}>Sign-off Directives / Audit Remarks (Optional)</label>
                    <textarea 
                      className="form-control" 
                      rows="2" 
                      placeholder="Enter safety instructions or containment details..."
                      value={signOffComment}
                      onChange={(e) => setSignOffComment(e.target.value)}
                    />
                  </div>

                  <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
                    
                    {/* Electronic signature name input */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <label className="form-label" style={{ fontSize: '0.7rem', margin: 0 }}>Print Name to Sign:</label>
                      <input 
                        type="text" 
                        className="form-control" 
                        placeholder="e.g. Arjun Mehta" 
                        style={{ width: '180px', height: '28px', fontSize: '0.75rem', padding: '2px 8px' }}
                        value={signName}
                        onChange={(e) => setSignName(e.target.value)}
                      />
                    </div>

                    {/* Authorization checkbox */}
                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: 'var(--text-muted)', cursor: 'pointer', margin: 0 }}>
                      <input 
                        type="checkbox" 
                        checked={isSignChecked}
                        onChange={(e) => setIsSignChecked(e.target.checked)}
                      />
                      <span>Authorize electronic sign-off under OSHA standards</span>
                    </label>

                    {/* Actions buttons */}
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button 
                        className="btn btn-secondary btn-sm" 
                        disabled={!signName || !isSignChecked}
                        onClick={handleRejectStep}
                        style={{ height: '32px' }}
                      >
                        <X size={14} /> Reject Step
                      </button>
                      <button 
                        className="btn btn-primary btn-sm" 
                        disabled={!signName || !isSignChecked}
                        onClick={handleApproveStep}
                        style={{ height: '32px' }}
                      >
                        <Check size={14} /> Approve Step
                      </button>
                    </div>

                  </div>
                </div>
              )}

            </div>
          ) : (
            <div className="card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-light)', backgroundColor: 'white' }}>
              Select a safety request from the left queue to inspect the approval timeline.
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
