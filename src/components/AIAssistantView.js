"use client";
import { useState } from "react";
import Spinner from "./Spinner";
import AIPanel from "./AIPanel";

const EMPTY_FORM = { age: "", symptoms: "", medicalHistory: "" };

export default function AIAssistantView({ patients, addToast }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [aiError, setAiError] = useState(null);

  const set = (field, val) => {
    setForm(p => ({ ...p, [field]: val }));
    setErrors(p => ({ ...p, [field]: null }));
  };

  const validate = () => {
    const e = {};
    if (!form.age || Number(form.age) <= 0) e.age = "Valid age is required.";
    if (!form.symptoms.trim()) e.symptoms = "Symptoms are required to run analysis.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setAnalysis(null);
    setAiError(null);
    try {
      const res = await fetch('/api/ai/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error(`API error: ${res.status}`);
      setAnalysis(await res.json());
    } catch (err) {
      setAiError('Failed to reach AI service. Please try again.');
      addToast('AI analysis failed. Check your connection.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadFromPatient = (e) => {
    const p = patients.find(p => p.id === e.target.value);
    if (p) setForm({ age: String(p.age), symptoms: p.symptoms, medicalHistory: p.medicalHistory || '' });
  };

  return (
    <div>
      <div className="header-actions">
        <div>
          <h2 className="headline-lg">AI Clinical Assistant</h2>
          <p className="body-md" style={{ marginTop: '0.5rem' }}>
            Input clinical parameters to receive AI-powered triage assessment.
          </p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: '2.5rem', alignItems: 'start' }}>
        {/* Input Form */}
        <div className="glass-panel" style={{ padding: '2.5rem' }}>
          <h3 className="headline-sm" style={{ marginBottom: '2rem' }}>Patient Parameters</h3>

          {patients.length > 0 && (
            <div className="form-group">
              <label className="form-label" htmlFor="ai-load-patient">Load from existing patient</label>
              <select
                id="ai-load-patient"
                className="form-input"
                defaultValue=""
                onChange={loadFromPatient}
              >
                <option value="" disabled>Select a patient...</option>
                {patients.map(p => (
                  <option key={p.id} value={p.id}>{p.name} (Age {p.age})</option>
                ))}
              </select>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label className="form-label" htmlFor="ai-age">Patient Age</label>
              <input
                id="ai-age"
                type="number"
                className="form-input"
                placeholder="e.g. 42"
                value={form.age}
                onChange={e => set('age', e.target.value)}
                min="1" max="150"
              />
              {errors.age && <span className="form-error" role="alert">{errors.age}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="ai-symptoms">Reported Symptoms</label>
              <textarea
                id="ai-symptoms"
                className="form-input"
                rows="5"
                placeholder="Describe the presenting symptoms in clinical detail..."
                value={form.symptoms}
                onChange={e => set('symptoms', e.target.value)}
              />
              {errors.symptoms && <span className="form-error" role="alert">{errors.symptoms}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="ai-history">Medical History <span className="body-md">(Optional)</span></label>
              <textarea
                id="ai-history"
                className="form-input"
                rows="3"
                placeholder="Relevant past conditions, medications, allergies..."
                value={form.medicalHistory}
                onChange={e => set('medicalHistory', e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%', justifyContent: 'center', marginTop: '0.5rem' }}>
              {loading ? <><Spinner size={18} />&nbsp;Analyzing...</> : '🤖 Run AI Analysis'}
            </button>

            {!loading && analysis && (
              <button
                type="button"
                className="btn btn-secondary"
                style={{ width: '100%', justifyContent: 'center', marginTop: '0.75rem' }}
                onClick={() => { setAnalysis(null); setForm(EMPTY_FORM); }}
              >
                Clear Results
              </button>
            )}
          </form>
        </div>

        {/* AI Output Panel */}
        <div>
          {!analysis && !loading && !aiError && (
            <div className="section-container" style={{ textAlign: 'center', minHeight: 200, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🤖</div>
              <h3 className="headline-sm">AI Ready</h3>
              <p className="body-md" style={{ marginTop: '0.5rem', maxWidth: 300 }}>
                Enter patient parameters and click "Run AI Analysis" to receive a structured clinical assessment.
              </p>
            </div>
          )}
          <AIPanel analysis={analysis} loading={loading} error={aiError} />
        </div>
      </div>
    </div>
  );
}
