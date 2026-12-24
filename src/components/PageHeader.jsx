import React from 'react';

export const PageHeader = ({ icon: Icon, title, text, children }) => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
    <div>
      <h1 style={{ fontSize: '26px', fontWeight: '800', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '10px' }}>
        <Icon size={26} color="var(--blue-primary)" />
        <span>{title}</span>
      </h1>
      {text && <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '3px' }}>{text}</p>}
    </div>
    {children}
  </div>
);

export const CardTitle = ({ children }) => (
  <h2 style={{ fontSize: '16px', fontWeight: '800', color: 'var(--text-primary)', marginBottom: '12px' }}>{children}</h2>
);

export const Line = ({ label, children }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px', padding: '10px 0', borderTop: '1px solid #E2E8F0', fontSize: '14px' }}>
    <span style={{ color: 'var(--text-secondary)' }}>{label}</span>
    <strong style={{ color: 'var(--text-primary)', textAlign: 'right' }}>{children}</strong>
  </div>
);
