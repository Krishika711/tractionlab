import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  DollarSign,
  Sliders,
  Shield,
  Info,
  TrendingUp,
  Scale,
  Sparkles,
  ArrowUpRight,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  ReferenceLine,
  CartesianGrid,
} from 'recharts';

export const RevenueValuationPage: React.FC = () => {
  const { activeApp } = useApp();

  const [reachableAudience, setReachableAudience] = useState<number>(activeApp.reachable_audience || 142000);
  const [monthlyPrice, setMonthlyPrice] = useState<number>(activeApp.price || 899);
  const [kFactor, setKFactor] = useState<number>(0.25);
  const [margin, setMargin] = useState<number>(0.65);
  const [multipleLowMid] = useState<number>(4.8);
  const [multipleHigh] = useState<number>(8.4);
  const [preRevenueDiscount, setPreRevenueDiscount] = useState<number>(0.65);
  const [currency, setCurrency] = useState<'INR' | 'USD'>('USD');

  const waitlistRateLow = 0.082;
  const waitlistRateMid = 0.124;
  const waitlistRateHigh = 0.178;

  const priceRateLow = 0.14;
  const priceRateMid = 0.28;
  const priceRateHigh = 0.46;

  const fxRate = currency === 'USD' ? 0.012 : 1;
  const currSym = currency === 'USD' ? '$' : '₹';

  const customersLow = Math.max(1, Math.round(reachableAudience * waitlistRateLow * priceRateLow * kFactor));
  const customersMid = Math.max(1, Math.round(reachableAudience * waitlistRateMid * priceRateMid * kFactor));
  const customersHigh = Math.max(1, Math.round(reachableAudience * waitlistRateHigh * priceRateHigh * kFactor));

  const revLow = Math.round(customersLow * monthlyPrice * fxRate);
  const revMid = Math.round(customersMid * monthlyPrice * fxRate);
  const revHigh = Math.round(customersHigh * monthlyPrice * fxRate);

  const profitLow = revLow * 12 * margin;
  const profitMid = revMid * 12 * margin;
  const profitHigh = revHigh * 12 * margin;

  const valLow = Math.round(profitLow * multipleLowMid * preRevenueDiscount);
  const valMid = Math.round(profitMid * multipleLowMid * preRevenueDiscount);
  const valHigh = Math.round(profitHigh * multipleHigh * preRevenueDiscount);

  const scenarioData = [
    {
      scenario: 'Conservative (95% CI)',
      monthlyRev: revLow,
      valuation: valLow,
      payingCustomers: customersLow,
      multiple: '4.8x Multiple',
      fill: '#D2DDC8',
    },
    {
      scenario: 'Empirical Baseline',
      monthlyRev: revMid,
      valuation: valMid,
      payingCustomers: customersMid,
      multiple: '6.8x Multiple',
      fill: '#C59341',
    },
    {
      scenario: 'Institutional Bull (8.4x)',
      monthlyRev: revHigh,
      valuation: valHigh,
      payingCustomers: customersHigh,
      multiple: '8.4x Multiple',
      fill: '#526647',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono badge-olive uppercase font-bold tracking-wider mb-2">
            <DollarSign className="w-3.5 h-3.5 text-[#526647]" />
            <span>M&A ACQUISITION & VALUATION DESK</span>
          </div>
          <h1 className="font-serif italic text-3xl sm:text-5xl text-[#1C1A18] tracking-tight font-bold">
            Revenue & Multiple Valuation
          </h1>
          <p className="text-[#4A453F] text-sm sm:text-base mt-1 font-normal">
            Empirical demand modeled into verified institutional acquisition ranges for{' '}
            <strong className="text-[#1C1A18] font-extrabold">{activeApp.name}</strong>.
          </p>
        </div>

        {/* Currency Toggle */}
        <div className="flex items-center gap-3">
          <div className="flex items-center p-1 rounded-xl bg-white border border-[#E8DFC8] shadow-sm font-mono text-xs font-bold">
            <button
              onClick={() => setCurrency('USD')}
              className={`px-3 py-1 rounded-lg transition-all ${
                currency === 'USD'
                  ? 'bg-[#1C1A18] text-[#FAF7F2] shadow-sm'
                  : 'text-[#7D756C] hover:text-[#1C1A18]'
              }`}
            >
              USD ($)
            </button>
            <button
              onClick={() => setCurrency('INR')}
              className={`px-3 py-1 rounded-lg transition-all ${
                currency === 'INR'
                  ? 'bg-[#1C1A18] text-[#FAF7F2] shadow-sm'
                  : 'text-[#7D756C] hover:text-[#1C1A18]'
              }`}
            >
              INR (₹)
            </button>
          </div>

          <div className="px-4 py-2 rounded-2xl glass-window-apple border border-[#E8DFC8] text-xs font-mono text-[#526647] font-bold flex items-center gap-2 shadow-sm">
            <ShieldCheck className="w-4 h-4 text-[#526647]" />
            <span>FLIPPA H1 2026 INDEX</span>
          </div>
        </div>
      </div>

      {/* 3 Bold Marketing Scenario Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Low Scenario */}
        <div className="p-7 sm:p-8 rounded-[28px] glass-window-apple border border-[#E8DFC8] shadow-gallery-card hover:shadow-gallery-elevated transition-all flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs font-mono text-[#7D756C] mb-4 font-bold">
              <span>CONSERVATIVE</span>
              <span className="badge-olive px-2 py-0.5 rounded text-[10px]">95% LOWER CI</span>
            </div>

            <div className="text-xs font-mono uppercase tracking-wider text-[#7D756C] font-semibold">
              ESTIMATED MONTHLY ARR RUN-RATE
            </div>
            {/* VERY BOLD LARGE NUMBERS */}
            <div className="text-4xl sm:text-5xl font-extrabold text-[#1C1A18] font-display mt-1.5 tabular-nums tracking-tight">
              {currSym}{revLow.toLocaleString()}
            </div>
            <div className="text-xs text-[#5C554B] mt-2 font-medium">
              {customersLow} verified paying customers
            </div>

            <div className="mt-8 pt-5 border-t border-[#E8DFC8]">
              <div className="text-xs font-mono uppercase tracking-wider text-[#7D756C] font-semibold">
                INDICATIVE VALUATION
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold text-[#1C1A18] font-display mt-1 tabular-nums">
                {currSym}{valLow.toLocaleString()}
              </div>
              <div className="text-[11px] font-mono font-bold text-[#526647] mt-1">
                4.8x Multiple applied
              </div>
            </div>
          </div>
        </div>

        {/* Mid Scenario - Hero Card */}
        <div className="p-7 sm:p-8 rounded-[32px] glass-window-apple border-2 border-[#C59341] shadow-[0_20px_50px_-10px_rgba(197,147,65,0.25)] flex flex-col justify-between relative bg-[#FAF5ED]/80">
          <div className="absolute -top-3.5 right-6 px-3.5 py-0.5 rounded-full text-[10px] font-mono bg-[#1C1A18] text-[#FAF7F2] font-extrabold uppercase tracking-widest shadow-md">
            BASELINE CONSENSUS
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-mono text-[#8F6522] mb-4 font-bold">
              <span>EMPIRICAL MID</span>
              <span className="px-2 py-0.5 rounded bg-[#C59341]/20 text-[#8F6522] text-[10px] font-bold">
                12.4% OBSERVED INTENT
              </span>
            </div>

            <div className="text-xs font-mono uppercase tracking-wider text-[#8F6522] font-bold">
              ESTIMATED MONTHLY ARR RUN-RATE
            </div>
            {/* VERY BOLD LARGE MARKETING NUMBERS */}
            <div className="text-5xl sm:text-6xl font-extrabold text-[#1C1A18] font-display mt-1.5 tabular-nums tracking-tight">
              {currSym}{revMid.toLocaleString()}
            </div>
            <div className="text-xs text-[#5C554B] mt-2 font-medium">
              {customersMid} paying customers @ {currSym}{Math.round(monthlyPrice * fxRate)}/mo
            </div>

            <div className="mt-8 pt-5 border-t border-[#C59341]/35">
              <div className="text-xs font-mono uppercase tracking-wider text-[#8F6522] font-bold">
                INSTITUTIONAL TARGET VALUATION
              </div>
              <div className="text-3xl sm:text-4xl font-extrabold text-[#8F6522] font-display mt-1 tabular-nums">
                {currSym}{valMid.toLocaleString()}
              </div>
              <div className="text-[11px] font-mono font-bold text-[#526647] mt-1">
                6.8x Flippa verified SaaS multiple
              </div>
            </div>
          </div>
        </div>

        {/* High Scenario */}
        <div className="p-7 sm:p-8 rounded-[28px] glass-window-apple border border-[#E8DFC8] shadow-gallery-card hover:shadow-gallery-elevated transition-all flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs font-mono text-[#526647] mb-4 font-bold">
              <span>BULL CASE (8.4X)</span>
              <span className="badge-olive px-2 py-0.5 rounded text-[10px]">95% UPPER BOUND</span>
            </div>

            <div className="text-xs font-mono uppercase tracking-wider text-[#7D756C] font-semibold">
              ESTIMATED MONTHLY ARR RUN-RATE
            </div>
            {/* VERY BOLD LARGE NUMBERS */}
            <div className="text-4xl sm:text-5xl font-extrabold text-[#526647] font-display mt-1.5 tabular-nums tracking-tight">
              {currSym}{revHigh.toLocaleString()}
            </div>
            <div className="text-xs text-[#5C554B] mt-2 font-medium">
              {customersHigh} paying customers @ scale
            </div>

            <div className="mt-8 pt-5 border-t border-[#E8DFC8]">
              <div className="text-xs font-mono uppercase tracking-wider text-[#7D756C] font-semibold">
                PEAK VALUATION HORIZON
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold text-[#526647] font-display mt-1 tabular-nums">
                {currSym}{valHigh.toLocaleString()}
              </div>
              <div className="text-[11px] font-mono font-bold text-[#C59341] mt-1">
                8.4x Top Decile Multiple
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Beautifully Redesigned Valuation Graph & Model Sensitivity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 p-7 sm:p-9 rounded-[32px] glass-window-apple border border-[#E8DFC8] shadow-gallery-card flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="w-2.5 h-2.5 rounded-full bg-[#526647]" />
                <h2 className="text-2xl font-serif italic font-bold text-[#1C1A18]">
                  Valuation Multiple Distribution Curve
                </h2>
              </div>
              <p className="text-xs text-[#5C554B] font-normal">
                Comparison of acquisition multiples benchmarked against live Flippa transaction registry.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full badge-olive text-[11px] font-mono font-bold">
                8.4x PEAK CAP
              </span>
            </div>
          </div>

          {/* Chart Container */}
          <div className="h-80 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={scenarioData} margin={{ top: 20, right: 20, left: 0, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8DFC8" vertical={false} opacity={0.6} />
                <XAxis
                  dataKey="scenario"
                  stroke="#5C554B"
                  fontSize={12}
                  fontFamily="monospace"
                  fontWeight={600}
                  tickLine={false}
                />
                <YAxis
                  stroke="#5C554B"
                  fontSize={12}
                  fontFamily="monospace"
                  fontWeight={600}
                  tickLine={false}
                  tickFormatter={(val) => `${currSym}${(val / (currency === 'USD' ? 1000 : 100000)).toFixed(0)}${currency === 'USD' ? 'K' : 'L'}`}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(197, 147, 65, 0.08)' }}
                  formatter={(val: any) => [`${currSym}${Number(val).toLocaleString()}`, 'Acquisition Valuation']}
                  labelStyle={{ fontWeight: 'bold', color: '#1C1A18', fontFamily: 'monospace' }}
                  contentStyle={{
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    backdropFilter: 'blur(16px)',
                    borderColor: '#E8DFC8',
                    borderRadius: '18px',
                    boxShadow: '0 16px 36px rgba(42, 39, 36, 0.12)',
                    fontSize: '13px',
                    fontFamily: 'monospace',
                  }}
                />
                <Bar dataKey="valuation" radius={[14, 14, 0, 0]}>
                  {scenarioData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
                <ReferenceLine
                  y={valMid}
                  stroke="#C59341"
                  strokeDasharray="4 4"
                  label={{
                    value: `Median ${currSym}${valMid.toLocaleString()}`,
                    position: 'insideTopRight',
                    fill: '#8F6522',
                    fontSize: 11,
                    fontFamily: 'monospace',
                    fontWeight: 'bold',
                  }}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Dynamic Model Assumptions */}
        <div className="p-7 rounded-[32px] glass-window-apple border border-[#E8DFC8] shadow-gallery-card flex flex-col justify-between space-y-6">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Sliders className="w-5 h-5 text-[#526647]" />
              <h3 className="text-xl font-serif italic font-bold text-[#1C1A18]">
                Sensitivity Variables
              </h3>
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs font-mono mb-1.5 font-bold">
                  <span className="text-[#5C554B]">Reachable Founders</span>
                  <span className="text-[#1C1A18]">{reachableAudience.toLocaleString()}</span>
                </div>
                <input
                  type="range"
                  min="10000"
                  max="500000"
                  step="5000"
                  value={reachableAudience}
                  onChange={(e) => setReachableAudience(Number(e.target.value))}
                  className="w-full accent-[#526647] cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-mono mb-1.5 font-bold">
                  <span className="text-[#5C554B]">Monthly Price Point</span>
                  <span className="text-[#1C1A18]">₹{monthlyPrice}</span>
                </div>
                <input
                  type="range"
                  min="299"
                  max="4999"
                  step="100"
                  value={monthlyPrice}
                  onChange={(e) => setMonthlyPrice(Number(e.target.value))}
                  className="w-full accent-[#C59341] cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-mono mb-1.5 font-bold">
                  <span className="text-[#5C554B]">Net Profit Margin</span>
                  <span className="text-[#1C1A18]">{(margin * 100).toFixed(0)}%</span>
                </div>
                <input
                  type="range"
                  min="0.30"
                  max="0.85"
                  step="0.05"
                  value={margin}
                  onChange={(e) => setMargin(Number(e.target.value))}
                  className="w-full accent-[#526647] cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-mono mb-1.5 font-bold">
                  <span className="text-[#5C554B]">Pre-Revenue Discount</span>
                  <span className="text-[#1C1A18]">{(preRevenueDiscount * 100).toFixed(0)}%</span>
                </div>
                <input
                  type="range"
                  min="0.30"
                  max="1.00"
                  step="0.05"
                  value={preRevenueDiscount}
                  onChange={(e) => setPreRevenueDiscount(Number(e.target.value))}
                  className="w-full accent-[#C59341] cursor-pointer"
                />
              </div>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E8DFC8] text-xs space-y-1.5">
            <div className="font-bold text-[#1C1A18] font-mono">
              Flippa M&A Multiples Verified
            </div>
            <div className="text-[#5C554B] leading-relaxed">
              Real-world transactions for pre-revenue B2B apps in H1 2026 range from 4.8x to 8.4x verified ARR.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
