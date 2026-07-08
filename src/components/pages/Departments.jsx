import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Users, Landmark, AlertOctagon, Heart, CheckCircle2, Shield } from 'lucide-react';

export default function Departments() {
  const { departments, inventory, msdsList } = useApp();
  const [selectedDept, setSelectedDept] = useState(null);

  // Group inventory by department ID
  const getDeptInventory = (deptId) => {
    return inventory.filter(item => item.departmentId === deptId);
  };

  return (
    <div className="departments-page animate-fade-in" style={{ padding: '1.5rem' }}>
      
      {/* Page Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-main)' }}>Departments Compliance</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Operational compliance indices, responsible personnel, and hazard inventory distributions per government division.
          </p>
        </div>
      </div>

      {/* Grid of Department Cards */}
      <div className="grid grid-cols-2" style={{ marginBottom: '2rem' }}>
        {departments.map(dept => {
          const deptInv = getDeptInventory(dept.id);
          // SVG Radial progress calculations
          const radius = 30;
          const strokeWidth = 6;
          const circumference = 2 * Math.PI * radius;
          const strokeDashoffset = circumference - (dept.complianceRate / 100) * circumference;

          return (
            <div key={dept.id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', marginBottom: 0, minHeight: '220px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <div style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary)', padding: '0.5rem', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', height: '40px', width: '40px' }}>
                    <Landmark size={20} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-main)' }}>{dept.name}</h3>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-light)', fontFamily: 'monospace' }}>Code: {dept.code} | ID: {dept.id}</span>
                  </div>
                </div>

                {/* Circular Gauge for Compliance Rate */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <svg width="70" height="70" style={{ transform: 'rotate(-90deg)' }}>
                    {/* Background Circle */}
                    <circle cx="35" cy="35" r={radius} fill="transparent" stroke="#f1f5f9" strokeWidth={strokeWidth} />
                    {/* Foreground Circle */}
                    <circle 
                      cx="35" 
                      cy="35" 
                      r={radius} 
                      fill="transparent" 
                      stroke={dept.complianceRate >= 95 ? 'var(--success)' : 'var(--warning)'} 
                      strokeWidth={strokeWidth}
                      strokeDasharray={circumference}
                      strokeDashoffset={strokeDashoffset}
                      strokeLinecap="round"
                    />
                  </svg>
                  <span style={{ position: 'absolute', marginTop: '22px', fontSize: '0.8125rem', fontWeight: 700 }}>
                    {dept.complianceRate}%
                  </span>
                </div>
              </div>

              {/* Department Statistics Section */}
              <div style={{ borderTop: '1px solid var(--border)', paddingTop: '0.875rem', marginTop: '1rem', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem', textAlign: 'center' }}>
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-light)', display: 'block' }}>Department Head</span>
                  <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-main)' }}>{dept.head}</span>
                </div>
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-light)', display: 'block' }}>Chemical Types</span>
                  <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-main)' }}>{dept.totalChemicals} Registered</span>
                </div>
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-light)', display: 'block' }}>Operational Risk</span>
                  <span className={`badge ${
                    dept.riskLevel === 'High' ? 'badge-danger' : dept.riskLevel === 'Medium' ? 'badge-warning' : 'badge-success'
                  }`} style={{ margin: '0.125rem auto 0' }}>
                    {dept.riskLevel} Risk
                  </span>
                </div>
              </div>

              {/* Action Button */}
              <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'flex-end' }}>
                <button className="btn btn-secondary btn-sm" style={{ width: '100%' }} onClick={() => setSelectedDept(dept)}>
                  Inspect Inventory Distribution
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* ================= DEPARTMENT INVENTORY SUB-TABLE ================= */}
      {selectedDept && (
        <div className="card animate-fade-in">
          <div className="card-title">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Shield size={18} style={{ color: 'var(--primary)' }} />
              <span>Safety Inventory Distribution: <strong>{selectedDept.name}</strong></span>
            </div>
            <button className="btn btn-secondary btn-sm" onClick={() => setSelectedDept(null)}>Close Inspection</button>
          </div>

          <div className="table-container">
            <table className="enterprise-table">
              <thead>
                <tr>
                  <th>Container ID</th>
                  <th>Chemical Name</th>
                  <th>CAS Number</th>
                  <th>Current Location</th>
                  <th>Stock Levels</th>
                  <th>Safety Standard</th>
                </tr>
              </thead>
              <tbody>
                {getDeptInventory(selectedDept.id).map(item => {
                  const msds = msdsList.find(m => m.id === item.msdsId);
                  
                  return (
                    <tr key={item.id}>
                      <td style={{ fontWeight: 600 }}>{item.id}</td>
                      <td>
                        <strong>{item.chemicalName}</strong>
                      </td>
                      <td style={{ fontFamily: 'monospace' }}>{item.casNumber}</td>
                      <td>{item.location}</td>
                      <td>
                        <span style={{ fontWeight: 500 }}>{item.quantity} / {item.maxCapacity} {item.unit}</span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '3px' }}>
                          {msds?.ghsPictograms.map(pic => (
                            <span key={pic} className="badge badge-danger" style={{ fontSize: '0.65rem', padding: '0px 4px' }}>{pic}</span>
                          ))}
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {getDeptInventory(selectedDept.id).length === 0 && (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-light)' }}>
                      No chemical assets currently stored in this department.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
}
