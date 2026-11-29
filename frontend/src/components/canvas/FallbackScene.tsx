import React from 'react';

export const FallbackScene: React.FC = () => {
  return (
    <div className="absolute inset-0 flex items-center justify-center overflow-hidden bg-obsidian-bg pointer-events-none">
      {/* Background ambient spotlight */}
      <div className="absolute w-[600px] h-[600px] rounded-full bg-indigo-500/10 blur-[120px] -top-20 left-1/2 -translate-x-1/2" />
      <div className="absolute w-[400px] h-[400px] rounded-full bg-white/5 blur-[90px] bottom-10 left-1/3" />

      {/* Procedural SVG Composition */}
      <div className="relative w-full max-w-4xl h-[480px] flex items-center justify-between px-12 opacity-80">
        {/* Human Hand Geometric Abstract Silhouette */}
        <div className="w-48 h-64 border border-white/10 rounded-3xl bg-gradient-to-tr from-obsidian-card to-obsidian-elevated p-6 flex flex-col justify-end shadow-2xl relative">
          <div className="absolute -top-3 left-6 px-3 py-1 bg-obsidian-gunmetal text-[11px] font-mono text-obsidian-secondary rounded-full border border-obsidian-border">
            HUMAN INTENT
          </div>
          <div className="space-y-2">
            <div className="h-1.5 w-16 bg-white/20 rounded-full" />
            <div className="h-1.5 w-24 bg-white/40 rounded-full" />
            <div className="h-1.5 w-20 bg-white/15 rounded-full" />
          </div>
          <div className="mt-6 text-xs text-obsidian-muted font-mono">
            Origin: Builder intuition
          </div>
        </div>

        {/* Central Luminous Core */}
        <div className="relative flex items-center justify-center">
          <div className="w-36 h-36 rounded-full border border-accent-ice/30 bg-obsidian-card/90 backdrop-blur-xl flex items-center justify-center shadow-[0_0_50px_rgba(165,180,252,0.25)] animate-pulse">
            <div className="w-20 h-20 rounded-full border border-white/40 flex items-center justify-center">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-accent-ice to-white shadow-lg" />
            </div>
          </div>
          {/* Orbital indicators */}
          <div className="absolute w-52 h-52 rounded-full border border-dashed border-white/10" />
        </div>

        {/* Robotic Hand Geometric Abstract Silhouette */}
        <div className="w-48 h-64 border border-accent-ice/20 rounded-3xl bg-gradient-to-tl from-obsidian-card to-obsidian-elevated p-6 flex flex-col justify-end shadow-2xl relative">
          <div className="absolute -top-3 right-6 px-3 py-1 bg-obsidian-gunmetal text-[11px] font-mono text-accent-ice rounded-full border border-obsidian-border">
            AI INTELLIGENCE
          </div>
          <div className="space-y-2 text-right flex flex-col items-end">
            <div className="h-1.5 w-16 bg-accent-ice/30 rounded-full" />
            <div className="h-1.5 w-24 bg-accent-ice/60 rounded-full" />
            <div className="h-1.5 w-20 bg-accent-ice/20 rounded-full" />
          </div>
          <div className="mt-6 text-xs text-obsidian-muted font-mono text-right">
            Verification: Market Signals
          </div>
        </div>
      </div>
    </div>
  );
};
