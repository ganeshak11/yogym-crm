import React from 'react';
import { useApp } from '../context/AppContext';

export const Toast = () => {
  const { toast } = useApp();
  if (!toast) return null;
  const bad = toast.type === 'warning';
  return <div className={`toast ${bad ? 'bad' : ''}`} role={bad ? 'alert' : 'status'}><strong>{toast.title}</strong>{toast.message}</div>;
};
