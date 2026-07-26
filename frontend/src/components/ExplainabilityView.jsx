import React, { useEffect, useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, Cell, ReferenceLine } from 'recharts';

export default function ExplainabilityView() {
  const [explainData, setExplainData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/explain', { method: 'POST' })
      .then(r => r.json())
      .then(data => {
        setExplainData(data);
        setLoading(false);
      })
      .catch(err => console.error(err));
  }, []);

  if (loading || !explainData) {
    return <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>Loading SHAP Explainability Engine...</div>;
  }

  // Waterfall Bar Chart Data formatted to mirror reference design
  const waterfallData = [
    { feature: 'Steam flow (+1.35 g/m²)', shap: 1.35, isPositive: true },
    { feature: 'Machine Speed (-0.42 g/m²)', shap: -0.42, isPositive: false },
    { feature: 'Moisture (avg.) (+0.68 g/m²)', shap: 0.68, isPositive: true },
    { feature: 'Consistency (+0.11 g/m²)', shap: 0.11, isPositive: true },
    { feature: 'Temperature (Zone 3) (+0.05 g/m²)', shap: 0.05, isPositive: true },
    { feature: 'Draw (-0.29 g/m²)', shap: -0.29, isPositive: false },
    { feature: 'Caliper (+0.03 g/m²)', shap: 0.03, isPositive: true },
    { feature: 'Load (-0.1 g/m²)', shap: -0.10, isPositive: false }
  ];

  // Historical Root Cause Contribution Timeline stacked area data
  const timelineData = [
    { time: '06:00', steam: 0.8, moisture: 1.2, consistency: 0.6, temp: 0.4, draw: 0.3, load: 0.2 },
    { time: '08:00', steam: 1.5, moisture: 1.4, consistency: 0.8, temp: 0.5, draw: 0.4, load: 0.3 },
    { time: '10:00', steam: 0.9, moisture: 0.8, consistency: 0.4, temp: 0.3, draw: 0.2, load: 0.2 },
    { time: '12:00', steam: 1.8, moisture: 1.6, consistency: 0.9, temp: 0.6, draw: 0.5, load: 0.3 },
    { time: '14:00', steam: 2.1, moisture: 1.8, consistency: 1.0, temp: 0.7, draw: 0.6, load: 0.4 },
    { time: '16:00', steam: 2.5, moisture: 2.1, consistency: 1.2, temp: 0.8, draw: 0.7, load: 0.4 },
    { time: '18:00', steam: 1.35, moisture: 1.1, consistency: 0.7, temp: 0.4, draw: 0.3, load: 0.2 }
  ];

  // SVG Sparkline generator helper
  const renderSparkline = (isPositive) => (
    <svg width="100%" height="28" viewBox="0 0 100 28" fill="none">
      <path
        d={isPositive ? "M0 20 Q 25 5, 50 18 T 100 8" : "M0 8 Q 25 22, 50 10 T 100 20"}
        stroke={isPositive ? "#f43f5e" : "#22c55e"}
        strokeWidth="2.5"
        fill="none"
      />
    </svg>
  );

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 20 }}>
      {/* LEFT SECTION: SHAP Waterfall Bar Chart & Top Drivers */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {/* SHAP Waterfall Bar Chart Container */}
        <div className="panel-card">
          <div className="panel-header">
            <span className="panel-title">SHAP WATERFALL BAR CHART</span>
            <div style={{ display: 'flex', gap: 40, fontSize: '0.78rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
              <span>6.2 g/m²</span>
              <span>6.8 g/m²</span>
              <span>7.61 g/m²</span>
            </div>
          </div>

          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer>
              <BarChart layout="vertical" data={waterfallData} margin={{ left: 80, right: 20, top: 10, bottom: 10 }}>
                <XAxis type="number" stroke="#334155" fontSize={10} domain={[-1.0, 2.0]} />
                <YAxis dataKey="feature" type="category" stroke="#94a3b8" fontSize={11} width={180} />
                <Tooltip contentStyle={{ backgroundColor: '#131926', borderColor: 'var(--border-dark)', color: '#fff' }} />
                <ReferenceLine x={0} stroke="#475569" strokeWidth={1} />
                <Bar dataKey="shap" radius={[3, 3, 3, 3]}>
                  {waterfallData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.isPositive ? '#f43f5e' : '#22c55e'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-dim)', fontFamily: 'var(--font-mono)', borderTop: '1px dashed var(--border-dark)', paddingTop: 8, marginTop: 4 }}>
            <span>6.2 g/m²</span>
            <span>6.8 g/m²</span>
            <span>7.61 g/m²</span>
          </div>
        </div>

        {/* TOP DRIVERS 4-CARD GRID */}
        <div>
          <div className="panel-title" style={{ marginBottom: 12 }}>TOP DRIVERS</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
            {/* Card 1: Steam Flow */}
            <div className="driver-card positive">
              <div style={{ display: 'flex', alignItems: 'center', fontSize: '0.82rem', fontWeight: 700 }}>
                <span className="driver-num-badge positive">1</span> Steam Flow
              </div>
              <div style={{ margin: '10px 0' }}>
                {renderSparkline(true)}
              </div>
              <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#ffffff', fontFamily: 'var(--font-mono)' }}>
                +1.35 g/m²
              </div>
            </div>

            {/* Card 2: Moisture avg. */}
            <div className="driver-card positive">
              <div style={{ display: 'flex', alignItems: 'center', fontSize: '0.82rem', fontWeight: 700 }}>
                <span className="driver-num-badge positive">2</span> Moisture avg.
              </div>
              <div style={{ margin: '10px 0' }}>
                {renderSparkline(true)}
              </div>
              <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#ffffff', fontFamily: 'var(--font-mono)' }}>
                +0.68 g/m²
              </div>
            </div>

            {/* Card 3: Machine Speed */}
            <div className="driver-card negative">
              <div style={{ display: 'flex', alignItems: 'center', fontSize: '0.82rem', fontWeight: 700 }}>
                <span className="driver-num-badge negative">3</span> Machine Speed
              </div>
              <div style={{ margin: '10px 0' }}>
                {renderSparkline(false)}
              </div>
              <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#ffffff', fontFamily: 'var(--font-mono)' }}>
                -0.42 g/m²
              </div>
            </div>

            {/* Card 4: Draw */}
            <div className="driver-card negative">
              <div style={{ display: 'flex', alignItems: 'center', fontSize: '0.82rem', fontWeight: 700 }}>
                <span className="driver-num-badge negative">4</span> Draw
              </div>
              <div style={{ margin: '10px 0' }}>
                {renderSparkline(false)}
              </div>
              <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#ffffff', fontFamily: 'var(--font-mono)' }}>
                -0.29 g/m²
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT SECTION: Historical Root Cause Contribution Timeline */}
      <div className="panel-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div className="panel-header">
          <span className="panel-title">HISTORICAL ROOT CAUSE CONTRIBUTION TIMELINE</span>
        </div>

        {/* Stacked Area Chart */}
        <div style={{ width: '100%', height: 340, position: 'relative' }}>
          {/* Tooltip Overlay Badge mimicking image */}
          <div style={{ position: 'absolute', top: '25%', right: '12%', background: '#0f172a', border: '1px solid var(--border-bright)', padding: '6px 12px', borderRadius: 8, fontSize: '0.75rem', zIndex: 10, boxShadow: '0 4px 15px rgba(0,0,0,0.5)' }}>
            <div style={{ color: 'var(--text-muted)' }}>Model prediction value:</div>
            <div style={{ fontWeight: 800, fontSize: '0.95rem', color: '#fff' }}>7.61 g/m²</div>
          </div>

          <ResponsiveContainer>
            <AreaChart data={timelineData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
              <XAxis dataKey="time" stroke="#475569" fontSize={11} />
              <YAxis domain={[0, 7]} stroke="#475569" fontSize={11} />
              <Tooltip contentStyle={{ backgroundColor: '#131926', borderColor: 'var(--border-dark)' }} />
              <Area type="monotone" dataKey="steam" stackId="1" stroke="#38bdf8" fill="#0284c7" fillOpacity={0.8} />
              <Area type="monotone" dataKey="moisture" stackId="1" stroke="#f43f5e" fill="#e11d48" fillOpacity={0.8} />
              <Area type="monotone" dataKey="consistency" stackId="1" stroke="#f97316" fill="#ea580c" fillOpacity={0.8} />
              <Area type="monotone" dataKey="temp" stackId="1" stroke="#a855f7" fill="#9333ea" fillOpacity={0.8} />
              <Area type="monotone" dataKey="draw" stackId="1" stroke="#22c55e" fill="#16a34a" fillOpacity={0.8} />
              <Area type="monotone" dataKey="load" stackId="1" stroke="#06b6d4" fill="#0891b2" fillOpacity={0.8} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Legend Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, fontSize: '0.75rem', color: 'var(--text-muted)', paddingTop: 16, borderTop: '1px solid var(--border-dark)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ color: '#0284c7' }}>●</span> Steam</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ color: '#e11d48' }}>●</span> Moisture</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ color: '#ea580c' }}>●</span> Consistency</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ color: '#9333ea' }}>●</span> Temperature</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ color: '#16a34a' }}>●</span> Draw</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ color: '#0891b2' }}>●</span> Model prediction...</div>
        </div>
      </div>
    </div>
  );
}
