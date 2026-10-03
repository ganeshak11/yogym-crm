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
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  Download,
  Users,
  CheckCircle2,
  FileText,
  X,
  HelpCircle,
  Activity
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

  const [timeRange, setTimeRange] = useState('12M'); // '1M' | '6M' | '12M'
  const [selectedMonth, setSelectedMonth] = useState(
    historicalAnalytics[historicalAnalytics.length - 1]?.month || 'Sep 2026'
  );
  const [showExecutiveReport, setShowExecutiveReport] = useState(false);
  const [reportTimeframe, setReportTimeframe] = useState('12M'); // '1M' | '6M' | '12M'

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

  // Active Count from current live roster
  const activeCount = members.filter(m => !m.isFrozen).length;

  // Find single month data
  const currentMonthIdx = historicalAnalytics.findIndex(d => d.month === selectedMonth);
  const singleMonthData = currentMonthIdx >= 0 ? historicalAnalytics[currentMonthIdx] : historicalAnalytics[historicalAnalytics.length - 1];
  const prevMonthData = currentMonthIdx > 0 ? historicalAnalytics[currentMonthIdx - 1] : null;

  // MoM calculation for 1M
  const momGrowth = prevMonthData 
    ? (((singleMonthData.totalActive - prevMonthData.totalActive) / prevMonthData.totalActive) * 100).toFixed(1)
    : '+4.0';

  // Dataset based on timeRange
  let chartData = historicalAnalytics;
  if (timeRange === '6M') {
    chartData = historicalAnalytics.slice(-6);
  } else if (timeRange === '1M') {
    // When 1M is chosen, show a contextual window of 6 months ending at selectedMonth or the entire array
    chartData = historicalAnalytics.slice(-6);
  }

  const maxActive = Math.max(...chartData.map(d => d.totalActive), 260);

  // Cumulative metrics for 6M
  const sixMonthData = historicalAnalytics.slice(-6);
  const totalJoins6M = sixMonthData.reduce((acc, curr) => acc + curr.newJoins, 0);
  const totalRenewals6M = sixMonthData.reduce((acc, curr) => acc + curr.renewals, 0);
  const avgRetention6M = (sixMonthData.reduce((acc, curr) => acc + curr.retentionRate, 0) / sixMonthData.length).toFixed(1);

  // Cumulative metrics for 12M
  const totalJoins12M = historicalAnalytics.reduce((acc, curr) => acc + curr.newJoins, 0);
  const totalRenewals12M = historicalAnalytics.reduce((acc, curr) => acc + curr.renewals, 0);
  const avgRetention12M = (historicalAnalytics.reduce((acc, curr) => acc + curr.retentionRate, 0) / historicalAnalytics.length).toFixed(1);

  // Data for Printable Report
  const reportData = reportTimeframe === '1M' 
    ? [singleMonthData] 
    : reportTimeframe === '6M' 
    ? historicalAnalytics.slice(-6) 
    : historicalAnalytics;

  return (
    <div className="page-wrapper animate-fade-in">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: '800', color: '#0F172A', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <BarChart3 size={24} color="#2563EB" />
            <span>Owner Business Analytics & Subscription Trends</span>
          </h1>
          <p style={{ fontSize: '13.5px', color: '#64748B', marginTop: '3px' }}>
            Member growth, discipline performance, renewal curves, and seasonal insights for Som YOGYM, Mysuru (Zero Payments).
          </p>
        </div>

        {/* Timeframe Selector & Report Trigger */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          {/* 1M / 6M / 12M Filter Buttons */}
          <div style={{ display: 'flex', background: '#F8FAFC', borderRadius: '12px', border: '1px solid #E2E8F0', padding: '3px' }}>
            <button
              onClick={() => setTimeRange('1M')}
              style={{
                background: timeRange === '1M' ? '#2563EB' : 'transparent',
                border: 'none',
                color: timeRange === '1M' ? '#FFFFFF' : '#475569',
                padding: '7px 14px',
                borderRadius: '9px',
                fontSize: '12.5px',
                fontWeight: '700',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              Monthly (1M)
            </button>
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
              6 Months (6M)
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
              Full Year (12M)
            </button>
          </div>

          {/* Month Dropdown if 1M is selected */}
          {timeRange === '1M' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <select
                value={selectedMonth}
                onChange={e => setSelectedMonth(e.target.value)}
                className="form-select"
                style={{ height: '36px', fontSize: '12.5px', padding: '0 10px', borderRadius: '10px' }}
              >
                {historicalAnalytics.map(d => (
                  <option key={d.month} value={d.month}>{d.month}</option>
                ))}
              </select>
            </div>
          )}

          {/* Download & Print Report Button */}
          <button 
            onClick={() => {
              setReportTimeframe(timeRange);
              setShowExecutiveReport(true);
            }}
            className="btn btn-glass-primary btn-sm"
            style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 16px', borderRadius: '10px' }}
            title="Generate executive PDF report for gym owners"
          >
            <Printer size={15} />
            <span>Download / Print PDF</span>
          </button>
        </div>
      </div>

      {/* KPI RIBBONS (Dynamic according to timeframe) */}
      {timeRange === '1M' && (
        <div className="grid grid-cols-4 gap-4" style={{ marginBottom: '24px' }}>
          <div className="card">
            <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#64748B', fontWeight: '700' }}>
              Active Trainees ({singleMonthData.month})
            </span>
            <div style={{ fontSize: '32px', fontWeight: '800', color: '#0F172A', margin: '4px 0', fontFamily: 'var(--font-heading)' }}>
              {singleMonthData.totalActive}
            </div>
            <div style={{ fontSize: '12px', color: Number(momGrowth) >= 0 ? '#16A34A' : '#DC2626', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '4px' }}>
              {Number(momGrowth) >= 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
              <span>{Number(momGrowth) >= 0 ? `+${momGrowth}%` : `${momGrowth}%`} vs Previous Month</span>
            </div>
          </div>

          <div className="card">
            <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#2563EB', fontWeight: '700' }}>
              New Admissions
            </span>
            <div style={{ fontSize: '32px', fontWeight: '800', color: '#2563EB', margin: '4px 0', fontFamily: 'var(--font-heading)' }}>
              +{singleMonthData.newJoins}
            </div>
            <div style={{ fontSize: '12px', color: '#64748B' }}>
              New customer enrolments
            </div>
          </div>

          <div className="card">
            <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#16A34A', fontWeight: '700' }}>
              Renewals Completed
            </span>
            <div style={{ fontSize: '32px', fontWeight: '800', color: '#16A34A', margin: '4px 0', fontFamily: 'var(--font-heading)' }}>
              {singleMonthData.renewals}
            </div>
            <div style={{ fontSize: '12px', color: '#16A34A', fontWeight: '600' }}>
              Retention: {singleMonthData.retentionRate}%
            </div>
          </div>

          <div className="card">
            <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#EA580C', fontWeight: '700' }}>
              Dropouts / Inactive
            </span>
            <div style={{ fontSize: '32px', fontWeight: '800', color: '#EA580C', margin: '4px 0', fontFamily: 'var(--font-heading)' }}>
              {singleMonthData.churned}
            </div>
            <div style={{ fontSize: '12px', color: '#64748B' }}>
              Members not renewed
            </div>
          </div>
        </div>
      )}

      {timeRange === '6M' && (
        <div className="grid grid-cols-4 gap-4" style={{ marginBottom: '24px' }}>
          <div className="card">
            <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#64748B', fontWeight: '700' }}>
              Current Active Trainees
            </span>
            <div style={{ fontSize: '32px', fontWeight: '800', color: '#0F172A', margin: '4px 0', fontFamily: 'var(--font-heading)' }}>
              {activeCount || 258}
            </div>
            <div style={{ fontSize: '12px', color: '#16A34A', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <ArrowUpRight size={14} />
              <span>+13.2% Semi-Annual Growth</span>
            </div>
          </div>

          <div className="card">
            <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#2563EB', fontWeight: '700' }}>
              Average Retention (6M)
            </span>
            <div style={{ fontSize: '32px', fontWeight: '800', color: '#2563EB', margin: '4px 0', fontFamily: 'var(--font-heading)' }}>
              {avgRetention6M}%
            </div>
            <div style={{ fontSize: '12px', color: '#64748B' }}>
              Consistent loyalty curve
            </div>
          </div>

          <div className="card">
            <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#16A34A', fontWeight: '700' }}>
              Total Renewals (6M)
            </span>
            <div style={{ fontSize: '32px', fontWeight: '800', color: '#16A34A', margin: '4px 0', fontFamily: 'var(--font-heading)' }}>
              {totalRenewals6M}
            </div>
            <div style={{ fontSize: '12px', color: '#64748B' }}>
              Subscribers renewed passes
            </div>
          </div>

          <div className="card">
            <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#8B5CF6', fontWeight: '700' }}>
              New Joinees (6M)
            </span>
            <div style={{ fontSize: '32px', fontWeight: '800', color: '#8B5CF6', margin: '4px 0', fontFamily: 'var(--font-heading)' }}>
              {totalJoins6M}
            </div>
            <div style={{ fontSize: '12px', color: '#64748B' }}>
              Inflow across Gym & Yoga
            </div>
          </div>
        </div>
      )}

      {timeRange === '12M' && (
        <div className="grid grid-cols-4 gap-4" style={{ marginBottom: '24px' }}>
          <div className="card">
            <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#64748B', fontWeight: '700' }}>
              Total Active Members
            </span>
            <div style={{ fontSize: '32px', fontWeight: '800', color: '#0F172A', margin: '4px 0', fontFamily: 'var(--font-heading)' }}>
              {activeCount || 258}
            </div>
            <div style={{ fontSize: '12px', color: '#16A34A', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <ArrowUpRight size={14} />
              <span>+18.2% Growth vs Last Year</span>
            </div>
          </div>

          <div className="card">
            <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#2563EB', fontWeight: '700' }}>
              Annual Retention Rate
            </span>
            <div style={{ fontSize: '32px', fontWeight: '800', color: '#2563EB', margin: '4px 0', fontFamily: 'var(--font-heading)' }}>
              {avgRetention12M}%
            </div>
            <div style={{ fontSize: '12px', color: '#64748B' }}>
              High cohort discipline
            </div>
          </div>

          <div className="card">
            <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#EA580C', fontWeight: '700' }}>
              Annual Renewals
            </span>
            <div style={{ fontSize: '32px', fontWeight: '800', color: '#EA580C', margin: '4px 0', fontFamily: 'var(--font-heading)' }}>
              {totalRenewals12M}
            </div>
            <div style={{ fontSize: '12px', color: '#16A34A', fontWeight: '600' }}>
              Total membership extensions
            </div>
          </div>

          <div className="card">
            <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#64748B', fontWeight: '700' }}>
              Avg Member Lifespan
            </span>
            <div style={{ fontSize: '32px', fontWeight: '800', color: '#0F172A', margin: '4px 0', fontFamily: 'var(--font-heading)' }}>
              7.8 Mos
            </div>
            <div style={{ fontSize: '12px', color: '#2563EB', fontWeight: '700' }}>
              Strong multi-season loyalty
            </div>
          </div>
        </div>
      )}

      {/* CHART 1: MONTHLY SUBSCRIPTION GROWTH TRENDS (WITH MOBILE SCROLLING) */}
      <div className="card" style={{ marginBottom: '28px', padding: '24px 28px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#0F172A', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <TrendingUp size={20} color="#2563EB" />
              <span>
                {timeRange === '1M' && `Monthly Trajectory Context: ${selectedMonth}`}
                {timeRange === '6M' && "Half-Yearly Subscription Trajectory (Last 6 Months)"}
                {timeRange === '12M' && "Annual Subscription Growth & Trajectory (12 Months)"}
              </span>
            </h3>
            <p style={{ fontSize: '13px', color: '#64748B', marginTop: '3px' }}>
              Track active roster expansion, customer admissions, and subscription renewals
            </p>
          </div>

          {/* Chart Legends */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '12.5px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: '12px', height: '12px', background: 'linear-gradient(180deg, #2563EB 0%, #1D4ED8 100%)', borderRadius: '3px' }}></span>
              <span style={{ color: '#0F172A', fontWeight: '600' }}>Active Trainees</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: '12px', height: '12px', background: '#16A34A', borderRadius: '3px' }}></span>
              <span style={{ color: '#0F172A', fontWeight: '600' }}>Renewals</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: '12px', height: '12px', background: '#38BDF8', borderRadius: '3px' }}></span>
              <span style={{ color: '#0F172A', fontWeight: '600' }}>New Joins</span>
            </div>
          </div>
        </div>

        {/* Mobile Swipe Hint */}
        <div className="chart-swipe-hint">
          <span>👈 Swipe chart to view full timeline 👉</span>
        </div>

        {/* Custom Responsive SVG / Bar Chart */}
        <div className="chart-scroll-container">
          <div 
            className={`chart-scroll-track ${timeRange === '12M' ? 'chart-scroll-track-12m' : 'chart-scroll-track-6m'}`}
            style={{ 
              height: '270px', 
              alignItems: 'flex-end', 
              gap: '16px', 
              paddingTop: '20px', 
              borderBottom: '1.5px solid #E2E8F0', 
              paddingBottom: '14px' 
            }}
          >
            {chartData.map((d, idx) => {
              const heightPercent = Math.round((d.totalActive / maxActive) * 100);
              const isCurrentSelection = timeRange === '1M' && d.month === selectedMonth;

              return (
                <div 
                  key={idx} 
                  onClick={() => {
                    if (timeRange === '1M') setSelectedMonth(d.month);
                  }}
                  style={{ 
                    flex: 1, 
                    display: 'flex', 
                    flexDirection: 'column', 
                    alignItems: 'center', 
                    height: '100%', 
                    justifyContent: 'flex-end',
                    cursor: timeRange === '1M' ? 'pointer' : 'default',
                    opacity: timeRange === '1M' && !isCurrentSelection ? 0.6 : 1,
                    transition: 'all 0.2s ease'
                  }}
                >
                  <div style={{ fontSize: '12px', fontWeight: '800', color: isCurrentSelection ? '#2563EB' : '#0F172A', marginBottom: '8px' }}>
                    {d.totalActive}
                  </div>
                  
                  {/* Bar */}
                  <div 
                    style={{ 
                      width: '100%', 
                      maxWidth: '46px', 
                      height: `${heightPercent}%`, 
                      background: isCurrentSelection
                        ? 'linear-gradient(180deg, #F59E0B 0%, #D97706 100%)'
                        : 'linear-gradient(180deg, #3B82F6 0%, #1D4ED8 100%)',
                      borderRadius: '8px 8px 0 0',
                      transition: 'height 0.4s ease',
                      boxShadow: isCurrentSelection 
                        ? '0 4px 16px rgba(217, 119, 6, 0.4)' 
                        : '0 4px 12px rgba(37, 99, 235, 0.25)',
                      position: 'relative',
                      border: isCurrentSelection ? '2px solid #B45309' : 'none'
                    }}
                    title={`${d.month}: ${d.totalActive} Active | ${d.renewals} Renewals | ${d.newJoins} Joins`}
                  />

                  <span style={{ 
                    fontSize: '11.5px', 
                    fontWeight: isCurrentSelection ? '800' : '600', 
                    color: isCurrentSelection ? '#2563EB' : '#64748B', 
                    marginTop: '10px', 
                    whiteSpace: 'nowrap' 
                  }}>
                    {d.month.split(' ')[0]}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 2-COLUMN SECTION: Gym vs Yoga Performance + Plan Duration Popularity */}
      <div className="grid grid-cols-2 gap-6" style={{ marginBottom: '28px' }}>
        {/* Gym vs Yoga Performance */}
        <div className="card" style={{ padding: '24px 26px' }}>
          <h3 style={{ fontSize: '17px', fontWeight: '800', color: '#0F172A', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Flame size={19} color="#2563EB" />
            <span>Gym vs Yoga Performance Analysis</span>
          </h3>
          <p style={{ fontSize: '13px', color: '#64748B', marginBottom: '18px' }}>
            Comparative enrollment distribution and discipline retention rates at Mysuru studio
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {/* Gym Discipline */}
            <div style={{ background: '#F8FAFC', padding: '14px 16px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px', flexWrap: 'wrap', gap: '6px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="badge badge-gym">Gym (Weights & Cardio)</span>
                  <span style={{ fontSize: '13px', fontWeight: '800', color: '#0F172A' }}>138 Members (53.5%)</span>
                </div>
                <span style={{ fontSize: '12px', color: '#16A34A', fontWeight: '700' }}>81.2% Retention</span>
              </div>
              <div style={{ height: '8px', background: '#E2E8F0', borderRadius: '5px', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: '53.5%', background: 'linear-gradient(90deg, #DC2626 0%, #EF4444 100%)' }} />
              </div>
            </div>

            {/* Yoga Discipline */}
            <div style={{ background: '#F8FAFC', padding: '14px 16px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px', flexWrap: 'wrap', gap: '6px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="badge badge-yoga">Yoga Studio & Shala</span>
                  <span style={{ fontSize: '13px', fontWeight: '800', color: '#0F172A' }}>83 Members (32.2%)</span>
                </div>
                <span style={{ fontSize: '12px', color: '#16A34A', fontWeight: '700' }}>86.5% Retention (Highest!)</span>
              </div>
              <div style={{ height: '8px', background: '#E2E8F0', borderRadius: '5px', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: '32.2%', background: 'linear-gradient(90deg, #2563EB 0%, #3B82F6 100%)' }} />
              </div>
            </div>

            {/* Hybrid Combo */}
            <div style={{ background: '#F8FAFC', padding: '14px 16px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px', flexWrap: 'wrap', gap: '6px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="badge badge-hybrid">Hybrid Pass (Dual Discipline)</span>
                  <span style={{ fontSize: '13px', fontWeight: '800', color: '#0F172A' }}>37 Members (14.3%)</span>
                </div>
                <span style={{ fontSize: '12px', color: '#16A34A', fontWeight: '700' }}>88.0% Renewal Loyalty</span>
              </div>
              <div style={{ height: '8px', background: '#E2E8F0', borderRadius: '5px', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: '14.3%', background: '#7C3AED' }} />
              </div>
            </div>
          </div>
        </div>

        {/* Plan Duration Popularity */}
        <div className="card" style={{ padding: '24px 26px' }}>
          <h3 style={{ fontSize: '17px', fontWeight: '800', color: '#0F172A', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Clock size={19} color="#2563EB" />
            <span>Subscription Duration Distribution</span>
          </h3>
          <p style={{ fontSize: '13px', color: '#64748B', marginBottom: '18px' }}>
            Which subscription tenures drive the highest member commitment
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {[
              { duration: '3 Months (Standard)', percent: 44, count: '113 Members', tag: 'Most Popular', color: '#2563EB' },
              { duration: '6 Months (Pro Commitment)', percent: 28, count: '72 Members', tag: 'High Stickiness', color: '#059669' },
              { duration: '12 Months (Annual Member)', percent: 16, count: '41 Members', tag: 'VIP Advocates', color: '#1D4ED8' },
              { duration: '1 Month (Trial Starter)', percent: 12, count: '32 Members', tag: 'Onboarding', color: '#64748B' }
            ].map((plan, i) => (
              <div key={i} style={{ background: '#F8FAFC', padding: '12px 14px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px', flexWrap: 'wrap', gap: '6px' }}>
                  <div>
                    <span style={{ fontWeight: '800', fontSize: '13px', color: '#0F172A' }}>{plan.duration}</span>
                    <span style={{ fontSize: '11.5px', color: '#2563EB', marginLeft: '6px', fontWeight: '700' }}>({plan.tag})</span>
                  </div>
                  <strong style={{ fontSize: '12.5px', color: plan.color }}>{plan.percent}% ({plan.count})</strong>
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
      <div className="card" style={{ marginBottom: '28px', padding: '24px 28px' }}>
        <h3 style={{ fontSize: '17px', fontWeight: '800', color: '#0F172A', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Compass size={20} color="#2563EB" />
          <span>Studio Seasonality & Peak Member Inflow Insights</span>
        </h3>
        <p style={{ fontSize: '13px', color: '#64748B', marginBottom: '18px' }}>
          Historical data patterns explaining seasonal member fluctuations and recommended CRM actions
        </p>

        <div className="grid grid-cols-2 gap-4">
          {seasonalityInsights.map((season, i) => (
            <div key={i} style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px', flexWrap: 'wrap', gap: '6px' }}>
                <strong style={{ fontSize: '14px', color: '#0F172A' }}>
                  {season.period}
                </strong>
                <span className="badge badge-blue" style={{ fontSize: '11px' }}>
                  {season.impact}
                </span>
              </div>

              <div style={{ display: 'flex', gap: '12px', fontSize: '12.5px', color: '#475569', marginBottom: '8px' }}>
                <span>Gym: {season.gymTrend}</span>
                <span>•</span>
                <span>Yoga: {season.yogaTrend}</span>
              </div>

              <div style={{ fontSize: '12.5px', color: '#64748B', borderTop: '1px solid #E2E8F0', paddingTop: '8px', lineHeight: '1.5' }}>
                <strong style={{ color: '#0F172A' }}>Owner Strategy: </strong>
                {season.recommendation}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* EXECUTIVE REPORT MODAL (PRINTABLE / PDF DOWNLOAD) */}
      {showExecutiveReport && (
        <div 
          className="modal-backdrop has-print-content" 
          onClick={() => setShowExecutiveReport(false)}
          style={{ 
            zIndex: 10000000, 
            position: 'fixed', 
            inset: 0, 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            background: 'rgba(15, 23, 42, 0.65)', 
            backdropFilter: 'blur(6px)', 
            padding: '16px' 
          }}
        >
          <div 
            className="modal-dialog printable-modal animate-fade-in" 
            onClick={e => e.stopPropagation()}
            style={{ 
              maxWidth: '860px', 
              width: '100%', 
              padding: '24px 28px', 
              background: '#FFFFFF', 
              color: '#0F172A', 
              maxHeight: '88vh', 
              overflowY: 'auto', 
              borderRadius: '16px', 
              boxShadow: '0 20px 40px rgba(0,0,0,0.3)', 
              position: 'relative' 
            }}
          >
            
            {/* Modal Navigation & Controls (Hidden in Print) */}
            <div className="no-print" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #E2E8F0', paddingBottom: '14px', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FileText size={20} color="#2563EB" />
                <span style={{ fontSize: '15px', fontWeight: '800', color: '#0F172A' }}>
                  Executive Report Generator
                </span>
              </div>

              {/* Timeframe selector inside modal */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ display: 'flex', background: '#F1F5F9', borderRadius: '8px', padding: '2px', border: '1px solid #CBD5E1' }}>
                  <button
                    onClick={() => setReportTimeframe('1M')}
                    style={{
                      background: reportTimeframe === '1M' ? '#2563EB' : 'transparent',
                      color: reportTimeframe === '1M' ? '#FFFFFF' : '#334155',
                      border: 'none',
                      borderRadius: '6px',
                      padding: '4px 10px',
                      fontSize: '11.5px',
                      fontWeight: '700',
                      cursor: 'pointer'
                    }}
                  >
                    Monthly (1M)
                  </button>
                  <button
                    onClick={() => setReportTimeframe('6M')}
                    style={{
                      background: reportTimeframe === '6M' ? '#2563EB' : 'transparent',
                      color: reportTimeframe === '6M' ? '#FFFFFF' : '#334155',
                      border: 'none',
                      borderRadius: '6px',
                      padding: '4px 10px',
                      fontSize: '11.5px',
                      fontWeight: '700',
                      cursor: 'pointer'
                    }}
                  >
                    6 Months (6M)
                  </button>
                  <button
                    onClick={() => setReportTimeframe('12M')}
                    style={{
                      background: reportTimeframe === '12M' ? '#2563EB' : 'transparent',
                      color: reportTimeframe === '12M' ? '#FFFFFF' : '#334155',
                      border: 'none',
                      borderRadius: '6px',
                      padding: '4px 10px',
                      fontSize: '11.5px',
                      fontWeight: '700',
                      cursor: 'pointer'
                    }}
                  >
                    Annual (12M)
                  </button>
                </div>

                <button 
                  onClick={() => setShowExecutiveReport(false)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B', display: 'flex', alignItems: 'center', padding: '4px' }}
                  title="Close report modal"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* PRINTABLE REPORT CANVAS (Exported to PDF / Paper) */}
            <div className="printable-report-area">
              
              {/* Studio Letterhead */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '2.5px solid #2563EB', paddingBottom: '16px', marginBottom: '20px', flexWrap: 'wrap', gap: '14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <img 
                    src={systemConfig.logoUrl} 
                    alt="Som YOGYM" 
                    style={{ height: '56px', objectFit: 'contain' }} 
                  />
                  <div>
                    <h2 style={{ fontSize: '20px', fontWeight: '800', color: '#0F172A', letterSpacing: '-0.02em', margin: 0 }}>
                      Som YOGYM Fitness & Shala
                    </h2>
                    <div style={{ fontSize: '12px', color: '#475569', fontWeight: '600' }}>
                      Mysuru Studio • Member Retention & Subscription Audit
                    </div>
                  </div>
                </div>

                <div style={{ textAlign: 'right', fontSize: '11.5px', color: '#475569', lineHeight: '1.4' }}>
                  <div><strong>Generated:</strong> {formatDateDMY(new Date().toISOString())}</div>
                  <div><strong>Period:</strong> {reportTimeframe === '1M' ? selectedMonth : reportTimeframe === '6M' ? 'Last 6 Months' : 'Annual (12 Months)'}</div>
                  <div><strong>Official Desk:</strong> +91 {systemConfig.businessPhone}</div>
                </div>
              </div>

              {/* Title & Scope */}
              <div style={{ marginBottom: '18px' }}>
                <h3 style={{ fontSize: '16px', fontWeight: '800', color: '#0F172A', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  {reportTimeframe === '1M' && `Executive Monthly Performance Report — ${selectedMonth}`}
                  {reportTimeframe === '6M' && `Semi-Annual Subscription & Retention Audit (6 Months)`}
                  {reportTimeframe === '12M' && `Annual Comprehensive Business Analytics & Growth Audit`}
                </h3>
                <p style={{ fontSize: '12.5px', color: '#64748B', marginTop: '2px' }}>
                  Official operational assessment of active trainee roster, new customer joins, retention health, and discipline breakdown for Som YOGYM, Mysuru.
                </p>
              </div>

              {/* KPI Summary Block */}
              <div className="report-page-break-avoid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '20px' }}>
                <div style={{ background: '#F8FAFC', border: '1px solid #CBD5E1', borderRadius: '8px', padding: '12px', textAlign: 'center' }}>
                  <div style={{ fontSize: '10px', textTransform: 'uppercase', color: '#64748B', fontWeight: '700' }}>
                    Active Trainees
                  </div>
                  <div style={{ fontSize: '24px', fontWeight: '800', color: '#0F172A', margin: '4px 0' }}>
                    {reportTimeframe === '1M' ? singleMonthData.totalActive : activeCount || 258}
                  </div>
                  <div style={{ fontSize: '10.5px', color: '#16A34A', fontWeight: '700' }}>
                    Verified Enrolments
                  </div>
                </div>

                <div style={{ background: '#F8FAFC', border: '1px solid #CBD5E1', borderRadius: '8px', padding: '12px', textAlign: 'center' }}>
                  <div style={{ fontSize: '10px', textTransform: 'uppercase', color: '#64748B', fontWeight: '700' }}>
                    Retention Rate
                  </div>
                  <div style={{ fontSize: '24px', fontWeight: '800', color: '#2563EB', margin: '4px 0' }}>
                    {reportTimeframe === '1M' ? `${singleMonthData.retentionRate}%` : `${avgRetention12M}%`}
                  </div>
                  <div style={{ fontSize: '10.5px', color: '#2563EB', fontWeight: '700' }}>
                    High Repeat Loyalty
                  </div>
                </div>

                <div style={{ background: '#F8FAFC', border: '1px solid #CBD5E1', borderRadius: '8px', padding: '12px', textAlign: 'center' }}>
                  <div style={{ fontSize: '10px', textTransform: 'uppercase', color: '#64748B', fontWeight: '700' }}>
                    Total Renewals
                  </div>
                  <div style={{ fontSize: '24px', fontWeight: '800', color: '#16A34A', margin: '4px 0' }}>
                    {reportTimeframe === '1M' ? singleMonthData.renewals : reportTimeframe === '6M' ? totalRenewals6M : totalRenewals12M}
                  </div>
                  <div style={{ fontSize: '10.5px', color: '#64748B' }}>
                    Pass Extensions
                  </div>
                </div>

                <div style={{ background: '#F8FAFC', border: '1px solid #CBD5E1', borderRadius: '8px', padding: '12px', textAlign: 'center' }}>
                  <div style={{ fontSize: '10px', textTransform: 'uppercase', color: '#64748B', fontWeight: '700' }}>
                    New Admissions
                  </div>
                  <div style={{ fontSize: '24px', fontWeight: '800', color: '#8B5CF6', margin: '4px 0' }}>
                    {reportTimeframe === '1M' ? `+${singleMonthData.newJoins}` : reportTimeframe === '6M' ? `+${totalJoins6M}` : `+${totalJoins12M}`}
                  </div>
                  <div style={{ fontSize: '10.5px', color: '#64748B' }}>
                    Fresh Enrollees
                  </div>
                </div>
              </div>

              {/* Data Audit Table */}
              <div className="report-page-break-avoid" style={{ marginBottom: '22px' }}>
                <h4 style={{ fontSize: '13.5px', fontWeight: '800', color: '#0F172A', marginBottom: '8px' }}>
                  Historical Audit Table & Discipline Distribution
                </h4>
                
                <table className="report-table" style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ background: '#F1F5F9', borderBottom: '2px solid #CBD5E1' }}>
                      <th style={{ padding: '8px 10px', fontWeight: '700', color: '#0F172A' }}>Month</th>
                      <th style={{ padding: '8px 10px', fontWeight: '700', color: '#0F172A' }}>Total Active</th>
                      <th style={{ padding: '8px 10px', fontWeight: '700', color: '#DC2626' }}>Gym</th>
                      <th style={{ padding: '8px 10px', fontWeight: '700', color: '#2563EB' }}>Yoga</th>
                      <th style={{ padding: '8px 10px', fontWeight: '700', color: '#7C3AED' }}>Hybrid</th>
                      <th style={{ padding: '8px 10px', fontWeight: '700', color: '#16A34A' }}>Renewals</th>
                      <th style={{ padding: '8px 10px', fontWeight: '700', color: '#0F172A' }}>New Joins</th>
                      <th style={{ padding: '8px 10px', fontWeight: '700', color: '#EA580C' }}>Dropouts</th>
                      <th style={{ padding: '8px 10px', fontWeight: '700', color: '#0F172A' }}>Retention %</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reportData.map((row, i) => (
                      <tr key={i} style={{ borderBottom: '1px solid #E2E8F0', background: i % 2 === 0 ? '#FFFFFF' : '#F8FAFC' }}>
                        <td style={{ padding: '7px 10px', fontWeight: '700', color: '#0F172A' }}>{row.month}</td>
                        <td style={{ padding: '7px 10px', fontWeight: '800', color: '#0F172A' }}>{row.totalActive}</td>
                        <td style={{ padding: '7px 10px', color: '#DC2626' }}>{row.gymActive}</td>
                        <td style={{ padding: '7px 10px', color: '#2563EB' }}>{row.yogaActive}</td>
                        <td style={{ padding: '7px 10px', color: '#7C3AED' }}>{row.hybridActive}</td>
                        <td style={{ padding: '7px 10px', fontWeight: '700', color: '#16A34A' }}>{row.renewals}</td>
                        <td style={{ padding: '7px 10px', color: '#0F172A' }}>+{row.newJoins}</td>
                        <td style={{ padding: '7px 10px', color: '#EA580C' }}>{row.churned}</td>
                        <td style={{ padding: '7px 10px', fontWeight: '700', color: row.retentionRate >= 80 ? '#16A34A' : '#D97706' }}>
                          {row.retentionRate}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Strategic Observations */}
              <div className="report-page-break-avoid" style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '14px 18px', marginBottom: '24px', fontSize: '12px', lineHeight: '1.6', color: '#334155' }}>
                <strong style={{ color: '#0F172A', display: 'block', marginBottom: '4px', fontSize: '13px' }}>
                  Executive Notes & Retention Insights:
                </strong>
                <p>
                  1. <strong>Discipline Strength:</strong> Yoga Shala sessions continue to lead with the highest member retention rate (86.5%), driven by morning batch consistency. Gym trainees represent 53.5% of overall capacity.
                </p>
                <p style={{ marginTop: '4px' }}>
                  2. <strong>Tenure Preference:</strong> The 3-Month and 6-Month subscription passes account for 72% of all active registrations, confirming long-term client stickiness.
                </p>
                <p style={{ marginTop: '4px' }}>
                  3. <strong>Automation Health:</strong> Expiry scanning via WhatsApp gateway (+91 {systemConfig.businessPhone}) successfully maintains churn below industry benchmarks (7.2% vs 9.3% market avg).
                </p>
              </div>

              {/* Sign-off Block */}
              <div className="report-page-break-avoid" style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', borderTop: '1px solid #CBD5E1', paddingTop: '16px', marginTop: '20px' }}>
                <div style={{ fontSize: '11px', color: '#64748B' }}>
                  <div>Official Document • Som YOGYM Mysuru CRM v2.4</div>
                  <div>Zero Payments Architecture • For Internal Management Use Only</div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ width: '160px', borderBottom: '1px solid #0F172A', marginBottom: '6px' }}></div>
                  <div style={{ fontSize: '12px', fontWeight: '800', color: '#0F172A' }}>Master Som</div>
                  <div style={{ fontSize: '10.5px', color: '#64748B' }}>Founder & Head Coach, Som YOGYM</div>
                </div>
              </div>

            </div>

            {/* Bottom Modal Actions (Hidden in Print) */}
            <div className="no-print" style={{ borderTop: '1px solid #E2E8F0', paddingTop: '18px', marginTop: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#64748B' }}>
                <HelpCircle size={15} color="#2563EB" />
                <span>Tip: In the print dialog, choose <strong>"Save as PDF"</strong> to save to your phone or computer.</span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <button 
                  onClick={() => setShowExecutiveReport(false)}
                  className="btn btn-glass btn-sm"
                  style={{ border: '1px solid #CBD5E1', padding: '8px 16px' }}
                >
                  <span style={{ color: '#0F172A', fontWeight: '700' }}>Close</span>
                </button>

                <button 
                  onClick={() => window.print()}
                  className="btn btn-glass-primary"
                  style={{ padding: '8px 20px', display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                  <Printer size={16} />
                  <span>Download as PDF / Print</span>
                </button>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};
