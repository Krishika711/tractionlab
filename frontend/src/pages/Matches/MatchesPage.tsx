import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { api } from '../../api/client';
import { AppMatch, BuyerNeed } from '../../types';
import { Users2, ArrowRight, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';

export const MatchesPage: React.FC = () => {
  const { activeApp } = useApp();
  const [matches, setMatches] = useState<AppMatch[]>([]);
  const [needs, setNeeds] = useState<BuyerNeed[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!activeApp.id) return;
    setLoading(true);

    Promise.all([
      api.getMatchesForApp(activeApp.id),
      api.listNeeds(),
    ])
      .then(([appMatches, allNeeds]) => {
        setMatches(appMatches || []);
        setNeeds(allNeeds || []);
      })
      .catch((err) => {
        console.warn('[MatchesPage] Failed to load matches:', err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [activeApp.id]);

  return (
    <div className="space-y-8">
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono text-[#8F6522] bg-[#FAF5ED] border border-[#C59341]/30 mb-2">
          <Users2 className="w-3.5 h-3.5 text-[#C59341]" />
          <span>BIDIRECTIONAL MATCHING PROTOCOL</span>
        </div>
        <h1 className="font-serif italic text-3xl sm:text-4xl text-[#1C1A18] tracking-tight">
          Buyer & Application Matches
        </h1>
        <p className="text-[#5C554B] text-sm mt-0.5 font-light">
          Cosine similarity and budget compatibility rankings computed for{' '}
          <strong className="text-[#1C1A18] font-semibold">{activeApp.name}</strong>.
        </p>
      </div>

      {loading ? (
        <div className="p-12 text-center rounded-[24px] border border-[#E8DFC8] bg-white flex items-center justify-center gap-2 font-mono text-xs text-[#7D756C]">
          <Loader2 className="w-4 h-4 animate-spin text-[#C59341]" />
          <span>Evaluating buyer demand signals against live application score...</span>
        </div>
      ) : matches.length === 0 ? (
        <div className="p-12 text-center rounded-[24px] border border-[#E8DFC8] bg-white shadow-gallery-sm">
          <Users2 className="w-12 h-12 text-[#7D756C]/40 mx-auto mb-3" />
          <h3 className="text-base font-serif italic text-[#1C1A18]">No Active Buyer Matches Yet</h3>
          <p className="text-xs text-[#5C554B] mt-1 font-light">
            Once {activeApp.name} reaches 30+ verified visitors and is scored, matching buyers will automatically appear here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {matches.map((match) => {
            const need = needs.find((n) => n.id === match.need_id);
            return (
              <div key={match.id} className="p-7 rounded-[24px] border border-[#E8DFC8] bg-white flex flex-col justify-between shadow-gallery-sm hover:border-[#C59341] transition-all">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-[#FAF5ED] text-[#8F6522] border border-[#C59341]/35 font-semibold">
                      MATCH SCORE: {match.match_score} / 100
                    </span>
                    <span className="text-[11px] font-mono text-[#7D756C]">
                      Similarity: {(match.similarity * 100).toFixed(0)}%
                    </span>
                  </div>

                  <h3 className="text-xl font-serif italic text-[#1C1A18] mb-2">
                    Acquisition Requirement #{match.need_id}
                  </h3>
                  <p className="text-xs text-[#5C554B] leading-relaxed mb-4 font-light">
                    {need?.text || 'High intent acquisition matching target category and waitlist conversion profile.'}
                  </p>

                  <div className="p-4 rounded-xl bg-[#FAF7F2] border border-[#E8DFC8] text-xs font-mono space-y-1.5 mb-4 shadow-sm">
                    <div className="flex justify-between text-[#7D756C]">
                      <span>Buyer Budget:</span>
                      <span className="text-[#1C1A18] font-semibold">
                        ₹{need ? need.budget_min.toLocaleString() : '1,00,000'} – ₹{need ? need.budget_max.toLocaleString() : '5,00,000'}
                      </span>
                    </div>
                    <div className="flex justify-between text-[#7D756C]">
                      <span>Budget Compatibility:</span>
                      <span className="text-[#2E7D52] font-semibold">
                        {match.budget_fit ? `${Math.round(match.budget_fit * 100)}% Fit` : '100% Fit'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#E8DFC8] flex items-center justify-between">
                  <span className="text-[11px] font-mono text-[#7D756C]">Verified Evidence Shared</span>
                  <Link
                    to={`/apps/${match.app_id}/listing`}
                    className="text-xs font-semibold text-[#8F6522] hover:text-[#C59341] flex items-center gap-1.5 transition-colors"
                  >
                    <span>View Public Profile</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
