import React, { useEffect, useState } from 'react';
import { Database, Search, CheckCircle, Clock, FileText } from 'lucide-react';

export default function HistoricalCases({ latestSensors }) {
  const [similarCases, setSimilarCases] = useState([]);
  const [historyLogs, setHistoryLogs] = useState([]);
  const [summaryStats, setSummaryStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/similar-cases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(latestSensors || {})
      }).then(r => r.json()),
      fetch('/api/history').then(r => r.json())
    ])
      .then(([casesData, historyData]) => {
        setSimilarCases(casesData || []);
        setHistoryLogs(historyData.feedback_logs || []);
        setSummaryStats(historyData.summary || null);
        setLoading(false);
      })
      .catch(err => console.error(err));
  }, [latestSensors]);

  if (loading) return <div style={{ padding: 40, textAlign: 'center' }}>Searching historical database...</div>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header Banner */}
      <div className="glass-panel" style={{ padding: 24, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Database size={24} color="#06b6d4" />
            <h3 style={{ fontSize: '1.3rem' }}>Historical Similar Cases & Continuous Learning Audit Log</h3>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: 4 }}>
            Retrieves past historical grade changes with matching sensor patterns and tracks operator adoption feedback.
          </p>
        </div>

        {summaryStats && (
          <div style={{ display: 'flex', gap: 16 }}>
            <div style={{ padding: '8px 16px', borderRadius: 10, background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.3)', textAlign: 'center' }}>
              <div style={{ fontSize: '0.75rem', color: '#34d399' }}>ADOPTION RATE</div>
              <div style={{ fontSize: '1.3rem', fontWeight: 800, fontFamily: 'var(--font-mono)' }}>{summaryStats.adoption_rate}%</div>
            </div>
            <div style={{ padding: '8px 16px', borderRadius: 10, background: 'rgba(99, 102, 241, 0.15)', border: '1px solid rgba(99, 102, 241, 0.3)', textAlign: 'center' }}>
              <div style={{ fontSize: '0.75rem', color: '#818cf8' }}>TOTAL AUDIT LOGS</div>
              <div style={{ fontSize: '1.3rem', fontWeight: 800, fontFamily: 'var(--font-mono)' }}>{summaryStats.total_feedback}</div>
            </div>
          </div>
        )}
      </div>

      {/* Top Section: Matching Historical Cases Cards */}
      <div className="glass-panel" style={{ padding: 24 }}>
        <h4 style={{ fontSize: '1.1rem', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Search size={18} color="#06b6d4" /> Top Historical Pattern Matches
        </h4>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
          {similarCases.map((c, idx) => (
            <div key={idx} style={{ background: 'rgba(255,255,255,0.03)', padding: 18, borderRadius: 12, border: '1px solid var(--border-glass)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <span className="badge badge-indigo">{c.case_id}</span>
                <span style={{ fontSize: '0.8rem', color: '#34d399', fontWeight: 700 }}>{c.match_similarity}% Pattern Match</span>
              </div>

              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 8 }}>
                Historical BW: <strong style={{ color: '#fff' }}>{c.historical_basis_weight} g/m²</strong> (Steam: {c.steam_pressure} bar, Speed: {c.machine_speed} m/min)
              </div>

              <div style={{ background: 'rgba(0,0,0,0.3)', padding: 10, borderRadius: 8, fontSize: '0.8rem', color: 'var(--text-main)', marginBottom: 8 }}>
                <strong>Effective Action Taken:</strong> {c.past_operator_action}
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-dim)' }}>
                <span>Resolution Time: {c.resolution_time}</span>
                <span style={{ color: '#34d399' }}>{c.outcome}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Section: Continuous Learning Feedback DB Table */}
      <div className="glass-panel" style={{ padding: 24 }}>
        <h4 style={{ fontSize: '1.1rem', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
          <FileText size={18} color="#818cf8" /> SQLite Feedback Database Audit Log
        </h4>

        {historyLogs.length > 0 ? (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-glass)', textAlign: 'left', color: 'var(--text-muted)' }}>
                  <th style={{ padding: '10px 12px' }}>ID</th>
                  <th style={{ padding: '10px 12px' }}>Timestamp</th>
                  <th style={{ padding: '10px 12px' }}>Predicted BW</th>
                  <th style={{ padding: '10px 12px' }}>Alert Status</th>
                  <th style={{ padding: '10px 12px' }}>Action Taken</th>
                  <th style={{ padding: '10px 12px' }}>Operator Notes</th>
                </tr>
              </thead>
              <tbody>
                {historyLogs.map((log) => (
                  <tr key={log.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                    <td style={{ padding: '10px 12px', fontFamily: 'var(--font-mono)' }}>#{log.id}</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>{log.timestamp?.split('T')[1]?.substring(0, 8) || log.timestamp}</td>
                    <td style={{ padding: '10px 12px', fontWeight: 700 }}>{log.predicted_bw?.toFixed(2)} g/m²</td>
                    <td style={{ padding: '10px 12px' }}>
                      <span className={log.alert_status === 'NORMAL' ? 'badge badge-success' : 'badge badge-danger'}>
                        {log.alert_status}
                      </span>
                    </td>
                    <td style={{ padding: '10px 12px' }}>
                      <span className={log.action_taken === 'Applied' ? 'badge badge-success' : log.action_taken === 'Ignored' ? 'badge badge-warning' : 'badge badge-danger'}>
                        {log.action_taken}
                      </span>
                    </td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>{log.operator_notes || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={{ color: 'var(--text-muted)', fontSize: '0.88rem', padding: 20 }}>
            No operator feedback entries recorded yet. Submit feedback on the Decision Support tab to populate the continuous learning database!
          </div>
        )}
      </div>
    </div>
  );
}
