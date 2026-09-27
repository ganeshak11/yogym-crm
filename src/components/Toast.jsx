import React from 'react';
import { useApp } from '../context/AppContext';
import { CheckCircle2, AlertTriangle, Info } from 'lucide-react';

export const Toast = () => {
  const { toast } = useApp();

  if (!toast) return null;

  const isGold = toast.type === 'gold';
  const isWarning = toast.type === 'warning';

  return (
    <div 
      style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        zIndex: 99999,
        minWidth: '320px',
        maxWidth: '460px',
        background: '#15151D',
        border: `1px solid ${isGold ? 'var(--gold-primary)' : isWarning ? 'var(--status-expired)' : 'var(--border-subtle)'}`,
        boxShadow: '0 12px 36px rgba(0, 0, 0, 0.7), 0 0 20px rgba(212, 175, 55, 0.15)',
        borderRadius: '12px',
        padding: '14px 18px',
        display: 'flex',
        alignItems: 'flex-start',
        gap: '12px',
        animation: 'fadeIn 0.25s cubic-bezier(0.16, 1, 0.3, 1)'
      }}
    >
      <div style={{ marginTop: '2px' }}>
        {isGold ? (
          <CheckCircle2 size={20} color="var(--gold-primary)" />
        ) : isWarning ? (
          <AlertTriangle size={20} color="var(--status-expired)" />
        ) : (
          <Info size={20} color="var(--beige-200)" />
        )}
      </div>

      <div style={{ flex: 1 }}>
        <h4 style={{ fontSize: '13.5px', fontWeight: '700', color: isGold ? 'var(--gold-light)' : 'var(--beige-50)', marginBottom: '2px' }}>
          {toast.title}
        </h4>
        <p style={{ fontSize: '12.5px', color: 'var(--beige-200)', lineHeight: '1.4' }}>
          {toast.message}
        </p>
      </div>
    </div>
  );
};
