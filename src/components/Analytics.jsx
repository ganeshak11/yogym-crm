import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  BarChart3, 
  TrendingUp, 
  Flame, 
  Clock,
  Printer, 
  ShieldAlert,
  Compass,
  ArrowUpRight
} from 'lucide-react';

export const Analytics = () => {
  const { 
    members, 
    historicalAnalytics, 
    seasonalityInsights, 
    currentRole,
    systemConfig,
    formatDateDMY
  } = useApp();

  const [timeRange, setTimeRange] = useState('12M'); // '6M' | '12M'
  const [showExecutiveReport, setShowExecutiveReport] = useState(false);

  // If role is staff, display access restriction
  if (currentRole !== 'owner') {
    return (
      <div className="page-wrapper animate-fade-in" style={{ textAlign: 'center', padding: '80px 20px' }}>
        <div 
          className="card" 
          style={{ 
            maxWidth: '540px', 
            margin: '0 auto', 
            padding: '40px',
            border: '1.5px solid #2563EB',
            background: '#FFFFFF'
          }}
        >
          <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: '#EFF6FF', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 18px' }}>
            <ShieldAlert size={30} color="#2563EB" />
          </div>
          <h2 style={{ fontSize: '22px', fontWeight: '800', color: '#0F172A', marginBottom: '10px' }}>
            Owner-Level Access Required
          </h2>
          <p style={{ fontSize: '14px', color: '#64748B', lineHeight: '1.6', marginBottom: '24px' }}>
            Business analytics, subscription trends, and retention intelligence are restricted to Owner / Super Admin (Master Som). Please switch to Owner mode in the top navigation bar to inspect.
          </p>
          <div style={{ fontSize: '13px', color: '#2563EB', fontWeight: '700' }}>
            Configured Owner WhatsApp: +91 {systemConfig.ownerPhone}
          </div>
        </div>
      </div>
    );
  }

  const activeCount = members.filter(m => !m.isFrozen).length;
  const data = timeRange === '6M' ? historicalAnalytics.slice(-6) : historicalAnalytics;
  const maxActive = Math.max(...data.map(d => d.totalActive), 260);

  return (
    <div className="page-wrapper animate-fade-in">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: '800', color: '#0F172A', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <BarChart3 size={24} color="#2563EB" />
            <span>Owner Business Analytics & Subscription Trends</span>
          </h1>
          <p style={{ fontSize: '13.5px', color: '#64748B', marginTop: '3px' }}>
            Member growth, discipline performance, renewal curves, and seasonal insights for Som YOGYM, Mysuru (Zero Payments).
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ display: 'flex', background: '#F8FAFC', borderRadius: '12px', border: '1px solid #E2E8F0', padding: '3px' }}>
            <button
              onClick={() => setTimeRange('6M')}
              style={{
                background: timeRange === '6M' ? '#2563EB' : 'transparent',
                border: 'none',
                color: timeRange === '6M' ? '#FFFFFF' : '#475569',
                padding: '7px 14px',
                borderRadius: '9px',
                fontSize: '12.5px',
                fontWeight: '700',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              Last 6 Months
            </button>
            <button
              onClick={() => setTimeRange('12M')}
              style={{
                background: timeRange === '12M' ? '#2563EB' : 'transparent',
                border: 'none',
                color: timeRange === '12M' ? '#FFFFFF' : '#475569',
                padding: '7px 14px',
                borderRadius: '9px',
                fontSize: '12.5px',
                fontWeight: '700',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              Full Year
            </button>
          </div>

          <button 
            onClick={() => setShowExecutiveReport(true)}
            className="btn btn-glass-primary btn-sm"
            style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 16px' }}
          >
            <Printer size={15} />
            <span>Executive Report</span>
          </button>
        </div>
      </div>

      {/* KPI Ribbons */}
      <div className="grid grid-cols-4 gap-4" style={{ marginBottom: '28px' }}>
        <div className="card">
          <span style={{ fontSize: '11.5px', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#64748B', fontWeight: '700' }}>
            Total Active Members
          </span>
          <div style={{ fontSize: '34px', fontWeight: '800', color: '#0F172A', margin: '6px 0', fontFamily: 'var(--font-heading)' }}>
            {activeCount || 258}
          </div>
          <div style={{ fontSize: '12.5px', color: '#16A34A', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <ArrowUpRight size={15} />
            <span>+18.2% Growth vs Last Year</span>
          </div>
        </div>

        <div className="card">
          <span style={{ fontSize: '11.5px', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#2563EB', fontWeight: '700' }}>
            Annual Retention Rate
          </span>
          <div style={{ fontSize: '34px', fontWeight: '800', color: '#2563EB', margin: '6px 0', fontFamily: 'var(--font-heading)' }}>
            80.0%
          </div>
          <div style={{ fontSize: '12.5px', color: '#64748B' }}>
            High cohort discipline
          </div>
        </div>

        <div className="card">
          <span style={{ fontSize: '11.5px', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#EA580C', fontWeight: '700' }}>
            Monthly Churn Rate
          </span>
          <div style={{ fontSize: '34px', fontWeight: '800', color: '#EA580C', margin: '6px 0', fontFamily: 'var(--font-heading)' }}>
            7.2%
          </div>
          <div style={{ fontSize: '12.5px', color: '#16A34A', fontWeight: '600' }}>
            ↓ 2.1% lower than industry avg
          </div>
        </div>

        <div className="card">
          <span style={{ fontSize: '11.5px', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#64748B', fontWeight: '700' }}>
            Avg Member Lifespan
          </span>
          <div style={{ fontSize: '34px', fontWeight: '800', color: '#0F172A', margin: '6px 0', fontFamily: 'var(--font-heading)' }}>
            7.8 Mos
          </div>
          <div style={{ fontSize: '12.5px', color: '#2563EB', fontWeight: '700' }}>
            Strong multi-season loyalty
          </div>
        </div>
      </div>

      {/* CHART 1: MONTHLY SUBSCRIPTION GROWTH TRENDS */}
      <div className="card" style={{ marginBottom: '28px', padding: '28px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
          <div>
            <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#0F172A', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <TrendingUp size={20} color="#2563EB" />
              <span>Monthly Subscription Growth & Active Trajectory</span>
            </h3>
            <p style={{ fontSize: '13px', color: '#64748B', marginTop: '3px' }}>
              Track active roster expansion, new customer admissions, and subscription renewals
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '13px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: '12px', height: '12px', background: 'linear-gradient(180deg, #2563EB 0%, #1D4ED8 100%)', borderRadius: '3px' }}></span>
              <span style={{ color: '#0F172A', fontWeight: '600' }}>Active Trainees</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: '12px', height: '12px', background: 'var(--wa-green)', borderRadius: '3px' }}></span>
              <span style={{ color: '#0F172A', fontWeight: '600' }}>Renewals</span>
            </div>
          </div>
        </div>

        {/* Custom SVG / Canvas Chart */}
        <div style={{ height: '260px', display: 'flex', alignItems: 'flex-end', gap: '16px', paddingTop: '20px', borderBottom: '1px solid #E2E8F0', paddingBottom: '14px' }}>
          {data.map((d, idx) => {
            const heightPercent = Math.round((d.totalActive / maxActive) * 100);
            return (
              <div key={idx} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end' }}>
                <div style={{ fontSize: '12px', fontWeight: '800', color: '#0F172A', marginBottom: '8px' }}>
                  {d.totalActive}
                </div>
                
                {/* Bar */}
                <div 
                  style={{ 
                    width: '100%', 
                    maxWidth: '46px', 
                    height: `${heightPercent}%`, 
                    background: 'linear-gradient(180deg, #3B82F6 0%, #1D4ED8 100%)',
                    borderRadius: '8px 8px 0 0',
                    transition: 'height 0.4s ease',
                    boxShadow: '0 4px 12px rgba(37, 99, 235, 0.25)',
                    position: 'relative'
                  }}
                  title={`${d.month}: ${d.totalActive} Active | ${d.renewals} Renewals | ${d.newJoins} Joins`}
                />

                <span style={{ fontSize: '12px', fontWeight: '600', color: '#64748B', marginTop: '10px', whiteSpace: 'nowrap' }}>
                  {d.month.split(' ')[0]}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2-COLUMN SECTION: Gym vs Yoga Performance + Plan Duration Popularity */}
      <div className="grid grid-cols-2 gap-6" style={{ marginBottom: '28px' }}>
        {/* Gym vs Yoga Performance */}
        <div className="card" style={{ padding: '26px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#0F172A', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Flame size={19} color="#2563EB" />
            <span>Gym vs Yoga Performance Analysis</span>
          </h3>
          <p style={{ fontSize: '13px', color: '#64748B', marginBottom: '20px' }}>
            Comparative enrollment distribution and discipline retention rates at Mysuru studio
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Gym Discipline */}
            <div style={{ background: '#F8FAFC', padding: '16px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="badge badge-gym">Gym (Weights & Cardio)</span>
                  <span style={{ fontSize: '13.5px', fontWeight: '800', color: '#0F172A' }}>138 Members (53.5%)</span>
                </div>
                <span style={{ fontSize: '12.5px', color: '#16A34A', fontWeight: '700' }}>81.2% Retention</span>
              </div>
              <div style={{ height: '8px', background: '#E2E8F0', borderRadius: '5px', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: '53.5%', background: 'linear-gradient(90deg, #DC2626 0%, #EF4444 100%)' }} />
              </div>
            </div>

            {/* Yoga Discipline */}
            <div style={{ background: '#F8FAFC', padding: '16px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="badge badge-yoga">Yoga Studio & Shala</span>
                  <span style={{ fontSize: '13.5px', fontWeight: '800', color: '#0F172A' }}>83 Members (32.2%)</span>
                </div>
                <span style={{ fontSize: '12.5px', color: '#16A34A', fontWeight: '700' }}>86.5% Retention (Highest!)</span>
              </div>
              <div style={{ height: '8px', background: '#E2E8F0', borderRadius: '5px', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: '32.2%', background: 'linear-gradient(90deg, #2563EB 0%, #3B82F6 100%)' }} />
              </div>
            </div>

            {/* Hybrid Combo */}
            <div style={{ background: '#F8FAFC', padding: '16px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="badge badge-hybrid">Hybrid Pass (Dual Discipline)</span>
                  <span style={{ fontSize: '13.5px', fontWeight: '800', color: '#0F172A' }}>37 Members (14.3%)</span>
                </div>
                <span style={{ fontSize: '12.5px', color: '#16A34A', fontWeight: '700' }}>88.0% Renewal Loyalty</span>
              </div>
              <div style={{ height: '8px', background: '#E2E8F0', borderRadius: '5px', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: '14.3%', background: '#7C3AED' }} />
              </div>
            </div>
          </div>
        </div>

        {/* Plan Duration Popularity */}
        <div className="card" style={{ padding: '26px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#0F172A', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Clock size={19} color="#2563EB" />
            <span>Subscription Duration Distribution</span>
          </h3>
          <p style={{ fontSize: '13px', color: '#64748B', marginBottom: '20px' }}>
            Which subscription tenures drive the highest member commitment
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {[
              { duration: '3 Months (Standard)', percent: 44, count: '113 Members', tag: 'Most Popular Choice', color: '#2563EB' },
              { duration: '6 Months (Pro Commitment)', percent: 28, count: '72 Members', tag: 'High Stickiness', color: '#059669' },
              { duration: '12 Months (Annual Member)', percent: 16, count: '41 Members', tag: 'VIP Core Advocates', color: '#1D4ED8' },
              { duration: '1 Month (Trial Starter)', percent: 12, count: '32 Members', tag: 'Onboarding Cohort', color: '#64748B' }
            ].map((plan, i) => (
              <div key={i} style={{ background: '#F8FAFC', padding: '14px 16px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <div>
                    <span style={{ fontWeight: '800', fontSize: '13.5px', color: '#0F172A' }}>{plan.duration}</span>
                    <span style={{ fontSize: '12px', color: '#2563EB', marginLeft: '8px', fontWeight: '700' }}>({plan.tag})</span>
                  </div>
                  <strong style={{ fontSize: '13.5px', color: plan.color }}>{plan.percent}% ({plan.count})</strong>
                </div>
                <div style={{ height: '7px', background: '#E2E8F0', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${plan.percent}%`, background: plan.color }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* SEASONALITY & PEAK CYCLES INTELLIGENCE */}
      <div className="card" style={{ marginBottom: '28px', padding: '28px' }}>
        <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#0F172A', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Compass size={20} color="#2563EB" />
          <span>Studio Seasonality & Peak Member Inflow Insights</span>
        </h3>
        <p style={{ fontSize: '13px', color: '#64748B', marginBottom: '20px' }}>
          Historical data patterns explaining seasonal member fluctuations and recommended CRM actions
        </p>

        <div className="grid grid-cols-2 gap-4">
          {seasonalityInsights.map((season, i) => (
            <div key={i} style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                <strong style={{ fontSize: '15px', color: '#0F172A' }}>
                  {season.period}
                </strong>
                <span className="badge badge-blue" style={{ fontSize: '11px' }}>
                  {season.impact}
                </span>
              </div>

              <div style={{ display: 'flex', gap: '14px', fontSize: '13px', color: '#475569', marginBottom: '10px' }}>
                <span>Gym: {season.gymTrend}</span>
                <span>•</span>
                <span>Yoga: {season.yogaTrend}</span>
              </div>

              <div style={{ fontSize: '13px', color: '#64748B', borderTop: '1px solid #E2E8F0', paddingTop: '10px', lineHeight: '1.5' }}>
                <strong style={{ color: '#0F172A' }}>Owner Strategy: </strong>
                {season.recommendation}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* EXECUTIVE REPORT MODAL (PRINTABLE) */}
      {showExecutiveReport && (
        <div className="modal-backdrop">
          <div className="modal-dialog animate-fade-in" style={{ maxWidth: '800px', padding: '36px', background: '#FFFFFF', color: '#0F172A' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '2px solid #2563EB', paddingBottom: '18px', marginBottom: '22px' }}>
              <div>
                <img src={systemConfig.logoUrl} alt="Som YOGYM" style={{ height: '52px', objectFit: 'contain' }} />
                <h2 style={{ fontSize: '22px', fontWeight: '800', color: '#0F172A', marginTop: '8px' }}>
                  Executive Business & Subscription Report (Mysuru)
                </h2>
                <div style={{ fontSize: '13px', color: '#64748B' }}>
                  Generated on {formatDateDMY(new Date().toISOString())} | Som YOGYM Management, Mysuru
                </div>
              </div>

              <button 
                onClick={() => setShowExecutiveReport(false)}
                className="btn btn-glass btn-sm"
                style={{ border: '1px solid #CBD5E1', padding: '6px 14px' }}
              >
                <span style={{ color: '#0F172A', fontWeight: '700' }}>Close Report</span>
              </button>
            </div>

            <div style={{ marginBottom: '24px', fontSize: '14.5px', lineHeight: '1.65', color: '#334155' }}>
              <p>
                <strong>Studio Overview:</strong> Som YOGYM operates with an active community of <strong>258 subscribed members</strong> across Gym (53.5%), Yoga (32.2%), and Hybrid Combo (14.3%) programs at our Mysuru studio.
              </p>
              <p style={{ marginTop: '10px' }}>
                <strong>Retention Health:</strong> Annual membership renewal stands at <strong>80.0%</strong> with an average customer lifespan of <strong>7.8 months</strong>. Yoga classes demonstrated the highest loyalty at 86.5% renewal rate.
              </p>
              <p style={{ marginTop: '10px' }}>
                <strong>WhatsApp CRM Automation:</strong> Outbound notifications managed via official desk <strong>+91 {systemConfig.businessPhone}</strong> and owner alerts sent to <strong>+91 {systemConfig.ownerPhone}</strong>.
              </p>
            </div>

            <div style={{ borderTop: '1px solid #E2E8F0', paddingTop: '18px', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
              <button 
                onClick={() => window.print()}
                className="btn btn-glass-primary"
                style={{ padding: '10px 20px' }}
              >
                <Printer size={16} />
                <span>Print Executive Summary</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
