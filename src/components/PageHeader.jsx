import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { planStatus } from '../lib/membership';

export const PageHeader = ({ title, children }) => (
  <div className="page-header"><h1>{title}</h1>{children && <div className="row">{children}</div>}</div>
);

export const CardTitle = ({ children }) => <h2 className="card-title">{children}</h2>;

export const Line = ({ label, children }) => <div className="line"><span>{label}</span><strong>{children}</strong></div>;

export const Empty = ({ children }) => <p className="muted">{children}</p>;

export const PlanBadge = ({ member }) => {
  const { text, tone } = planStatus(member);
  return <span className={`badge tone-${tone}`}>{text}</span>;
};

export const Modal = ({ title, onClose, wide, children }) => {
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
  return (
    <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={`modal-dialog ${wide ? 'wide' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-head"><h2>{title}</h2><button type="button" className="icon-btn" aria-label="Close" onClick={onClose}><X size={20} /></button></div>
        {children}
      </div>
    </div>
  );
};
