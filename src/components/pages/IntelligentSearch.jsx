import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { Search, X, Filter, ArrowUpDown, ChevronRight, Building, Tag, MapPin } from 'lucide-react';

export default function IntelligentSearch({ searchQuery, setSearchQuery, setActiveTab, setActiveMsdsId }) {
  const { msdsList } = useApp();

  // Helper callback ref to keep search inputs focused and place cursor at end during unmount transitions
  const focusInput = (el) => {
    if (el) {
      el.focus();
      const len = el.value.length;
      el.setSelectionRange(len, len);
    }
  };

  // Selected facets filter states
  const [selectedHazardClasses, setSelectedHazardClasses] = useState([]);
  const [selectedDepartments, setSelectedDepartments] = useState([]);
  const [selectedManufacturers, setSelectedManufacturers] = useState([]);
  const [selectedLocations, setSelectedLocations] = useState([]);

  // Sorting state
  const [sortBy, setSortBy] = useState('relevance'); // 'relevance', 'name-asc', 'name-desc', 'date-newest'

  // Helper function to highlight search queries in text
  const highlightText = (text, highlight) => {
    if (!text) return '';
    if (!highlight || !highlight.trim()) {
      return <span>{text}</span>;
    }
    // Escape special regex characters
    const escapedHighlight = highlight.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    const regex = new RegExp(`(${escapedHighlight})`, 'gi');
    const parts = text.split(regex);
    return (
      <span>
        {parts.map((part, i) => 
          regex.test(part) ? (
            <mark key={i} style={{ backgroundColor: '#fef08a', color: '#1e293b', padding: '0px 2px', borderRadius: '2px' }}>{part}</mark>
          ) : (
            part
          )
        )}
      </span>
    );
  };

  // Find all unique values in datasets for filters
  const uniqueFacets = useMemo(() => {
    const hazardClasses = new Set();
    const departments = new Set();
    const manufacturers = new Set();
    const locations = new Set();

    msdsList.forEach(m => {
      if (m.ghsPictograms) m.ghsPictograms.forEach(h => hazardClasses.add(h));
      if (m.departmentName) departments.add(m.departmentName);
      if (m.manufacturer) manufacturers.add(m.manufacturer);
      
      // Extract location category (e.g. Room A, Locker B)
      if (m.storageLocation) {
        if (m.storageLocation.includes('Room A')) locations.add('Room A (Flammables)');
        else if (m.storageLocation.includes('Locker B')) locations.add('Cabinet B (Acids)');
        else if (m.storageLocation.includes('Shelf C')) locations.add('Shelf C (Solids)');
        else if (m.storageLocation.includes('Safe D')) locations.add('Safe D (Toxics)');
        else locations.add('Other storage zones');
      }
    });

    return {
      hazardClasses: Array.from(hazardClasses),
      departments: Array.from(departments),
      manufacturers: Array.from(manufacturers),
      locations: Array.from(locations)
    };
  }, [msdsList]);

  // Handle filter checkbox toggles
  const handleToggleFacet = (category, value) => {
    const setters = {
      hazard: [selectedHazardClasses, setSelectedHazardClasses],
      dept: [selectedDepartments, setSelectedDepartments],
      mfg: [selectedManufacturers, setSelectedManufacturers],
      loc: [selectedLocations, setSelectedLocations]
    };
    const [currentList, setter] = setters[category];
    if (currentList.includes(value)) {
      setter(currentList.filter(item => item !== value));
    } else {
      setter([...currentList, value]);
    }
  };

  const handleClearFilters = () => {
    setSelectedHazardClasses([]);
    setSelectedDepartments([]);
    setSelectedManufacturers([]);
    setSelectedLocations([]);
  };

  // Perform search scoring, filtering, and sorting
  const results = useMemo(() => {
    const start = performance.now();
    
    // 1. Filter by query
    let filtered = msdsList.map(chem => {
      let score = 0;
      if (!searchQuery || !searchQuery.trim()) {
        return { chem, score: 1 };
      }
      
      const q = searchQuery.toLowerCase();
      
      // Compute relevance score priority
      if (chem.chemicalName.toLowerCase() === q) score += 100;
      else if (chem.chemicalName.toLowerCase().includes(q)) score += 40;

      if (chem.casNumber.toLowerCase().includes(q)) score += 35;
      if (chem.unNumber.toLowerCase().includes(q)) score += 30;

      if (chem.manufacturer.toLowerCase().includes(q)) score += 15;
      if (chem.departmentName.toLowerCase().includes(q)) score += 10;
      if (chem.storageLocation.toLowerCase().includes(q)) score += 10;

      if (chem.hazardClassification && chem.hazardClassification.some(h => h.toLowerCase().includes(q))) {
        score += 15;
      }
      if (chem.synonyms && chem.synonyms.toLowerCase().includes(q)) {
        score += 10;
      }

      return { chem, score };
    }).filter(item => item.score > 0);

    // 2. Filter by facets
    if (selectedHazardClasses.length > 0) {
      filtered = filtered.filter(item => 
        item.chem.ghsPictograms && item.chem.ghsPictograms.some(h => selectedHazardClasses.includes(h))
      );
    }
    if (selectedDepartments.length > 0) {
      filtered = filtered.filter(item => selectedDepartments.includes(item.chem.departmentName));
    }
    if (selectedManufacturers.length > 0) {
      filtered = filtered.filter(item => selectedManufacturers.includes(item.chem.manufacturer));
    }
    if (selectedLocations.length > 0) {
      filtered = filtered.filter(item => {
        const loc = item.chem.storageLocation;
        return selectedLocations.some(sel => {
          if (sel.includes('Room A') && loc.includes('Room A')) return true;
          if (sel.includes('Locker B') && loc.includes('Locker B')) return true;
          if (sel.includes('Shelf C') && loc.includes('Shelf C')) return true;
          if (sel.includes('Safe D') && loc.includes('Safe D')) return true;
          if (sel.includes('Other') && !loc.match(/Room A|Locker B|Shelf C|Safe D/)) return true;
          return false;
        });
      });
    }

    // 3. Sort results
    const sorted = [...filtered].sort((a, b) => {
      if (sortBy === 'relevance') {
        return b.score - a.score;
      }
      if (sortBy === 'name-asc') {
        return a.chem.chemicalName.localeCompare(b.chem.chemicalName);
      }
      if (sortBy === 'name-desc') {
        return b.chem.chemicalName.localeCompare(a.chem.chemicalName);
      }
      if (sortBy === 'date-newest') {
        return new Date(b.chem.revisionDate) - new Date(a.chem.revisionDate);
      }
      return 0;
    });

    const duration = ((performance.now() - start) / 1000).toFixed(4);

    return {
      items: sorted.map(i => i.chem),
      duration,
      count: sorted.length
    };
  }, [searchQuery, selectedHazardClasses, selectedDepartments, selectedManufacturers, selectedLocations, sortBy, msdsList]);

  // Navigate to chemical page
  const handleOpenMsds = (id) => {
    setActiveMsdsId(id);
    setActiveTab('MSDS Details');
  };

  const hasQuery = searchQuery && searchQuery.trim().length > 0;

  return (
    <div style={{ minHeight: 'calc(100vh - var(--header-height))', display: 'flex', flexDirection: 'column', backgroundColor: 'white' }}>
      
      {/* ================= CASE 1: SEARCH PAGE EMPTY INITIAL STATE (GOOGLE HOME STYLE) ================= */}
      {!hasQuery ? (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem 1.5rem', marginTop: '-30px' }}>
          
          {/* Logo brand */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.75rem' }}>
            <span style={{ fontSize: '2.5rem', fontWeight: 800, letterSpacing: '-0.03em' }}>
              <span style={{ color: '#4285F4' }}>G</span>
              <span style={{ color: '#EA4335' }}>o</span>
              <span style={{ color: '#FBBC05' }}>o</span>
              <span style={{ color: '#4285F4' }}>g</span>
              <span style={{ color: '#34A853' }}>l</span>
              <span style={{ color: '#EA4335' }}>e</span>
            </span>
            <span style={{ fontSize: '1.75rem', fontWeight: 300, color: '#5f6368', paddingLeft: '4px', borderLeft: '1px solid #dadce0', marginLeft: '6px' }}>
              MSDS Search
            </span>
          </div>

          {/* Search box center */}
          <div style={{ position: 'relative', width: '100%', maxWidth: '580px', marginBottom: '1.5rem' }}>
            <Search size={20} style={{ position: 'absolute', left: '16px', top: '14px', color: '#9aa0a6' }} />
            <input
              ref={focusInput}
              type="text"
              className="form-control"
              placeholder="Search registry by chemical, CAS, UN registry, or manufacturer..."
              style={{
                width: '100%',
                height: '48px',
                borderRadius: '24px',
                padding: '0 3rem 0 3.25rem',
                border: '1px solid #dfe1e5',
                boxShadow: '0 1px 6px rgba(32,33,36,0.1)',
                fontSize: '0.9375rem',
                backgroundColor: 'white'
              }}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                style={{ position: 'absolute', right: '16px', top: '14px', border: 'none', background: 'none', cursor: 'pointer', color: '#9aa0a6' }}
              >
                <X size={20} />
              </button>
            )}
          </div>

          {/* Helper search guidelines tag */}
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center', fontSize: '0.8125rem', color: '#5f6368' }}>
            <span>Popular:</span>
            <button className="link-btn" onClick={() => setSearchQuery('Acid')}>Acid</button>
            <span>•</span>
            <button className="link-btn" onClick={() => setSearchQuery('Flammable')}>Flammable</button>
            <span>•</span>
            <button className="link-btn" onClick={() => setSearchQuery('7664-93-9')}>7664-93-9</button>
            <span>•</span>
            <button className="link-btn" onClick={() => setSearchQuery('Sigma-Aldrich')}>Sigma-Aldrich</button>
          </div>

        </div>
      ) : (
        /* ================= CASE 2: RESULTS LAYOUT (GOOGLE SEARCH RESULTS PAGE STYLE) ================= */
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          
          {/* Top Search bar details */}
          <div style={{ borderBottom: '1px solid #dadce0', padding: '1rem 1.5rem', backgroundColor: '#f8fafc', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '2px', cursor: 'pointer' }} onClick={() => setSearchQuery('')}>
              <span style={{ fontSize: '1.25rem', fontWeight: 800, letterSpacing: '-0.03em' }}>
                <span style={{ color: '#4285F4' }}>G</span>
                <span style={{ color: '#EA4335' }}>o</span>
                <span style={{ color: '#FBBC05' }}>o</span>
                <span style={{ color: '#4285F4' }}>g</span>
                <span style={{ color: '#34A853' }}>l</span>
                <span style={{ color: '#EA4335' }}>e</span>
              </span>
            </div>
            
            <div style={{ position: 'relative', width: '100%', maxWidth: '520px' }}>
              <Search size={16} style={{ position: 'absolute', left: '14px', top: '10px', color: '#9aa0a6' }} />
              <input
                ref={focusInput}
                type="text"
                className="form-control"
                placeholder="Search database..."
                style={{
                  height: '36px',
                  borderRadius: '18px',
                  padding: '0 2.5rem 0 2.5rem',
                  border: '1px solid #dfe1e5',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                  fontSize: '0.875rem'
                }}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  style={{ position: 'absolute', right: '12px', top: '10px', border: 'none', background: 'none', cursor: 'pointer', color: '#9aa0a6' }}
                >
                  <X size={16} />
                </button>
              )}
            </div>
          </div>

          {/* Stats Bar */}
          <div style={{ padding: '0.5rem 1.5rem', borderBottom: '1px solid #f1f5f9', fontSize: '0.75rem', color: '#70757a', backgroundColor: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              About {results.count} results ({results.duration} seconds)
            </div>
            
            {/* Sorting controls */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <ArrowUpDown size={12} />
              <span>Sort by:</span>
              <select 
                style={{ border: 'none', background: 'none', fontWeight: 600, color: 'var(--primary)', cursor: 'pointer', fontSize: '0.75rem', outline: 'none' }}
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="relevance">Relevance Score</option>
                <option value="name-asc">Chemical Name (A-Z)</option>
                <option value="name-desc">Chemical Name (Z-A)</option>
                <option value="date-newest">Revision Date</option>
              </select>
            </div>
          </div>

          {/* Main workspace layout */}
          <div style={{ flex: 1, display: 'flex', backgroundColor: '#ffffff' }}>
            
            {/* LEFT SIDEBAR: FILTERS / FACET NAVIGATION */}
            <aside style={{ width: '250px', borderRight: '1px solid #eaeaea', padding: '1.25rem', backgroundColor: '#f8fafc', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 800, fontSize: '0.8125rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Filter size={14} /> FACET FILTERS
                </span>
                {(selectedHazardClasses.length > 0 || selectedDepartments.length > 0 || selectedManufacturers.length > 0 || selectedLocations.length > 0) && (
                  <button className="link-btn" style={{ fontSize: '0.75rem' }} onClick={handleClearFilters}>
                    Clear All
                  </button>
                )}
              </div>

              {/* Facet Category 1: GHS Hazard Pictogram */}
              <div style={{ borderBottom: '1px solid #e5e7eb', paddingBottom: '0.75rem' }}>
                <h4 style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>Hazard Class</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {uniqueFacets.hazardClasses.map(h => (
                    <label key={h} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.75rem', color: '#374151', cursor: 'pointer' }}>
                      <input 
                        type="checkbox" 
                        checked={selectedHazardClasses.includes(h)} 
                        onChange={() => handleToggleFacet('hazard', h)} 
                      />
                      <span style={{ textTransform: 'capitalize' }}>{h}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Facet Category 2: Department */}
              <div style={{ borderBottom: '1px solid #e5e7eb', paddingBottom: '0.75rem' }}>
                <h4 style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>Department</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {uniqueFacets.departments.map(d => (
                    <label key={d} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.75rem', color: '#374151', cursor: 'pointer' }}>
                      <input 
                        type="checkbox" 
                        checked={selectedDepartments.includes(d)} 
                        onChange={() => handleToggleFacet('dept', d)} 
                      />
                      <span>{d}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Facet Category 3: Storage Location */}
              <div style={{ borderBottom: '1px solid #e5e7eb', paddingBottom: '0.75rem' }}>
                <h4 style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>Storage Vault</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {uniqueFacets.locations.map(l => (
                    <label key={l} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.75rem', color: '#374151', cursor: 'pointer' }}>
                      <input 
                        type="checkbox" 
                        checked={selectedLocations.includes(l)} 
                        onChange={() => handleToggleFacet('loc', l)} 
                      />
                      <span>{l}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Facet Category 4: Manufacturer */}
              <div>
                <h4 style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>Manufacturer</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {uniqueFacets.manufacturers.map(m => (
                    <label key={m} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.75rem', color: '#374151', cursor: 'pointer' }}>
                      <input 
                        type="checkbox" 
                        checked={selectedManufacturers.includes(m)} 
                        onChange={() => handleToggleFacet('mfg', m)} 
                      />
                      <span style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>{m}</span>
                    </label>
                  ))}
                </div>
              </div>

            </aside>

            {/* RIGHT COLUMN: SEARCH RESULTS */}
            <div style={{ flex: 1, padding: '1.25rem 2.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem', overflowY: 'auto' }}>
              
              {results.count === 0 ? (
                <div style={{ padding: '3rem 0', textAlign: 'center', color: 'var(--text-light)' }}>
                  <p style={{ fontSize: '1rem', fontWeight: 600 }}>Your search - <strong>{searchQuery}</strong> - did not match any chemical documents.</p>
                  <p style={{ fontSize: '0.8125rem', marginTop: '0.5rem' }}>Suggestions: Check spelling, search by numeric CAS (e.g. 67-64-1), or clear filters.</p>
                </div>
              ) : (
                results.items.map(chem => (
                  <div key={chem.id} style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', maxWidth: '650px' }}>
                    
                    {/* Breadcrumbs */}
                    <div style={{ fontSize: '0.75rem', color: '#202124', display: 'flex', alignItems: 'center', gap: '4px', whiteSpace: 'nowrap' }}>
                      <span>Registry</span>
                      <ChevronRight size={10} style={{ color: '#70757a' }} />
                      <span>{chem.departmentName}</span>
                      <ChevronRight size={10} style={{ color: '#70757a' }} />
                      <span style={{ color: '#5f6368' }}>{chem.storageLocation.split(' ').slice(-2).join(' ')}</span>
                    </div>

                    {/* Google result link */}
                    <button 
                      onClick={() => handleOpenMsds(chem.id)}
                      style={{
                        background: 'none',
                        border: 'none',
                        padding: 0,
                        textAlign: 'left',
                        cursor: 'pointer',
                        color: '#1a0dab',
                        fontSize: '1.125rem',
                        fontWeight: 500,
                        textDecoration: 'none',
                        lineHeight: 1.3
                      }}
                      className="search-link-title"
                    >
                      {highlightText(chem.chemicalName, searchQuery)}
                    </button>

                    {/* Snippet / Description matches */}
                    <p style={{ fontSize: '0.8125rem', color: '#4d5156', lineHeight: 1.4, margin: '2px 0 4px 0' }}>
                      {highlightText(chem.description, searchQuery)}
                    </p>

                    {/* Spec tags matching attributes */}
                    <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', fontSize: '0.75rem', color: '#70757a' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Tag size={12} /> CAS: {highlightText(chem.casNumber, searchQuery)}
                      </span>
                      <span>•</span>
                      <span>UN: {highlightText(chem.unNumber, searchQuery)}</span>
                      <span>•</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Building size={12} /> Manufacturer: {highlightText(chem.manufacturer, searchQuery)}
                      </span>
                      <span>•</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <MapPin size={12} /> Loc: {highlightText(chem.storageLocation, searchQuery)}
                      </span>
                    </div>

                    {/* Status and Risk Badges */}
                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '6px', alignItems: 'center' }}>
                      <span className={`badge ${chem.riskLevel === 'Extreme' || chem.riskLevel === 'High' ? 'badge-danger' : 'badge-warning'}`} style={{ fontSize: '0.6875rem', padding: '2px 8px' }}>
                        {chem.riskLevel} Risk
                      </span>
                      <span className="badge badge-success" style={{ fontSize: '0.6875rem', padding: '2px 8px' }}>
                        {chem.status}
                      </span>
                    </div>

                    <div style={{ borderBottom: '1px solid #f1f5f9', marginTop: '0.75rem' }} />
                  </div>
                ))
              )}

            </div>

          </div>

        </div>
      )}

    </div>
  );
}
