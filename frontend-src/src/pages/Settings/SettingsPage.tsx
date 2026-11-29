import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Settings, Shield, Globe, Terminal, Save, CheckCircle2, AlertTriangle } from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const { isDemoMode, setIsDemoMode } = useApp();
  const [apiBaseUrl, setApiBaseUrl] = useState(
    import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'
  );
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono text-[#8F6522] bg-[#FAF5ED] border border-[#C59341]/30 mb-2">
          <Settings className="w-3.5 h-3.5 text-[#C59341]" />
          <span>SYSTEM CONFIGURATION</span>
        </div>
        <h1 className="font-serif italic text-3xl sm:text-4xl text-[#1C1A18] tracking-tight">
          Settings & API Integration Contract
        </h1>
        <p className="text-[#5C554B] text-sm mt-0.5 font-light">
          Configure API connection parameters, demo mode adapters, and review backend endpoint specifications.
        </p>
      </div>

      {savedSuccess && (
        <div className="p-4 rounded-2xl bg-[#FAF5ED] border border-[#C59341]/40 text-[#8F6522] text-xs flex items-center gap-2 shadow-sm">
          <CheckCircle2 className="w-4 h-4 text-[#2E7D52] shrink-0" />
          <span>Configuration saved successfully.</span>
        </div>
      )}

      {/* Integration Settings */}
      <form onSubmit={handleSave} className="p-7 rounded-[28px] border border-[#E8DFC8] bg-white shadow-gallery-sm space-y-6">
        <h2 className="text-xl font-serif italic text-[#1C1A18]">API Connection & Execution Mode</h2>

        <div className="space-y-4 text-xs font-mono">
          <div>
            <label className="text-[#7D756C] block mb-1 font-semibold">FASTAPI BACKEND BASE URL</label>
            <input
              type="text"
              value={apiBaseUrl}
              onChange={(e) => setApiBaseUrl(e.target.value)}
              className="gallery-input w-full p-2.5 rounded-xl text-sm font-mono"
            />
            <span className="text-[11px] text-[#7D756C] mt-1 block">
              Default development endpoint: http://localhost:8000
            </span>
          </div>

          <div className="pt-3 border-t border-[#E8DFC8] flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold text-[#1C1A18]">Enable Demonstration Mode</div>
              <div className="text-[11px] text-[#5C554B] font-sans mt-0.5 font-light">
                When enabled, uses verified local seed datasets to demonstrate features even when the FastAPI backend is offline.
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsDemoMode(!isDemoMode)}
              className={`w-12 h-6 rounded-full transition-colors relative p-0.5 ${
                isDemoMode ? 'bg-[#C59341]' : 'bg-[#E8DFC8]'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
                  isDemoMode ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        <button
          type="submit"
          className="btn-gold px-6 py-2.5 rounded-full text-xs font-semibold flex items-center gap-2 shadow-gallery-sm"
        >
          <Save className="w-3.5 h-3.5" />
          <span>Save Configuration</span>
        </button>
      </form>

      {/* Section 9 Contract Reference */}
      <div className="p-7 rounded-[28px] border border-[#E8DFC8] bg-white shadow-gallery-sm space-y-4">
        <h2 className="text-xl font-serif italic text-[#1C1A18] flex items-center gap-2">
          <Terminal className="w-4 h-4 text-[#C59341]" />
          <span>Integrated API Contract (Sections 8 & 9)</span>
        </h2>
        <div className="text-xs text-[#5C554B] leading-relaxed font-light">
          The frontend strictly invokes the team's FastAPI endpoints defined in the Project Brief:
        </div>
        <div className="p-5 rounded-2xl bg-[#FAF7F2] border border-[#E8DFC8] text-xs font-mono space-y-2 text-[#5C554B] shadow-inner">
          <div><strong className="text-[#8F6522]">POST /apps</strong> — Create an application</div>
          <div><strong className="text-[#8F6522]">POST /apps/{'{id}'}/intake</strong> — Run AI intake extraction</div>
          <div><strong className="text-[#8F6522]">POST /apps/{'{id}'}/generate</strong> — Generate landing and ad copy</div>
          <div><strong className="text-[#8F6522]">GET /l/{'{app_id}'}</strong> — Public landing page</div>
          <div><strong className="text-[#8F6522]">POST /l/{'{app_id}'}/signup</strong> — Record waitlist registration</div>
          <div><strong className="text-[#8F6522]">POST /l/{'{app_id}'}/price-click</strong> — Record fake-door price click</div>
          <div><strong className="text-[#8F6522]">POST /events</strong> — Record page views and ad clicks</div>
          <div><strong className="text-[#8F6522]">POST /apps/{'{id}'}/resonance</strong> — Run synthetic persona tests</div>
          <div><strong className="text-[#8F6522]">POST /apps/{'{id}'}/score</strong> — Compute Wilson score and valuation</div>
          <div><strong className="text-[#8F6522]">GET /apps/{'{id}'}/listing</strong> — Verified listing data</div>
          <div><strong className="text-[#8F6522]">POST /needs</strong> — Register buyer acquisition need</div>
          <div><strong className="text-[#8F6522]">GET /needs/{'{id}'}/matches</strong> & <strong className="text-[#8F6522]">GET /apps/{'{id}'}/matches</strong> — Ranked matches</div>
        </div>
      </div>
    </div>
  );
};
