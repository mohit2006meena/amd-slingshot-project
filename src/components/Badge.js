"use client";

export default function Badge({ priority }) {
  return (
    <span className={`badge badge-${priority}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
      {priority === 'Emergency' && <span style={{ width: 7, height: 7, borderRadius: '50%', background: 'currentColor', display: 'inline-block' }}/>}
      {priority}
    </span>
  );
}
