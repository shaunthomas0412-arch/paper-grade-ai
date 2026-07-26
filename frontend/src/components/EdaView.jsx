import React, { useEffect, useState } from 'react';
import { BarChart3, Grid, FileCode } from 'lucide-react';

export default function EdaView() {
  const [edaData, setEdaData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/eda-summary')
      .then(r => r.json())
      .then(data => {
        setEdaData(data);
        setLoading(false);
      })
      .catch(err => console.error(err));
  }, []);

  if (loading || !edaData) return <div style={{ padding: 40, textAlign: 'center' }}>Loading Exploratory Data Analysis metrics...</div>;

  const cols = edaData.columns || [];
  const corr = edaData.correlation_matrix || {};

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header Banner */}
      <div className="glass-panel" style={{ padding: 24, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <BarChart3 size={24} color="#38bdf8" />
            <h3 style={{ fontSize: '1.3rem' }}>Exploratory Data Analysis (EDA) & Feature Correlation Engine</h3>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: 4 }}>
            Statistical analysis of industrial paper machine sensor telemetry, Pearson correlation matrix, and collinearity metrics.
          </p>
        </div>
      </div>

      {/* Pearson Correlation Grid Table */}
      <div className="glass-panel" style={{ padding: 24 }}>
        <h4 style={{ fontSize: '1.1rem', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Grid size={18} color="#38bdf8" /> Pearson Sensor Correlation Matrix
        </h4>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.78rem', fontFamily: 'var(--font-mono)' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-glass)', color: 'var(--text-muted)' }}>
                <th style={{ padding: '8px 10px', textAlign: 'left' }}>Feature</th>
                {cols.slice(0, 8).map(c => (
                  <th key={c} style={{ padding: '8px 10px', textAlign: 'center' }}>{c.replace('_', ' ')}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {cols.slice(0, 8).map(rowCol => (
                <tr key={rowCol} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                  <td style={{ padding: '8px 10px', fontWeight: 700, color: 'var(--text-main)' }}>{rowCol.replace('_', ' ')}</td>
                  {cols.slice(0, 8).map(colCol => {
                    const val = corr[rowCol]?.[colCol] ?? 0;
                    const isHigh = Math.abs(val) > 0.5 && rowCol !== colCol;
                    return (
                      <td key={colCol} style={{ padding: '8px 10px', textAlign: 'center', background: val > 0.4 ? `rgba(16, 185, 129, ${val * 0.3})` : val < -0.4 ? `rgba(244, 63, 94, ${Math.abs(val) * 0.3})` : 'transparent', color: isHigh ? '#fff' : 'var(--text-muted)' }}>
                        {val.toFixed(2)}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
