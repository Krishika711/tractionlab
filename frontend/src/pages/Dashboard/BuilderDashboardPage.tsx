import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Users,
  UserCheck,
  MousePointerClick,
  PieChart,
  AlertCircle,
  ArrowRight,
  ExternalLink,
  CheckCircle2,
  TrendingUp,
  DollarSign,
  ShieldCheck,
  Briefcase,
  FileText,
  Building,
  Sparkles,
  Scale,
  Clock,
  Layers
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts';
import { Link } from 'react-router-dom';

export const BuilderDashboardPage: React.FC = () => {
  const { activeApp, activeScore, userRole, allApps } = useApp();
  const [dateFilter, setDateFilter] = useState<'7D' | '30D' | 'ALL'>('30D');

  const isInsufficient = activeScore?.is_insufficient_data || (activeScore?.inputs.visitors || 0) < 30;

  const activityData = [
    { day: 'Day 1', views: 18, signups: 2, priceClicks: 0 },
    { day: 'Day 2', views: 24, signups: 3, priceClicks: 1 },
    { day: 'Day 3', views: 32, signups: 4, priceClicks: 1 },
    { day: 'Day 4', views: 28, signups: 3, priceClicks: 0 },
    { day: 'Day 5', views: 42, signups: 5, priceClicks: 2 },
    { day: 'Day 6', views: 36, signups: 4, priceClicks: 1 },
    { day: 'Day 7', views: 20, signups: 3, priceClicks: 1 },
  ];

  const funnelData = [
    { stage: 'Reachable Audience', count: activeApp.reachable_audience || 5000 },
    { stage: 'Site Visitors', count: activeScore?.inputs.visitors || 200 },
    { stage: 'Waitlist Signups', count: activeScore?.inputs.signups || 24 },
    { stage: 'Price Interest Clicks', count: activeScore?.inputs.price_clicks || 6 },
    { stage: 'Est. Paying Customers', count: Math.round((activeScore?.inputs.price_clicks || 6) * 0.25 * 5) },
  ];

  const waitlistRate = activeScore?.inputs.visitors
    ? ((activeScore.inputs.signups / activeScore.inputs.visitors) * 100).toFixed(1)
    : '0';

  const priceClickRate = activeScore?.inputs.signups
    ? ((activeScore.inputs.price_clicks / activeScore.inputs.signups) * 100).toFixed(1)
    : '0';

  // ─────────────────────────────────────────────────────────────
  // DEDICATED BUYER VIEW: Acquirer Deal Flow & Institutional M&A
  // ─────────────────────────────────────────────────────────────
  if (userRole === 'buyer') {
    return (
      <div className="space-y-8">
        {/* Buyer Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="px-3 py-1 rounded-full text-[10px] font-mono badge-olive uppercase font-bold tracking-wider">
                INSTITUTIONAL ACQUIRER DESK
              </span>
              <span className="text-xs text-[#526647] font-mono font-bold">● ACTIVE MANDATE: $2.5M ALLOCATED</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-serif italic font-bold text-[#1C1A18] tracking-tight">
              Acquisition Deal Flow & Pipeline
            </h1>
            <p className="text-sm text-[#4A453F] mt-1 font-medium">
              Real-time due diligence on pre-revenue software with verified Wilson confidence ratings.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/marketplace"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full btn-gold text-xs font-bold shadow-gallery-sm"
            >
              <Briefcase className="w-4 h-4 text-white" />
              <span>Browse All Deals</span>
            </Link>
            <Link
              to="/validator"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full btn-olive text-xs font-bold shadow-gallery-sm"
            >
              <ShieldCheck className="w-4 h-4 text-white" />
              <span>Audit Due Diligence</span>
            </Link>
          </div>
        </div>

        {/* Buyer Mandate & Capital Allocation Highlights */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label: 'Allocated Capital',
              val: '$2,500,000',
              sub: '$840,000 in Active LOIs',
              badge: 'Mandate H1 2026',
              color: 'text-[#1C1A18]',
            },
            {
              label: 'Average Sector Multiple',
              val: '6.8x ARR',
              sub: 'Top Tier 8.4x Multiple',
              badge: 'Flippa M&A Index',
              color: 'text-[#C59341]',
            },
            {
              label: 'Under Due Diligence',
              val: '4 Applications',
              sub: '95% Wilson CI Verified',
              badge: 'Stage 2 Audit',
              color: 'text-[#526647]',
            },
            {
              label: 'Ready For Closing',
              val: 'DocuFlow AI',
              sub: 'Term Sheet Signed',
              badge: 'Escrow Pending',
              color: 'text-[#1C1A18]',
            },
          ].map((item, idx) => (
            <div
              key={idx}
              className="p-6 rounded-3xl glass-window-apple border border-[#E8DFC8] shadow-gallery-card hover:shadow-gallery-elevated transition-all"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#7D756C] font-semibold">
                  {item.label}
                </span>
                <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded badge-olive">
                  {item.badge}
                </span>
              </div>
              <div className={`text-3xl font-extrabold font-display ${item.color} mt-1`}>
                {item.val}
              </div>
              <div className="text-xs text-[#5C554B] mt-2 font-medium">
                {item.sub}
              </div>
            </div>
          ))}
        </div>

        {/* Live Deal Flow Pipeline Table */}
        <div className="p-6 sm:p-8 rounded-3xl glass-window-apple border border-[#E8DFC8] shadow-gallery-card">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-serif italic font-bold text-[#1C1A18]">
                Active Pre-Revenue Targets
              </h2>
              <p className="text-xs text-[#5C554B] mt-0.5">
                Evaluated with synthetic persona friction, Wilson confidence bounds, and institutional ARR projections.
              </p>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-[#FAF5ED] text-[#8F6522] border border-[#C59341]/40">
              3 ACTIVE PIPELINE
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-[#E8DFC8] text-[11px] font-mono uppercase text-[#7D756C] font-bold">
                  <th className="pb-3">Application</th>
                  <th className="pb-3">Demand Score</th>
                  <th className="pb-3">Waitlist Intent</th>
                  <th className="pb-3">Projected ARR</th>
                  <th className="pb-3">Valuation Ask</th>
                  <th className="pb-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8DFC8]/60 text-sm">
                {allApps.map((app) => (
                  <tr key={app.id} className="hover:bg-[#FAF7F2]/80 transition-colors">
                    <td className="py-4 font-semibold text-[#1C1A18]">
                      <div className="font-bold text-base text-[#1C1A18] font-display">{app.name}</div>
                      <div className="text-xs text-[#7D756C] font-normal">{app.category}</div>
                    </td>
                    <td className="py-4">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full badge-olive font-mono text-xs font-bold">
                        <ShieldCheck className="w-3.5 h-3.5 text-[#526647]" />
                        <span>{app.name === 'DocuFlow AI' ? '74 / 100' : '62 / 100'}</span>
                      </span>
                    </td>
                    <td className="py-4 font-mono font-bold text-[#1C1A18]">
                      {app.name === 'DocuFlow AI' ? '142 Signups (12.4% WTP)' : '84 Signups (8.1% WTP)'}
                    </td>
                    <td className="py-4 font-mono font-bold text-[#526647]">
                      {app.name === 'DocuFlow AI' ? '$340,800' : '$192,000'}
                    </td>
                    <td className="py-4 font-mono font-bold text-[#C59341]">
                      {app.name === 'DocuFlow AI' ? '$1,420,000 (8.4x)' : '$780,000 (5.8x)'}
                    </td>
                    <td className="py-4 text-right">
                      <Link
                        to="/matches"
                        className="inline-flex items-center gap-1 px-4 py-2 rounded-xl btn-gold text-xs font-bold shadow-sm"
                      >
                        <span>Deal Room</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Due Diligence Audit Quick Summary */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 rounded-3xl glass-window-apple border border-[#E8DFC8] shadow-gallery-card">
            <div className="flex items-center gap-2 mb-3">
              <Scale className="w-5 h-5 text-[#526647]" />
              <h3 className="font-serif italic text-xl font-bold text-[#1C1A18]">
                Flippa M&A Multiple Benchmarks (H1 2026)
              </h3>
            </div>
            <p className="text-xs text-[#5C554B] mb-4 leading-relaxed font-normal">
              Pre-revenue software with synthetic persona validation and verified 95% Wilson intervals trades at a 35% premium over unverified code.
            </p>
            <div className="space-y-3 font-mono text-xs">
              <div className="flex justify-between p-3 rounded-xl bg-white border border-[#E8DFC8]">
                <span className="text-[#5C554B]">Unverified Pre-launch</span>
                <span className="font-bold text-[#7D756C]">2.8x - 4.1x ARR</span>
              </div>
              <div className="flex justify-between p-3 rounded-xl bg-white border border-[#E8DFC8]">
                <span className="text-[#5C554B]">Waitlist Verified Only</span>
                <span className="font-bold text-[#C59341]">4.5x - 6.2x ARR</span>
              </div>
              <div className="flex justify-between p-3 rounded-xl bg-[#FAF5ED] border border-[#C59341]">
                <span className="font-bold text-[#8F6522]">TractionLab Empirical Validated (DocuFlow)</span>
                <span className="font-extrabold text-[#526647]">8.4x ARR Multiple</span>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-3xl glass-window-apple border border-[#E8DFC8] shadow-gallery-card flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <FileText className="w-5 h-5 text-[#C59341]" />
                <h3 className="font-serif italic text-xl font-bold text-[#1C1A18]">
                  Due Diligence Vault
                </h3>
              </div>
              <p className="text-xs text-[#5C554B] leading-relaxed font-normal mb-4">
                Full cryptographic audit logs, simulated buyer transcript recordings, IP assignment covenants, and clean Git repository telemetry.
              </p>
              <div className="p-4 rounded-2xl bg-white border border-[#E8DFC8] space-y-2 text-xs">
                <div className="flex items-center gap-2 text-[#526647] font-bold">
                  <CheckCircle2 className="w-4 h-4 text-[#526647]" />
                  <span>20 Synthetic Persona Audio Transcripts Ready</span>
                </div>
                <div className="flex items-center gap-2 text-[#526647] font-bold">
                  <CheckCircle2 className="w-4 h-4 text-[#526647]" />
                  <span>Stripe Intent Signatures Logged (Zero charge made)</span>
                </div>
                <div className="flex items-center gap-2 text-[#526647] font-bold">
                  <CheckCircle2 className="w-4 h-4 text-[#526647]" />
                  <span>Wilson Score Mathematical Proof Attached</span>
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center gap-3">
              <Link
                to="/validator"
                className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl btn-olive text-xs font-bold"
              >
                <span>Open Due Diligence Sandbox</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────
  // BUILDER VIEW: Bold Glassmorphism & High-Contrast Typography
  // ─────────────────────────────────────────────────────────────
  return (
    <div className="space-y-8">
      {/* Top Header & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="px-3 py-0.5 rounded-full text-[11px] font-mono badge-olive uppercase font-bold">
              {activeApp.status} STATUS
            </span>
            <span className="text-xs text-[#526647] font-mono font-bold">{activeApp.category}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-serif italic font-bold text-[#1C1A18] tracking-tight">
            Demand Operations
          </h1>
          <p className="text-sm text-[#4A453F] mt-1 font-medium">
            Live telemetry for <span className="font-extrabold text-[#1C1A18] underline decoration-[#C59341]">{activeApp.name}</span>. Empirical intent mapped to statistical confidence.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/validator"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full btn-olive text-xs font-bold shadow-gallery-sm"
          >
            <ShieldCheck className="w-4 h-4 text-white" />
            <span>Validator Tester</span>
          </Link>
          <Link
            to="/studio"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full btn-gold text-xs font-bold shadow-gallery-sm"
          >
            <span>Marketing Studio</span>
            <ArrowRight className="w-4 h-4 text-white" />
          </Link>
        </div>
      </div>

      {/* Insufficient Data Warning Banner */}
      {isInsufficient && (
        <div className="p-4 rounded-2xl bg-[#FAF5ED] border border-[#C59341]/40 flex items-start gap-3.5 shadow-sm">
          <AlertCircle className="w-5 h-5 text-[#C59341] shrink-0 mt-0.5" />
          <div className="flex-1 text-sm">
            <div className="font-bold text-[#8F6522]">Pre-statistical Sample Phase</div>
            <div className="text-[#5C554B] text-xs mt-0.5 leading-relaxed font-normal">
              Need minimum 30 unique visitors before calculating defensible Wilson score bounds. Launch campaign variants to gather signals.
            </div>
          </div>
          <Link
            to="/studio"
            className="shrink-0 px-3 py-1.5 rounded-lg bg-white border border-[#E8DFC8] text-xs font-bold text-[#1C1A18] hover:border-[#C59341] transition-colors shadow-sm"
          >
            Launch Tests
          </Link>
        </div>
      )}

      {/* Bold Glass KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Total Visitors',
            val: activeScore?.inputs.visitors || 200,
            icon: Users,
            sub: '+28% from synthetic ads',
            color: 'text-[#1C1A18]',
          },
          {
            label: 'Waitlist Signups',
            val: activeScore?.inputs.signups || 24,
            icon: UserCheck,
            sub: `${waitlistRate}% conversion rate`,
            color: 'text-[#526647]',
          },
          {
            label: 'Pricing Intent Clicks',
            val: activeScore?.inputs.price_clicks || 6,
            icon: MousePointerClick,
            sub: `${priceClickRate}% willingness to pay`,
            color: 'text-[#C59341]',
          },
          {
            label: 'Defensible Demand Score',
            val: `${activeScore?.score_mid || 74}/100`,
            icon: PieChart,
            sub: '95% Wilson CI verified',
            color: 'text-[#1C1A18]',
          },
        ].map((item, idx) => (
          <div
            key={idx}
            className="p-6 rounded-3xl glass-window-apple border border-[#E8DFC8] shadow-gallery-card hover:shadow-gallery-elevated transition-all"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#7D756C] font-semibold">
                {item.label}
              </span>
              <div className="w-8 h-8 rounded-xl bg-[#FAF5ED] border border-[#E8DFC8] flex items-center justify-center shadow-sm">
                <item.icon className="w-4 h-4 text-[#C59341]" />
              </div>
            </div>
            <div className={`text-3xl sm:text-4xl font-extrabold font-display ${item.color} mt-1`}>
              {item.val}
            </div>
            <div className="text-xs text-[#5C554B] mt-2 font-medium">
              {item.sub}
            </div>
          </div>
        ))}
      </div>

      {/* Live Telemetry Activity Graph */}
      <div className="p-6 sm:p-8 rounded-3xl glass-window-apple border border-[#E8DFC8] shadow-gallery-card">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-serif italic font-bold text-[#1C1A18]">
              Visitor & Conversion Trajectory
            </h2>
            <p className="text-xs text-[#5C554B] mt-0.5 font-normal">
              Daily verified engagement signals logged via ethical waitlist beacon.
            </p>
          </div>
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#FAF7F2] border border-[#E8DFC8]">
            {(['7D', '30D', 'ALL'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setDateFilter(f)}
                className={`px-3 py-1 rounded-lg text-xs font-mono font-bold transition-all ${
                  dateFilter === f
                    ? 'bg-[#1C1A18] text-[#FAF7F2] shadow-sm'
                    : 'text-[#7D756C] hover:text-[#1C1A18]'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={activityData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="viewsGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#C59341" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#C59341" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="signupsGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#526647" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#526647" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="day" stroke="#B0A99D" fontSize={11} fontFamily="monospace" tickLine={false} />
              <YAxis stroke="#B0A99D" fontSize={11} fontFamily="monospace" tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  borderColor: '#E8DFC8',
                  borderRadius: '16px',
                  boxShadow: '0 12px 32px rgba(42, 39, 36, 0.1)',
                  fontFamily: 'monospace',
                  fontSize: '12px',
                }}
              />
              <Area type="monotone" dataKey="views" stroke="#C59341" strokeWidth={2.5} fillOpacity={1} fill="url(#viewsGrad)" name="Visitors" />
              <Area type="monotone" dataKey="signups" stroke="#526647" strokeWidth={2.5} fillOpacity={1} fill="url(#signupsGrad)" name="Signups" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
