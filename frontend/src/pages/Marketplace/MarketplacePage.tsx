import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { api } from '../../api/client';
import { BuyerNeed, AppProduct, DemandScoreResult } from '../../types';
import {
  Store,
  Search,
  ShieldCheck,
  Plus,
  ChevronRight,
  CheckCircle2,
  X,
  Loader2,
} from 'lucide-react';
import { Link } from 'react-router-dom';

interface AppWithScore extends AppProduct {
  score?: DemandScoreResult | null;
}

export const MarketplacePage: React.FC = () => {
  const { allApps } = useApp();
  const [appsWithScore, setAppsWithScore] = useState<AppWithScore[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [minScoreFilter, setMinScoreFilter] = useState<number>(0);
  const [maxBudget, setMaxBudget] = useState<number>(2000000);

  // Buyer Need Drawer Form
  const [needDrawerOpen, setNeedDrawerOpen] = useState(false);
  const [needText, setNeedText] = useState('');
  const [needCategory, setNeedCategory] = useState('Productivity & Finance');
  const [needBudgetMin, setNeedBudgetMin] = useState(200000);
  const [needBudgetMax, setNeedBudgetMax] = useState(800000);
  const [submittedNeed, setSubmittedNeed] = useState<BuyerNeed | null>(null);

  const categories = ['All', 'Productivity & Finance', 'Developer Tools', 'Crypto & Web3', 'AI & Automation'];

  useEffect(() => {
    setLoading(true);
    api.listApps(undefined, true)
      .then((apps: any[]) => {
        if (apps && Array.isArray(apps)) {
          setAppsWithScore(apps);
        } else {
          setAppsWithScore(allApps);
        }
      })
      .catch((err) => {
        console.warn('[Marketplace] Error loading apps with score:', err);
        setAppsWithScore(allApps);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [allApps]);

  const filteredApps = appsWithScore.filter((app) => {
    const scoreVal = app.score?.score_mid || 0;
    const matchesSearch =
      app.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.summary.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || app.category === selectedCategory;
    const matchesScore = scoreVal >= minScoreFilter;
    const matchesBudget = (app.score?.value_mid || 0) <= maxBudget;

    return matchesSearch && matchesCategory && matchesScore && matchesBudget;
  });

  const handlePostNeed = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!needText.trim()) return;

    try {
      const created = await api.createBuyerNeed({
        text: needText,
        budget_min: needBudgetMin,
        budget_max: needBudgetMax,
        category: needCategory,
      });
      setSubmittedNeed(created);
    } catch (err) {
      console.warn('Need creation error:', err);
      setSubmittedNeed({
        id: `need-${Date.now()}`,
        buyer_id: '',
        text: needText,
        budget_min: needBudgetMin,
        budget_max: needBudgetMax,
        category: needCategory,
        created_at: new Date().toISOString(),
      });
    }

    setNeedDrawerOpen(false);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono text-[#8F6522] bg-[#FAF5ED] border border-[#C59341]/30 mb-2">
            <Store className="w-3.5 h-3.5 text-[#C59341]" />
            <span>PRE-REVENUE ACQUISITION PROTOCOL</span>
          </div>
          <h1 className="font-serif italic text-3xl sm:text-4xl text-[#1C1A18] tracking-tight">
            Verified Buyer Marketplace
          </h1>
          <p className="text-[#5C554B] text-sm mt-0.5 font-light">
            Discover and acquire pre-revenue applications validated through empirical demand testing.
          </p>
        </div>

        {/* Action Button */}
        <button
          onClick={() => setNeedDrawerOpen(true)}
          className="btn-gold inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs font-semibold shrink-0 shadow-gallery-sm"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Post Acquisition Need</span>
        </button>
      </div>

      {/* Submitted Need Match Alert (if submitted) */}
      {submittedNeed && (
        <div className="p-4 rounded-2xl border border-[#C59341]/40 bg-[#FAF5ED] text-xs flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-2 text-[#1C1A18]">
            <CheckCircle2 className="w-4 h-4 text-[#C59341] shrink-0" />
            <span>
              <strong>Need Registered:</strong> "{submittedNeed.text}" (Budget: ₹{submittedNeed.budget_min.toLocaleString()} – ₹{submittedNeed.budget_max.toLocaleString()})
            </span>
          </div>
          <button
            onClick={() => setSubmittedNeed(null)}
            className="text-[#7D756C] hover:text-[#1C1A18]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Search and Filters Bar */}
      <div className="p-6 rounded-[24px] border border-[#E8DFC8] bg-white shadow-gallery-sm space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search Input */}
          <div className="relative md:col-span-2">
            <Search className="w-4 h-4 text-[#7D756C] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search applications by name or keywords..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="gallery-input w-full pl-10 pr-4 py-2.5 rounded-xl text-xs"
            />
          </div>

          {/* Min Score Filter */}
          <div>
            <select
              value={minScoreFilter}
              onChange={(e) => setMinScoreFilter(Number(e.target.value))}
              className="gallery-input w-full px-3 py-2.5 rounded-xl text-xs"
            >
              <option value={0}>All Demand Scores</option>
              <option value={50}>Score ≥ 50</option>
              <option value={70}>Score ≥ 70 (Strong Demand)</option>
            </select>
          </div>

          {/* Max Budget Filter */}
          <div>
            <select
              value={maxBudget}
              onChange={(e) => setMaxBudget(Number(e.target.value))}
              className="gallery-input w-full px-3 py-2.5 rounded-xl text-xs"
            >
              <option value={2000000}>Budget up to ₹20 Lakh</option>
              <option value={1000000}>Budget up to ₹10 Lakh</option>
              <option value={500000}>Budget up to ₹5 Lakh</option>
              <option value={250000}>Budget up to ₹2.5 Lakh</option>
            </select>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pt-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-mono transition-colors whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-[#1C1A18] text-[#FAF7F2] font-semibold shadow-sm'
                  : 'text-[#7D756C] hover:text-[#1C1A18] bg-[#FAF7F2] border border-[#E8DFC8]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Listing Cards Grid */}
      {loading ? (
        <div className="p-12 text-center rounded-[24px] border border-[#E8DFC8] bg-white flex items-center justify-center gap-2 font-mono text-xs text-[#7D756C]">
          <Loader2 className="w-4 h-4 animate-spin text-[#C59341]" />
          <span>Loading verified applications from marketplace...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredApps.map((app) => {
            const score = app.score;
            const isInsuff = !score || score.is_insufficient_data || (score.inputs?.visitors || 0) < 30;

            return (
              <div
                key={app.id}
                className="p-7 rounded-[24px] border border-[#E8DFC8] bg-white hover:border-[#C59341] transition-all flex flex-col justify-between shadow-gallery-sm hover:shadow-gallery-elevated group"
              >
                <div>
                  {/* Badge row */}
                  <div className="flex items-center justify-between mb-3">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-[#FAF5ED] text-[#8F6522] border border-[#C59341]/35 flex items-center gap-1 font-semibold">
                      <ShieldCheck className="w-3 h-3 text-[#C59341]" />
                      <span>DEMAND TESTED</span>
                    </span>
                    <span className="text-[11px] font-mono text-[#7D756C]">{app.category}</span>
                  </div>

                  <h3 className="text-2xl font-serif italic text-[#1C1A18] mb-1.5">{app.name}</h3>
                  <p className="text-xs text-[#5C554B] line-clamp-2 leading-relaxed mb-4 font-light">
                    {app.summary}
                  </p>

                  {/* Demand Score Display */}
                  <div className="p-4 rounded-xl bg-[#FAF7F2] border border-[#E8DFC8] my-4 flex items-center justify-between shadow-inner">
                    <div>
                      <span className="text-[10px] font-mono text-[#7D756C] block uppercase tracking-wider">DEMAND SCORE</span>
                      <span className="text-3xl font-serif italic text-[#1C1A18]">
                        {isInsuff ? '--' : score?.score_mid || 0}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] font-mono text-[#7D756C] block uppercase tracking-wider">CONFIDENCE</span>
                      <span className="text-xs font-semibold text-[#8F6522]">
                        {isInsuff ? 'Insufficient Data' : score?.confidence || 'Medium'}
                      </span>
                    </div>
                  </div>

                  {/* Valuation Range */}
                  <div className="space-y-1.5 text-xs font-mono mb-4">
                    <div className="flex justify-between text-[#7D756C]">
                      <span>Est. Valuation Range:</span>
                      <span className="text-[#1C1A18] font-semibold">
                        {isInsuff ? 'Pending Test' : `₹${score?.value_low.toLocaleString()} – ₹${score?.value_high.toLocaleString()}`}
                      </span>
                    </div>
                    <div className="flex justify-between text-[#7D756C] text-[11px]">
                      <span>Visitors Tested:</span>
                      <span>{score?.inputs?.visitors || 0} unique</span>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="pt-4 border-t border-[#E8DFC8] flex items-center gap-2">
                  <Link
                    to={`/apps/${app.id}/listing`}
                    className="w-full py-2.5 rounded-full bg-[#FAF7F2] hover:bg-[#FAF5ED] text-xs font-semibold text-[#1C1A18] border border-[#E8DFC8] text-center transition-colors flex items-center justify-center gap-1.5 group-hover:border-[#C59341] group-hover:text-[#8F6522] shadow-sm"
                  >
                    <span>View Details & Evidence</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {!loading && filteredApps.length === 0 && (
        <div className="p-12 text-center rounded-[24px] border border-[#E8DFC8] bg-white shadow-gallery-sm">
          <Store className="w-12 h-12 text-[#7D756C]/40 mx-auto mb-3" />
          <h3 className="text-base font-serif italic text-[#1C1A18]">No applications match your filter criteria</h3>
          <p className="text-xs text-[#5C554B] mt-1 font-light">
            Try adjusting your search query, lowering your score threshold, or widening budget limits.
          </p>
        </div>
      )}

      {/* Post Buyer Need Drawer Modal */}
      {needDrawerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-md">
          <div className="max-w-lg w-full p-6 md:p-8 rounded-[28px] border border-[#E8DFC8] bg-white shadow-2xl relative">
            <div className="flex items-center justify-between mb-6">
              <div>
                <span className="text-xs font-mono text-[#8F6522] uppercase font-semibold">BUYER PROTOCOL</span>
                <h2 className="text-2xl font-serif italic text-[#1C1A18] mt-1">Specify Acquisition Need</h2>
              </div>
              <button onClick={() => setNeedDrawerOpen(false)} className="text-[#7D756C] hover:text-[#1C1A18]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handlePostNeed} className="space-y-4 text-xs font-mono">
              <div>
                <label className="text-[#7D756C] block mb-1">PRODUCT CATEGORY</label>
                <select
                  value={needCategory}
                  onChange={(e) => setNeedCategory(e.target.value)}
                  className="gallery-input w-full px-3 py-2 rounded-xl"
                >
                  <option value="Productivity & Finance">Productivity & Finance</option>
                  <option value="Developer Tools">Developer Tools</option>
                  <option value="Crypto & Web3">Crypto & Web3</option>
                  <option value="AI & Automation">AI & Automation</option>
                </select>
              </div>

              <div>
                <label className="text-[#7D756C] block mb-1">
                  DETAILED ACQUISITION SPECIFICATION
                </label>
                <textarea
                  rows={4}
                  required
                  placeholder="e.g. Looking for pre-revenue B2B accounting or invoice automation micro-SaaS with verified waitlist conversion >10%..."
                  value={needText}
                  onChange={(e) => setNeedText(e.target.value)}
                  className="gallery-input w-full px-3.5 py-2.5 rounded-xl resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[#7D756C] block mb-1">MIN BUDGET (INR)</label>
                  <input
                    type="number"
                    value={needBudgetMin}
                    onChange={(e) => setNeedBudgetMin(Number(e.target.value))}
                    className="gallery-input w-full px-3 py-2 rounded-xl"
                  />
                </div>
                <div>
                  <label className="text-[#7D756C] block mb-1">MAX BUDGET (INR)</label>
                  <input
                    type="number"
                    value={needBudgetMax}
                    onChange={(e) => setNeedBudgetMax(Number(e.target.value))}
                    className="gallery-input w-full px-3 py-2 rounded-xl"
                  />
                </div>
              </div>

              <div className="pt-4">
                <button
                  type="submit"
                  className="btn-gold w-full py-3.5 rounded-full text-xs font-semibold shadow-gallery-sm"
                >
                  Register Buyer Need & Match Apps
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
