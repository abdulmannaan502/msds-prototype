import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { MessageSquare, Send, Paperclip, Plus, ArrowUpRight, ShieldCheck, RefreshCw, Sparkles, AlertTriangle, AlertCircle, HelpCircle } from 'lucide-react';

export default function AiAssistant() {
  const { msdsList } = useApp();

  // Chat threads history state
  const [threads, setWorkflows] = useState([
    {
      id: 'thread-1',
      title: 'Sulfuric Acid Spill Safety',
      messages: [
        { sender: 'user', text: 'How should I clean a 98% Sulfuric Acid spill in the lab?' },
        { 
          sender: 'ai', 
          text: `### Concentrated Sulfuric Acid Spill Cleanup Protocol\n**Severity: CRITICAL CORROSIVE EXOTHERMIC RISK**\n\nTo clean a spill of **Sulfuric Acid, 98% (CAS 7664-93-9)**, execute the following steps immediately:\n\n1. **Evacuate & Isolate**: Immediately evacuate non-essential personnel from the spill radius. Prevent entry into sewer drains or water grids.\n2. **PPE Protection**: Ensure responders are equipped with *Heavy-Duty Butyl Gloves*, *Acid Apron*, and a *Full Face Shield* combined with goggles.\n3. **Neutralization Process**: Dilute carefully with cold water, then neutralize slowly with *soda ash (sodium carbonate)* or *lime*. Do NOT add water directly to concentrated pools without dilution, as it causes explosive steam spattering.\n4. **Recovery**: Absorb the neutralized slurry using dry sand or vermiculite. Place in sealed corrosive waste drums for transport.\n\n*Reference Document: MSDS-002 (OSHA Compliant Standard)*` 
        }
      ]
    },
    {
      id: 'thread-2',
      title: 'Formaldehyde PPE Check',
      messages: [
        { sender: 'user', text: 'What is the required PPE list for handling Formaldehyde Solution?' },
        { 
          sender: 'ai', 
          text: `### Required PPE Clearance: Formaldehyde Solution, 37%\n**Hazard Classification: Carcinogenic Reagent (CH2O)**\n\nAccording to MSDS-004, the following personal protective equipment is mandatory before handling this compound:\n\n* **Eye Protection**: Full Face Shield combined with safety chemical goggles.\n* **Hand Protection**: Double-layered heavy nitrile protective gloves.\n* **Body Protection**: Toxin-resistant lab apron/coat.\n* **Respiratory Protection**: HEPA/Charcoal vapor cartridge respirator mask.\n\n*Warning: Work exclusively under active fumehood exhaust systems.*` 
        }
      ]
    }
  ]);

  const [activeThreadId, setActiveThreadId] = useState('thread-1');
  const [inputText, setInputText] = useState('');
  const [isAiTyping, setIsAiTyping] = useState(false);
  const [attachedChemId, setAttachedChemId] = useState('all'); // 'all' or specific chem.id

  const messagesEndRef = useRef(null);

  // Auto scroll to bottom of chat
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [threads, activeThreadId, isAiTyping]);

  const activeThread = threads.find(t => t.id === activeThreadId) || threads[0];

  const handleSelectThread = (id) => {
    setActiveThreadId(id);
    setAttachedChemId('all');
  };

  const handleStartNewChat = () => {
    const newId = `thread-${Date.now()}`;
    const newThread = {
      id: newId,
      title: 'New Safety Query',
      messages: []
    };
    setWorkflows(prev => [newThread, ...prev]);
    setActiveThreadId(newId);
    setAttachedChemId('all');
  };

  // Automated RAG response matching from registry chemicals
  const generateMockResponse = (userInput, attachedId) => {
    const q = userInput.toLowerCase();
    
    // 1. Identify chemical
    let chem = null;
    if (attachedId !== 'all') {
      chem = msdsList.find(m => m.id === attachedId);
    } else {
      // search for name matches in query
      chem = msdsList.find(m => q.includes(m.chemicalName.toLowerCase()));
    }

    if (!chem) {
      return `I am the MSDS Safety AI Assistant. Please select a specific chemical from the attachments dropdown, or ask about a registered compound (e.g. *Acetone*, *Sulfuric Acid*, *Formaldehyde*, *Benzene*, *Methanol*, *THF*, *Hydrochloric Acid*, *Toluene*) to get instant GHS-compliant handling directives.`;
    }

    const name = chem.chemicalName;
    const cas = chem.casNumber;
    const ref = chem.id;

    // 2. Identify query topic
    if (q.match(/spill|clean|release|emergency|absorb/)) {
      return `### Emergency Accidental Release Protocol: ${name} (CAS ${cas})\n\n1. **Accidental Release Directives**: ${chem.accidentalRelease || 'Evacuate spill zone, isolate ignition sources.'}\n2. **Spill Clean-up Instructions**: ${chem.spillCleanup || 'Absorb with non-combustible sand or soil.'}\n3. **First Aid Emergency**: ${chem.firstAid || 'Wash skin with soap, flush eyes with water.'}\n\n*Reference Document: ${ref}*`;
    }
    
    if (q.match(/ppe|goggles|gloves|apron|shield|mask/)) {
      const ppeList = chem.requiredPpe ? chem.requiredPpe.map(p => `* **${p}**`).join('\n') : '* Standard safety goggles & gloves.';
      return `### Mandatory Personal Protective Equipment (PPE): ${name} (CAS ${cas})\n\nBefore handling this compound, responders must equip:\n\n${ppeList}\n\n*General Caution: ${chem.precautions || 'Verify ventilation systems before work.'}\n\n*Reference Document: ${ref}*`;
    }

    if (q.match(/store|storage|keep|locker|cabinet|segregate/)) {
      return `### Safe Storage Regulations: ${name} (CAS ${cas})\n\n1. **Storage Directive**: ${chem.storageInstructions || 'Store in standard ventilated cabinets.'}\n2. **Incompatible Chemicals**: ${chem.incompatibleChemicals || 'Strong oxidizers.'}\n3. **Climatic Temperature**: ${chem.storageTemp || '15°C to 25°C.'}\n4. **Shelf Life Limit**: ${chem.shelfLife || '36 Months.'}\n\n*Reference Document: ${ref}*`;
    }

    if (q.match(/transport|shipping|un|group|class/)) {
      const t = chem.transportInfo || { class: 'Class 9', packingGroup: 'Group III', shippingName: name.toUpperCase() };
      return `### DOT Transportation Specifications: ${name} (CAS ${cas})\n\n* **Proper Shipping Name**: ${t.shippingName || name.toUpperCase()}\n* **Hazard Classification**: ${t.class || 'Class 9'}\n* **Packing Group Designation**: ${t.packingGroup || 'Packing Group III'}\n* **Regulatory UN Code**: ${chem.unNumber || 'N/A'}\n\n*Reference Document: ${ref}*`;
    }

    if (q.match(/disposal|discard|waste|drain/)) {
      return `### Safe Disposal Directives: ${name} (CAS ${cas})\n\n* **Disposal Instructions**: ${chem.disposalInstructions || 'Neutralize and dispose of via licensed safety contractors.'}\n* **Environmental Hazards**: ${chem.environmentalHazards || 'Avoid release to the environment.'}\n\n*Reference Waste Code: RCRA guidelines apply.*\n\n*Reference Document: ${ref}*`;
    }

    if (q.match(/fire|extinguish|flame|water|foam/)) {
      return `### Firefighting & Extinguishing Protocols: ${name} (CAS ${cas})\n\n* **Extinguishing Media**: ${chem.fireFighting || 'Dry chemical, CO2, or water spray.'}\n* **NFPA Ratings**: Health: ${chem.nfpaRating?.health || 0} | Flammability: ${chem.nfpaRating?.flammability || 0} | Instability: ${chem.nfpaRating?.instability || 0}\n* **Volatile Flashpoint**: ${chem.flashPoint || 'N/A'}\n\n*Reference Document: ${ref}*`;
    }

    // Default summary response
    return `### Chemical Safety Summary: ${name} (CAS ${cas})\n\n* **Formula**: \`${chem.formula || 'N/A'}\`\n* **Synonyms**: *${chem.synonyms || 'N/A'}*\n* **Physical Properties**: Boiling Point: ${chem.boilingPoint || 'N/A'} | Density: ${chem.density || 'N/A'} | Flashpoint: ${chem.flashPoint || 'N/A'}\n* **GHS Classifications**: ${(chem.hazardClassification || []).join(', ')}\n* **General Safe Handling**: ${chem.precautions || 'Wear safety goggles.'}\n\n*Reference Document: ${ref}*`;
  };

  const handleSendMessage = () => {
    if (!inputText.trim()) return;

    const userText = inputText;
    setInputText('');

    // Add user message
    const userMsg = { sender: 'user', text: userText };
    const updatedMessages = [...activeThread.messages, userMsg];
    
    // Auto update thread title if it is the first query
    const threadTitle = activeThread.messages.length === 0 ? (userText.length > 24 ? userText.substring(0, 24) + '...' : userText) : activeThread.title;

    setWorkflows(prev => prev.map(t => 
      t.id === activeThreadId 
        ? { ...t, title: threadTitle, messages: updatedMessages } 
        : t
    ));

    // Show AI typing animation
    setIsAiTyping(true);

    setTimeout(() => {
      // Generate AI response
      const aiReplyText = generateMockResponse(userText, attachedChemId);
      const aiMsg = { sender: 'ai', text: aiReplyText };

      setWorkflows(prev => prev.map(t => 
        t.id === activeThreadId 
          ? { ...t, messages: [...updatedMessages, aiMsg] } 
          : t
      ));
      setIsAiTyping(false);
    }, 1200);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Suggested questions choices
  const suggestedQuestions = [
    { text: 'How should I clean a 98% Sulfuric Acid spill?', attachedId: 'MSDS-002' },
    { text: 'What PPE is required for handling Formaldehyde Solution?', attachedId: 'MSDS-004' },
    { text: 'What is the storage directive for Tetrahydrofuran (THF)?', attachedId: 'MSDS-007' },
    { text: 'What is the UN number for Benzene transportation?', attachedId: 'MSDS-006' }
  ];

  const handleSelectSuggestion = (suggest) => {
    setAttachedChemId(suggest.attachedId);
    setInputText(suggest.text);
  };

  return (
    <div className="ai-assistant-page animate-fade-in" style={{ height: 'calc(100vh - var(--header-height))', display: 'flex', backgroundColor: '#f8fafc', overflow: 'hidden' }}>
      
      {/* ================= LEFT COLUMN: CONVERSATION HISTORY ================= */}
      <aside style={{ width: '260px', backgroundColor: 'white', borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
        
        {/* New Chat Button */}
        <div style={{ padding: '1rem' }}>
          <button 
            className="btn btn-primary"
            style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', fontSize: '0.8125rem' }}
            onClick={handleStartNewChat}
          >
            <Plus size={16} /> New Chat Thread
          </button>
        </div>

        {/* Conversation list */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '0 0.5rem 1rem 0.5rem', display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <span style={{ fontSize: '0.6875rem', fontWeight: 800, color: 'var(--text-light)', padding: '0.5rem 0.5rem 0.25rem 0.5rem', display: 'block', textTransform: 'uppercase' }}>
            Chat History
          </span>
          
          {threads.map(t => {
            const isSelected = activeThreadId === t.id;
            return (
              <button
                key={t.id}
                onClick={() => handleSelectThread(t.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.625rem 0.75rem',
                  borderRadius: '6px',
                  border: 'none',
                  cursor: 'pointer',
                  width: '100%',
                  textAlign: 'left',
                  backgroundColor: isSelected ? 'var(--primary-light)' : 'transparent',
                  color: isSelected ? 'var(--primary)' : 'var(--text-main)',
                  fontWeight: isSelected ? 600 : 400,
                  fontSize: '0.78rem',
                  transition: 'background-color 0.1s ease',
                  overflow: 'hidden',
                  whiteSpace: 'nowrap',
                  textOverflow: 'ellipsis'
                }}
              >
                <MessageSquare size={14} style={{ flexShrink: 0 }} />
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{t.title}</span>
              </button>
            );
          })}
        </div>

        {/* Footer info */}
        <div style={{ padding: '0.75rem 1rem', borderTop: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.6875rem', color: 'var(--text-light)' }}>
          <Sparkles size={12} style={{ color: 'var(--primary)' }} />
          <span>Compliance Model: SDS-RAG-2026.1</span>
        </div>
      </aside>

      {/* ================= RIGHT COLUMN: CHAT WINDOW (CHATGPT STYLE) ================= */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%' }}>
        
        {/* Chat Header */}
        <div style={{ padding: '0.75rem 1.5rem', borderBottom: '1px solid var(--border)', backgroundColor: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--success)' }} />
            <strong style={{ fontSize: '0.875rem', color: 'var(--text-main)' }}>AI Safety Assistant</strong>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-light)', backgroundColor: '#eff6ff', padding: '1px 6px', borderRadius: '4px', fontWeight: 600 }}>OSHA Compliant</span>
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-light)' }}>
            Status: <strong style={{ color: 'var(--success)' }}>Ready</strong>
          </div>
        </div>

        {/* Message Feed Container */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem', backgroundColor: '#ffffff' }}>
          
          {/* Welcome Screen (If empty thread) */}
          {activeThread.messages.length === 0 && (
            <div style={{ maxWidth: '580px', margin: '3rem auto 0 auto', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.25rem' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: 'var(--primary-light)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem' }}>
                🤖
              </div>
              <div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>MSDS safety agent</h2>
                <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginTop: '0.375rem', lineHeight: 1.4 }}>
                  Ask any questions about GHS warnings, safety storage, EPA disposal, respirator masks, or DOT transport classes.
                </p>
              </div>

              {/* Grid of Suggested suggestions */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', width: '100%', marginTop: '1rem' }}>
                {suggestedQuestions.map((s, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSelectSuggestion(s)}
                    style={{
                      padding: '0.75rem 1rem',
                      borderRadius: '8px',
                      border: '1px solid var(--border)',
                      backgroundColor: '#f8fafc',
                      cursor: 'pointer',
                      textAlign: 'left',
                      fontSize: '0.75rem',
                      color: 'var(--text-main)',
                      fontWeight: 500,
                      transition: 'all 0.15s ease',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}
                    className="suggestion-card-btn"
                  >
                    <span>{s.text}</span>
                    <ArrowUpRight size={14} style={{ color: 'var(--text-light)', flexShrink: 0, marginLeft: '6px' }} />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Messages Bubble List */}
          {activeThread.messages.map((msg, idx) => {
            const isUser = msg.sender === 'user';
            return (
              <div 
                key={idx} 
                style={{ 
                  display: 'flex', 
                  gap: '1rem', 
                  maxWidth: '720px', 
                  width: '100%',
                  alignSelf: isUser ? 'flex-end' : 'flex-start',
                  flexDirection: isUser ? 'row-reverse' : 'row'
                }}
              >
                {/* Avatar Icon */}
                <div style={{ 
                  width: '32px', 
                  height: '32px', 
                  borderRadius: '50%', 
                  backgroundColor: isUser ? '#f1f5f9' : 'var(--primary-light)', 
                  color: isUser ? 'var(--text-muted)' : 'var(--primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 'bold',
                  fontSize: '0.78rem',
                  flexShrink: 0,
                  boxShadow: 'var(--shadow-sm)'
                }}>
                  {isUser ? 'U' : 'AI'}
                </div>

                {/* Message Bubble box */}
                <div style={{ 
                  flex: 1,
                  padding: '1rem 1.25rem', 
                  borderRadius: '12px', 
                  backgroundColor: isUser ? 'var(--primary-light)' : '#f8fafc', 
                  border: '1px solid var(--border)',
                  fontSize: '0.85rem',
                  color: 'var(--text-main)',
                  lineHeight: 1.45,
                  boxSizing: 'border-box'
                }}>
                  {/* Basic Custom Markdown Parser for high-fidelity structures */}
                  <div style={{ whiteSpace: 'pre-wrap' }}>
                    {msg.text.split('\n').map((line, i) => {
                      if (line.startsWith('### ')) {
                        return <h4 key={i} style={{ fontSize: '0.9375rem', fontWeight: 800, margin: '0.75rem 0 0.375rem 0', color: '#0f172a' }}>{line.replace('### ', '')}</h4>;
                      }
                      if (line.startsWith('**') && line.endsWith('**')) {
                        return <div key={i} style={{ fontWeight: 700, margin: '0.25rem 0', color: 'var(--danger)' }}>{line.replace(/\*\*/g, '')}</div>;
                      }
                      if (line.startsWith('* ')) {
                        return <li key={i} style={{ marginLeft: '1rem', listStyleType: 'disc', margin: '2px 0' }}>{line.replace('* ', '')}</li>;
                      }
                      if (line.match(/^\d+\.\s/)) {
                        return <div key={i} style={{ marginLeft: '1rem', margin: '4px 0' }}>{line}</div>;
                      }
                      return <p key={i} style={{ margin: '0 0 0.5rem 0' }}>{line}</p>;
                    })}
                  </div>
                </div>
              </div>
            );
          })}

          {/* AI Typing animation Bouncing dots */}
          {isAiTyping && (
            <div style={{ display: 'flex', gap: '1rem', alignSelf: 'flex-start', maxWidth: '720px', width: '100%' }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: 'var(--primary-light)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '0.78rem', flexShrink: 0 }}>
                AI
              </div>
              <div style={{ padding: '0.75rem 1.25rem', borderRadius: '12px', backgroundColor: '#f8fafc', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span className="dot-bounce" style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--text-light)', display: 'inline-block' }}></span>
                <span className="dot-bounce" style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--text-light)', display: 'inline-block', animationDelay: '0.2s' }}></span>
                <span className="dot-bounce" style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--text-light)', display: 'inline-block', animationDelay: '0.4s' }}></span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Bottom Input Area Container */}
        <div style={{ padding: '1rem 1.5rem', backgroundColor: 'white', borderTop: '1px solid var(--border)', flexShrink: 0 }}>
          
          <div style={{ maxWidth: '720px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            
            {/* Attachment references dropdown selector */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Paperclip size={14} style={{ color: 'var(--text-light)' }} />
              <span style={{ fontSize: '0.7rem', color: 'var(--text-light)', fontWeight: 600 }}>CONTEXT ATTACHMENT:</span>
              <select
                style={{
                  border: 'none',
                  background: 'none',
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  color: 'var(--primary)',
                  cursor: 'pointer',
                  outline: 'none',
                  padding: 0
                }}
                value={attachedChemId}
                onChange={(e) => setAttachedChemId(e.target.value)}
              >
                <option value="all">Query all registry sheets...</option>
                {msdsList.map(m => (
                  <option key={m.id} value={m.id}>{m.chemicalName} (CAS {m.casNumber})</option>
                ))}
              </select>
            </div>

            {/* Input Bar */}
            <div style={{ display: 'flex', gap: '0.5rem', position: 'relative' }}>
              <textarea
                className="form-control"
                rows="1"
                placeholder="Ask AI Safety Assistant... (e.g. PPE required for Sulfuric Acid)"
                style={{
                  borderRadius: '20px',
                  padding: '8px 3rem 8px 1rem',
                  fontSize: '0.85rem',
                  resize: 'none',
                  maxHeight: '120px',
                  lineHeight: '1.4'
                }}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={handleKeyDown}
              />
              <button
                onClick={handleSendMessage}
                disabled={!inputText.trim()}
                style={{
                  position: 'absolute',
                  right: '8px',
                  bottom: '6px',
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  backgroundColor: inputText.trim() ? 'var(--primary)' : '#e2e8f0',
                  color: 'white',
                  border: 'none',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'background-color 0.15s ease'
                }}
              >
                <Send size={14} />
              </button>
            </div>

            <div style={{ fontSize: '0.625rem', color: 'var(--text-light)', textAlign: 'center' }}>
              AI models can make errors. Double check critical safety parameters against official SDS documentation sheets.
            </div>

          </div>

        </div>

      </div>

    </div>
  );
}
