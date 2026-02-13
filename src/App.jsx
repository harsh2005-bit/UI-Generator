import React, { useState } from 'react';
import { planUI, generateCode, explainChanges } from './lib/agent';
import './App.css';

function App() {
  const [prompt, setPrompt] = useState('');
  const [messages, setMessages] = useState([
    { role: 'ai', content: 'Hi! I am your AI UI Architect. Describe a UI you want to build (e.g., "A modern dashboard with charts").' }
  ]);
  const [code, setCode] = useState('// Your generated code will appear here...');
  const [plan, setPlan] = useState(null);
  const [history, setHistory] = useState([]); // Store plan history
  const [isLoading, setIsLoading] = useState(false);
  const [previewKey, setPreviewKey] = useState(0);

  const handleUndo = async () => {
    if (history.length === 0) return;
    const previousPlan = history[history.length - 1]; // Get last plan
    const newHistory = history.slice(0, -1);
    
    setHistory(newHistory);
    setPlan(previousPlan);
    
    // Regenerate code for previous plan
    if (previousPlan) {
      const generatedCode = await generateCode(previousPlan);
      setCode(generatedCode);
      setMessages(prev => [...prev, { role: 'ai', content: "Rolled back to previous version." }]);
    } else {
      setCode('// Start by describing a UI...');
      setMessages(prev => [...prev, { role: 'ai', content: "Reset to empty state." }]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    // Add user message
    const newMessages = [...messages, { role: 'user', content: prompt }];
    setMessages(newMessages);
    setPrompt('');
    setIsLoading(true);

    try {
      // Save current plan to history before changing
      if (plan) {
        setHistory(prev => [...prev, plan]);
      }

      // 1. PLAN
      const newPlan = await planUI(prompt, plan);
      setPlan(newPlan);
      
      // 2. GENERATE
      const generatedCode = await generateCode(newPlan);
      setCode(generatedCode);
      
      // 3. EXPLAIN
      const explanation = await explainChanges(prompt, newPlan);
      setMessages([...newMessages, { role: 'ai', content: explanation }]);
      
    } catch (error) {
      console.error(error);
      setMessages([...newMessages, { role: 'ai', content: "Sorry, I encountered an error generating your UI." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCodeChange = (e) => {
    setCode(e.target.value);
  };

  const refreshPreview = () => {
    setPreviewKey(prev => prev + 1);
  };

  return (
    <div className="main-layout">
      {/* 1. Global Header */}
      <header className="app-header">
        <div className="header-left">
          <h1 className="app-logo">AI UI Generator</h1>
          <span className="mode-badge">Deterministic Mode</span>
        </div>

      </header>

      <div className="app-container">
        {/* Left: Chat */}
        <div className="panel chat-panel">
          <div className="panel-header">
            <h3>AI Architect</h3>
          </div>
          <div className="chat-history">
            {messages.map((msg, i) => (
              <div key={i} className={`message ${msg.role}`}>
                <div className="message-bubble">
                  {msg.role === 'ai' && <div className="message-identity">AI Architect</div>}
                  <p>{msg.content}</p>
                </div>
              </div>
            ))}
            {isLoading && <div className="message ai"><div className="message-bubble"><span className="loading-dots">Thinking...</span></div></div>}
          </div>
          <form onSubmit={handleSubmit} className="chat-input-area">
            <textarea 
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe your UI changes..."
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit(e);
                }
              }}
            />
            <div className="chat-actions">
              <button type="button" onClick={handleUndo} disabled={history.length === 0 || isLoading} className="secondary-btn">Undo</button>
              <button type="submit" disabled={isLoading} className="primary-btn">Send</button>
            </div>
          </form>
        </div>

        {/* Center: Code Editor */}
        <div className="panel code-panel">
          <div className="panel-header">
            <h3>Generated Code</h3>
            <button onClick={refreshPreview} className="secondary-btn run-btn">Run &gt;&gt;</button>
          </div>
          <textarea 
            className="code-editor"
            value={code}
            onChange={handleCodeChange}
            spellCheck="false"
          />
        </div>

        {/* Right: Live Preview */}
        <div className="panel preview-panel">
          <div className="panel-header">
             <h3>Live Preview</h3>
             <div className="live-indicator"></div>
          </div>
          <div className="preview-container">
             <LivePreview code={code} key={previewKey} />
          </div>
        </div>
      </div>
    </div>
  );
}

// ----------------------------------------------------------------------
// PREVIEW RENDERER
// ----------------------------------------------------------------------

const LivePreview = ({ code }) => {
  if (!code || code.startsWith('//')) return <div className="placeholder">Preview awaits code...</div>;

  const srcDoc = `
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <script src="https://unpkg.com/react@18/umd/react.development.js"></script>
        <script src="https://unpkg.com/react-dom@18/umd/react-dom.development.js"></script>
        <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
        
        <style>
          :root {
            /* Copied from src/components/ui/styles.css */
            --color-primary: #6366f1;
            --color-primary-hover: #4f46e5;
            --color-bg-app: #f8fafc;
            --color-bg-card: #ffffff;
            --color-text-main: #1e293b;
            --color-text-muted: #64748b;
            --color-border: #e2e8f0;
            --color-success: #10b981;
            --color-danger: #ef4444;

            --space-xs: 0.25rem;
            --space-sm: 0.5rem;
            --space-md: 1rem;
            --space-lg: 1.5rem;
            --space-xl: 2rem;

            --radius-sm: 0.375rem;
            --radius-md: 0.5rem;
            --radius-lg: 0.75rem;
            --shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.05);
            --shadow-lg: 0 10px 15px -3px rgb(0 0 0 / 0.1);
            
            --transition-fast: all 150ms cubic-bezier(0.4, 0, 0.2, 1);
            --text-sm: 0.875rem;
            --text-lg: 1.125rem;
          }

          * { box-sizing: border-box; margin: 0; padding: 0; }
          body { 
            font-family: 'Inter', system-ui, -apple-system, sans-serif; 
            background-color: var(--color-bg-app); 
            color: var(--color-text-main); 
            line-height: 1.5;
          }

          /* --- COMPONENTS --- */

          .ui-button {
            display: inline-flex; align-items: center; justify-content: center;
            padding: var(--space-sm) var(--space-md); border-radius: var(--radius-md);
            font-weight: 500; font-size: var(--text-sm); cursor: pointer;
            transition: var(--transition-fast); border: 1px solid transparent; gap: var(--space-sm);
          }
          .ui-button:active { transform: scale(0.98); }
          .ui-button-primary { background-color: var(--color-primary); color: white; }
          .ui-button-primary:hover { background-color: var(--color-primary-hover); }
          .ui-button-secondary { background-color: white; color: var(--color-text-main); border-color: var(--color-border); }
          .ui-button-secondary:hover { background-color: var(--color-bg-app); }
          .ui-button-ghost { background-color: transparent; color: var(--color-text-muted); }
          .ui-button-ghost:hover { background-color: rgba(99, 102, 241, 0.05); color: var(--color-primary); }

          .ui-card {
            background-color: var(--color-bg-card); border-radius: var(--radius-lg);
            box-shadow: 0 1px 3px rgba(0,0,0,0.05); border: 1px solid var(--color-border);
            padding: var(--space-lg);
          }
          .ui-card-title { font-size: var(--text-lg); font-weight: 600; margin-bottom: var(--space-xs); }
          .ui-card-description { font-size: var(--text-sm); color: var(--color-text-muted); }
          .ui-card-header { margin-bottom: var(--space-md); }

          .ui-input-group { display: flex; flex-direction: column; gap: var(--space-xs); margin-bottom: var(--space-md); }
          .ui-label { font-size: var(--text-sm); font-weight: 500; }
          .ui-input {
            padding: var(--space-sm) var(--space-md); border: 1px solid var(--color-border);
            border-radius: var(--radius-md); font-size: var(--text-sm); outline: none; width: 100%;
          }
          .ui-input:focus { border-color: var(--color-primary); box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.15); }

          .ui-table-container { width: 100%; overflow-x: auto; border: 1px solid var(--color-border); border-radius: var(--radius-md); }
          .ui-table { width: 100%; border-collapse: collapse; font-size: var(--text-sm); text-align: left; }
          .ui-table th { background: var(--color-bg-app); padding: 0.75rem 1rem; font-weight: 600; color: var(--color-text-muted); border-bottom: 1px solid var(--color-border); }
          .ui-table td { padding: 0.75rem 1rem; border-bottom: 1px solid var(--color-border); }

          .ui-modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 50; }
          .ui-modal { background: white; border-radius: var(--radius-lg); padding: var(--space-xl); width: 100%; max-width: 500px; box-shadow: var(--shadow-lg); }

          .ui-sidebar { width: 250px; height: 100%; background: white; border-right: 1px solid var(--color-border); padding: var(--space-md); display: flex; flex-direction: column; }
          .ui-sidebar-item { display: flex; align-items: center; gap: var(--space-md); padding: 0.5rem 1rem; color: var(--color-text-muted); text-decoration: none; border-radius: var(--radius-md); cursor: pointer; margin-bottom: 2px; }
          .ui-sidebar-item:hover, .ui-sidebar-item.active { background-color: rgba(99, 102, 241, 0.1); color: var(--color-primary); }

          .ui-navbar { height: 64px; background: white; border-bottom: 1px solid var(--color-border); display: flex; align-items: center; justify-content: space-between; padding: 0 var(--space-xl); }
          .ui-navbar-brand { font-weight: 700; font-size: var(--text-lg); color: var(--color-primary); }
          .ui-navbar-links { display: flex; gap: var(--space-lg); }
          .ui-navbar-link { color: var(--color-text-muted); text-decoration: none; font-size: var(--text-sm); font-weight: 500; }

          .ui-chart { display: flex; align-items: flex-end; gap: var(--space-sm); height: 200px; padding-top: var(--space-md); }
          .ui-chart-bar { flex: 1; background-color: var(--color-primary); border-radius: 4px 4px 0 0; opacity: 0.8; transition: height 0.3s; }
          .ui-chart-bar:hover { opacity: 1; }

          /* Utility Utils (Tailwind-like) */
          .flex { display: flex; }
          .flex-col { flex-direction: column; }
          .flex-1 { flex: 1; }
          .h-screen { height: 100vh; }
          .min-h-screen { min-height: 100vh; }
          .p-8 { padding: 2rem; }
          .gap-6 { gap: 1.5rem; }
          .grid { display: grid; }
          .grid-cols-1 { grid-template-columns: repeat(1, 1fr); }
          .w-full { width: 100%; }
          .max-w-md { max-width: 28rem; }
          .max-w-7xl { max-width: 80rem; margin: 0 auto; }
          .font-bold { font-weight: 700; }
          .text-2xl { font-size: 1.5rem; }
          .text-5xl { font-size: 3rem; }
          .text-center { text-align: center; }
          .justify-center { justify-content: center; }
          .items-center { align-items: center; }
          .bg-gray-50 { background-color: #f9fafb; }
          .bg-gray-100 { background-color: #f3f4f6; }
          .text-slate-900 { color: #0f172a; }
          .overflow-auto { overflow: auto; }
          
          @media (min-width: 768px) { .md\\:grid-cols-2 { grid-template-columns: repeat(2, 1fr); } .md\\:grid-cols-3 { grid-template-columns: repeat(3, 1fr); } }
        </style>
      </head>
      <body>
        <div id="root"></div>
        <script type="text/babel">
          const { useState, useEffect } = React;

          // --- MOCK COMPONENTS (SYNCED WITH SOURCE) ---

          const Button = ({ variant = 'primary', size = 'medium', className = '', onClick, children, ...props }) => {
            const baseClass = \`ui-button ui-button-\${variant} \${className}\`;
            return <button className={baseClass} onClick={onClick} {...props}>{children}</button>;
          };

          const Card = ({ title, description, children, className = '', ...props }) => (
            <div className={\`ui-card \${className}\`} {...props}>
              {(title || description) && <div className="ui-card-header">
                {title && <h3 className="ui-card-title">{title}</h3>}
                {description && <p className="ui-card-description">{description}</p>}
              </div>}
              <div>{children}</div>
            </div>
          );

          const Input = ({ label, type = 'text', placeholder, value, onChange, className = '', ...props }) => (
            <div className={\`ui-input-group \${className}\`}>
              {label && <label className="ui-label">{label}</label>}
              <input type={type} className="ui-input" placeholder={placeholder} value={value} onChange={onChange} {...props} />
            </div>
          );

          const Table = ({ headers, data, className = '' }) => (
            <div className={\`ui-table-container \${className}\`}>
              <table className="ui-table">
                <thead><tr>{(headers||[]).map((h,i) => <th key={i}>{h}</th>)}</tr></thead>
                <tbody>{(data||[]).map((row, i) => <tr key={i}>{Object.values(row).map((c,j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
              </table>
            </div>
          );

          const Modal = ({ isOpen, onClose, title, children }) => {
            if (!isOpen) return null;
            return (
              <div className="ui-modal-overlay" onClick={onClose}>
                <div className="ui-modal" onClick={e => e.stopPropagation()}>
                  <div style={{display:'flex',justifyContent:'space-between',marginBottom:'1rem'}}>
                     <h3 className="ui-card-title">{title}</h3>
                     <button onClick={onClose} style={{background:'none',border:'none',fontSize:'1.5rem',cursor:'pointer'}}>&times;</button>
                  </div>
                  {children}
                </div>
              </div>
            );
          };

          const Sidebar = ({ items, activeItem, onSelect, className = '' }) => (
            <div className={\`ui-sidebar \${className}\`}>
              {(items||[]).map((item, i) => (
                <a key={i} className={\`ui-sidebar-item \${activeItem === item.label ? 'active' : ''}\`}
                   onClick={(e) => { e.preventDefault(); onSelect && onSelect(item.label); }}>
                   {item.icon} {item.label}
                </a>
              ))}
            </div>
          );

          const Navbar = ({ logo, links, className = '' }) => (
            <div className={\`ui-navbar \${className}\`}>
              <div className="ui-navbar-brand">{logo}</div>
              <div className="ui-navbar-links">
                {(links||[]).map((l,i) => <a key={i} href={l.href} className="ui-navbar-link">{l.label}</a>)}
              </div>
            </div>
          );

          const Chart = ({ data, className = '' }) => {
            const max = data ? Math.max(...data) : 100;
            return (
              <div className={\`ui-chart \${className}\`}>
                {(data||[]).map((v,i) => (
                  <div key={i} className="ui-chart-bar" style={{height: (v/max)*100+'%', backgroundColor: \`hsl(\${i*40}, 70%, 50%)\`}} title={v}></div>
                ))}
              </div>
            );
          };

          // --- INJECTED CODE ---
          
          ${code
            .replace(/import .*;/g, '')
            .replace(/export default function GeneratedPage/, 'function GeneratedPage')
            .replace(/export default function/, 'function GeneratedPage')
          }

          // --- RENDER ---
          
          const root = ReactDOM.createRoot(document.getElementById('root'));
          if (typeof GeneratedPage !== 'undefined') {
             root.render(<GeneratedPage />);
          } else {
             root.render(<div style={{padding:'20px', color:'red'}}>Error: GeneratedPage component not found.</div>);
          }
        </script>
      </body>
    </html>
  `;

  return (
    <iframe 
      srcDoc={srcDoc} 
      style={{ width: '100%', height: '100%', border: 'none', background: '#f8fafc' }} 
      title="preview"
      sandbox="allow-scripts" 
    />
  );
}

export default App;
