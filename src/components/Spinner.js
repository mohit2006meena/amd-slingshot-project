"use client";

export default function Spinner({ size = 20, light = true }) {
  return (
    <div style={{
      width: size, height: size,
      border: `2px solid ${light ? 'rgba(255,255,255,0.4)' : 'rgba(0,71,141,0.2)'}`,
      borderTopColor: light ? 'white' : 'var(--primary)',
      borderRadius: '50%',
      animation: 'spin 0.7s linear infinite',
      flexShrink: 0,
    }} />
  );
}
