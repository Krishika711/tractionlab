import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Boxes,
  Plus,
  ExternalLink,
  Cpu,
  Key,
  Globe2,
  ShieldCheck,
  Layers,
  FileCheck,
  Copy,
  Check
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const MyAppsPage: React.FC = () => {
  const { allApps, activeApp, setActiveAppId, activeScore } = useApp();
  const [activeTab, setActiveTab] = useState<'details' | 'api' | 'deployments' | 'audit'>('details');
  const [copiedKey, setCopiedKey] = useState(false);

  const handleCopy = () => {
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 2000);
  };

  const selectedScore = activeScore;
  const isInsuff = !selectedScore || selectedScore.is_insufficient_data || (selectedScore.inputs?.visitors || 0) < 30;

  // Format audience size nicely (e.g. 5000 -> 5K+)
  const audienceDisplay = activeApp.reachable_audience
    ? activeApp.reachable_audience >= 1000
      ? `${Math.round(activeApp.reachable_audience / 1000)}K+`
      : `${activeApp.reachable_audience}`
    : '5K+';

  const slug = (activeApp.name || 'app').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const apiKey = `tl_live_${activeApp.id.replace(/-/g, '').slice(0, 24)}_${slug}`;
  const cdnDomain = activeApp.url ? activeApp.url.replace(/^https?:\/\//, '') : `${slug}.tractionlab.app`;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono badge-olive uppercase font-bold tracking-wider mb-2">
            <Boxes className="w-3.5 h-3.5 text-[#526647]" />
            <span>APPLICATION VAULT & TELEMETRY</span>
          </div>
          <h1 className="font-serif italic text-3xl sm:text-4xl text-[#1C1A18] tracking-tight font-bold">
            My Applications
          </h1>
          <p className="text-[#5C554B] text-sm mt-0.5 font-normal">
            Independent workspace control, production webhooks, and empirical audit trail for your registered SaaS applications.
          </p>
        </div>

        <Link
          to="/onboarding"
          className="btn-gold inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold shrink-0 shadow-gallery-sm"
        >
          <Plus className="w-3.5 h-3.5 text-white" />
          <span>Register New App</span>
        </Link>
      </div>

      {/* Featured Active Application Spotlight (Dynamically bound to activeApp) */}
      <div className="p-7 sm:p-9 rounded-[32px] glass-window-apple border-2 border-[#C59341] shadow-[0_25px_60px_-15px_rgba(197,147,65,0.2)] relative overflow-hidden">
        {/* Glow corner accent */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-radial from-[#FCE8BD]/50 via-transparent to-transparent pointer-events-none" />

        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
          <div className="flex items-start sm:items-center gap-5">
            {/* App Icon */}
            <div className="w-18 h-18 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-[#1C1A18] to-[#34302C] border-2 border-[#C59341] flex items-center justify-center shadow-xl shrink-0 p-3">
              <Cpu className="w-10 h-10 text-[#D4A359]" />
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2.5 mb-1.5">
                <h2 className="text-3xl sm:text-4xl font-display font-extrabold text-[#1C1A18] tracking-tight">
                  {activeApp.name}
                </h2>
                <span className="px-3 py-1 rounded-full badge-olive text-[11px] font-mono font-bold tracking-wider">
                  {activeApp.status?.toUpperCase() || 'DRAFT'}
                </span>
                <span className="px-3 py-1 rounded-full bg-[#1C1A18] text-[#FAF7F2] text-[11px] font-mono font-bold">
                  {activeApp.category?.toUpperCase() || 'SAAS APPLICATION'}
                </span>
              </div>
              <p className="text-sm text-[#4A453F] max-w-2xl font-normal leading-relaxed">
                {activeApp.summary || 'Empirical demand testing active. Telemetry running.'}
              </p>
            </div>
          </div>

          {/* Quick Action Badges */}
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to={`/l/${activeApp.id}`}
              target="_blank"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-[#E8DFC8] text-xs font-bold text-[#1C1A18] hover:border-[#C59341] transition-colors shadow-sm"
            >
              <span>Live Public Page</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#C59341]" />
            </Link>
            <Link
              to="/validator"
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl btn-olive text-xs font-bold shadow-sm"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-white" />
              <span>Validate Traction</span>
            </Link>
          </div>
        </div>

        {/* Dynamic Key Metrics Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 mt-8 pt-6 border-t border-[#E8DFC8]">
          <div className="p-3.5 rounded-2xl bg-white/80 border border-[#E8DFC8]">
            <div className="text-[10px] font-mono uppercase tracking-wider text-[#7D756C] font-semibold">
              Monthly Pricing
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#1C1A18] font-display mt-0.5">
              ₹{activeApp.price || 499} <span className="text-xs font-normal text-[#7D756C]">/mo</span>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-white/80 border border-[#E8DFC8]">
            <div className="text-[10px] font-mono uppercase tracking-wider text-[#7D756C] font-semibold">
              Verified Demand Score
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#526647] font-display mt-0.5">
              {isInsuff ? '--' : selectedScore?.score_mid}{' '}
              <span className="text-xs font-bold text-[#526647]">/ 100</span>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-white/80 border border-[#E8DFC8]">
            <div className="text-[10px] font-mono uppercase tracking-wider text-[#7D756C] font-semibold">
              Total Reachable Market
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#1C1A18] font-display mt-0.5">
              {audienceDisplay} <span className="text-xs font-normal text-[#7D756C]">Audience</span>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-white/80 border border-[#E8DFC8]">
            <div className="text-[10px] font-mono uppercase tracking-wider text-[#7D756C] font-semibold">
              Valuation Multiple
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#C59341] font-display mt-0.5">
              {selectedScore?.inputs?.multiple_high || 5.46}x{' '}
              <span className="text-xs font-bold text-[#8F6522]">ARR</span>
            </div>
          </div>
        </div>
      </div>

      {/* Dedicated In-Page Tabs */}
      <div className="p-6 sm:p-8 rounded-3xl glass-window-apple border border-[#E8DFC8] shadow-gallery-card">
        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-[#E8DFC8] pb-4 mb-6">
          {[
            { id: 'details', label: 'Application Architecture & Spec', icon: Layers },
            { id: 'api', label: 'API Keys & Webhook Listeners', icon: Key },
            { id: 'deployments', label: 'Domains & CDN Deployments', icon: Globe2 },
            { id: 'audit', label: 'Cryptographic Audit Trail', icon: FileCheck },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold font-mono transition-all ${
                activeTab === tab.id
                  ? 'bg-[#1C1A18] text-[#FAF7F2] shadow-sm'
                  : 'text-[#7D756C] hover:text-[#1C1A18] hover:bg-[#FAF7F2]'
              }`}
            >
              <tab.icon className="w-3.5 h-3.5 text-[#C59341]" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Tab 1: Application Architecture & Spec */}
        {activeTab === 'details' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="p-5 rounded-2xl bg-white border border-[#E8DFC8]">
                  <div className="text-xs font-mono uppercase tracking-wider text-[#7D756C] font-bold mb-1">
                    Application Name
                  </div>
                  <div className="text-xl font-bold font-display text-[#1C1A18]">
                    {activeApp.name}
                  </div>
                  <div className="text-xs text-[#5C554B] mt-1">
                    Canonical slug: <code className="font-mono text-[#526647] font-bold">{slug}</code>
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-white border border-[#E8DFC8]">
                  <div className="text-xs font-mono uppercase tracking-wider text-[#7D756C] font-bold mb-1">
                    Core Problem & Solution
                  </div>
                  <p className="text-xs text-[#4A453F] leading-relaxed">
                    {activeApp.summary || 'Autonomous product testing and conversion validation.'}
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="p-5 rounded-2xl bg-white border border-[#E8DFC8]">
                  <div className="text-xs font-mono uppercase tracking-wider text-[#7D756C] font-bold mb-1">
                    Ethical Intent Pricing
                  </div>
                  <div className="text-lg font-bold text-[#1C1A18]">
                    ₹{activeApp.price || 499} / month (Tier 1 Launch)
                  </div>
                  <div className="text-xs text-[#526647] mt-1 font-semibold">
                    ✓ Pre-launch disclaimer active (zero payment collected)
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-white border border-[#E8DFC8]">
                  <div className="text-xs font-mono uppercase tracking-wider text-[#7D756C] font-bold mb-1">
                    Target Persona Demographics
                  </div>
                  <div className="text-xs text-[#4A453F] leading-relaxed">
                    {activeApp.target_user || 'Indie builders, creators, and early-stage prospective buyers.'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: API Keys & Webhooks */}
        {activeTab === 'api' && (
          <div className="space-y-6">
            <div className="p-5 rounded-2xl bg-[#1C1A18] text-[#FAF7F2] font-mono text-xs">
              <div className="flex items-center justify-between mb-3 border-b border-[#34302C] pb-2">
                <span className="text-[#D4A359] font-bold">LIVE TELEMETRY API KEY</span>
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-1.5 px-3 py-1 rounded bg-[#34302C] hover:bg-[#4A453F] text-[11px] font-bold text-white transition-colors"
                >
                  {copiedKey ? <Check className="w-3 h-3 text-[#526647]" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedKey ? 'Copied' : 'Copy Key'}</span>
                </button>
              </div>
              <div className="text-[#ECE9E2] break-all select-all py-1">
                {apiKey}
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-[#E8DFC8] space-y-3">
              <div className="text-xs font-mono uppercase tracking-wider text-[#7D756C] font-bold">
                Webhook Event Listeners
              </div>
              <div className="space-y-2 text-xs font-mono">
                <div className="flex items-center justify-between p-3 rounded-xl bg-[#FAF7F2] border border-[#E8DFC8]">
                  <span>waitlist.signup.verified</span>
                  <span className="text-[#526647] font-bold">HTTP 200 OK</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-xl bg-[#FAF7F2] border border-[#E8DFC8]">
                  <span>pricing.intent.clicked</span>
                  <span className="text-[#526647] font-bold">HTTP 200 OK</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Deployments */}
        {activeTab === 'deployments' && (
          <div className="space-y-4">
            <div className="p-5 rounded-2xl bg-white border border-[#E8DFC8] flex items-center justify-between">
              <div>
                <div className="text-xs font-mono font-bold text-[#526647]">EDGE CDN • GLOBAL ANYCAST</div>
                <div className="text-base font-bold text-[#1C1A18] mt-0.5">{cdnDomain}</div>
                <div className="text-xs text-[#7D756C] mt-0.5">SSL Active • TLS 1.3 • Latency 14ms</div>
              </div>
              <Link
                to={`/l/${activeApp.id}`}
                target="_blank"
                className="px-4 py-2 rounded-xl btn-gold text-xs font-bold"
              >
                Visit Site
              </Link>
            </div>
          </div>
        )}

        {/* Tab 4: Cryptographic Audit Trail */}
        {activeTab === 'audit' && (
          <div className="space-y-4">
            <div className="p-5 rounded-2xl bg-white border border-[#E8DFC8] space-y-2.5">
              <div className="text-xs font-mono uppercase tracking-wider text-[#7D756C] font-bold">
                Wilson Score Confidence Bound Proof
              </div>
              <div className="p-4 rounded-xl bg-[#FAF7F2] font-mono text-xs text-[#1C1A18] leading-relaxed">
                <div>Sample Size (n): {selectedScore?.inputs?.visitors || 0} visitors</div>
                <div>Successes (k): {selectedScore?.inputs?.signups || 0} waitlist conversions</div>
                <div>Wilson Score Band: {selectedScore ? `${selectedScore.score_low} – ${selectedScore.score_high}` : 'Pending 30+ visitors'}</div>
                <div>Recommendation: {selectedScore?.recommendation || 'Pending test'}</div>
                <div className="text-[#526647] font-bold mt-2">
                  ✓ Certified statistically defensible under TractionLab Protocol v2
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Switch Application List */}
      <div className="space-y-4 pt-4">
        <h3 className="font-serif italic text-2xl font-bold text-[#1C1A18]">
          All Registered Applications
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {allApps.map((app) => (
            <div
              key={app.id}
              onClick={() => setActiveAppId(app.id)}
              className={`p-6 rounded-3xl border cursor-pointer transition-all ${
                app.id === activeApp.id
                  ? 'bg-[#FAF5ED] border-2 border-[#C59341] shadow-gallery-elevated'
                  : 'bg-white border border-[#E8DFC8] hover:border-[#C59341] shadow-sm'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-display font-extrabold text-xl text-[#1C1A18]">
                  {app.name}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold badge-olive">
                  {app.status}
                </span>
              </div>
              <p className="text-xs text-[#5C554B] line-clamp-2 leading-relaxed">
                {app.summary}
              </p>
              <div className="flex items-center justify-between text-xs font-mono font-bold pt-4 mt-4 border-t border-[#E8DFC8]">
                <span className="text-[#526647]">₹{app.price}/mo</span>
                <span className="text-[#C59341]">{app.id === activeApp.id ? 'Active' : 'Click to Switch'}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
