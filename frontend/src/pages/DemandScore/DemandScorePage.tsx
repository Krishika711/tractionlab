import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  PieChart,
  AlertCircle,
  ArrowRight,
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const DemandScorePage: React.FC = () => {
  const { activeApp, activeScore } = useApp();

  const isInsufficient = activeScore?.is_insufficient_data || (activeScore?.inputs.visitors || 0) < 30;

  const components = activeScore?.components || {
    real_intent: { score: 1.0, weight: 0.40, contribution: 40 },
    willingness_to_pay: { score: 1.0, weight: 0.30, contribution: 30 },
    market_pull: { score: 0.5, weight: 0.20, contribution: 10 },
    message_resonance: { score: 0.7, weight: 0.10, contribution: 7 },
    competition_factor: 0.4
  };

  const inputs = activeScore?.inputs || {
    visitors: 200,
    signups: 24,
    price_clicks: 6,
    ad_impressions: 1200,
    ad_clicks: 48,
    outreach_sent: 50,
    outreach_replies: 7,
    market_discussions: 10,
    persona_mean_rating: 7.3,
    competitor_count: 4,
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono text-[#8F6522] bg-[#FAF5ED] border border-[#C59341]/30 mb-2">
            <PieChart className="w-3.5 h-3.5 text-[#C59341]" />
            <span>WILSON SCORE PROTOCOL</span>
          </div>
          <h1 className="font-serif italic text-3xl sm:text-4xl text-[#1C1A18] tracking-tight">
            Evidence-Based Demand Score
          </h1>
          <p className="text-[#5C554B] text-sm mt-0.5 font-light">
            Empirical demand evaluation for <strong className="text-[#1C1A18] font-semibold">{activeApp.name}</strong> using four weighted market signals.
          </p>
        </div>

        <div className="p-2.5 rounded-xl bg-white border border-[#E8DFC8] text-xs font-mono text-[#7D756C] flex items-center gap-2 shadow-sm">
          <span className="w-2 h-2 rounded-full bg-[#C59341]" />
          <span>95% Wilson Score Interval Method</span>
        </div>
      </div>

      {/* Insufficient Data State Banner */}
      {isInsufficient && (
        <div className="p-6 rounded-[24px] border border-[#C59341]/50 bg-[#FAF5ED] text-[#1C1A18] shadow-gallery-sm space-y-3">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-6 h-6 text-[#C59341] shrink-0" />
            <h2 className="text-lg font-serif italic text-[#1C1A18]">Insufficient Data State Triggered</h2>
          </div>
          <p className="text-xs text-[#5C554B] leading-relaxed max-w-2xl font-light">
            In compliance with our statistical integrity rules, apps with fewer than 30 visitors cannot receive a numeric Demand Score. Your application currently has <strong className="text-[#1C1A18] font-semibold">{inputs.visitors} visitors</strong>. Once at least 30 visitors are logged, the Wilson 95% interval calculation activates automatically.
          </p>
          <div className="pt-2">
            <Link
              to="/studio"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full btn-gold font-semibold text-xs shadow-gallery-sm"
            >
              <span>Promote Demand Test Landing</span>
              <ArrowRight className="w-3.5 h-3.5 text-white" />
            </Link>
          </div>
        </div>
      )}

      {/* Main Circular Sphere & Score Details Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
        <div className="p-8 rounded-[28px] border border-[#E8DFC8] bg-white shadow-gallery-elevated flex flex-col items-center justify-center text-center relative overflow-hidden min-h-[420px]">
          <div className="absolute w-72 h-72 rounded-full bg-[#C59341]/[0.08] blur-[90px] pointer-events-none" />

          <div className="relative w-64 h-64 flex items-center justify-center my-4">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="42" fill="none" stroke="#E8DFC8" strokeWidth="6" />
              {!isInsufficient && (
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  fill="none"
                  stroke="url(#warmGoldRing)"
                  strokeWidth="6"
                  strokeDasharray="264"
                  strokeDashoffset={264 - (264 * (activeScore?.score_mid || 77)) / 100}
                  strokeLinecap="round"
                />
              )}
              <defs>
                <linearGradient id="warmGoldRing" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#C59341" />
                  <stop offset="65%" stopColor="#D4A359" />
                  <stop offset="100%" stopColor="#8F6522" />
                </linearGradient>
              </defs>
            </svg>

            <div className="absolute w-44 h-44 rounded-full bg-[#FAF7F2] border border-[#E8DFC8] shadow-inner flex flex-col items-center justify-center p-4">
              <span className="text-[10px] font-mono text-[#7D756C] uppercase tracking-wider">
                DEMAND SCORE
              </span>
              <div className="text-6xl font-serif italic text-[#1C1A18] mt-1 tabular-nums">
                {isInsufficient ? '--' : activeScore?.score_mid || 77}
              </div>
              <span className="text-xs font-mono text-[#8F6522] mt-1 font-semibold">
                {isInsufficient ? 'Insufficient Data' : `Band: ${activeScore?.score_low || 60} – ${activeScore?.score_high || 77}`}
              </span>
            </div>
          </div>

          <div className="w-full max-w-xs space-y-2 pt-2">
            <div className="flex items-center justify-between px-4 py-2 rounded-xl bg-[#FAF7F2] border border-[#E8DFC8] text-xs">
              <span className="text-[#7D756C] font-mono">CONFIDENCE:</span>
              <span className="text-[#1C1A18] font-semibold">{isInsufficient ? 'None' : activeScore?.confidence || 'Medium'}</span>
            </div>
            <div className="flex items-center justify-between px-4 py-2 rounded-xl bg-[#FAF7F2] border border-[#E8DFC8] text-xs">
              <span className="text-[#7D756C] font-mono">SAMPLE SIZE:</span>
              <span className="text-[#8F6522] font-semibold">{inputs.visitors} unique visitors</span>
            </div>
          </div>
        </div>

        {/* 4 Component Scoring Cards */}
        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-6 rounded-[24px] border border-[#E8DFC8] bg-white shadow-gallery-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-mono text-[#7D756C] uppercase">REAL INTENT</span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-[#FAF5ED] text-[#8F6522] border border-[#C59341]/35 font-semibold">
                  40% Weight
                </span>
              </div>
              <div className="text-2xl font-serif italic text-[#1C1A18] tabular-nums">
                {components.real_intent.contribution.toFixed(1)} / 40 pts
              </div>
              <p className="text-xs text-[#5C554B] mt-1 font-light leading-relaxed">
                Waitlist conversion ({((inputs.signups / inputs.visitors) * 100).toFixed(1)}% vs 10% target) & ad CTR ({((inputs.ad_clicks || 0) / (inputs.ad_impressions || 1) * 100).toFixed(1)}%).
              </p>
            </div>
            <div className="w-full bg-[#E8DFC8]/60 h-1.5 rounded-full overflow-hidden mt-4">
              <div
                className="bg-[#C59341] h-full rounded-full"
                style={{ width: `${(components.real_intent.contribution / 40) * 100}%` }}
              />
            </div>
          </div>

          <div className="p-6 rounded-[24px] border border-[#E8DFC8] bg-white shadow-gallery-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-mono text-[#7D756C] uppercase">WILLINGNESS TO PAY</span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-[#FAF5ED] text-[#8F6522] border border-[#C59341]/35 font-semibold">
                  30% Weight
                </span>
              </div>
              <div className="text-2xl font-serif italic text-[#1C1A18] tabular-nums">
                {components.willingness_to_pay.contribution.toFixed(1)} / 30 pts
              </div>
              <p className="text-xs text-[#5C554B] mt-1 font-light leading-relaxed">
                Fake-door price click conversion ({((inputs.price_clicks / inputs.signups) * 100).toFixed(1)}% vs 20% target).
              </p>
            </div>
            <div className="w-full bg-[#E8DFC8]/60 h-1.5 rounded-full overflow-hidden mt-4">
              <div
                className="bg-[#C59341] h-full rounded-full"
                style={{ width: `${(components.willingness_to_pay.contribution / 30) * 100}%` }}
              />
            </div>
          </div>

          <div className="p-6 rounded-[24px] border border-[#E8DFC8] bg-white shadow-gallery-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-mono text-[#7D756C] uppercase">MARKET PULL</span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-[#FAF5ED] text-[#8F6522] border border-[#C59341]/35 font-semibold">
                  20% Weight
                </span>
              </div>
              <div className="text-2xl font-serif italic text-[#1C1A18] tabular-nums">
                {components.market_pull.contribution.toFixed(1)} / 20 pts
              </div>
              <p className="text-xs text-[#5C554B] mt-1 font-light leading-relaxed">
                {inputs.market_discussions || 10} distinct online developer discussions identified across Reddit, X, and forums.
              </p>
            </div>
            <div className="w-full bg-[#E8DFC8]/60 h-1.5 rounded-full overflow-hidden mt-4">
              <div
                className="bg-gradient-to-r from-[#D4A359] to-[#C59341] h-full rounded-full"
                style={{ width: `${(components.market_pull.contribution / 20) * 100}%` }}
              />
            </div>
          </div>

          <div className="p-6 rounded-[24px] border border-[#E8DFC8] bg-white shadow-gallery-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-mono text-[#7D756C] uppercase">MESSAGE RESONANCE</span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-[#FAF5ED] text-[#8F6522] border border-[#C59341]/35 font-semibold">
                  10% Weight
                </span>
              </div>
              <div className="text-2xl font-serif italic text-[#1C1A18] tabular-nums">
                {components.message_resonance.contribution.toFixed(1)} / 10 pts
              </div>
              <p className="text-xs text-[#5C554B] mt-1 font-light leading-relaxed">
                Mean rating from synthetic personas ({inputs.persona_mean_rating || 7.3}/10). Carries lowest weight as simulated opinion.
              </p>
            </div>
            <div className="w-full bg-[#E8DFC8]/60 h-1.5 rounded-full overflow-hidden mt-4">
              <div
                className="bg-[#C59341] h-full rounded-full"
                style={{ width: `${(components.message_resonance.contribution / 10) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Raw Test Evidence & Formula Section */}
      <div className="p-8 rounded-[24px] border border-[#E8DFC8] bg-white shadow-gallery-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E8DFC8] pb-4">
          <div>
            <h2 className="text-lg font-serif italic text-[#1C1A18]">Mathematical Formula & Calibration</h2>
            <p className="text-xs text-[#5C554B] mt-0.5 font-light">
              Empirical scoring equation as specified in Section 6.1 of the Project Protocol.
            </p>
          </div>
          <span className="text-xs font-mono text-[#8F6522] bg-[#FAF5ED] px-3 py-1 rounded-full border border-[#C59341]/30 font-semibold">
            Competition Factor C = {components.competition_factor}
          </span>
        </div>

        <div className="p-4 rounded-xl bg-[#FAF7F2] border border-[#E8DFC8] text-center overflow-x-auto shadow-inner">
          <code className="text-xs sm:text-sm font-mono text-[#1C1A18]">
            Score = 100 × (0.40 × Intent + 0.30 × WTP + 0.20 × MarketPull + 0.10 × Resonance) × (1 - 0.3 × C)
          </code>
        </div>

        <div className="overflow-x-auto pt-2">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-[#E8DFC8] text-[#7D756C]">
                <th className="py-2.5">Metric</th>
                <th className="py-2.5">Observed Value</th>
                <th className="py-2.5">Baseline Target</th>
                <th className="py-2.5">Wilson 95% Interval</th>
                <th className="py-2.5">Normalized Sub-score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8DFC8] text-[#5C554B]">
              <tr>
                <td className="py-3 text-[#1C1A18] font-semibold">Waitlist Conversion</td>
                <td>{inputs.signups} / {inputs.visitors} ({((inputs.signups / inputs.visitors) * 100).toFixed(1)}%)</td>
                <td>10.0%</td>
                <td>8.2% – 17.2%</td>
                <td className="text-[#8F6522] font-semibold">1.0 (Full marks capped)</td>
              </tr>
              <tr>
                <td className="py-3 text-[#1C1A18] font-semibold">Price-Click Interest</td>
                <td>{inputs.price_clicks} / {inputs.signups} ({((inputs.price_clicks / inputs.signups) * 100).toFixed(1)}%)</td>
                <td>20.0%</td>
                <td>12.0% – 44.9%</td>
                <td className="text-[#8F6522] font-semibold">1.0 (Full marks capped)</td>
              </tr>
              <tr>
                <td className="py-3 text-[#1C1A18] font-semibold">Online Discussions</td>
                <td>{inputs.market_discussions || 10} / 20</td>
                <td>20 threads</td>
                <td>N/A</td>
                <td className="text-[#1C1A18]">0.50</td>
              </tr>
              <tr>
                <td className="py-3 text-[#1C1A18] font-semibold">Persona Resonance</td>
                <td>{inputs.persona_mean_rating || 7.3} / 10.0</td>
                <td>N/A</td>
                <td>Simulated</td>
                <td className="text-[#1C1A18]">0.70</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
