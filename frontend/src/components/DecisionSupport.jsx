import React, { useEffect, useState } from 'react';
import { Bot, CheckCircle, AlertOctagon, ThumbsUp, ThumbsDown, Send, ArrowRight, ShieldAlert } from 'lucide-react';

export default function DecisionSupport({ predictions, latestSensors }) {
  const [advisory, setAdvisory] = useState(null);
  const [recs, setRecs] = useState(null);
  const [feedbackSent, setFeedbackSent] = useState(null);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/llm-assistant', { method: 'POST' }).then(r => r.json()),
      fetch('/api/recommend', { method: 'POST' }).then(r => r.json())
    ])
      .then(([llmData, recData]) => {
        setAdvisory(llmData);
        setRecs(recData);
        setLoading(false);
      })
      .catch(err => console.error(err));
  }, []);

  const handleFeedback = async (actionType) => {
    try {
      const payload = {
        predicted_bw: predictions?.predictions?.['30s'] || 80.0,
        alert_status: predictions?.alert_status || 'NORMAL',
        action_taken: actionType,
        operator_notes: notes,
        recommended_deltas: recs?.recommendations || []
      };

      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      setFeedbackSent({ action: actionType, summary: data.summary });
    } catch (err) {
      console.error(err);
    }
  };

  if (loading || !advisory) return <div style={{ padding: 40, textAlign: 'center' }}>Synthesizing AI Operator Advisory...</div>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header Banner */}
      <div className="glass-panel" style={{ padding: 24, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Bot size={26} color="var(--primary)" />
            <h3 style={{ fontSize: '1.3rem' }}>LLM Operator Decision Assistant & Action Engine</h3>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: 4 }}>
            Generates natural language advisories and calculates minimal action setpoints to preserve paper quality.
          </p>
        </div>

        <span className={advisory.risk_level === 'HIGH' ? 'badge badge-danger' : 'badge badge-success'}>
          RISK ASSESSMENT: {advisory.risk_level}
        </span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 24 }}>
        {/* Left Column: LLM Advisory Report Card */}
        <div className="glass-panel" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <ShieldAlert size={20} color={advisory.risk_level === 'HIGH' ? '#f43f5e' : '#10b981'} />
            <h4 style={{ fontSize: '1.15rem' }}>{advisory.headline}</h4>
          </div>

          <div style={{ padding: 16, borderRadius: 12, background: 'rgba(255,255,255,0.03)', fontSize: '0.92rem', lineHeight: 1.6, color: 'var(--text-main)' }}>
            {advisory.summary}
          </div>

          {/* Primary Drivers Breakdown */}
          <div>
            <h5 style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: 8 }}>Primary Root Cause Drivers</h5>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {advisory.primary_drivers?.positive_drivers?.map((d, i) => (
                <div key={i} style={{ fontSize: '0.82rem', color: '#f87171' }}>• Upward surge driver: {d}</div>
              ))}
              {advisory.primary_drivers?.negative_drivers?.map((d, i) => (
                <div key={i} style={{ fontSize: '0.82rem', color: '#34d399' }}>• Downward drag driver: {d}</div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Optimization Control Recommendations & Operator Feedback */}
        <div className="glass-panel" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
          <h4 style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <CheckCircle size={18} color="#10b981" /> Recommended Control Adjustments
          </h4>

          {recs && recs.recommendations && recs.recommendations.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {recs.recommendations.map((rec, idx) => (
                <div key={idx} style={{ padding: 14, borderRadius: 10, background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.92rem', color: '#34d399' }}>
                      {rec.advice_text}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 2 }}>
                      Target effect: Restores Basis Weight to nominal ~{recs.simulated_bw} g/m²
                    </div>
                  </div>
                  <ArrowRight size={18} color="#34d399" />
                </div>
              ))}
            </div>
          ) : (
            <div style={{ padding: 20, borderRadius: 10, background: 'rgba(255,255,255,0.03)', color: 'var(--text-muted)', fontSize: '0.88rem' }}>
              Process is operating inside safe spec limits (78.5 – 81.5 g/m²). No setpoint adjustment required.
            </div>
          )}

          {/* Continuous Learning Operator Feedback Form */}
          <div style={{ borderTop: '1px solid var(--border-glass)', paddingTop: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h5 style={{ fontSize: '0.9rem', color: 'var(--text-main)' }}>Operator Action Feedback</h5>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Record operator resolution response to refine future recommendation models:
            </p>

            {feedbackSent ? (
              <div style={{ padding: 12, borderRadius: 8, background: 'rgba(99, 102, 241, 0.2)', border: '1px solid var(--border-glass-bright)', fontSize: '0.85rem' }}>
                ✓ Operator feedback <strong>"{feedbackSent.action}"</strong> recorded in SQLite feedback database!
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 4 }}>
                  Current System Adoption Rate: <strong>{feedbackSent.summary?.adoption_rate}%</strong> ({feedbackSent.summary?.applied} Applied / {feedbackSent.summary?.total_feedback} Total)
                </div>
              </div>
            ) : (
              <>
                <textarea
                  placeholder="Optional operator notes (e.g. 'Applied steam reduction, felt moisture normalized in 40s')..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  style={{ width: '100%', height: 60, padding: 10, borderRadius: 8, background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border-glass)', color: '#fff', fontSize: '0.82rem', fontFamily: 'var(--font-sans)' }}
                />

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                  <button className="btn-secondary" style={{ background: 'rgba(16, 185, 129, 0.2)', borderColor: '#10b981', color: '#34d399', justifyContent: 'center' }} onClick={() => handleFeedback('Applied')}>
                    ✓ Applied
                  </button>
                  <button className="btn-secondary" style={{ background: 'rgba(245, 158, 11, 0.2)', borderColor: '#f59e0b', color: '#fbbf24', justifyContent: 'center' }} onClick={() => handleFeedback('Ignored')}>
                    ✕ Ignored
                  </button>
                  <button className="btn-secondary" style={{ background: 'rgba(244, 63, 94, 0.2)', borderColor: '#f43f5e', color: '#f87171', justifyContent: 'center' }} onClick={() => handleFeedback('Not Useful')}>
                    ? Not Useful
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
