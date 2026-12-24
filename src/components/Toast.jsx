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
      role={isWarning ? 'alert' : 'status'}
      style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        zIndex: 99999,
        width: 'min(460px, calc(100vw - 48px))',
        background: '#0F172A',
        border: `1px solid ${isGold ? '#22C55E' : isWarning ? '#F87171' : '#475569'}`,
        boxShadow: '0 12px 36px rgba(15, 23, 42, 0.35)',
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
          <CheckCircle2 size={20} color="#4ADE80" />
        ) : isWarning ? (
          <AlertTriangle size={20} color="#F87171" />
        ) : (
          <Info size={20} color="#93C5FD" />
        )}
      </div>

      <div style={{ flex: 1 }}>
        <h4 style={{ fontSize: '13.5px', fontWeight: '700', color: '#FFFFFF', marginBottom: '2px' }}>
          {toast.title}
        </h4>
        <p style={{ fontSize: '12.5px', color: '#CBD5E1', lineHeight: '1.4' }}>
          {toast.message}
        </p>
      </div>
    </div>
  );
};
