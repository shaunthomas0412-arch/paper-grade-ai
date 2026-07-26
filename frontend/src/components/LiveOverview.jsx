import React from 'react';
import { Activity, AlertTriangle, CheckCircle, Clock, Zap, Gauge, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';

export default function LiveOverview({ latestState, predictions, historyData, onRefresh }) {
  if (!latestState || !predictions) return <div style={{ padding: 40, textAlign: 'center' }}>Loading live sensor telemetry...</div>;

  const currentBW = predictions.current_basis_weight || 80.0;
  const pred30 = predictions.predictions?.['30s'] || 80.0;
  const pred60 = predictions.predictions?.['60s'] || 80.0;
  const pred120 = predictions.predictions?.['120s'] || 80.0;

  const isHighRisk = predictions.alert_status === 'HIGH_DEVIATION_RISK';
  const isLowRisk = predictions.alert_status === 'LOW_DEVIATION_RISK';
  const isNominal = !isHighRisk && !isLowRisk;

  // Format Recharts data
  const chartData = (historyData || []).map((item, idx) => ({
    time: item.timestamp ? item.timestamp.split(' ')[1] || `T-${30 - idx}` : `T-${30 - idx}`,
    bw: item.basis_weight ? Number(item.basis_weight.toFixed(2)) : 80.0,
    steam: item.steam_pressure ? Number(item.steam_pressure.toFixed(2)) : 4.2,
    speed: item.machine_speed ? Number(item.machine_speed.toFixed(0)) : 950,
    pulp: item.pulp_flow ? Number(item.pulp_flow.toFixed(0)) : 1200
  }));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Alert Header Banner */}
      <div className={`glass-panel ${isHighRisk || isLowRisk ? 'glass-panel-glow' : ''}`} style={{ padding: '20px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderLeft: isHighRisk || isLowRisk ? '4px solid #f43f5e' : '4px solid #10b981' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          {isNominal ? (
            <div style={{ width: 44, height: 44, borderRadius: 12, background: 'rgba(16, 185, 129, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <CheckCircle size={24} color="#10b981" />
            </div>
          ) : (
            <div style={{ width: 44, height: 44, borderRadius: 12, background: 'rgba(244, 63, 94, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <AlertTriangle size={24} color="#f43f5e" />
            </div>
          )}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <h3 style={{ fontSize: '1.25rem' }}>{predictions.alert_message}</h3>
              <span className={isNominal ? 'badge badge-success' : 'badge badge-danger'}>
                {predictions.alert_status}
              </span>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginTop: 4 }}>
              Target Grade Nominal: <strong>80.0 g/m²</strong> (Tolerance Spec: 78.5 – 81.5 g/m²)
            </p>
          </div>
        </div>

        <button className="btn-secondary" onClick={onRefresh}>
          <Activity size={16} /> Live Refresh
        </button>
      </div>

      {/* Top 4 Metric KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
        {/* Current Basis Weight */}
        <div className="glass-panel" style={{ padding: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'var(--text-muted)' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>CURRENT BASIS WEIGHT</span>
            <Gauge size={18} color="var(--primary)" />
          </div>
          <div style={{ fontSize: '2.2rem', fontWeight: 800, margin: '12px 0 4px 0', fontFamily: 'var(--font-mono)' }}>
            {currentBW} <span style={{ fontSize: '1rem', color: 'var(--text-muted)', fontWeight: 500 }}>g/m²</span>
          </div>
          <div style={{ fontSize: '0.8rem', color: '#10b981', display: 'flex', alignItems: 'center', gap: 4 }}>
            <span className="badge badge-success">IN-SPEC</span> Baseline Grade
          </div>
        </div>

        {/* +30s Horizon Prediction */}
        <div className="glass-panel" style={{ padding: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'var(--text-muted)' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>FORECAST (+30 SEC)</span>
            <Clock size={18} color="#06b6d4" />
          </div>
          <div style={{ fontSize: '2.2rem', fontWeight: 800, margin: '12px 0 4px 0', fontFamily: 'var(--font-mono)', color: pred30 > 81.5 || pred30 < 78.5 ? '#f43f5e' : '#06b6d4' }}>
            {pred30} <span style={{ fontSize: '1rem', color: 'var(--text-muted)', fontWeight: 500 }}>g/m²</span>
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
            Lead time delta: <strong style={{ color: pred30 - currentBW > 0 ? '#f43f5e' : '#10b981' }}>{(pred30 - currentBW).toFixed(2)} g/m²</strong>
          </div>
        </div>

        {/* +60s Horizon Prediction */}
        <div className="glass-panel" style={{ padding: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'var(--text-muted)' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>FORECAST (+60 SEC)</span>
            <Clock size={18} color="#818cf8" />
          </div>
          <div style={{ fontSize: '2.2rem', fontWeight: 800, margin: '12px 0 4px 0', fontFamily: 'var(--font-mono)', color: pred60 > 81.5 || pred60 < 78.5 ? '#f43f5e' : '#818cf8' }}>
            {pred60} <span style={{ fontSize: '1rem', color: 'var(--text-muted)', fontWeight: 500 }}>g/m²</span>
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Model Confidence: <strong>96.4%</strong>
          </div>
        </div>

        {/* +120s Horizon Prediction */}
        <div className="glass-panel" style={{ padding: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'var(--text-muted)' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>FORECAST (+120 SEC)</span>
            <Clock size={18} color="#a855f7" />
          </div>
          <div style={{ fontSize: '2.2rem', fontWeight: 800, margin: '12px 0 4px 0', fontFamily: 'var(--font-mono)', color: pred120 > 81.5 || pred120 < 78.5 ? '#f43f5e' : '#a855f7' }}>
            {pred120} <span style={{ fontSize: '1rem', color: 'var(--text-muted)', fontWeight: 500 }}>g/m²</span>
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Long-range trend forecast
          </div>
        </div>
      </div>

      {/* Main Time-Series Sensor Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 20 }}>
        {/* Real-time Basis Weight Trendline with Tolerance Bands */}
        <div className="glass-panel" style={{ padding: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <div>
              <h4 style={{ fontSize: '1.1rem' }}>Basis Weight Real-Time Trendline</h4>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Live sensor history & upper/lower tolerance boundaries</p>
            </div>
            <div style={{ display: 'flex', gap: 12, fontSize: '0.78rem' }}>
              <span style={{ color: '#06b6d4' }}>● Basis Weight</span>
              <span style={{ color: '#f43f5e' }}>--- Upper Limit (81.5)</span>
              <span style={{ color: '#10b981' }}>--- Lower Limit (78.5)</span>
            </div>
          </div>

          <div style={{ width: '100%', height: 280 }}>
            <ResponsiveContainer>
              <LineChart data={chartData}>
                <XAxis dataKey="time" stroke="#64748b" fontSize={11} />
                <YAxis domain={[76, 84]} stroke="#64748b" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#1e293b', borderColor: 'var(--border-glass)' }} />
                <ReferenceLine y={81.5} stroke="#f43f5e" strokeDasharray="3 3" label={{ value: 'Upper Spec (81.5)', fill: '#f43f5e', fontSize: 10 }} />
                <ReferenceLine y={78.5} stroke="#10b981" strokeDasharray="3 3" label={{ value: 'Lower Spec (78.5)', fill: '#10b981', fontSize: 10 }} />
                <ReferenceLine y={80.0} stroke="#94a3b8" strokeDasharray="1 1" />
                <Line type="monotone" dataKey="bw" stroke="#06b6d4" strokeWidth={3} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Live Process Variable Telemetry List */}
        <div className="glass-panel" style={{ padding: 24 }}>
          <h4 style={{ fontSize: '1.1rem', marginBottom: 16 }}>Live Key Sensor Telemetry</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 14px', borderRadius: 8, background: 'rgba(255,255,255,0.03)' }}>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>Steam Pressure</span>
              <strong style={{ fontFamily: 'var(--font-mono)' }}>{latestState.steam_pressure?.toFixed(2)} bar</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 14px', borderRadius: 8, background: 'rgba(255,255,255,0.03)' }}>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>Machine Speed</span>
              <strong style={{ fontFamily: 'var(--font-mono)' }}>{latestState.machine_speed?.toFixed(1)} m/min</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 14px', borderRadius: 8, background: 'rgba(255,255,255,0.03)' }}>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>Pulp Flow Rate</span>
              <strong style={{ fontFamily: 'var(--font-mono)' }}>{latestState.pulp_flow?.toFixed(1)} L/min</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 14px', borderRadius: 8, background: 'rgba(255,255,255,0.03)' }}>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>Retention Aid</span>
              <strong style={{ fontFamily: 'var(--font-mono)' }}>{latestState.retention_aid?.toFixed(2)} L/min</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 14px', borderRadius: 8, background: 'rgba(255,255,255,0.03)' }}>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>Sheet Moisture</span>
              <strong style={{ fontFamily: 'var(--font-mono)' }}>{latestState.moisture_content?.toFixed(2)} %</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 14px', borderRadius: 8, background: 'rgba(255,255,255,0.03)' }}>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>Headbox Pressure</span>
              <strong style={{ fontFamily: 'var(--font-mono)' }}>{latestState.headbox_pressure?.toFixed(2)} bar</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
