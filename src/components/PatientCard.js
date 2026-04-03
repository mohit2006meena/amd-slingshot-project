"use client";
import Badge from "./Badge";

export default function PatientCard({ patient, onEdit, onDelete, onAnalyze }) {
  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="data-row" style={{ marginBottom: 0 }}>
        <div>
          <h3 className="title-md">{patient.name}</h3>
          <span className="label-md" style={{ marginTop: '0.2rem', display: 'block' }}>
            Age {patient.age} &nbsp;·&nbsp; Added {new Date(patient.createdAt).toLocaleDateString()}
          </span>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexShrink: 0 }}>
          <button
            className="btn btn-secondary"
            style={{ padding: '0.45rem 0.9rem', fontSize: '0.82rem' }}
            onClick={() => onEdit(patient)}
            title="Edit patient"
          >
            Edit
          </button>
          <button
            className="btn btn-danger"
            onClick={() => onDelete(patient.id)}
            title="Discharge patient"
          >
            Discharge
          </button>
        </div>
      </div>

      <div style={{ borderTop: '1px solid rgba(194,198,212,0.15)', paddingTop: '1rem' }}>
        <p className="body-md">
          <strong style={{ color: 'var(--on-surface)', fontWeight: 600 }}>Reported Symptoms</strong>
          <br />{patient.symptoms}
        </p>
        {patient.medicalHistory && (
          <p className="body-md" style={{ marginTop: '0.75rem' }}>
            <strong style={{ color: 'var(--on-surface)', fontWeight: 600 }}>Clinical History</strong>
            <br />{patient.medicalHistory}
          </p>
        )}
      </div>

      <button
        className="btn btn-secondary"
        onClick={() => onAnalyze(patient)}
        style={{ marginTop: 'auto', width: '100%', justifyContent: 'center', fontSize: '0.875rem' }}
      >
        🤖 Run AI Analysis
      </button>
    </div>
  );
}
