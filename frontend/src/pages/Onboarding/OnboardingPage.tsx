import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { AppProduct } from '../../types';
import { api } from '../../api/client';
import {
  Globe,
  FileText,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Cpu,
  Layers,
  DollarSign,
  Users,
  Plus,
  Trash2,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';

export const OnboardingPage: React.FC = () => {
  const navigate = useNavigate();
  const { addNewApp } = useApp();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [url, setUrl] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Step 2 progress animation states
  const [analysisStage, setAnalysisStage] = useState(0);
  const stages = [
    'Understanding your product...',
    'Identifying your target audience...',
    'Extracting key features...',
    'Preparing your business profile...',
  ];

  // Step 3 extracted editable state
  const [extractedData, setExtractedData] = useState<Partial<AppProduct>>({
    name: '',
    url: '',
    category: 'Productivity & SaaS',
    summary: '',
    target_user: '',
    features: [],
    price: 499,
    reachable_audience: 5000,
    margin: 0.60,
  });

  const [newFeatureText, setNewFeatureText] = useState('');

  // Handle Step 1 continue
  const handleProceedToAnalysis = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim() && !description.trim()) {
      setError('Please provide either a website URL or a product description.');
      return;
    }
    setError(null);
    setStep(2);
  };

  const [isGenerating, setIsGenerating] = useState(false);

  // Step 2 animated execution with live API extraction
  useEffect(() => {
    if (step !== 2) return;

    let isCancelled = false;

    // Trigger backend extraction in parallel with animated stages
    api.extractIntake(url.trim() || undefined, description.trim() || undefined)
      .then((extracted) => {
        if (!isCancelled && extracted) {
          setExtractedData((prev) => ({
            ...prev,
            name: extracted.name || prev.name,
            url: url.trim() || extracted.url || prev.url,
            category: extracted.category || prev.category,
            summary: extracted.summary || prev.summary,
            target_user: extracted.target_user || prev.target_user,
            features: extracted.features && extracted.features.length > 0 ? extracted.features : prev.features,
            price: extracted.price || prev.price,
            reachable_audience: extracted.reachable_audience || prev.reachable_audience,
            margin: extracted.margin || prev.margin,
          }));
        }
      })
      .catch((err) => {
        console.warn('Backend extractIntake failed, fallback used', err);
      });

    const stageInterval = setInterval(() => {
      setAnalysisStage((prev) => {
        if (prev < stages.length - 1) {
          return prev + 1;
        } else {
          clearInterval(stageInterval);
          setTimeout(() => setStep(3), 600);
          return prev;
        }
      });
    }, 700);

    return () => {
      isCancelled = true;
      clearInterval(stageInterval);
    };
  }, [step]);

  // Handle adding a feature in Step 3
  const handleAddFeature = () => {
    if (!newFeatureText.trim()) return;
    setExtractedData((prev) => ({
      ...prev,
      features: [...(prev.features || []), newFeatureText.trim()],
    }));
    setNewFeatureText('');
  };

  const handleRemoveFeature = (idx: number) => {
    setExtractedData((prev) => ({
      ...prev,
      features: prev.features?.filter((_, i) => i !== idx),
    }));
  };

  // Handle final submission in Step 3
  const handleGenerateDemandTest = async () => {
    setIsGenerating(true);
    const payload: Partial<AppProduct> = {
      name: extractedData.name || 'New App',
      url: extractedData.url || '',
      summary: extractedData.summary || '',
      target_user: extractedData.target_user || '',
      features: extractedData.features || [],
      price: Number(extractedData.price) || 499,
      reachable_audience: Number(extractedData.reachable_audience) || 5000,
      margin: Number(extractedData.margin) || 0.60,
      status: 'testing',
      category: extractedData.category || 'Productivity & SaaS',
    };

    try {
      // 1. Create app in backend SQLite
      const created = await api.createApp(payload);

      // 2. Generate marketing copy (landing, 3 ads, posts) and persona resonance
      await Promise.allSettled([
        api.generateMarketing(created.id),
        api.runPersonaResonance(created.id),
      ]);

      // 3. Set active app and navigate to studio
      addNewApp(created);
      navigate('/studio');
    } catch (err) {
      console.warn('Error in backend generation, creating local app fallback', err);
      const fallbackApp: AppProduct = {
        ...payload,
        id: `app-${Date.now()}`,
        owner_id: 'user-builder-1',
        created_at: new Date().toISOString(),
      } as AppProduct;
      addNewApp(fallbackApp);
      navigate('/studio');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1C1A18] flex flex-col justify-between p-6 relative overflow-hidden">
      {/* Background ambient spotlight */}
      <div className="absolute w-[600px] h-[600px] rounded-full bg-[#C59341]/10 blur-[140px] top-10 left-1/2 -translate-x-1/2 pointer-events-none" />

      {/* Header bar */}
      <header className="relative z-10 flex items-center justify-between max-w-4xl w-full mx-auto py-4">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-lg bg-white border border-[#E8DFC8] flex items-center justify-center shadow-sm">
            <Cpu className="w-4 h-4 text-[#C59341]" />
          </div>
          <span className="font-display font-bold text-[#1C1A18] tracking-tight">Traction<span className="text-[#C59341]">Lab</span></span>
        </Link>

        {/* Progress indicator */}
        <div className="flex items-center gap-2">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`w-8 h-1.5 rounded-full transition-all ${
                s === step
                  ? 'bg-[#C59341]'
                  : s < step
                  ? 'bg-[#1C1A18]'
                  : 'bg-[#E8DFC8]'
              }`}
            />
          ))}
        </div>
      </header>

      {/* Main Content Card Container */}
      <main className="relative z-10 max-w-2xl w-full mx-auto my-auto py-8">
        {/* ================= STEP 1: PRODUCT SUBMISSION ================= */}
        {step === 1 && (
          <div className="p-8 md:p-12 rounded-[28px] border border-[#E8DFC8] bg-white shadow-gallery-elevated">
            <div className="text-center mb-8">
              <span className="text-xs font-mono text-[#8F6522] uppercase tracking-wider font-semibold">Step 01 / 03</span>
              <h1 className="font-serif italic text-3xl sm:text-4xl text-[#1C1A18] tracking-tight mt-2">
                Let's understand your product.
              </h1>
              <p className="text-[#5C554B] text-sm mt-2 max-w-md mx-auto font-light leading-relaxed">
                Paste your existing website URL or provide a raw product pitch. Our intake engine extracts your target audience and core value propositions.
              </p>
            </div>

            {error && (
              <div className="mb-6 p-4 rounded-xl bg-[#FAF5ED] border border-[#C59341]/40 text-[#8F6522] text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-[#C59341]" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleProceedToAnalysis} className="space-y-6">
              <div>
                <label className="block text-xs font-mono text-[#7D756C] mb-2 flex items-center gap-1.5 font-semibold">
                  <Globe className="w-3.5 h-3.5 text-[#C59341]" />
                  <span>WEBSITE URL (OPTIONAL IF DESCRIBING BELOW)</span>
                </label>
                <input
                  type="text"
                  placeholder="https://yourproduct.com"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className="gallery-input w-full p-3 rounded-xl text-sm"
                />
              </div>

              <div className="relative flex items-center justify-center">
                <div className="border-t border-[#E8DFC8] w-full" />
                <span className="bg-white px-3 text-xs font-mono text-[#7D756C] uppercase shrink-0">
                  OR PRODUCT PITCH
                </span>
                <div className="border-t border-[#E8DFC8] w-full" />
              </div>

              <div>
                <label className="block text-xs font-mono text-[#7D756C] mb-2 flex items-center gap-1.5 font-semibold">
                  <FileText className="w-3.5 h-3.5 text-[#C59341]" />
                  <span>PRODUCT SUMMARY / ELEVATOR PITCH</span>
                </label>
                <textarea
                  rows={4}
                  placeholder="e.g. A lightweight terminal daemon for remote developers that monitors flow state and gives gentle recovery nudges..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="gallery-input w-full p-3.5 rounded-xl text-sm resize-none"
                />
              </div>

              <button
                type="submit"
                className="btn-gold w-full py-3.5 rounded-full text-xs font-semibold flex items-center justify-center gap-2 shadow-gallery-sm"
              >
                <span>Continue to AI Analysis</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

        {/* ================= STEP 2: ANIMATED AI ANALYSIS ================= */}
        {step === 2 && (
          <div className="p-12 rounded-[28px] border border-[#E8DFC8] bg-white shadow-gallery-elevated flex flex-col items-center justify-center text-center">
            {/* Luminous Warm Gyro Ring & Core */}
            <div className="relative w-44 h-44 flex items-center justify-center mb-8">
              <div className="absolute inset-0 rounded-full border-2 border-[#C59341]/35 animate-spin-slow" />
              <div className="absolute inset-3 rounded-full border border-dashed border-[#E8DFC8] animate-reverse-spin" />
              <div className="w-24 h-24 rounded-full bg-[#FAF5ED] border border-[#C59341]/40 shadow-gallery-sm flex items-center justify-center animate-pulse">
                <Sparkles className="w-8 h-8 text-[#C59341]" />
              </div>
            </div>

            <span className="text-xs font-mono text-[#8F6522] uppercase tracking-wider mb-2 font-semibold">Step 02 / 03</span>
            <h2 className="font-serif italic text-2xl sm:text-3xl font-normal text-[#1C1A18] tracking-tight mb-4">
              {stages[analysisStage]}
            </h2>

            {/* Stages checklist */}
            <div className="w-full max-w-sm space-y-2.5 text-left mt-4">
              {stages.map((stageText, idx) => (
                <div
                  key={idx}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-mono transition-all ${
                    idx < analysisStage
                      ? 'text-[#1C1A18] bg-[#FAF7F2] border border-[#E8DFC8]'
                      : idx === analysisStage
                      ? 'text-[#8F6522] bg-[#FAF5ED] border border-[#C59341]/40 font-semibold'
                      : 'text-[#7D756C]/40 opacity-40'
                  }`}
                >
                  <CheckCircle2
                    className={`w-3.5 h-3.5 ${
                      idx <= analysisStage ? 'text-[#C59341]' : 'text-[#7D756C]/40'
                    }`}
                  />
                  <span>{stageText}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= STEP 3: EDITABLE PRODUCT PROFILE ================= */}
        {step === 3 && (
          <div className="p-8 md:p-12 rounded-[28px] border border-[#E8DFC8] bg-white shadow-gallery-elevated">
            <div className="flex items-center justify-between mb-6">
              <div>
                <span className="text-xs font-mono text-[#8F6522] uppercase tracking-wider font-semibold">Step 03 / 03</span>
                <h1 className="font-serif italic text-2xl sm:text-3xl font-normal text-[#1C1A18] tracking-tight mt-1">
                  Verified Product Profile
                </h1>
                <p className="text-[#5C554B] text-xs mt-1 font-light">
                  Review and customize your extracted profile before launching marketing tests.
                </p>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-mono bg-[#FAF5ED] text-[#8F6522] border border-[#C59341]/35 font-semibold">
                Ready for Testing
              </span>
            </div>

            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-[#7D756C] mb-1 font-semibold">APPLICATION NAME</label>
                  <input
                    type="text"
                    value={extractedData.name}
                    onChange={(e) => setExtractedData({ ...extractedData, name: e.target.value })}
                    className="gallery-input w-full p-2.5 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-[#7D756C] mb-1 font-semibold">PRODUCT CATEGORY</label>
                  <input
                    type="text"
                    value={extractedData.category}
                    onChange={(e) => setExtractedData({ ...extractedData, category: e.target.value })}
                    className="gallery-input w-full p-2.5 rounded-xl text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-[#7D756C] mb-1 font-semibold">PRODUCT SUMMARY</label>
                <textarea
                  rows={2}
                  value={extractedData.summary}
                  onChange={(e) => setExtractedData({ ...extractedData, summary: e.target.value })}
                  className="gallery-input w-full p-2.5 rounded-xl text-sm resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-[#7D756C] mb-1 font-semibold">TARGET AUDIENCE</label>
                <input
                  type="text"
                  value={extractedData.target_user}
                  onChange={(e) => setExtractedData({ ...extractedData, target_user: e.target.value })}
                  className="gallery-input w-full p-2.5 rounded-xl text-sm"
                />
              </div>

              {/* Core Features List */}
              <div>
                <label className="block text-xs font-mono text-[#7D756C] mb-1 font-semibold">CORE FEATURES</label>
                <div className="space-y-2 mb-2">
                  {extractedData.features?.map((feat, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-[#FAF7F2] border border-[#E8DFC8] text-xs text-[#1C1A18]"
                    >
                      <span>• {feat}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveFeature(idx)}
                        className="text-[#7D756C] hover:text-red-500 p-1 transition-colors"
                        title="Remove feature"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Add another core feature..."
                    value={newFeatureText}
                    onChange={(e) => setNewFeatureText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddFeature();
                      }
                    }}
                    className="gallery-input flex-1 px-3 py-2 rounded-xl text-xs"
                  />
                  <button
                    type="button"
                    onClick={handleAddFeature}
                    className="px-4 py-2 rounded-xl btn-gallery-secondary text-xs font-medium flex items-center gap-1 shadow-sm"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Add</span>
                  </button>
                </div>
              </div>

              {/* Price & Reachable Audience Assumptions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-mono text-[#7D756C] mb-1 flex items-center gap-1 font-semibold">
                    <DollarSign className="w-3.5 h-3.5 text-[#C59341]" />
                    <span>PROPOSED MONTHLY PRICE (INR)</span>
                  </label>
                  <input
                    type="number"
                    value={extractedData.price}
                    onChange={(e) => setExtractedData({ ...extractedData, price: Number(e.target.value) })}
                    className="gallery-input w-full p-2.5 rounded-xl text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-[#7D756C] mb-1 flex items-center gap-1 font-semibold">
                    <Users className="w-3.5 h-3.5 text-[#C59341]" />
                    <span>REACHABLE AUDIENCE SIZE</span>
                  </label>
                  <input
                    type="number"
                    value={extractedData.reachable_audience}
                    onChange={(e) =>
                      setExtractedData({ ...extractedData, reachable_audience: Number(e.target.value) })
                    }
                    className="gallery-input w-full p-2.5 rounded-xl text-sm font-mono"
                  />
                </div>
              </div>

              <div className="pt-4">
                <button
                  type="button"
                  onClick={handleGenerateDemandTest}
                  disabled={isGenerating}
                  className="btn-gold w-full py-3.5 rounded-full text-xs font-semibold flex items-center justify-center gap-2 shadow-gallery-sm"
                >
                  {isGenerating ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Generating AI Ads, Landing Page & Persona Tests...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Generate Demand Test & Marketing Assets</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="relative z-10 text-center py-4 text-xs font-mono text-[#7D756C]">
        TractionLab • Autonomous Intake Protocol • Pre-Revenue Evidence Engine
      </footer>
    </div>
  );
};
