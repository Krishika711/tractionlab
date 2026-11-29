import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Globe2,
  Pause,
  Play,
  Radio,
  Sparkles,
} from 'lucide-react';
import { GEO_DATA } from '../../api/geoAdapter';
import { EarthGlobe3D, GlobeVisualMode } from './EarthGlobe3D';
import { COUNTRY_GEO_POINTS } from './earthGeometryData';

interface RadialRingProps {
  value: number;
  max?: number;
  label: string;
  displayValue: string;
  color: string;
}

const RadialGaugeRing: React.FC<RadialRingProps> = ({
  value,
  max = 100,
  label,
  displayValue,
  color,
}) => {
  const radius = 21;
  const circumference = 2 * Math.PI * radius;
  const pct = Math.max(0, Math.min(1, value / max));
  const strokeDashoffset = circumference * (1 - pct);

  return (
    <div className="flex flex-col items-center p-2.5 rounded-2xl bg-[#FAF7F2] border border-[#E8DFC8]">
      <div className="relative w-12 h-12 flex items-center justify-center">
        <svg className="w-12 h-12 -rotate-90" viewBox="0 0 52 52">
          <circle
            cx="26"
            cy="26"
            r={radius}
            fill="none"
            stroke="#E8DFC8"
            strokeWidth="3.5"
          />
          <circle
            cx="26"
            cy="26"
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            style={{ transition: 'stroke-dashoffset 450ms ease' }}
          />
        </svg>
        <span className="absolute text-[10px] font-mono font-bold text-[#1C1A18]">
          {displayValue}
        </span>
      </div>
      <span className="text-[9px] font-mono uppercase tracking-wider text-[#7D756C] mt-1">
        {label}
      </span>
    </div>
  );
};

export const GlobalIntelligenceHUD: React.FC = () => {
  const [selectedCode, setSelectedCode] = useState<string>('IN');
  const [hoveredCode, setHoveredCode] = useState<string | null>(null);
  const [globeMode, setGlobeMode] = useState<GlobeVisualMode>('atmospheric');
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [utcTime, setUtcTime] = useState<string>(() =>
    new Date().toISOString().slice(11, 19)
  );

  useEffect(() => {
    const timer = window.setInterval(() => {
      setUtcTime(new Date().toISOString().slice(11, 19));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const selectedCountry = GEO_DATA[selectedCode] || GEO_DATA.IN;
  const selectedGeo = COUNTRY_GEO_POINTS[selectedCode] || COUNTRY_GEO_POINTS.IN;
  const hoveredCountry = hoveredCode ? GEO_DATA[hoveredCode] : null;

  const totalAudience = useMemo(
    () =>
      Object.values(GEO_DATA).reduce(
        (sum, item) => sum + item.estimated_audience,
        0
      ),
    []
  );

  const rankedCountries = useMemo(
    () =>
      Object.values(GEO_DATA)
        .slice()
        .sort((a, b) => b.estimated_audience - a.estimated_audience)
        .slice(0, 6),
    []
  );

  const maxAudience = rankedCountries[0]?.estimated_audience || 142000;
  const quickChips = ['IN', 'US', 'GB', 'DE', 'SG', 'JP', 'BR', 'AU'];

  const signalFeed = [
    {
      code: 'IN',
      tag: 'IN · +24% YoY',
      headline: '142K+ indie builders & SMB search surge',
      highlight: true,
    },
    {
      code: 'US',
      tag: 'US · 68K / MO',
      headline: 'Highest willingness-to-pay SaaS index (20%)',
      highlight: false,
    },
    {
      code: 'SG',
      tag: 'SG · +32% YoY',
      headline: 'Fastest FinTech & AI tooling velocity in APAC',
      highlight: true,
    },
    {
      code: 'DE',
      tag: 'DE · LOW COMP',
      headline: 'Strong enterprise security & compliance pull',
      highlight: false,
    },
  ];

  return (
    <div className="relative rounded-[28px] bg-white border border-[#E8DFC8] overflow-hidden shadow-gallery-card">
      {/* Subtle Warm Amber Ambient Lighting */}
      <div className="pointer-events-none absolute -top-28 -left-24 w-80 h-80 rounded-full bg-[#C59341]/[0.08] blur-[100px]" />
      <div className="pointer-events-none absolute -bottom-28 -right-20 w-80 h-80 rounded-full bg-[#D4A359]/[0.07] blur-[110px]" />

      {/* Top HUD Bar */}
      <div className="relative z-10 px-5 py-3.5 border-b border-[#E8DFC8] bg-[#FAF7F2]/95 backdrop-blur-md flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#C59341] opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#C59341]" />
          </span>
          <span className="text-[11px] font-mono tracking-widest uppercase text-[#C59341] font-semibold">
            Global Demand Telemetry
          </span>
        </div>

        {/* Segmented Switch */}
        <div className="flex items-center gap-1 p-1 rounded-full bg-white border border-[#E8DFC8]">
          <button
            type="button"
            onClick={() => setGlobeMode('atmospheric')}
            className={`px-3 py-1 rounded-full text-[11px] font-medium transition-all ${
              globeMode === 'atmospheric'
                ? 'bg-[#1C1A18] text-[#FAF7F2]'
                : 'text-[#7D756C] hover:text-[#1C1A18]'
            }`}
          >
            Antique Satellite
          </button>
          <button
            type="button"
            onClick={() => setGlobeMode('tactical')}
            className={`px-3 py-1 rounded-full text-[11px] font-medium transition-all ${
              globeMode === 'tactical'
                ? 'bg-[#1C1A18] text-[#FAF7F2]'
                : 'text-[#7D756C] hover:text-[#1C1A18]'
            }`}
          >
            Tactical Grid
          </button>
        </div>

        <div className="flex items-center gap-3 text-[11px] font-mono">
          <span className="text-[#7D756C] hidden sm:inline">
            ACTIVE:{' '}
            <strong className="text-[#1C1A18]">
              {selectedCountry.name} ({selectedCountry.code})
            </strong>
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#E8DFC8] text-[#1C1A18] tabular-nums font-medium shadow-sm">
            {utcTime} UTC
          </span>
        </div>
      </div>

      {/* Main 3-Column Workspace */}
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 md:p-5 items-stretch bg-[#FAF7F2]/50">
        {/* LEFT COLUMN */}
        <div className="lg:col-span-3 flex flex-col gap-4">
          <div className="p-4 rounded-2xl bg-white border border-[#E8DFC8] shadow-gallery-sm">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] font-mono uppercase tracking-widest text-[#C59341] flex items-center gap-1.5 font-semibold">
                <Radio className="w-3 h-3 text-[#C59341]" /> Global Reach
              </span>
              <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-[#C59341]/10 border border-[#C59341]/30 text-[#8F6522] font-semibold">
                LIVE
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="text-[10px] font-mono text-[#7D756C] uppercase">
                  Reachable
                </div>
                <div className="text-2xl font-bold font-display text-[#1C1A18] tracking-tight tabular-nums mt-0.5">
                  {(totalAudience / 1000).toFixed(0)}K+
                </div>
              </div>
              <div>
                <div className="text-[10px] font-mono text-[#7D756C] uppercase">
                  Searches / Mo
                </div>
                <div className="text-2xl font-bold font-display text-[#C59341] tracking-tight tabular-nums mt-0.5">
                  216.5K
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 mt-3.5 pt-3 border-t border-[#E8DFC8] text-center">
              <div>
                <div className="text-xs font-bold font-mono text-[#1C1A18]">180+</div>
                <div className="text-[9px] font-mono text-[#7D756C]">MARKETS</div>
              </div>
              <div>
                <div className="text-xs font-bold font-mono text-[#C59341] inline-flex items-center justify-center gap-0.5">
                  +24%
                  <ArrowUpRight className="w-3 h-3 text-[#C59341] animate-arrow-rise" />
                </div>
                <div className="text-[9px] font-mono text-[#7D756C]">AVG YOY</div>
              </div>
              <div>
                <div className="text-xs font-bold font-mono text-[#1C1A18]">95%</div>
                <div className="text-[9px] font-mono text-[#7D756C]">WILSON CI</div>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-[#E8DFC8] shadow-gallery-sm">
            <div className="text-[10px] font-mono uppercase tracking-widest text-[#7D756C] mb-3 flex items-center justify-between">
              <span>Regional Velocity</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#C59341] animate-arrow-rise" />
            </div>
            <div className="space-y-2.5">
              {[
                { name: 'Asia-Pacific', stat: '+32% YoY', pct: 88, hot: true },
                { name: 'North America', stat: 'High WTP', pct: 82, hot: true },
                { name: 'Europe', stat: 'Low Comp', pct: 68, hot: false },
                { name: 'Latin America', stat: 'Emerging', pct: 54, hot: false },
              ].map((reg) => (
                <div key={reg.name}>
                  <div className="flex items-center justify-between text-[11px] font-mono mb-1">
                    <span className="text-[#1C1A18] font-medium">{reg.name}</span>
                    <span className={reg.hot ? 'text-[#C59341] font-semibold' : 'text-[#7D756C]'}>
                      {reg.stat}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#E8DFC8]/60 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        reg.hot
                          ? 'bg-gradient-to-r from-[#D4A359] to-[#C59341]'
                          : 'bg-[#7D756C]'
                      }`}
                      style={{ width: `${reg.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-[#E8DFC8] shadow-gallery-sm flex-1 flex flex-col justify-between">
            <div className="text-[10px] font-mono uppercase tracking-widest text-[#7D756C] mb-2.5 flex items-center justify-between">
              <span>Signal Stream</span>
              <span className="text-[9px] text-[#C59341] font-semibold">SELECT NODE</span>
            </div>
            <div className="space-y-2">
              {signalFeed.map((item) => {
                const isActive = item.code === selectedCode;
                return (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => setSelectedCode(item.code)}
                    className={`w-full text-left p-2.5 rounded-xl transition-all group flex items-center justify-between gap-2 ${
                      isActive
                        ? 'bg-[#FAF5ED] border border-[#C59341]'
                        : 'bg-[#FAF7F2] border border-[#E8DFC8] hover:border-[#C59341]/60'
                    }`}
                  >
                    <div>
                      <div
                        className={`text-[10px] font-mono font-bold ${
                          isActive
                            ? 'text-[#C59341]'
                            : item.highlight
                            ? 'text-[#8F6522]'
                            : 'text-[#1C1A18]'
                        }`}
                      >
                        {item.tag}
                      </div>
                      <div className="text-[11px] text-[#7D756C] mt-0.5 leading-snug">
                        {item.headline}
                      </div>
                    </div>
                    <ArrowRight
                      className={`w-3.5 h-3.5 shrink-0 transition-transform ${
                        isActive
                          ? 'text-[#C59341] animate-arrow-glide'
                          : 'text-[#7D756C] group-hover:text-[#C59341] group-hover:translate-x-0.5'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* CENTER 3D EARTH GLOBE — Apple Glass Window Container */}
        <div className="lg:col-span-6 relative rounded-[28px] border border-[#E8DFC8] bg-white/75 backdrop-blur-xl overflow-hidden flex flex-col justify-between min-h-[520px] lg:min-h-[620px] shadow-[0_20px_60px_-15px_rgba(42,39,36,0.12)]">
          <div className="relative z-10 flex items-center justify-between px-5 pt-4 pointer-events-none">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-[#526647] animate-pulse" />
              <div className="px-3.5 py-1 rounded-full bg-white/90 border border-[#E8DFC8] text-[10px] font-mono font-bold text-[#1C1A18] shadow-sm backdrop-blur-md">
                {selectedGeo.coordLabel}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setAutoRotate((r) => !r)}
              className="pointer-events-auto inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/90 border border-[#E8DFC8] hover:border-[#C59341] text-[10px] font-mono text-[#5C554B] hover:text-[#1C1A18] transition-colors shadow-sm backdrop-blur-md font-semibold"
            >
              {autoRotate ? (
                <>
                  <Pause className="w-2.5 h-2.5 text-[#C59341]" />
                  <span>Auto-Orbit</span>
                </>
              ) : (
                <>
                  <Play className="w-2.5 h-2.5 text-[#C59341]" />
                  <span>Paused</span>
                </>
              )}
            </button>
          </div>

          <div className="relative z-10 flex-1 w-full min-h-[440px] lg:min-h-[520px]">
            <EarthGlobe3D
              selectedCode={selectedCode}
              hoveredCode={hoveredCode}
              onSelectCountry={setSelectedCode}
              onHoverCountry={setHoveredCode}
              mode={globeMode}
              autoRotate={autoRotate}
            />

            {hoveredCountry && (
              <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 z-20 px-4 py-2 rounded-2xl bg-white/95 border border-[#E8DFC8] backdrop-blur-xl text-center shadow-gallery-card">
                <div className="text-xs font-bold text-[#1C1A18] flex items-center justify-center gap-2">
                  <span>{hoveredCountry.name}</span>
                  <span className="text-[10px] font-mono text-[#C59341]">
                    {hoveredCountry.market_opportunity}
                  </span>
                </div>
                <div className="text-[10px] font-mono text-[#7D756C] mt-0.5 inline-flex items-center gap-1">
                  <span>{hoveredCountry.estimated_audience.toLocaleString()} founders</span>
                  <span>·</span>
                  <span className="text-[#C59341] inline-flex items-center gap-0.5 font-medium">
                    {hoveredCountry.demand_signals.trend}
                    <ArrowUpRight className="w-2.5 h-2.5 text-[#C59341]" />
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="relative z-10 px-4 pb-3.5 pt-1 flex flex-wrap items-center justify-between gap-2 bg-white/60 backdrop-blur-sm border-t border-[#E8DFC8]/60">
            <div className="flex flex-wrap items-center gap-1.5">
              {quickChips.map((code) => {
                const active = code === selectedCode;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setSelectedCode(code)}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-mono transition-all ${
                      active
                        ? 'bg-[#1C1A18] text-[#FAF7F2] font-bold shadow-sm'
                        : 'bg-white border border-[#E8DFC8] text-[#7D756C] hover:text-[#1C1A18] hover:border-[#C59341]'
                    }`}
                  >
                    {code}
                  </button>
                );
              })}
            </div>
            <span className="text-[10px] font-mono text-[#7D756C]">
              Interactive Armillary · Click nodes
            </span>
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="lg:col-span-3 flex flex-col gap-4">
          <div className="p-4 rounded-2xl bg-white border border-[#E8DFC8] shadow-gallery-sm">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] font-mono uppercase tracking-widest text-[#C59341] font-semibold">
                Top Markets
              </span>
              <span className="text-[10px] font-mono text-[#7D756C]">AUDIENCE</span>
            </div>

            <div className="space-y-2">
              {rankedCountries.map((country, idx) => {
                const widthPct = Math.round(
                  (country.estimated_audience / maxAudience) * 100
                );
                const isSelected = country.code === selectedCode;
                return (
                  <button
                    key={country.code}
                    type="button"
                    onClick={() => setSelectedCode(country.code)}
                    className={`w-full text-left group rounded-xl px-2.5 py-1.5 transition-colors ${
                      isSelected ? 'bg-[#FAF5ED] border border-[#C59341]' : 'hover:bg-[#FAF7F2]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] font-mono mb-1">
                      <span
                        className={
                          isSelected
                            ? 'text-[#C59341] font-bold'
                            : 'text-[#1C1A18] group-hover:text-[#C59341]'
                        }
                      >
                        {idx + 1}. {country.name}
                      </span>
                      <span className="text-[#7D756C] tabular-nums">
                        {(country.estimated_audience / 1000).toFixed(0)}K
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[#E8DFC8]/60 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          isSelected || idx === 0
                            ? 'bg-gradient-to-r from-[#D4A359] to-[#C59341]'
                            : 'bg-[#C59341]'
                        }`}
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-[#E8DFC8] shadow-gallery-sm flex-1 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase tracking-widest text-[#7D756C]">
                  {selectedCountry.name} ({selectedCountry.code})
                </span>
                <span className="px-2 py-0.5 rounded-full text-[9px] font-mono bg-[#FAF5ED] border border-[#C59341]/40 text-[#8F6522] font-semibold">
                  {selectedCountry.region}
                </span>
              </div>

              <div className="text-lg font-bold text-[#1C1A18] mt-1.5 flex items-baseline justify-between">
                <span>{selectedCountry.market_opportunity} Opportunity</span>
                <span className="text-xs font-mono text-[#C59341] inline-flex items-center gap-0.5 font-semibold">
                  {selectedCountry.demand_signals.trend}
                  <ArrowUpRight className="w-3.5 h-3.5 animate-arrow-rise" />
                </span>
              </div>

              <div className="text-xs font-mono text-[#7D756C] mt-0.5">
                Potential:{' '}
                <strong className="text-[#1C1A18]">
                  {selectedCountry.estimated_monthly_potential_inr}
                </strong>
                <span> / mo</span>
              </div>

              <div className="grid grid-cols-2 gap-2 mt-3.5">
                <RadialGaugeRing
                  value={selectedGeo.demandScore}
                  label="Demand"
                  displayValue={`${selectedGeo.demandScore}%`}
                  color="#C59341"
                />
                <RadialGaugeRing
                  value={selectedGeo.wtpScore}
                  label="WTP Index"
                  displayValue={`${selectedGeo.wtpScore}%`}
                  color="#D4A359"
                />
                <RadialGaugeRing
                  value={selectedGeo.growthPct}
                  max={40}
                  label="YoY Trend"
                  displayValue={`+${selectedGeo.growthPct}%`}
                  color="#1C1A18"
                />
                <RadialGaugeRing
                  value={selectedGeo.confidencePct}
                  label="Confidence"
                  displayValue={`${selectedGeo.confidencePct}%`}
                  color="#8F6522"
                />
              </div>
            </div>

            <Link
              to="/market-intelligence"
              className="group mt-4 w-full py-2.5 rounded-xl btn-charcoal text-xs font-semibold flex items-center justify-center gap-2 shadow-gallery-sm"
            >
              <Globe2 className="w-3.5 h-3.5 text-[#C59341]" />
              <span>Explore All 180+ Countries</span>
              <ArrowRight className="w-3.5 h-3.5 animate-arrow-glide group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom Summary Bar */}
      <div className="relative z-10 px-5 py-3 border-t border-[#E8DFC8] bg-[#FAF7F2] flex flex-col md:flex-row items-center justify-between gap-3 text-[11px] font-mono text-[#7D756C]">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="w-3 h-3 text-[#C59341]" />
            <span>
              Top Regional Opportunity:{' '}
              <strong className="text-[#1C1A18]">Asia-Pacific (+32% YoY)</strong>
            </span>
          </span>
          <span className="hidden sm:inline text-[#E8DFC8]">·</span>
          <span>
            Highest WTP Index:{' '}
            <strong className="text-[#1C1A18]">North America (20%)</strong>
          </span>
        </div>

        <div className="flex items-center gap-3">
          <svg
            viewBox="0 0 180 22"
            className="w-36 h-5 opacity-80"
            aria-hidden="true"
          >
            <polyline
              fill="none"
              stroke="#C59341"
              strokeWidth="1.4"
              points="0,12 12,12 18,4 24,18 30,9 38,12 52,12 60,6 68,16 74,11 90,11 98,3 106,19 114,8 122,12 140,12 148,7 154,15 162,11 180,11"
            />
          </svg>
          <span className="text-[10px] text-[#7D756C] uppercase tracking-wider">
            Verified Global Telemetry
          </span>
        </div>
      </div>
    </div>
  );
};
