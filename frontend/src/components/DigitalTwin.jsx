import React, { useState } from 'react';
import { Sliders, RefreshCw, Cpu, Check, AlertCircle, ArrowRight } from 'lucide-react';

export default function DigitalTwin({ latestSensors, onRunSimulation }) {
  const [steam, setSteam] = useState(latestSensors?.steam_pressure || 4.2);
  const [speed, setSpeed] = useState(latestSensors?.machine_speed || 950);
  const [pulp, setPulp] = useState(latestSensors?.pulp_flow || 1200);
  const [retention, setRetention] = useState(latestSensors?.retention_aid || 1.8);

  const [simResult, setSimResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSimulate = async () => {
    setLoading(true);
    try {
      const payload = {
        current_sensors: latestSensors || {},
        overrides: {
          steam_pressure: Number(steam),
          machine_speed: Number(speed),
          pulp_flow: Number(pulp),
          retention_aid: Number(retention)
        }
      };
      const res = await fetch('/api/digital-twin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      setSimResult(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const resetSliders = () => {
    setSteam(latestSensors?.steam_pressure || 4.2);
    setSpeed(latestSensors?.machine_speed || 950);
    setPulp(latestSensors?.pulp_flow || 1200);
    setRetention(latestSensors?.retention_aid || 1.8);
    setSimResult(null);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header Banner */}
      <div className="glass-panel" style={{ padding: 24, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Cpu size={24} color="var(--primary)" />
            <h3 style={{ fontSize: '1.3rem' }}>Digital Twin & What-If Parameter Simulator</h3>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: 4 }}>
            Adjust virtual setpoint sliders to simulate machine parameter changes and observe real-time predicted Basis Weight response before applying to physical paper machine controls.
          </p>
        </div>

        <button className="btn-secondary" onClick={resetSliders}>
          <RefreshCw size={16} /> Reset Sliders
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        {/* Left Column: Interactive Parameter Sliders */}
        <div className="glass-panel" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
          <h4 style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Sliders size={18} color="#06b6d4" /> Virtual Setpoint Controls
          </h4>

          {/* Steam Pressure Slider */}
          <div style={{ background: 'rgba(255,255,255,0.03)', padding: 16, borderRadius: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>Steam Pressure (bar)</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: '#06b6d4' }}>{Number(steam).toFixed(2)} bar</span>
            </div>
            <input
              type="range"
              min="3.5"
              max="5.0"
              step="0.02"
              value={steam}
              onChange={(e) => setSteam(e.target.value)}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-dim)', marginTop: 4 }}>
              <span>Min: 3.50 bar</span>
              <span>Nominal: 4.20 bar</span>
              <span>Max: 5.00 bar</span>
            </div>
          </div>

          {/* Machine Speed Slider */}
          <div style={{ background: 'rgba(255,255,255,0.03)', padding: 16, borderRadius: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>Machine Speed (m/min)</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: '#818cf8' }}>{Number(speed).toFixed(0)} m/min</span>
            </div>
            <input
              type="range"
              min="850"
              max="1050"
              step="5"
              value={speed}
              onChange={(e) => setSpeed(e.target.value)}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-dim)', marginTop: 4 }}>
              <span>Min: 850 m/min</span>
              <span>Nominal: 950 m/min</span>
              <span>Max: 1050 m/min</span>
            </div>
          </div>

          {/* Pulp Flow Rate Slider */}
          <div style={{ background: 'rgba(255,255,255,0.03)', padding: 16, borderRadius: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>Pulp Slurry Flow Rate (L/min)</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: '#34d399' }}>{Number(pulp).toFixed(0)} L/min</span>
            </div>
            <input
              type="range"
              min="1100"
              max="1300"
              step="5"
              value={pulp}
              onChange={(e) => setPulp(e.target.value)}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-dim)', marginTop: 4 }}>
              <span>Min: 1100 L/min</span>
              <span>Nominal: 1200 L/min</span>
              <span>Max: 1300 L/min</span>
            </div>
          </div>

          {/* Retention Aid Slider */}
          <div style={{ background: 'rgba(255,255,255,0.03)', padding: 16, borderRadius: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>Retention Aid Chemical Dosing</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: '#fbbf24' }}>{Number(retention).toFixed(2)} L/min</span>
            </div>
            <input
              type="range"
              min="1.4"
              max="2.4"
              step="0.02"
              value={retention}
              onChange={(e) => setRetention(e.target.value)}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-dim)', marginTop: 4 }}>
              <span>Min: 1.40 L/min</span>
              <span>Nominal: 1.80 L/min</span>
              <span>Max: 2.40 L/min</span>
            </div>
          </div>

          <button className="btn-primary" onClick={handleSimulate} disabled={loading} style={{ justifyContent: 'center', marginTop: 10 }}>
            {loading ? 'Running Physics & Neural Simulation...' : 'Execute Digital Twin Simulation'}
          </button>
        </div>

        {/* Right Column: Simulation Outcome & Response Comparison */}
        <div className="glass-panel" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
          <h4 style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Cpu size={18} color="#10b981" /> Simulated Process Response
          </h4>

          {simResult ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Status Spec Card */}
              <div style={{ padding: 16, borderRadius: 12, background: simResult.is_in_spec ? 'rgba(16, 185, 129, 0.15)' : 'rgba(244, 63, 94, 0.15)', border: simResult.is_in_spec ? '1px solid rgba(16, 185, 129, 0.4)' : '1px solid rgba(244, 63, 94, 0.4)', display: 'flex', alignItems: 'center', gap: 12 }}>
                {simResult.is_in_spec ? <Check color="#10b981" size={24} /> : <AlertCircle color="#f43f5e" size={24} />}
                <div>
                  <h5 style={{ fontSize: '1rem', color: simResult.is_in_spec ? '#34d399' : '#f87171' }}>
                    {simResult.is_in_spec ? 'Simulated Setpoints Keep Process IN-SPEC' : 'WARNING: Simulated Setpoints Cause Out-Of-Spec Deviation!'}
                  </h5>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    Predicted +30s Basis Weight: <strong>{simResult.simulated_predictions['30s']} g/m²</strong> (Tolerance: 78.5 – 81.5)
                  </p>
                </div>
              </div>

              {/* Comparison Cards */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div style={{ background: 'rgba(255,255,255,0.03)', padding: 16, borderRadius: 12 }}>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>BASELINE +30S FORECAST</div>
                  <div style={{ fontSize: '1.8rem', fontWeight: 800, fontFamily: 'var(--font-mono)', margin: '6px 0' }}>
                    {simResult.baseline_predictions['30s']} g/m²
                  </div>
                </div>

                <div style={{ background: 'rgba(99, 102, 241, 0.1)', padding: 16, borderRadius: 12, border: '1px solid rgba(99, 102, 241, 0.3)' }}>
                  <div style={{ fontSize: '0.78rem', color: '#818cf8' }}>SIMULATED +30S FORECAST</div>
                  <div style={{ fontSize: '1.8rem', fontWeight: 800, fontFamily: 'var(--font-mono)', color: '#818cf8', margin: '6px 0' }}>
                    {simResult.simulated_predictions['30s']} g/m²
                  </div>
                </div>
              </div>

              {/* Delta Impact Pill */}
              <div style={{ padding: 14, borderRadius: 10, background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-glass)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>Net Predicted Impact (+30s):</span>
                <strong style={{ fontSize: '1.1rem', fontFamily: 'var(--font-mono)', color: simResult.impact_delta['30s'] >= 0 ? '#34d399' : '#f87171' }}>
                  {simResult.impact_delta['30s'] >= 0 ? `+${simResult.impact_delta['30s']}` : simResult.impact_delta['30s']} g/m²
                </strong>
              </div>

              {/* Setpoints Summary Table */}
              <div>
                <h5 style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: 8 }}>Virtual Parameter Overrides Applied</h5>
                <div style={{ fontSize: '0.82rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div>• Steam Pressure: {steam} bar (vs current {latestSensors?.steam_pressure?.toFixed(2)} bar)</div>
                  <div>• Machine Speed: {speed} m/min (vs current {latestSensors?.machine_speed?.toFixed(1)} m/min)</div>
                  <div>• Pulp Flow Rate: {pulp} L/min (vs current {latestSensors?.pulp_flow?.toFixed(1)} L/min)</div>
                  <div>• Retention Aid: {retention} L/min (vs current {latestSensors?.retention_aid?.toFixed(2)} L/min)</div>
                </div>
              </div>
            </div>
          ) : (
            <div style={{ padding: 60, textAlign: 'center', color: 'var(--text-muted)' }}>
              Move parameter sliders on the left and click <strong>"Execute Digital Twin Simulation"</strong> to calculate physical response curves.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
