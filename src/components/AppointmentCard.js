"use client";
import Badge from "./Badge";

export default function AppointmentCard({ appt, onCancel, onReactivate }) {
  const isCancelled = appt.status === 'cancelled';
  return (
    <div className="card" style={{
      borderLeft: `4px solid ${
        appt.priority === 'Emergency' ? 'var(--error)' :
        appt.priority === 'High' ? 'var(--warning)' :
        appt.priority === 'Medium' ? '#6366f1' :
        'var(--success)'
      }`,
      opacity: isCancelled ? 0.6 : 1
    }}>
      <div className="data-row" style={{ marginBottom: '1rem' }}>
        <Badge priority={appt.priority} />
        {!isCancelled ? (
          <button
            className="btn btn-secondary"
            style={{ padding: '0.35rem 0.75rem', fontSize: '0.78rem' }}
            onClick={() => onCancel(appt.id)}
          >
            Cancel
          </button>
        ) : (
          <span className="badge" style={{ background: 'var(--surface-container-highest)', color: 'var(--on-surface-variant)' }}>Cancelled</span>
        )}
      </div>

      <h3 className="title-md">{appt.patientName}</h3>
      <p className="body-md" style={{ marginTop: '0.5rem', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
        📅 {new Date(appt.date).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' })}
      </p>
      {appt.notes && (
        <p className="body-md" style={{ marginTop: '0.75rem' }}>{appt.notes}</p>
      )}
    </div>
  );
}
