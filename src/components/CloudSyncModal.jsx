import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Database, 
  CheckCircle2, 
  AlertCircle, 
  Copy, 
  ExternalLink, 
  X, 
  RefreshCw, 
  UploadCloud, 
  Check, 
  ShieldCheck, 
  Zap 
} from 'lucide-react';

export const CloudSyncModal = ({ isOpen, onClose }) => {
  const { 
    isSupabaseConfigured, 
    cloudSyncStatus, 
    isSyncing, 
    currentRole,
    deviceData,
    devicePlan,
    uploadDeviceData,
    clearDeviceData,
    members,
    attendance,
    events,
    offers,
    staff,
    showToast
  } = useApp();

  const [copiedEnv, setCopiedEnv] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);

  if (!isOpen) return null;

  const handleCopyEnv = () => {
    const envText = `VITE_SUPABASE_URL=https://your-project-id.supabase.co\nVITE_SUPABASE_ANON_KEY=your-anon-public-key`;
    navigator.clipboard.writeText(envText);
    setCopiedEnv(true);
    showToast(".env.local template copied to clipboard!", "Copied", "blue");
    setTimeout(() => setCopiedEnv(false), 2000);
  };

  const handleCopySqlNotice = () => {
    setCopiedSql(true);
    navigator.clipboard.writeText(`-- SQL Schema is located in: supabase/schema.sql in this project root.\n-- Open Supabase -> SQL Editor -> paste and run!`);
    showToast("Schema location copied! Check supabase/schema.sql file", "Schema Ready", "gold");
    setTimeout(() => setCopiedSql(false), 2000);
  };

  return (
    <div 
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1000,
        background: 'rgba(15, 23, 42, 0.65)',
        backdropFilter: 'blur(5px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px'
      }}
      onClick={onClose}
    >
      <div 
        style={{
          background: '#FFFFFF',
          borderRadius: '16px',
          width: '100%',
          maxWidth: '680px',
          maxHeight: '90vh',
          overflowY: 'auto',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
          border: '1px solid #E2E8F0'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div 
          style={{
            padding: '24px 28px',
            borderBottom: '1px solid #F1F5F9',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: isSupabaseConfigured 
              ? 'linear-gradient(135deg, #064E3B 0%, #065F46 100%)' 
              : 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)',
            color: '#FFFFFF',
            borderTopLeftRadius: '16px',
            borderTopRightRadius: '16px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div 
              style={{
                width: '42px',
                height: '42px',
                borderRadius: '10px',
                background: 'rgba(255, 255, 255, 0.12)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <Database size={22} color={isSupabaseConfigured ? '#34D399' : '#FBBF24'} />
            </div>
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: '800', margin: 0, color: '#FFFFFF' }}>
                {isSupabaseConfigured ? 'Supabase PostgreSQL Cloud: Active' : 'Supabase Cloud Database Setup'}
              </h3>
              <p style={{ fontSize: '13px', margin: '4px 0 0 0', color: 'rgba(255, 255, 255, 0.75)' }}>
                {isSupabaseConfigured 
                  ? 'Realtime multi-device sync is live across coaches & front desk' 
                  : 'Connect free Supabase PostgreSQL to enable multi-device sync'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'rgba(255, 255, 255, 0.1)',
              border: 'none',
              borderRadius: '8px',
              padding: '8px',
              cursor: 'pointer',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Content Body */}
        <div style={{ padding: '28px' }}>
          {/* Current Status Banner */}
          <div 
            style={{
              padding: '16px 20px',
              borderRadius: '12px',
              background: isSupabaseConfigured ? '#ECFDF5' : '#FFFBEB',
              border: `1.5px solid ${isSupabaseConfigured ? '#A7F3D0' : '#FDE68A'}`,
              display: 'flex',
              alignItems: 'flex-start',
              gap: '14px',
              marginBottom: '24px'
            }}
          >
            {isSupabaseConfigured ? (
              <CheckCircle2 size={24} color="#059669" style={{ flexShrink: 0, marginTop: '2px' }} />
            ) : (
              <AlertCircle size={24} color="#D97706" style={{ flexShrink: 0, marginTop: '2px' }} />
            )}
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '14.5px', fontWeight: '800', color: isSupabaseConfigured ? '#065F46' : '#92400E' }}>
                {isSupabaseConfigured 
                  ? `Cloud Connection: ${cloudSyncStatus === 'connected' ? 'Operational & Synchronized' : cloudSyncStatus}` 
                  : 'Current Mode: Local Storage Fallback (Offline Safe)'}
              </div>
              <p style={{ fontSize: '13px', margin: '4px 0 0 0', color: isSupabaseConfigured ? '#047857' : '#B45309', lineHeight: 1.5 }}>
                {isSupabaseConfigured 
                  ? 'All check-ins, member profiles, and registrations are stored in PostgreSQL and broadcast to connected staff terminals in real-time.' 
                  : 'You can use all CRM features right now without internet! All records are preserved locally in browser storage. Connect Supabase when you are ready for cloud backups and multi-device access.'}
              </p>
            </div>
          </div>

          {/* Quick Stats Grid */}
          <div 
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(5, 1fr)',
              gap: '10px',
              marginBottom: '28px'
            }}
          >
            <div style={{ background: '#F8FAFC', padding: '12px 8px', borderRadius: '10px', border: '1px solid #E2E8F0', textAlign: 'center' }}>
              <div style={{ fontSize: '11px', color: '#64748B', fontWeight: '700', textTransform: 'uppercase' }}>Members</div>
              <div style={{ fontSize: '18px', fontWeight: '900', color: '#0F172A', marginTop: '4px' }}>{members.length}</div>
            </div>
            <div style={{ background: '#F8FAFC', padding: '12px 8px', borderRadius: '10px', border: '1px solid #E2E8F0', textAlign: 'center' }}>
              <div style={{ fontSize: '11px', color: '#64748B', fontWeight: '700', textTransform: 'uppercase' }}>Check-Ins</div>
              <div style={{ fontSize: '18px', fontWeight: '900', color: '#0F172A', marginTop: '4px' }}>{attendance.length}</div>
            </div>
            <div style={{ background: '#F8FAFC', padding: '12px 8px', borderRadius: '10px', border: '1px solid #E2E8F0', textAlign: 'center' }}>
              <div style={{ fontSize: '11px', color: '#64748B', fontWeight: '700', textTransform: 'uppercase' }}>Events</div>
              <div style={{ fontSize: '18px', fontWeight: '900', color: '#0F172A', marginTop: '4px' }}>{events.length}</div>
            </div>
            <div style={{ background: '#F8FAFC', padding: '12px 8px', borderRadius: '10px', border: '1px solid #E2E8F0', textAlign: 'center' }}>
              <div style={{ fontSize: '11px', color: '#64748B', fontWeight: '700', textTransform: 'uppercase' }}>Offers</div>
              <div style={{ fontSize: '18px', fontWeight: '900', color: '#0F172A', marginTop: '4px' }}>{offers.length}</div>
            </div>
            <div style={{ background: '#F8FAFC', padding: '12px 8px', borderRadius: '10px', border: '1px solid #E2E8F0', textAlign: 'center' }}>
              <div style={{ fontSize: '11px', color: '#64748B', fontWeight: '700', textTransform: 'uppercase' }}>Staff</div>
              <div style={{ fontSize: '18px', fontWeight: '900', color: '#0F172A', marginTop: '4px' }}>{staff.length}</div>
            </div>
          </div>

          {/* Records older versions kept only in this browser */}
          {isSupabaseConfigured && currentRole === 'owner' && devicePlan && deviceData.members.length + deviceData.attendance.length > 0 && (
            <div style={{ border: '1px solid #FDE68A', background: '#FFFBEB', borderRadius: '12px', padding: '16px', marginBottom: '24px', fontSize: '13px', color: '#78350F', lineHeight: 1.5 }}>
              <h4 style={{ margin: '0 0 6px', fontSize: '14px' }}>Older records on this device</h4>
              <p style={{ margin: '0 0 10px' }}>
                Not in the cloud: {devicePlan.members.length} members, {devicePlan.attendance.length} visits, {devicePlan.events.length} events and {devicePlan.offers.length} offers.
              </p>
              {devicePlan.conflicts.length > 0 && (
                <>
                  <p style={{ margin: '0 0 6px' }}>These members have a different end date here. Check each one and edit the member if the cloud date is wrong:</p>
                  <ul style={{ margin: '0 0 10px', paddingLeft: '18px' }}>
                    {devicePlan.conflicts.map(c => <li key={c.id}>{c.name}: cloud {c.cloudEnd}, this device {c.deviceEnd}</li>)}
                  </ul>
                </>
              )}
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                {devicePlan.members.length + devicePlan.attendance.length + devicePlan.events.length + devicePlan.offers.length > 0 ? (
                  <button className="btn btn-glass-primary btn-sm" onClick={uploadDeviceData} disabled={isSyncing}>
                    {isSyncing ? <RefreshCw size={15} className="spin" /> : <UploadCloud size={15} />}
                    <span>{isSyncing ? 'Uploading...' : 'Upload to cloud'}</span>
                  </button>
                ) : (
                  <button className="btn btn-sm" onClick={() => { if (window.confirm('Delete the older copy from this browser? The cloud records stay.')) clearDeviceData(); }}>
                    Delete this older copy
                  </button>
                )}
              </div>
            </div>
          )}

          {/* 3 Step Setup Guide */}
          <div style={{ borderTop: '1px solid #E2E8F0', paddingTop: '24px' }}>
            <h4 style={{ fontSize: '15px', fontWeight: '800', color: '#0F172A', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Zap size={18} color="#2563EB" />
              <span>3-Minute Supabase Project Setup Guide</span>
            </h4>

            {/* Step 1 */}
            <div style={{ display: 'flex', gap: '14px', marginBottom: '18px' }}>
              <div 
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  background: '#EFF6FF',
                  color: '#2563EB',
                  fontWeight: '800',
                  fontSize: '13px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  border: '1.5px solid #BFDBFE'
                }}
              >
                1
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '13.5px', fontWeight: '700', color: '#1E293B' }}>
                  Create Free Project at Supabase
                </div>
                <p style={{ fontSize: '12.5px', color: '#64748B', margin: '3px 0 8px 0', lineHeight: 1.4 }}>
                  Sign in to Supabase and create a new project (e.g. named <code>som-yogym-crm</code>). Region: Singapore / Mumbai.
                </p>
                <a 
                  href="https://supabase.com/dashboard" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '12.5px',
                    fontWeight: '700',
                    color: '#2563EB',
                    textDecoration: 'none'
                  }}
                >
                  <span>Open Supabase Dashboard</span>
                  <ExternalLink size={13} />
                </a>
              </div>
            </div>

            {/* Step 2 */}
            <div style={{ display: 'flex', gap: '14px', marginBottom: '18px' }}>
              <div 
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  background: '#EFF6FF',
                  color: '#2563EB',
                  fontWeight: '800',
                  fontSize: '13px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  border: '1.5px solid #BFDBFE'
                }}
              >
                2
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '13.5px', fontWeight: '700', color: '#1E293B' }}>
                  Run Database Schema SQL
                </div>
                <p style={{ fontSize: '12.5px', color: '#64748B', margin: '3px 0 8px 0', lineHeight: 1.4 }}>
                  In your Supabase dashboard, go to <strong>SQL Editor</strong>, run <code>supabase/schema.sql</code>, then follow <code>docs/ROLLOUT.md</code> to create staff sign-ins and run <code>supabase/002_secure_access.sql</code>.
                </p>
                <button
                  onClick={handleCopySqlNotice}
                  style={{
                    background: '#F1F5F9',
                    border: '1px solid #CBD5E1',
                    borderRadius: '6px',
                    padding: '6px 12px',
                    fontSize: '12px',
                    fontWeight: '700',
                    color: '#334155',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  {copiedSql ? <Check size={13} color="#16A34A" /> : <Copy size={13} />}
                  <span>{copiedSql ? 'Path Copied!' : 'Reference: supabase/schema.sql'}</span>
                </button>
              </div>
            </div>

            {/* Step 3 */}
            <div style={{ display: 'flex', gap: '14px', marginBottom: '18px' }}>
              <div 
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  background: '#EFF6FF',
                  color: '#2563EB',
                  fontWeight: '800',
                  fontSize: '13px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  border: '1.5px solid #BFDBFE'
                }}
              >
                3
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '13.5px', fontWeight: '700', color: '#1E293B' }}>
                  Add Keys to <code>.env.local</code> & Restart
                </div>
                <p style={{ fontSize: '12.5px', color: '#64748B', margin: '3px 0 8px 0', lineHeight: 1.4 }}>
                  From <strong>Project Settings → API</strong>, copy your <code>Project URL</code> and <code>anon public key</code> into <code>.env.local</code> in this project root:
                </p>
                <div 
                  style={{
                    background: '#0F172A',
                    color: '#E2E8F0',
                    padding: '12px 14px',
                    borderRadius: '8px',
                    fontFamily: 'monospace',
                    fontSize: '12px',
                    position: 'relative',
                    marginBottom: '8px'
                  }}
                >
                  <div>VITE_SUPABASE_URL=https://xyzcompany.supabase.co</div>
                  <div>VITE_SUPABASE_ANON_KEY=eyJhbGciOi...</div>
                  <button
                    onClick={handleCopyEnv}
                    style={{
                      position: 'absolute',
                      top: '10px',
                      right: '10px',
                      background: 'rgba(255, 255, 255, 0.15)',
                      border: 'none',
                      borderRadius: '5px',
                      padding: '4px 8px',
                      color: '#FFFFFF',
                      fontSize: '11px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}
                  >
                    {copiedEnv ? <Check size={12} color="#4ADE80" /> : <Copy size={12} />}
                    <span>{copiedEnv ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <div style={{ fontSize: '12px', color: '#64748B' }}>
                  Then restart Vite dev server (or let it auto-reload). The badge above will turn <strong style={{ color: '#059669' }}>Green (Active)</strong>!
                </div>
              </div>
            </div>
          </div>

          {/* Operational Guarantees */}
          <div 
            style={{
              marginTop: '20px',
              padding: '16px',
              borderRadius: '10px',
              background: '#F8FAFC',
              border: '1px solid #E2E8F0',
              display: 'flex',
              alignItems: 'center',
              gap: '12px'
            }}
          >
            <ShieldCheck size={24} color="#2563EB" style={{ flexShrink: 0 }} />
            <div style={{ fontSize: '12px', color: '#475569', lineHeight: 1.4 }}>
              <strong>Zero-Payment CRM Integrity:</strong> Som YOGYM CRM has zero payment gateways or transaction fee tables. Supabase is strictly used for member records, attendance rosters, event RSVP lists, and WhatsApp alert logging.
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div 
          style={{
            padding: '16px 28px',
            borderTop: '1px solid #F1F5F9',
            background: '#F8FAFC',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            borderBottomLeftRadius: '16px',
            borderBottomRightRadius: '16px'
          }}
        >
          <button
            onClick={onClose}
            style={{
              background: '#0F172A',
              color: '#FFFFFF',
              border: 'none',
              padding: '10px 22px',
              borderRadius: '8px',
              fontWeight: '700',
              fontSize: '13.5px',
              cursor: 'pointer'
            }}
          >
            Close Guide
          </button>
        </div>
      </div>
    </div>
  );
};
