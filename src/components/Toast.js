"use client";
import { useEffect } from "react";

export default function Toast({ message, type, onClose }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 4500);
    return () => clearTimeout(timer);
  }, [onClose]);

  const icon = type === 'success' ? '✓' : type === 'error' ? '✕' : 'ℹ';
  return (
    <div className={`toast toast-${type}`} role="alert">
      <span style={{
        width: 24, height: 24, borderRadius: '50%', display: 'flex',
        alignItems: 'center', justifyContent: 'center', fontWeight: 700,
        fontSize: '0.8rem', flexShrink: 0,
        background: type === 'success' ? 'var(--success-container)' : type === 'error' ? 'var(--error-container)' : 'var(--primary-fixed)',
        color: type === 'success' ? 'var(--on-success-container)' : type === 'error' ? 'var(--on-error-container)' : 'var(--on-primary-fixed-variant)'
      }}>{icon}</span>
      <span className="body-md" style={{ color: 'var(--on-surface)' }}>{message}</span>
    </div>
  );
}
