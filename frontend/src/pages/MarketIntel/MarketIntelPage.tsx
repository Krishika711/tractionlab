import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  ArrowRightLeft,
  ArrowUpRight,
  Globe2,
  RotateCcw,
  Search,
  Sparkles,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { GEO_DATA } from '../../api/geoAdapter';
import earthSatelliteImg from '../../assets/earth-satellite.jpg';
import { EarthGlobe3D } from '../../components/globe/EarthGlobe3D';
import {
  COUNTRY_GEO_POINTS,
  GLOBE_CONNECTIONS,
} from '../../components/globe/earthGeometryData';
import { CountryIntelligence } from '../../types';

function projectEquirectangular(lat: number, lon: number): [number, number] {
  const x = ((lon + 180) / 360) * 1000;
  const y = ((90 - lat) / 180) * 500;
  return [x, y];
}

export const MarketIntelPage: React.FC = () => {
  const [selectedCode, setSelectedCode] = useState<string>('IN');
  const [hoveredCode, setHoveredCode] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [regionFilter, setRegionFilter] = useState<string>('All');
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [compareCode, setCompareCode] = useState<string | null>('US');
  const [viewMode, setViewMode] = useState<'2d' | '3d'>('2d');

  const selectedCountry: CountryIntelligence = GEO_DATA[selectedCode] || GEO_DATA.IN;
  const selectedGeo = COUNTRY_GEO_POINTS[selectedCode] || COUNTRY_GEO_POINTS.IN;
  const comparedCountry: CountryIntelligence | null = compareCode
    ? GEO_DATA[compareCode]
    : null;

  const filteredCountries = useMemo(
    () =>
      Object.values(GEO_DATA).filter((c) => {
        const matchesSearch =
          c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.code.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesRegion =
          regionFilter === 'All' || c.region === regionFilter;
        return matchesSearch && matchesRegion;
      }),
    [searchQuery, regionFilter]
  );

  const visibleCodes = useMemo(
    () => new Set(filteredCountries.map((c) => c.code)),
    [filteredCountries]
  );

  const mapFlowArcs = useMemo(() => {
    return GLOBE_CONNECTIONS.map(([fromCode, toCode], idx) => {
      const from = COUNTRY_GEO_POINTS[fromCode];
      const to = COUNTRY_GEO_POINTS[toCode];
      if (!from || !to) return null;

      const [x1, y1] = projectEquirectangular(from.lat, from.lon);
      const [x2, y2] = projectEquirectangular(to.lat, to.lon);

      const mx = (x1 + x2) / 2;
      const dist = Math.hypot(x2 - x1, y2 - y1);
      const my = (y1 + y2) / 2 - Math.min(95, dist * 0.24);

      const pathD = `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
      const isActive = fromCode === selectedCode || toCode === selectedCode;

      return {
        id: `${fromCode}-${toCode}`,
        pathD,
        isActive,
        duration: isActive ? '2.6s' : `${4.2 + (idx % 3) * 0.7}s`,
      };
    }).filter((item): item is NonNullable<typeof item> => item !== null);
  }, [selectedCode]);

  const audienceRatio =
    comparedCountry && comparedCountry.estimated_audience > 0
      ? selectedCountry.estimated_audience / comparedCountry.estimated_audience
      : null;

  return (
    <div className="relative space-y-7 pb-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FAF5ED] border border-[#C59341]/35 text-[11px] font-mono uppercase tracking-widest text-[#8F6522] mb-3">
            <Globe2 className="w-3.5 h-3.5 text-[#C59341]" />
            <span>Global Demand Radar</span>
          </div>
          <h1 className="font-serif italic text-3xl sm:text-4xl font-normal text-[#1C1A18] tracking-tight">
            Interactive Global Market Intelligence
          </h1>
          <p className="text-[#5C554B] text-sm mt-1.5 max-w-2xl font-light leading-relaxed">
            Satellite telemetry mapped across developer ecosystems — inspect demand density, search velocity, and willingness-to-pay corridors.
          </p>
        </div>

        <div className="px-4 py-2.5 rounded-2xl bg-white border border-[#E8DFC8] text-[11px] text-[#7D756C] font-mono flex items-center gap-2 max-w-sm shadow-sm">
          <AlertTriangle className="w-3.5 h-3.5 text-[#C59341] shrink-0" />
          <span>Simulated adapter · Illustrative global ecosystem telemetry.</span>
        </div>
      </div>

      {/* Control Bar */}
      <div className="p-4 rounded-[24px] bg-white border border-[#E8DFC8] shadow-gallery-sm flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-3">
        <div className="relative w-full xl:w-72">
          <Search className="w-4 h-4 text-[#C59341] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Filter markets (India, US, SG)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-full gallery-input placeholder:text-[#7D756C]/60 text-xs"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
          {['All', 'Asia-Pacific', 'North America', 'Europe', 'Latin America'].map(
            (reg) => {
              const active = regionFilter === reg;
              return (
                <button
                  key={reg}
                  type="button"
                  onClick={() => setRegionFilter(reg)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap ${
                    active
                      ? 'bg-[#1C1A18] text-[#FAF7F2] font-semibold shadow-sm'
                      : 'text-[#7D756C] hover:text-[#1C1A18] bg-[#FAF7F2] border border-[#E8DFC8]'
                  }`}
                >
                  {reg}
                </button>
              );
            }
          )}
        </div>

        <div className="flex items-center justify-between xl:justify-end gap-2.5">
          <div className="flex items-center gap-1 p-1 rounded-full bg-[#FAF7F2] border border-[#E8DFC8]">
            <button
              type="button"
              onClick={() => setViewMode('2d')}
              className={`px-3 py-1 rounded-full text-[11px] font-medium transition-all ${
                viewMode === '2d'
                  ? 'bg-[#1C1A18] text-[#FAF7F2] font-semibold'
                  : 'text-[#7D756C] hover:text-[#1C1A18]'
              }`}
            >
              2D Satellite
            </button>
            <button
              type="button"
              onClick={() => setViewMode('3d')}
              className={`px-3 py-1 rounded-full text-[11px] font-medium transition-all ${
                viewMode === '3d'
                  ? 'bg-[#1C1A18] text-[#FAF7F2] font-semibold'
                  : 'text-[#7D756C] hover:text-[#1C1A18]'
              }`}
            >
              3D Sphere
            </button>
          </div>

          {viewMode === '2d' && (
            <div className="flex items-center gap-0.5 p-1 rounded-full bg-[#FAF7F2] border border-[#E8DFC8]">
              <button
                type="button"
                onClick={() => setZoomLevel((z) => Math.min(1.65, +(z + 0.15).toFixed(2)))}
                className="p-1.5 text-[#7D756C] hover:text-[#1C1A18] rounded-full hover:bg-white transition-colors"
                title="Zoom In"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setZoomLevel((z) => Math.max(1, +(z - 0.15).toFixed(2)))}
                className="p-1.5 text-[#7D756C] hover:text-[#1C1A18] rounded-full hover:bg-white transition-colors"
                title="Zoom Out"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setZoomLevel(1)}
                className="p-1.5 text-[#7D756C] hover:text-[#1C1A18] rounded-full hover:bg-white transition-colors"
                title="Reset Zoom"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Map + Telemetry Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* MAP VIEWPORT (8 cols) */}
        <div className="lg:col-span-8 rounded-[28px] bg-white border border-[#E8DFC8] shadow-gallery-sm p-4 sm:p-5 flex flex-col justify-between relative overflow-hidden min-h-[500px]">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3 z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FAF7F2] border border-[#E8DFC8] text-xs font-mono shadow-sm">
              <span className="w-2 h-2 rounded-full bg-[#C59341]" />
              <span className="text-[#7D756C]">Focus:</span>
              <span className="text-[#1C1A18] font-semibold">
                {selectedCountry.name} ({selectedCountry.code})
              </span>
              <span className="text-[#8F6522] hidden sm:inline">
                · {selectedGeo.coordLabel}
              </span>
            </div>

            <div className="inline-flex items-center gap-1.5 text-[11px] font-mono text-[#7D756C]">
              <span>Select beacon to inspect</span>
              <ArrowRight className="w-3 h-3 text-[#C59341] animate-arrow-glide" />
            </div>
          </div>

          {viewMode === '3d' ? (
            <div className="relative w-full h-[420px] my-auto rounded-[22px] bg-gradient-to-b from-[#F5EFE6] via-[#FAF7F2] to-[#EAE2D3] border border-[#E8DFC8] overflow-hidden shadow-inner">
              <EarthGlobe3D
                selectedCode={selectedCode}
                hoveredCode={hoveredCode}
                onSelectCountry={setSelectedCode}
                onHoverCountry={setHoveredCode}
                mode="atmospheric"
                autoRotate={true}
              />
              {hoveredCode && GEO_DATA[hoveredCode] && (
                <div className="absolute top-4 right-4 z-20 px-4 py-2.5 rounded-2xl bg-white/95 border border-[#E8DFC8] backdrop-blur-xl pointer-events-none text-left shadow-gallery-card">
                  <div className="text-xs font-bold text-[#1C1A18] flex items-center gap-3">
                    <span>{GEO_DATA[hoveredCode].name}</span>
                    <span className="text-[#C59341] font-mono">
                      {GEO_DATA[hoveredCode].market_opportunity}
                    </span>
                  </div>
                  <div className="text-[11px] font-mono text-[#7D756C] mt-1">
                    {GEO_DATA[hoveredCode].estimated_audience.toLocaleString()} founders ·{' '}
                    <span className="text-[#8F6522] font-semibold">
                      {GEO_DATA[hoveredCode].demand_signals.trend}
                    </span>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="relative w-full my-auto rounded-[22px] overflow-hidden border border-[#E8DFC8] bg-[#F5EFE6]">
              <div
                className="relative w-full aspect-[2/1] transition-transform duration-300 ease-out origin-center"
                style={{ transform: `scale(${zoomLevel})` }}
              >
                <img
                  src={earthSatelliteImg}
                  alt="Global Satellite Demand Map"
                  className="w-full h-full object-cover select-none pointer-events-none brightness-[0.95] contrast-[1.08] saturate-[0.88]"
                />

                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      'radial-gradient(ellipse at center, transparent 48%, rgba(244, 239, 230, 0.5) 100%)',
                  }}
                />

                <svg viewBox="0 0 1000 500" className="absolute inset-0 w-full h-full">
                  {[125, 250, 375].map((y) => (
                    <line
                      key={`lat-${y}`}
                      x1="0"
                      y1={y}
                      x2="1000"
                      y2={y}
                      stroke={y === 250 ? 'rgba(197,147,65,0.4)' : 'rgba(28,26,24,0.12)'}
                      strokeDasharray="3 5"
                      strokeWidth="0.8"
                    />
                  ))}
                  {[250, 500, 750].map((x) => (
                    <line
                      key={`lon-${x}`}
                      x1={x}
                      y1="0"
                      x2={x}
                      y2="500"
                      stroke={x === 500 ? 'rgba(197,147,65,0.4)' : 'rgba(28,26,24,0.12)'}
                      strokeDasharray="3 5"
                      strokeWidth="0.8"
                    />
                  ))}

                  {mapFlowArcs.map((arc) => (
                    <g key={arc.id}>
                      <path
                        d={arc.pathD}
                        fill="none"
                        stroke={
                          arc.isActive
                            ? 'rgba(197, 147, 65, 0.95)'
                            : 'rgba(212, 163, 89, 0.5)'
                        }
                        strokeWidth={arc.isActive ? 2 : 1.2}
                        strokeDasharray="6 6"
                        className="animate-flow-dash"
                      />
                      <polygon
                        points="-5,-3 5,0 -5,3"
                        fill={arc.isActive ? '#C59341' : '#D4A359'}
                        opacity={arc.isActive ? 0.98 : 0.78}
                      >
                        <animateMotion
                          dur={arc.duration}
                          repeatCount="indefinite"
                          rotate="auto"
                          path={arc.pathD}
                        />
                      </polygon>
                    </g>
                  ))}

                  {Object.keys(GEO_DATA).map((code) => {
                    const geo = COUNTRY_GEO_POINTS[code];
                    const info = GEO_DATA[code];
                    if (!geo || !info) return null;

                    const [cx, cy] = projectEquirectangular(geo.lat, geo.lon);
                    const isSelected = code === selectedCode;
                    const isHovered = code === hoveredCode;
                    const isVisible = visibleCodes.has(code);

                    const color = isSelected
                      ? '#C59341'
                      : isHovered
                      ? '#1C1A18'
                      : '#D4A359';

                    return (
                      <g
                        key={code}
                        transform={`translate(${cx}, ${cy})`}
                        className="cursor-pointer"
                        opacity={isVisible ? 1 : 0.35}
                        onMouseEnter={() => setHoveredCode(code)}
                        onMouseLeave={() => setHoveredCode(null)}
                        onClick={() => setSelectedCode(code)}
                      >
                        {(isSelected || info.market_opportunity === 'Very High') && (
                          <circle
                            r={isSelected ? 14 : 9}
                            fill="none"
                            stroke={isSelected ? '#C59341' : '#D4A359'}
                            strokeWidth="1.2"
                            opacity="0.7"
                          >
                            <animate
                              attributeName="r"
                              values={isSelected ? '7;20;7' : '6;13;6'}
                              dur="2.4s"
                              repeatCount="indefinite"
                            />
                            <animate
                              attributeName="opacity"
                              values="0.85;0.05;0.85"
                              dur="2.4s"
                              repeatCount="indefinite"
                            />
                          </circle>
                        )}

                        <circle
                          r={isSelected ? 8 : isHovered ? 6.5 : 5}
                          fill={isSelected ? '#C59341' : '#FAF7F2'}
                          stroke={color}
                          strokeWidth={isSelected ? 2.2 : 1.7}
                        />
                        <circle r={isSelected ? 2.6 : 2} fill={isSelected ? '#FFFFFF' : '#1C1A18'} />

                        <g transform="translate(0, -14)">
                          <rect
                            x="-14"
                            y="-9"
                            width="28"
                            height="14"
                            rx="7"
                            fill={
                              isSelected
                                ? 'rgba(197, 147, 65, 0.95)'
                                : 'rgba(255, 255, 255, 0.92)'
                            }
                            stroke={
                              isSelected
                                ? '#8F6522'
                                : '#E8DFC8'
                            }
                            strokeWidth="0.8"
                          />
                          <text
                            y="1"
                            fill={isSelected ? '#FFFFFF' : '#1C1A18'}
                            fontSize="7.8"
                            fontWeight="700"
                            fontFamily="monospace"
                            textAnchor="middle"
                          >
                            {code}
                          </text>
                        </g>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {hoveredCode && GEO_DATA[hoveredCode] && (
                <div className="absolute top-3.5 right-3.5 z-20 px-4 py-2.5 rounded-2xl bg-white/95 border border-[#E8DFC8] backdrop-blur-xl pointer-events-none text-left shadow-gallery-card">
                  <div className="text-xs font-bold text-[#1C1A18] flex items-center justify-between gap-4">
                    <span>{GEO_DATA[hoveredCode].name}</span>
                    <span className="text-[#C59341] font-mono">
                      {GEO_DATA[hoveredCode].market_opportunity}
                    </span>
                  </div>
                  <div className="text-[11px] font-mono text-[#7D756C] mt-1">
                    Reachable:{' '}
                    {GEO_DATA[hoveredCode].estimated_audience.toLocaleString()} founders
                  </div>
                  <div className="text-[11px] font-mono text-[#8F6522] inline-flex items-center gap-1 mt-0.5 font-semibold">
                    <span>Trend: {GEO_DATA[hoveredCode].demand_signals.trend}</span>
                    <ArrowUpRight className="w-3 h-3 text-[#C59341]" />
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="pt-3.5 mt-3 border-t border-[#E8DFC8] flex flex-wrap items-center justify-between gap-3 text-[11px] font-mono text-[#7D756C]">
            <div className="flex flex-wrap items-center gap-4">
              <span className="flex items-center gap-1.5 text-[#1C1A18] font-medium">
                <span className="w-2.5 h-2.5 rounded-full bg-[#C59341]" />
                Active Market
              </span>
              <span className="flex items-center gap-1.5 text-[#8F6522]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#D4A359]" />
                Expansion Flow
              </span>
              <span className="flex items-center gap-1.5 text-[#7D756C]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#E8DFC8]" />
                Verified Node
              </span>
            </div>
            <span>
              {viewMode === '2d'
                ? 'Equirectangular Satellite Projection'
                : 'Interactive 3D Earth Sphere'}
            </span>
          </div>
        </div>

        {/* RIGHT TELEMETRY COLUMN (4 cols) */}
        <div className="lg:col-span-4 flex flex-col gap-5">
          <div className="p-7 rounded-[28px] bg-white border border-[#E8DFC8] shadow-gallery-sm flex-1 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="px-3 py-1 rounded-full text-[11px] font-mono bg-[#FAF5ED] border border-[#C59341]/35 text-[#8F6522] font-semibold">
                  {selectedCountry.region}
                </span>
                <span className="text-xs font-mono text-[#7D756C]">
                  CODE · {selectedCountry.code}
                </span>
              </div>

              <h2 className="text-3xl font-serif italic text-[#1C1A18] tracking-tight">
                {selectedCountry.name}
              </h2>
              <p className="text-xs text-[#7D756C] mt-0.5 font-light">
                Empirical pre-revenue expansion telemetry
              </p>

              <div className="mt-5 p-5 rounded-2xl bg-[#FAF5ED] border border-[#C59341]/35 shadow-sm">
                <div className="text-[10px] font-mono uppercase tracking-wider text-[#7D756C] flex items-center justify-between">
                  <span>Market Opportunity</span>
                  <span className="text-[#8F6522] font-bold">
                    {selectedCountry.market_opportunity}
                  </span>
                </div>
                <div className="text-2xl font-serif italic text-[#1C1A18] mt-1.5 tabular-nums">
                  {selectedCountry.estimated_monthly_potential_inr}
                  <span className="text-xs text-[#7D756C] font-normal font-mono not-italic">
                    {' '}
                    / month est.
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 mt-3.5">
                <div className="p-3.5 rounded-2xl bg-[#FAF7F2] border border-[#E8DFC8]">
                  <div className="text-[10px] font-mono text-[#7D756C] uppercase">
                    Reachable
                  </div>
                  <div className="text-lg font-bold text-[#1C1A18] mt-1 tabular-nums font-serif italic">
                    {selectedCountry.estimated_audience.toLocaleString()}
                  </div>
                  <div className="text-[10px] text-[#8F6522] font-mono mt-0.5">
                    Founders & SMBs
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#FAF7F2] border border-[#E8DFC8]">
                  <div className="text-[10px] font-mono text-[#7D756C] uppercase">
                    Search Growth
                  </div>
                  <div className="text-lg font-bold text-[#C59341] mt-1 tabular-nums inline-flex items-center gap-1 font-serif italic">
                    <span>{selectedCountry.demand_signals.trend}</span>
                    <ArrowUpRight className="w-4 h-4 animate-arrow-rise" />
                  </div>
                  <div className="text-[10px] text-[#7D756C] font-mono mt-0.5">
                    YoY Demand Pull
                  </div>
                </div>
              </div>

              <div className="space-y-2 text-xs font-mono mt-5">
                <div className="flex items-center justify-between py-2 border-b border-[#E8DFC8]">
                  <span className="text-[#7D756C]">Search Intensity</span>
                  <span className="text-[#1C1A18] font-semibold">
                    {selectedCountry.demand_signals.search_volume}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-[#E8DFC8]">
                  <span className="text-[#7D756C]">Willingness to Pay</span>
                  <span className="text-[#8F6522] font-semibold">{selectedCountry.willingness_to_pay}</span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-[#E8DFC8]">
                  <span className="text-[#7D756C]">Competition</span>
                  <span className="text-[#1C1A18]">{selectedCountry.competition_level}</span>
                </div>
                <div className="flex items-center justify-between py-2">
                  <span className="text-[#7D756C]">Signal Confidence</span>
                  <span className="text-[#8F6522] font-semibold">
                    {selectedCountry.confidence}
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-3 mt-2 border-t border-[#E8DFC8] text-[10px] font-mono text-[#7D756C]">
              Source: {selectedCountry.data_source}
            </div>
          </div>

          <div className="p-6 rounded-[28px] bg-white border border-[#E8DFC8] shadow-gallery-sm">
            <div className="text-[11px] font-mono text-[#7D756C] uppercase tracking-wider mb-3 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#C59341]" />
                Compare Corridor
              </span>
              <ArrowRightLeft className="w-3.5 h-3.5 text-[#C59341] animate-arrow-glide" />
            </div>

            <div className="flex flex-wrap gap-1.5 mb-3.5">
              {['US', 'IN', 'GB', 'DE', 'SG', 'AU', 'JP'].map((code) => {
                const active = compareCode === code;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setCompareCode(code)}
                    className={`px-3 py-1.5 rounded-full text-xs font-mono transition-all ${
                      active
                        ? 'bg-[#1C1A18] text-[#FAF7F2] font-semibold shadow-sm'
                        : 'bg-[#FAF7F2] border border-[#E8DFC8] text-[#7D756C] hover:text-[#1C1A18] hover:border-[#C59341]'
                    }`}
                  >
                    {GEO_DATA[code]?.name || code}
                  </button>
                );
              })}
            </div>

            {comparedCountry && (
              <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E8DFC8] text-xs space-y-1.5 shadow-inner">
                <div className="font-semibold text-[#1C1A18] flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5">
                    <span>{selectedCountry.code}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#C59341] animate-arrow-glide" />
                    <span className="text-[#8F6522]">{comparedCountry.code}</span>
                  </span>
                  <span className="text-[#8F6522] font-mono">
                    {comparedCountry.market_opportunity}
                  </span>
                </div>
                <div className="text-[#7D756C] text-[11px] font-mono flex items-center justify-between">
                  <span>
                    Audience ratio:{' '}
                    <strong className="text-[#1C1A18]">
                      {audienceRatio ? `${audienceRatio.toFixed(2)}x` : '1.00x'}
                    </strong>
                  </span>
                  <span className="text-[#8F6522] font-semibold">
                    {comparedCountry.estimated_monthly_potential_inr}/mo
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Quick-Jump Rail */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
        {filteredCountries.map((country) => {
          const isSelected = country.code === selectedCode;
          return (
            <button
              key={country.code}
              type="button"
              onClick={() => setSelectedCode(country.code)}
              className={`group p-4 rounded-2xl text-left transition-all flex items-center justify-between gap-2 ${
                isSelected
                  ? 'bg-[#FAF5ED] border border-[#C59341] shadow-gallery-sm'
                  : 'bg-white border border-[#E8DFC8] hover:border-[#C59341]/60 shadow-sm'
              }`}
            >
              <div>
                <div className="text-[10px] font-mono text-[#7D756C]">
                  {country.code} · {country.region}
                </div>
                <div className="text-sm font-serif italic text-[#1C1A18] mt-0.5">
                  {country.name}
                </div>
                <div className="text-[11px] font-mono text-[#8F6522] mt-0.5 font-medium">
                  {country.demand_signals.trend}
                </div>
              </div>
              <ArrowRight
                className={`w-4 h-4 shrink-0 transition-transform ${
                  isSelected
                    ? 'text-[#C59341] animate-arrow-glide'
                    : 'text-[#7D756C] group-hover:text-[#C59341] group-hover:translate-x-1'
                }`}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
};
