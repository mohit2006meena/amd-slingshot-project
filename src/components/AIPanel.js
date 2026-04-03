"use client";
import Badge from "./Badge";
import Spinner from "./Spinner";

export default function AIPanel({ analysis, loading, error }) {
  if (loading) {
    return (
      <div className="section-container animate-fade-in" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 200, gap: '1.5rem' }}>
        <Spinner size={36} light={false} />
        <div style={{ textAlign: 'center' }}>
          <h3 className="headline-sm">AI Triage in Progress</h3>
          <p className="body-md" style={{ marginTop: '0.5rem' }}>Analyzing clinical data with AI...</p>
        </div>
      </div>
    );
  }
  if (error) {
    return (
      <div className="section-container" style={{ borderLeft: '4px solid var(--error)' }}>
        <p className="body-md" style={{ color: 'var(--error)' }}>⚠️ {error}</p>
      </div>
    );
  }
  if (!analysis) return null;

  return (
    <div className="section-container animate-slide-in" style={{ borderLeft: '4px solid var(--primary)' }}>
      <div className="data-row" style={{ marginBottom: '2rem' }}>
        <div>
          <h2 className="headline-sm">AI Clinical Assessment Report</h2>
          <p className="body-md" style={{ marginTop: '0.3rem' }}>
            Automated clinical decision support. This is not a final diagnosis — consult a qualified physician.
          </p>
        </div>
        <Badge priority={analysis.priority} />
      </div>

      <div className="ai-results-grid">
        {/* Possible Conditions */}
        <div className="card">
          <span className="label-md" style={{ display: 'block', marginBottom: '1.25rem', color: 'var(--primary)' }}>
            🔬 Possible Conditions
          </span>
          <ul className="ai-list">
            {analysis.possibleConditions?.map((c, i) => <li key={i}>{c}</li>)}
          </ul>
        </div>

        {/* Suggested Next Steps */}
        <div className="card">
          <span className="label-md" style={{ display: 'block', marginBottom: '1.25rem', color: 'var(--primary)' }}>
            🩺 Suggested Actions
          </span>
          <ul className="ai-list">
            {analysis.nextSteps?.map((s, i) => <li key={i}>{s}</li>)}
          </ul>
        </div>

        {/* Red Flags */}
        {analysis.redFlags && analysis.redFlags.length > 0 && (
          <div className="card" style={{ borderColor: 'rgba(186, 26, 26, 0.3)', background: 'rgba(255, 218, 214, 0.15)' }}>
            <span className="label-md" style={{ display: 'block', marginBottom: '1.25rem', color: 'var(--error)' }}>
              🚨 Red Flags — Escalate Immediately
            </span>
            <ul className="ai-list">
              {analysis.redFlags.map((f, i) => (
                <li key={i} style={{ color: 'var(--on-error-container)' }}>
                  <span style={{ color: 'var(--error)' }}>{f}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
