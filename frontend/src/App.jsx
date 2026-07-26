import React, { useState, useEffect } from 'react';
import { 
  Home, Grid, BarChart2, FileText, List, Settings, Bell, HelpCircle, LogOut, 
  ChevronDown, Search, Folder
} from 'lucide-react';

import LiveOverview from './components/LiveOverview';
import DigitalTwin from './components/DigitalTwin';
import ExplainabilityView from './components/ExplainabilityView';
import DecisionSupport from './components/DecisionSupport';
import HistoricalCases from './components/HistoricalCases';
import EdaView from './components/EdaView';

export default function App() {
  const [activeTab, setActiveTab] = useState('explain'); // Default to SHAP view as per reference UI
  const [latestState, setLatestState] = useState(null);
  const [predictions, setPredictions] = useState(null);
  const [historyData, setHistoryData] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const stateRes = await fetch('/api/latest-state').then(r => r.json());
      const predRes = await fetch('/api/predict', { method: 'POST' }).then(r => r.json());

      setLatestState(stateRes.latest);
      setHistoryData(stateRes.recent_history || []);
      setPredictions(predRes);
    } catch (err) {
      console.error("API error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="app-container">
      {/* Left Icon Navigation Sidebar */}
      <aside className="left-sidebar">
        <div>
          <div className="sidebar-logo">
            <BarChart2 color="#ffffff" size={24} />
          </div>

          <nav className="sidebar-nav">
            <button 
              className={`sidebar-icon-btn ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => setActiveTab('overview')}
              title="Live Monitor"
            >
              <Home size={20} />
            </button>

            <button 
              className={`sidebar-icon-btn ${activeTab === 'digital-twin' ? 'active' : ''}`}
              onClick={() => setActiveTab('digital-twin')}
              title="Digital Twin Simulator"
            >
              <Grid size={20} />
            </button>

            <button 
              className={`sidebar-icon-btn ${activeTab === 'explain' ? 'active' : ''}`}
              onClick={() => setActiveTab('explain')}
              title="SHAP Explainability"
            >
              <BarChart2 size={20} />
            </button>

            <button 
              className={`sidebar-icon-btn ${activeTab === 'decision' ? 'active' : ''}`}
              onClick={() => setActiveTab('decision')}
              title="AI Operator Assistant"
            >
              <FileText size={20} />
            </button>

            <button 
              className={`sidebar-icon-btn ${activeTab === 'history' ? 'active' : ''}`}
              onClick={() => setActiveTab('history')}
              title="Historical Audit Log"
            >
              <List size={20} />
            </button>

            <button 
              className={`sidebar-icon-btn ${activeTab === 'eda' ? 'active' : ''}`}
              onClick={() => setActiveTab('eda')}
              title="EDA Stats"
            >
              <Settings size={20} />
            </button>
          </nav>
        </div>

        {/* Bottom Sidebar Utility Buttons */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center' }}>
          <button className="sidebar-icon-btn" title="Notifications">
            <Bell size={20} />
            <span className="sidebar-badge">1</span>
          </button>
          <button className="sidebar-icon-btn" title="Help & Guides">
            <HelpCircle size={20} />
          </button>
          <button className="sidebar-icon-btn" title="Exit">
            <LogOut size={20} />
          </button>
        </div>
      </aside>

      {/* Main App Content View Area */}
      <div className="main-content">
        {/* Top Control Strip */}
        <header className="top-header">
          <div className="top-header-title">
            <h2>SHAP MODEL EXPLAINABILITY & ROOT CAUSE ANALYSIS</h2>
            <div className="top-header-subtitle">
              Industrial AI Insights - Asset: Paper Machine PM-4 | Failure Prediction Model
            </div>
          </div>

          <div className="header-controls">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              <span>Time Range:</span>
              <select className="dropdown-select" defaultValue="24h">
                <option value="24h">Last 24 Hrs</option>
                <option value="12h">Last 12 Hrs</option>
                <option value="1h">Last 1 Hr</option>
              </select>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              <span>Asset:</span>
              <select className="dropdown-select" defaultValue="pm4">
                <option value="pm4">Paper Machine</option>
                <option value="pm1">Dryer Section</option>
                <option value="pm2">Headbox</option>
              </select>
            </div>

            <button className="sidebar-icon-btn" style={{ width: 36, height: 36 }}>
              <Folder size={18} />
            </button>
            <button className="sidebar-icon-btn" style={{ width: 36, height: 36 }}>
              <Bell size={18} />
              <span className="sidebar-badge">1</span>
            </button>

            {/* User Avatar Pill */}
            <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg, #10b981 0%, #06b6d4 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.85rem', cursor: 'pointer' }}>
              J
            </div>
          </div>
        </header>

        {/* Dynamic View Panel Content */}
        <main style={{ padding: '24px 28px', flex: 1 }}>
          {loading ? (
            <div style={{ padding: 60, textAlign: 'center', color: 'var(--text-muted)' }}>
              Loading telemetry and explainability model...
            </div>
          ) : (
            <>
              {activeTab === 'explain' && <ExplainabilityView />}
              {activeTab === 'overview' && <LiveOverview latestState={latestState} predictions={predictions} historyData={historyData} onRefresh={fetchData} />}
              {activeTab === 'digital-twin' && <DigitalTwin latestSensors={latestState} />}
              {activeTab === 'decision' && <DecisionSupport predictions={predictions} latestSensors={latestState} />}
              {activeTab === 'history' && <HistoricalCases latestSensors={latestState} />}
              {activeTab === 'eda' && <EdaView />}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
