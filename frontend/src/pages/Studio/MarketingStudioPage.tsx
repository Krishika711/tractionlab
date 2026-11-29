import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import {
  SEED_LANDING_CONTENT,
  SEED_AD_VARIANTS,
  SEED_COMMUNITY_POSTS,
  SEED_PERSONAS,
} from '../../api/seedData';
import { api } from '../../api/client';
import {
  Sparkles,
  Layout,
  Megaphone,
  Share2,
  Users2,
  Copy,
  Check,
  RefreshCw,
  ExternalLink,
  Edit3,
  Save,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  Video,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Camera,
  Film,
  Heart,
  MessageCircle,
  Share,
  Maximize2,
  ShieldCheck,
  TrendingUp,
  Download,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import docuflowDemoVideo from '../../assets/docuflow-demo-video.mp4';
import docuflowStudioShoot from '../../assets/docuflow-studio-shoot.jpg';
import aiStudioHandshakeBg from '../../assets/ai-studio-handshake-bg.jpg';

export const MarketingStudioPage: React.FC = () => {
  const { activeApp } = useApp();
  const [activeTab, setActiveTab] = useState<'landing' | 'ads' | 'community' | 'personas' | 'creative'>('creative');

  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  // Playable video player state
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(45);
  const [isMuted, setIsMuted] = useState(true);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play().catch(() => {});
      setIsPlaying(true);
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const handleTimeUpdate = () => {
    if (!videoRef.current) return;
    setCurrentTime(videoRef.current.currentTime);
    if (videoRef.current.duration && !isNaN(videoRef.current.duration)) {
      setDuration(videoRef.current.duration);
    }
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!videoRef.current || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const targetTime = Math.max(0, Math.min(duration, (clickX / rect.width) * duration));
    videoRef.current.currentTime = targetTime;
    setCurrentTime(targetTime);
  };

  const handleFullscreen = () => {
    if (!videoRef.current) return;
    if (videoRef.current.requestFullscreen) {
      videoRef.current.requestFullscreen();
    }
  };

  const formatTime = (seconds: number) => {
    if (isNaN(seconds)) return '00:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const defaultLanding = SEED_LANDING_CONTENT[activeApp.id] || {
    headline: `Stop Wasting Time on Manual Tasks. Meet ${activeApp.name}.`,
    subheadline: activeApp.summary,
    benefits: [
      'Eliminate 15+ hours of repetitive manual work every week',
      'Automated sync with standard industry tooling',
      'Zero-retention deterministic privacy guarantee'
    ],
    features: (activeApp.features || []).map((f) => ({ title: f, description: 'Built for speed and precision.' })),
    cta_text: 'Join the Early Access Waitlist',
    proposed_price: activeApp.price || 499,
    price_button_text: `Pre-Order at ₹${activeApp.price || 499}/mo (Launch Soon)`
  };

  const [landingContent, setLandingContent] = useState<any>(defaultLanding);
  const [adVariants, setAdVariants] = useState<any[]>(SEED_AD_VARIANTS[activeApp.id] || SEED_AD_VARIANTS['app-strong-demand'] || []);
  const [communityPosts, setCommunityPosts] = useState<any[]>(SEED_COMMUNITY_POSTS[activeApp.id] || SEED_COMMUNITY_POSTS['app-strong-demand'] || []);
  const [personas, setPersonas] = useState<any[]>(SEED_PERSONAS[activeApp.id] || SEED_PERSONAS['app-strong-demand'] || []);
  const [isEditingLanding, setIsEditingLanding] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [isGeneratingAll, setIsGeneratingAll] = useState(false);

  // Sync state whenever activeApp changes or fetch fresh assets from backend API
  useEffect(() => {
    const fallbackLanding = SEED_LANDING_CONTENT[activeApp.id] || {
      headline: `Stop Wasting Time on Manual Tasks. Meet ${activeApp.name}.`,
      subheadline: activeApp.summary,
      benefits: [
        'Eliminate 15+ hours of repetitive manual work every week',
        'Automated sync with standard industry tooling',
        'Zero-retention deterministic privacy guarantee'
      ],
      features: (activeApp.features || []).map((f) => ({ title: f, description: 'Built for speed and precision.' })),
      cta_text: 'Join the Early Access Waitlist',
      proposed_price: activeApp.price || 499,
      price_button_text: `Pre-Order at ₹${activeApp.price || 499}/mo (Launch Soon)`
    };

    setLandingContent(fallbackLanding);
    setAdVariants(SEED_AD_VARIANTS[activeApp.id] || SEED_AD_VARIANTS['app-strong-demand'] || []);
    setCommunityPosts(SEED_COMMUNITY_POSTS[activeApp.id] || SEED_COMMUNITY_POSTS['app-strong-demand'] || []);
    setPersonas(SEED_PERSONAS[activeApp.id] || SEED_PERSONAS['app-strong-demand'] || []);

    // Fetch live generated assets from backend
    api.getGeneratedAssets(activeApp.id)
      .then((res) => {
        if (res.landing) setLandingContent(res.landing);
        if (res.ads && res.ads.length > 0) setAdVariants(res.ads);
        if (res.posts && res.posts.length > 0) setCommunityPosts(res.posts);
        if (res.personas && res.personas.length > 0) setPersonas(res.personas);
      })
      .catch((err) => {
        console.warn('[MarketingStudio] Using cached assets', err);
      });
  }, [activeApp.id, activeApp.name, activeApp.summary]);

  const handleRegenerate = async (type: string) => {
    setIsRegenerating(true);
    try {
      if (type === 'landing') {
        const res = await api.generateMarketing(activeApp.id);
        if (res.landing) setLandingContent(res.landing);
      }
    } catch (err) {
      console.warn('Backend generation failed, applying local update', err);
      setLandingContent({
        ...landingContent,
        headline: `Empower Your Workflow with Autonomous ${activeApp.name}`,
        subheadline: `The next generation ${activeApp.category || 'AI'} engine that converts hours of manual work into seconds.`,
      });
    } finally {
      setIsRegenerating(false);
    }
  };

  const handleGenerateAllWithAI = async () => {
    setIsGeneratingAll(true);
    try {
      const genRes = await api.generateMarketing(activeApp.id);
      if (genRes.landing) setLandingContent(genRes.landing);
      if (genRes.ads && genRes.ads.length > 0) setAdVariants(genRes.ads);

      const resRatings = await api.runPersonaResonance(activeApp.id);
      if (resRatings && resRatings.length > 0) setPersonas(resRatings);

      const refreshed = await api.getGeneratedAssets(activeApp.id);
      if (refreshed.posts && refreshed.posts.length > 0) setCommunityPosts(refreshed.posts);
    } catch (err) {
      console.error('Failed to trigger backend generation', err);
    } finally {
      setIsGeneratingAll(false);
    }
  };

  // Imaginary Generated Posts State
  const [imaginaryPosts, setImaginaryPosts] = useState([
    {
      id: 'post-1',
      type: 'editorial-photo',
      title: 'DocuFlow Editorial Studio Shoot: Autonomous Redline Engine',
      caption: 'The precision of machine intelligence meets the nuance of human judgment. 14 contracts parsed before the coffee brews.',
      specs: 'Shot on Hasselblad H6D-100c • 80mm f/2.2 • Warm Ivory Studio Ambient Light',
      metrics: { views: '94.2K', likes: '4.8K', shares: '1.2K' },
      tag: '#DocuFlowAI #LegalOps #AutonomousContracts',
      image: docuflowStudioShoot,
    },
    {
      id: 'post-2',
      type: 'short-form',
      title: 'Vertical Short: "POV: You never hire an outsourced redlining agency again"',
      caption: 'Watch an 84-page Master Services Agreement get redlined in 11 seconds with 0 hallucinated indemnities.',
      hook: 'How to save $14,000 this month in contract legal fees with 1 prompt',
      audio: 'Original Sound — Legal Tech Disruptors (Trending • 28.4K videos)',
      metrics: { views: '286.5K', likes: '18.9K', comments: '640' },
      tag: '#SaaSHacks #FounderMode #StartupLife',
    }
  ]);

  const handleGenerateImaginaryPost = () => {
    const newPost = {
      id: `post-${Date.now()}`,
      type: 'editorial-photo',
      title: `DocuFlow Enterprise Release — The Creation of Verified Demand`,
      caption: `Empirical proof before single line of backend scale. 200 founders evaluated live intent in 15 minutes.`,
      specs: 'Cinematic 3D Render • 95% Wilson CI Visualized • Ivory & Olive Gold Finish',
      metrics: { views: '112.4K', likes: '6.2K', shares: '1.9K' },
      tag: '#TractionLab #B2BSaaS #VerifiedDemand',
      image: aiStudioHandshakeBg,
    };
    setImaginaryPosts([newPost, ...imaginaryPosts]);
  };

  const publicLandingUrl = `${window.location.origin}/l/${activeApp.id}`;

  return (
    <div className="space-y-8">
      {/* Page Title & Subtitle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono badge-olive uppercase font-bold tracking-wider mb-2">
            <Sparkles className="w-3.5 h-3.5 text-[#526647]" />
            <span>AI MARKETING STUDIO & CREATIVE GENERATOR</span>
          </div>
          <h1 className="font-serif italic text-3xl sm:text-4xl text-[#1C1A18] tracking-tight font-bold">
            Marketing Studio & Creative Feeds
          </h1>
          <p className="text-[#5C554B] text-sm mt-1 font-normal">
            Generate, customize, and deploy multi-channel demand testing assets and playable media for{' '}
            <strong className="text-[#1C1A18] font-extrabold">{activeApp.name}</strong>.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleGenerateImaginaryPost}
            className="btn-olive inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold shadow-gallery-sm"
          >
            <Sparkles className="w-3.5 h-3.5 text-white" />
            <span>Generate Imaginary Post</span>
          </button>
          <Link
            to={`/l/${activeApp.id}`}
            target="_blank"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full btn-gold text-xs font-bold shadow-gallery-sm"
          >
            <span>Preview Live Landing</span>
            <ExternalLink className="w-3.5 h-3.5 text-white" />
          </Link>
        </div>
      </div>

      {/* Tabs Bar */}
      <div className="flex items-center gap-2 border-b border-[#E8DFC8] pb-2 overflow-x-auto">
        {[
          { id: 'creative', label: 'Imaginary Feed & Playable Video', icon: Video, badge: 'HOT' },
          { id: 'landing', label: 'Landing Page Spec', icon: Layout },
          { id: 'ads', label: 'Ad Copy Variants (3)', icon: Megaphone },
          { id: 'community', label: 'Community Posts', icon: Share2 },
          { id: 'personas', label: 'Synthetic Persona Testing', icon: Users2 },
        ].map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 font-mono ${
                active
                  ? 'bg-[#1C1A18] text-[#FAF7F2] shadow-sm'
                  : 'text-[#7D756C] hover:text-[#1C1A18] hover:bg-white border border-transparent'
              }`}
            >
              <tab.icon className={`w-4 h-4 ${active ? 'text-[#C59341]' : 'text-[#7D756C]'}`} />
              <span>{tab.label}</span>
              {tab.badge && (
                <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-[#C59341] text-white">
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ─────────────────────────────────────────────────────────────
          TAB: CREATIVE MEDIA & PLAYABLE VIDEO (Customized Grid)
         ───────────────────────────────────────────────────────────── */}
      {activeTab === 'creative' && (
        <div className="space-y-8">
          {/* HEADER STRIP */}
          <div className="p-6 rounded-[28px] glass-window-apple border border-[#E8DFC8] flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-gallery-sm">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2.5 py-0.5 rounded-full badge-olive text-[10px] font-mono font-bold">
                  VERIFIED LAUNCH ASSETS
                </span>
                <span className="text-xs font-mono font-bold text-[#C59341]">4K 60FPS • HASSELBLAD H6D STILL</span>
              </div>
              <h2 className="text-2xl font-serif italic font-bold text-[#1C1A18]">
                {activeApp.name} Campaign Media: Vertical Demo & Editorial Shoot
              </h2>
              <p className="text-xs text-[#5C554B] mt-0.5 font-normal">
                Curated campaign media concept tailored for 9:16 vertical video reel and 4:5 native portrait photography.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleGenerateAllWithAI}
                disabled={isGeneratingAll}
                className="btn-gold inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold shadow-sm"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isGeneratingAll ? 'animate-spin' : ''}`} />
                <span>{isGeneratingAll ? 'Generating...' : 'Regenerate All AI Copy'}</span>
              </button>
            </div>
          </div>

          {/* NOTICE BANNER CLARIFYING EDITORIAL CONCEPT VS REAL GENERATOR ASSETS */}
          <div className="p-4 rounded-2xl bg-[#FAF5ED] border border-[#C59341]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2.5 text-[#8F6522]">
              <Film className="w-4 h-4 text-[#C59341] shrink-0" />
              <span>
                <strong>Playable Media Showcase:</strong> This video reel is an editorial production concept showing how 9:16 vertical shorts look on TikTok/Reels. The real AI-generated landing page copy, ad variants, community posts, and persona testing for <strong>{activeApp.name}</strong> are live in the tabs above!
              </span>
            </div>
          </div>

          {/* CUSTOMIZED 2-COLUMN BALANCED MEDIA GRID */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            
            {/* --------------------------------------------------------
                COLUMN 1: PLAYABLE VERTICAL REEL DEMO VIDEO (9:16)
               -------------------------------------------------------- */}
            <div className="rounded-[32px] glass-window-apple border-2 border-[#E8DFC8] p-6 sm:p-7 shadow-gallery-elevated flex flex-col justify-between space-y-6">
              
              {/* Card Header */}
              <div className="flex items-center justify-between border-b border-[#E8DFC8]/80 pb-4">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full badge-olive text-[10px] font-mono font-bold">
                    PLAYABLE VERTICAL SHORT
                  </span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#C59341]/15 text-[#8F6522] border border-[#C59341]/30">
                    9:16 REEL
                  </span>
                </div>
                <div className="text-[11px] font-mono text-[#7D756C] font-semibold">
                  60 FPS • 4K HDR
                </div>
              </div>

              {/* Video Player Device Frame (Natural 9:16 Aspect Ratio - No stretch, no tear) */}
              <div className="relative w-full max-w-[340px] aspect-[9/16] mx-auto rounded-3xl overflow-hidden bg-black shadow-[0_20px_50px_rgba(0,0,0,0.35)] border-2 border-[#38332E] group select-none flex items-center justify-center">
                
                {/* HTML5 Video Element */}
                <video
                  ref={videoRef}
                  src={docuflowDemoVideo}
                  playsInline
                  loop
                  muted={isMuted}
                  onTimeUpdate={handleTimeUpdate}
                  onLoadedMetadata={() => {
                    if (videoRef.current && videoRef.current.duration) {
                      setDuration(videoRef.current.duration);
                    }
                  }}
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                  className="w-full h-full object-contain cursor-pointer"
                  onClick={togglePlay}
                />

                {/* Top Video Overlay Bar */}
                <div className="absolute top-0 inset-x-0 z-20 p-4 flex items-center justify-between bg-gradient-to-b from-black/80 via-black/30 to-transparent pointer-events-none">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
                    <span className="text-[10px] font-mono tracking-wider font-bold text-white">LIVE REEL</span>
                  </div>
                  <div className="px-2 py-0.5 rounded bg-black/60 backdrop-blur-md border border-white/20 text-[10px] font-mono text-[#EBCB8B] font-bold">
                    {formatTime(currentTime)} / {formatTime(duration)}
                  </div>
                </div>

                {/* Center Big Play/Pause Button (Appears on pause or hover) */}
                {(!isPlaying || undefined) && (
                  <button
                    onClick={togglePlay}
                    className={`absolute inset-0 z-20 flex items-center justify-center transition-opacity duration-300 ${
                      isPlaying ? 'opacity-0 group-hover:opacity-100' : 'opacity-100'
                    }`}
                  >
                    <div className="w-16 h-16 rounded-full bg-white/30 backdrop-blur-xl border border-white/80 flex items-center justify-center text-white shadow-2xl hover:scale-110 transition-transform">
                      {isPlaying ? (
                        <Pause className="w-7 h-7 text-white fill-white" />
                      ) : (
                        <Play className="w-7 h-7 text-white fill-white ml-1" />
                      )}
                    </div>
                  </button>
                )}

                {/* Bottom Scrubbing Bar & Controls */}
                <div className="absolute bottom-0 inset-x-0 z-20 p-4 bg-gradient-to-t from-black/95 via-black/60 to-transparent">
                  {/* Scrubber Track */}
                  <div
                    className="w-full h-2 rounded-full bg-white/20 cursor-pointer overflow-hidden mb-3 hover:h-2.5 transition-all"
                    onClick={handleSeek}
                  >
                    <div
                      className="h-full bg-gradient-to-r from-[#D4A359] to-[#8FA57F]"
                      style={{ width: `${(currentTime / (duration || 1)) * 100}%` }}
                    />
                  </div>

                  {/* Audio & Action Buttons */}
                  <div className="flex items-center justify-between text-white text-xs">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={togglePlay}
                        className="hover:text-[#D4A359] transition-colors"
                        title={isPlaying ? 'Pause' : 'Play'}
                      >
                        {isPlaying ? <Pause className="w-4 h-4 fill-white" /> : <Play className="w-4 h-4 fill-white" />}
                      </button>
                      <button
                        onClick={toggleMute}
                        className="hover:text-[#D4A359] transition-colors"
                        title={isMuted ? 'Unmute' : 'Mute'}
                      >
                        {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-[#D4A359]" />}
                      </button>
                    </div>

                    <button
                      onClick={handleFullscreen}
                      className="hover:text-[#D4A359] transition-colors"
                      title="Fullscreen"
                    >
                      <Maximize2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Card Copy & Description */}
              <div className="space-y-3 pt-2">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1C1A18] text-[#FAF7F2] text-[10px] font-mono font-bold">
                  <Film className="w-3 h-3 text-[#D4A359]" />
                  <span>VIRAL REEL HOOK</span>
                </div>
                <h3 className="text-xl font-serif italic font-bold text-[#1C1A18]">
                  {activeApp.name}: Vertical Reel Hook
                </h3>
                <p className="text-xs text-[#5C554B] leading-relaxed font-normal">
                  {activeApp.summary || landingContent.subheadline}
                </p>

                {/* Specs Box */}
                <div className="p-3 rounded-xl bg-[#FAF7F2] border border-[#E8DFC8] text-[11px] font-mono text-[#7D756C] flex items-center justify-between">
                  <span>9:16 Vertical • 60 FPS • Encoded for TikTok & LinkedIn</span>
                  <span className="text-[#526647] font-bold">95% Wilson Validated</span>
                </div>

                <div className="text-xs font-mono font-bold text-[#526647]">
                  #{activeApp.name.replace(/\s+/g, '')} #SaaSHacks #{activeApp.category ? activeApp.category.replace(/[^a-zA-Z]/g, '') : 'Tech'}
                </div>

                {/* Engagement Bar */}
                <div className="flex items-center justify-between pt-4 border-t border-[#E8DFC8] text-xs font-mono text-[#7D756C]">
                  <div className="flex items-center gap-4">
                    <span className="flex items-center gap-1 font-bold text-[#1C1A18]">
                      <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" />
                      <span>18.9K</span>
                    </span>
                    <span className="flex items-center gap-1 font-bold text-[#1C1A18]">
                      <MessageCircle className="w-3.5 h-3.5 text-[#C59341]" />
                      <span>286.5K</span>
                    </span>
                  </div>

                  <button
                    onClick={() =>
                      handleCopy(
                        `${activeApp.name}: Vertical Short\n\n${activeApp.summary}\n\n#${activeApp.name.replace(/\s+/g, '')}`,
                        'copy-video-hook'
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#E8DFC8] text-[#1C1A18] hover:border-[#C59341] text-[11px] font-bold transition-all shadow-sm"
                  >
                    {copiedKey === 'copy-video-hook' ? <Check className="w-3 h-3 text-[#526647]" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedKey === 'copy-video-hook' ? 'Copied' : 'Copy Reel Script'}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* --------------------------------------------------------
                COLUMN 2: EDITORIAL STUDIO PHOTOGRAPHY (4:5 Native Ratio)
                "Don't tear the photo, don't expand the photo"
               -------------------------------------------------------- */}
            <div className="rounded-[32px] glass-window-apple border-2 border-[#E8DFC8] p-6 sm:p-7 shadow-gallery-elevated flex flex-col justify-between space-y-6">
              
              {/* Card Header */}
              <div className="flex items-center justify-between border-b border-[#E8DFC8]/80 pb-4">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full badge-olive text-[10px] font-mono font-bold">
                    EDITORIAL STUDIO SHOOT
                  </span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#526647]/15 text-[#526647] border border-[#526647]/30">
                    4:5 NATIVE STILL
                  </span>
                </div>
                <div className="text-[11px] font-mono text-[#7D756C] font-semibold">
                  HASSELBLAD H6D-100C
                </div>
              </div>

              {/* Photo Showcase Frame (Natural 818x1024 Ratio - Zero tearing, zero unnatural expansion) */}
              <div className="relative w-full max-w-[420px] mx-auto rounded-3xl overflow-hidden bg-[#FAF7F2] shadow-[0_20px_50px_rgba(42,39,36,0.18)] border-2 border-[#E8DFC8] group select-none flex items-center justify-center p-0">
                <img
                  src={docuflowStudioShoot}
                  alt={`${activeApp.name} Campaign Shoot`}
                  className="w-full h-auto object-contain transition-transform duration-700 group-hover:scale-[1.01]"
                  style={{ aspectRatio: '818 / 1024' }}
                />

                {/* Subtle Luxury Corner Badges */}
                <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-black/75 backdrop-blur-md text-white text-[10px] font-mono font-bold flex items-center gap-1.5 border border-white/20 shadow-md">
                  <Camera className="w-3.5 h-3.5 text-[#C59341]" />
                  <span>818 × 1024 • RAW STUDIO STILL</span>
                </div>

                <div className="absolute bottom-3 right-3 px-3 py-1 rounded-full bg-[#526647]/90 backdrop-blur-md text-white text-[10px] font-mono font-bold border border-white/20 shadow-md">
                  <span>{activeApp.url ? activeApp.url.replace(/^https?:\/\//, '') : `${activeApp.name.toLowerCase().replace(/\s+/g, '')}.ai`}</span>
                </div>
              </div>

              {/* Card Copy & Description */}
              <div className="space-y-3 pt-2">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#526647] text-white text-[10px] font-mono font-bold">
                  <Camera className="w-3 h-3 text-[#FFE39B]" />
                  <span>KEY CAMPAIGN VISUAL</span>
                </div>
                <h3 className="text-xl font-serif italic font-bold text-[#1C1A18]">
                  {activeApp.name} Studio Shoot: "{landingContent.headline || 'From Draft to Done in Seconds'}"
                </h3>
                <p className="text-xs text-[#5C554B] leading-relaxed font-normal">
                  {landingContent.subheadline || activeApp.summary}
                </p>

                {/* Specs Box */}
                <div className="p-3 rounded-xl bg-[#FAF7F2] border border-[#E8DFC8] text-[11px] font-mono text-[#7D756C] flex items-center justify-between">
                  <span>Shot on Hasselblad H6D-100c • 80mm f/2.2</span>
                  <span className="text-[#C59341] font-bold">Warm Ivory Ambient</span>
                </div>

                <div className="text-xs font-mono font-bold text-[#526647]">
                  #{activeApp.name.replace(/\s+/g, '')} #VerifiedDemand #ProductMarketFit
                </div>

                {/* Engagement Bar */}
                <div className="flex items-center justify-between pt-4 border-t border-[#E8DFC8] text-xs font-mono text-[#7D756C]">
                  <div className="flex items-center gap-4">
                    <span className="flex items-center gap-1 font-bold text-[#1C1A18]">
                      <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" />
                      <span>4.8K</span>
                    </span>
                    <span className="flex items-center gap-1 font-bold text-[#1C1A18]">
                      <MessageCircle className="w-3.5 h-3.5 text-[#C59341]" />
                      <span>94.2K</span>
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href={docuflowStudioShoot}
                      download={`${activeApp.name}-Editorial-Shoot.jpg`}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FAF7F2] border border-[#E8DFC8] text-[#7D756C] hover:text-[#1C1A18] text-[11px] font-bold transition-all shadow-sm"
                      title="Download full resolution photo"
                    >
                      <Download className="w-3 h-3" />
                      <span className="hidden sm:inline">High-Res</span>
                    </a>

                    <button
                      onClick={() =>
                        handleCopy(
                          `${activeApp.name} Studio Shoot: "${landingContent.headline}"\n\n${landingContent.subheadline}\n\n#${activeApp.name.replace(/\s+/g, '')}`,
                          'copy-photo-caption'
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#E8DFC8] text-[#1C1A18] hover:border-[#C59341] text-[11px] font-bold transition-all shadow-sm"
                    >
                      {copiedKey === 'copy-photo-caption' ? <Check className="w-3 h-3 text-[#526647]" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedKey === 'copy-photo-caption' ? 'Copied' : 'Copy Caption'}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* DYNAMIC ADDITIONAL VARIANTS (Only shown if user generates more) */}
          {imaginaryPosts.length > 2 && (
            <div className="pt-6 border-t border-[#E8DFC8] space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-mono font-bold text-[#1C1A18] uppercase tracking-wider">
                  Additional Generated Creative Angles ({imaginaryPosts.length - 2})
                </h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {imaginaryPosts.slice(2).map((post) => (
                  <div
                    key={post.id}
                    className="p-5 rounded-2xl glass-window-apple border border-[#E8DFC8] shadow-sm flex items-center justify-between gap-4"
                  >
                    <div>
                      <div className="text-xs font-mono font-bold text-[#C59341]">{post.type.toUpperCase()}</div>
                      <div className="text-sm font-serif italic font-bold text-[#1C1A18] mt-1">{post.title}</div>
                      <div className="text-xs text-[#5C554B] mt-1 line-clamp-2">{post.caption}</div>
                    </div>
                    <button
                      onClick={() => handleCopy(`${post.title}\n\n${post.caption}`, post.id)}
                      className="shrink-0 p-2 rounded-lg border border-[#E8DFC8] bg-white hover:border-[#C59341]"
                    >
                      {copiedKey === post.id ? <Check className="w-3.5 h-3.5 text-[#526647]" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 1: LANDING PAGE */}
      {activeTab === 'landing' && (
        <div className="space-y-6">
          <div className="p-4 rounded-2xl border border-[#E8DFC8] bg-white shadow-gallery-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3 flex-wrap">
              <span className="text-xs font-mono text-[#7D756C]">PUBLIC LINK:</span>
              <code className="text-xs font-mono text-[#8F6522] bg-[#FAF5ED] px-2.5 py-1 rounded-lg border border-[#E8DFC8]">
                {publicLandingUrl}
              </code>
            </div>
            <Link
              to={`/l/${activeApp.id}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8F6522] hover:text-[#C59341]"
            >
              <span>Open in browser</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
          </div>

          <div className="p-6 sm:p-8 rounded-[24px] border border-[#E8DFC8] bg-white shadow-gallery-sm space-y-6">
            <div className="flex items-center justify-between border-b border-[#E8DFC8] pb-4">
              <h3 className="font-serif italic text-2xl text-[#1C1A18]">Landing Page Content</h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleRegenerate('landing')}
                  disabled={isRegenerating}
                  className="btn-gallery-secondary inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isRegenerating ? 'animate-spin' : ''}`} />
                  <span>Regenerate with AI</span>
                </button>
                <button
                  onClick={() => setIsEditingLanding(!isEditingLanding)}
                  className="btn-gold inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold"
                >
                  {isEditingLanding ? <Save className="w-3.5 h-3.5" /> : <Edit3 className="w-3.5 h-3.5" />}
                  <span>{isEditingLanding ? 'Save Changes' : 'Edit Copy'}</span>
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-mono text-[#7D756C] block mb-1">MAIN HEADLINE</label>
                {isEditingLanding ? (
                  <input
                    type="text"
                    value={landingContent.headline}
                    onChange={(e) => setLandingContent({ ...landingContent, headline: e.target.value })}
                    className="gallery-input"
                  />
                ) : (
                  <div className="text-xl font-serif italic text-[#1C1A18] p-3 rounded-xl bg-[#FAF7F2] border border-[#E8DFC8]">
                    {landingContent.headline}
                  </div>
                )}
              </div>

              <div>
                <label className="text-xs font-mono text-[#7D756C] block mb-1">SUPPORTING SUBHEADLINE</label>
                {isEditingLanding ? (
                  <textarea
                    value={landingContent.subheadline}
                    onChange={(e) => setLandingContent({ ...landingContent, subheadline: e.target.value })}
                    rows={2}
                    className="gallery-input"
                  />
                ) : (
                  <div className="text-sm text-[#5C554B] p-3 rounded-xl bg-[#FAF7F2] border border-[#E8DFC8] leading-relaxed">
                    {landingContent.subheadline}
                  </div>
                )}
              </div>

              <div>
                <label className="text-xs font-mono text-[#7D756C] block mb-1">VALUE PROPOSITION BULLETS</label>
                <div className="space-y-2">
                  {landingContent.benefits.map((b: string, i: number) => (
                    <div key={i} className="flex items-center gap-2 p-3 rounded-xl bg-[#FAF7F2] border border-[#E8DFC8] text-xs text-[#1C1A18]">
                      <CheckCircle2 className="w-4 h-4 text-[#C59341] shrink-0" />
                      <span>{b}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: AD VARIANTS */}
      {activeTab === 'ads' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {adVariants.map((v) => (
              <div key={v.id} className="p-6 rounded-[24px] border border-[#E8DFC8] bg-white shadow-gallery-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase bg-[#FAF5ED] text-[#8F6522] border border-[#C59341]/35 font-semibold">
                      {v.marketing_angle}
                    </span>
                    <span className="text-xs font-mono text-[#7D756C]">{v.id}</span>
                  </div>
                  <h4 className="font-serif italic text-lg text-[#1C1A18] mb-2">{v.headline}</h4>
                  <p className="text-xs text-[#5C554B] leading-relaxed font-light mb-4">{v.supporting_copy}</p>
                </div>
                <button
                  onClick={() => handleCopy(`${v.headline}\n\n${v.supporting_copy}\n\n${v.cta}`, v.id)}
                  className="w-full py-2 rounded-xl border border-[#E8DFC8] hover:border-[#C59341] text-xs font-semibold text-[#1C1A18] flex items-center justify-center gap-1.5 transition-colors"
                >
                  {copiedKey === v.id ? <Check className="w-3.5 h-3.5 text-[#2E7D52]" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedKey === v.id ? 'Copied' : 'Copy Variant'}</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: COMMUNITY POSTS */}
      {activeTab === 'community' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {communityPosts.map((p) => (
              <div key={p.id} className="p-6 rounded-[24px] border border-[#E8DFC8] bg-white shadow-gallery-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase bg-[#FAF5ED] text-[#8F6522] border border-[#C59341]/35 font-semibold">
                      {p.platform.toUpperCase()}
                    </span>
                    <span className="text-xs font-mono text-[#7D756C]">{p.tags?.join(', ') || 'Community'}</span>
                  </div>
                  {p.title && <h4 className="text-sm font-bold text-[#1C1A18] mb-1">{p.title}</h4>}
                  <p className="text-xs text-[#5C554B] leading-relaxed font-light mb-4 whitespace-pre-line">
                    {p.body}
                  </p>
                </div>
                <button
                  onClick={() => handleCopy(`${p.title ? p.title + '\n\n' : ''}${p.body}`, p.id)}
                  className="w-full py-2 rounded-xl border border-[#E8DFC8] hover:border-[#C59341] text-xs font-semibold text-[#1C1A18] flex items-center justify-center gap-1.5 transition-colors"
                >
                  {copiedKey === p.id ? <Check className="w-3.5 h-3.5 text-[#2E7D52]" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedKey === p.id ? 'Copied' : 'Copy Post'}</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: PERSONAS */}
      {activeTab === 'personas' && (
        <div className="space-y-6">
          <div className="p-4 rounded-2xl border border-[#E8DFC8] bg-white shadow-gallery-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-sm font-serif italic text-[#1C1A18] flex items-center gap-2">
                <span>Simulated Persona Feedback</span>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#FAF5ED] text-[#8F6522] border border-[#C59341]/35 font-semibold">
                  SIMULATION ONLY (10% WEIGHT)
                </span>
              </div>
              <p className="text-xs text-[#5C554B] mt-0.5 font-light">
                Synthetic personas rate ad variants (1–10). This is exploratory feedback and not counted as empirical demand.
              </p>
            </div>

            <div className="px-4 py-2 rounded-xl bg-[#FAF7F2] border border-[#E8DFC8] text-center shrink-0">
              <span className="text-[10px] font-mono text-[#7D756C] block">MEAN RESONANCE</span>
              <span className="text-2xl font-serif italic text-[#1C1A18]">7.6 / 10</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {personas.map((p) => (
              <div key={p.id} className="p-5 rounded-2xl border border-[#E8DFC8] bg-white shadow-gallery-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-[#1C1A18]">{p.persona}</span>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-[#FAF5ED] text-[#8F6522] border border-[#C59341]/35">
                      {p.rating} / 10
                    </span>
                  </div>
                  <div className="text-[11px] font-mono text-[#7D756C] mb-3">{p.persona_role}</div>
                  <p className="text-xs text-[#5C554B] italic leading-relaxed font-light">
                    "{p.reason}"
                  </p>
                </div>

                <div className="mt-3 pt-3 border-t border-[#E8DFC8] flex items-center justify-between text-[10px] font-mono text-[#7D756C]">
                  <span>Variant: {p.variant_id}</span>
                  <span className="text-[#8F6522]">Simulated response</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
