import { AppProduct, DemandScoreResult, BuyerNeed, AppMatch, LandingContent, AdVariantContent, CommunityPostContent, PersonaRating } from '../types';

export const SEED_APPS: AppProduct[] = [
  {
    id: 'app-strong-demand',
    owner_id: 'user-builder-1',
    name: 'DocuFlow AI',
    url: 'https://docuflow.ai',
    summary: 'Autonomous document extraction and invoice reconciliation API for SMB finance teams.',
    target_user: 'B2B finance managers, accounting firms, and freelance bookkeepers',
    features: [
      'Multi-format PDF & invoice OCR extraction',
      'Automated reconciliation with QuickBooks & Xero',
      'Natural language audit query engine',
      'Zero-retention private data compliance'
    ],
    price: 499, // INR per month
    reachable_audience: 5000,
    margin: 0.60,
    status: 'scored',
    category: 'Productivity & Finance',
    created_at: '2026-11-20T10:00:00Z'
  },
  {
    id: 'app-weak-demand',
    owner_id: 'user-builder-1',
    name: 'CryptoPrompt Genie',
    url: 'https://cryptoprompt.xyz',
    summary: 'AI-generated Telegram prompts for meme coin trend analysis and sentiment alerts.',
    target_user: 'Retail crypto traders and speculative Web3 degens',
    features: [
      'Automated sentiment crawler across Telegram & X',
      'Hourly trading prompt summaries',
      'Alert bot for high-frequency token mentions'
    ],
    price: 999, // INR per month
    reachable_audience: 3000,
    margin: 0.60,
    status: 'scored',
    category: 'Crypto & Web3',
    created_at: '2026-11-22T14:30:00Z'
  },
  {
    id: 'app-insufficient-data',
    owner_id: 'user-builder-1',
    name: 'DevPulse Monitor',
    url: 'https://devpulse.sh',
    summary: 'Lightweight background terminal daemon measuring developer flow state without webcam tracking.',
    target_user: 'Indie developers and remote software engineers',
    features: [
      'Terminal keystroke rhythm analytics (no content logging)',
      'Smart break nudge based on fatigue patterns',
      'Local-only SQLite telemetry'
    ],
    price: 299, // INR per month
    reachable_audience: 8000,
    margin: 0.60,
    status: 'testing',
    category: 'Developer Tools',
    created_at: '2026-11-27T08:15:00Z'
  }
];

export const SEED_SCORES: Record<string, DemandScoreResult> = {
  'app-strong-demand': {
    id: 'score-1',
    app_id: 'app-strong-demand',
    computed_at: '2026-11-25T16:00:00Z',
    score_low: 60,
    score_mid: 77,
    score_high: 77,
    confidence: 'Medium',
    inputs: {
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
      k_assumption: 0.25,
      margin_assumption: 0.60,
      discount_assumption: 0.50,
      multiple_low_mid: 2.62,
      multiple_high: 5.46
    },
    revenue_low: 6100,
    revenue_mid: 18700,
    revenue_high: 48300,
    value_low: 58000,
    value_mid: 294000,
    value_high: 950000,
    components: {
      real_intent: { score: 1.0, weight: 0.40, contribution: 40 },
      willingness_to_pay: { score: 1.0, weight: 0.30, contribution: 30 },
      market_pull: { score: 0.5, weight: 0.20, contribution: 10 },
      message_resonance: { score: 0.7, weight: 0.10, contribution: 7 },
      competition_factor: 0.4
    },
    recommendation: 'Push',
    recommendation_reason: '12% waitlist conversion and 25% price-click rate significantly exceed baseline targets. Market pull is healthy.'
  },
  'app-weak-demand': {
    id: 'score-2',
    app_id: 'app-weak-demand',
    computed_at: '2026-11-25T17:00:00Z',
    score_low: 18,
    score_mid: 28,
    score_high: 35,
    confidence: 'Low',
    inputs: {
      visitors: 140,
      signups: 3,
      price_clicks: 0,
      ad_impressions: 900,
      ad_clicks: 9,
      outreach_sent: 40,
      outreach_replies: 1,
      market_discussions: 2,
      persona_mean_rating: 3.2,
      competitor_count: 9,
      k_assumption: 0.25,
      margin_assumption: 0.60,
      discount_assumption: 0.50,
      multiple_low_mid: 2.62,
      multiple_high: 5.46
    },
    revenue_low: 0,
    revenue_mid: 0,
    revenue_high: 12000,
    value_low: 0,
    value_mid: 0,
    value_high: 94000,
    components: {
      real_intent: { score: 0.21, weight: 0.40, contribution: 8.4 },
      willingness_to_pay: { score: 0.0, weight: 0.30, contribution: 0 },
      market_pull: { score: 0.10, weight: 0.20, contribution: 2 },
      message_resonance: { score: 0.24, weight: 0.10, contribution: 2.4 },
      competition_factor: 0.9
    },
    recommendation: 'Pivot',
    recommendation_reason: 'Zero price clicks and only 2.1% waitlist conversion amidst high competition (9 direct rivals). Consider pivoting value prop or audience.'
  },
  'app-insufficient-data': {
    id: 'score-3',
    app_id: 'app-insufficient-data',
    computed_at: '2026-11-27T12:00:00Z',
    score_low: 0,
    score_mid: 0,
    score_high: 0,
    confidence: 'Low',
    inputs: {
      visitors: 14,
      signups: 2,
      price_clicks: 1,
      ad_impressions: 120,
      ad_clicks: 3,
      outreach_sent: 10,
      outreach_replies: 1,
      market_discussions: 3,
      persona_mean_rating: 6.8,
      competitor_count: 2,
      k_assumption: 0.25,
      margin_assumption: 0.60,
      discount_assumption: 0.50,
      multiple_low_mid: 2.62,
      multiple_high: 5.46
    },
    revenue_low: 0,
    revenue_mid: 0,
    revenue_high: 0,
    value_low: 0,
    value_mid: 0,
    value_high: 0,
    components: {
      real_intent: { score: 0, weight: 0.40, contribution: 0 },
      willingness_to_pay: { score: 0, weight: 0.30, contribution: 0 },
      market_pull: { score: 0, weight: 0.20, contribution: 0 },
      message_resonance: { score: 0, weight: 0.10, contribution: 0 },
      competition_factor: 0.2
    },
    recommendation: 'Consider listing for sale',
    recommendation_reason: 'Sample size (14 visitors) is below the minimum threshold of 30 visitors. A score cannot be reliably computed yet.',
    is_insufficient_data: true
  }
};

export const SEED_LANDING_CONTENT: Record<string, LandingContent> = {
  'app-strong-demand': {
    headline: 'Stop Chasing Unpaid Invoices. Automate Reconciliation in Seconds.',
    subheadline: 'DocuFlow AI connects with your accounting software to extract, match, and reconcile invoices autonomously with 99.8% precision.',
    benefits: [
      'Eliminate 15+ hours of weekly manual bookkeeping and receipt matching',
      'Direct two-way sync with QuickBooks, Xero, and local tax reporting APIs',
      'Private enterprise-grade encryption with zero model-training retention',
      'Real-time anomaly detection flagging duplicate and suspicious billing'
    ],
    features: [
      { title: 'Smart Extraction', description: 'Understands line items, tax IDs, handwritten notes, and foreign exchange receipts instantly.' },
      { title: 'One-Click Match', description: 'Flags discrepancies automatically and suggests ledger resolutions with audit-trail history.' },
      { title: 'Autonomous Flow', description: 'Schedules recurring reconciliations without human intervention.' }
    ],
    cta_text: 'Join the Early Access Waitlist',
    proposed_price: 499,
    price_button_text: 'Pre-Order at ₹499/mo (Product Launching Soon)'
  }
};

export const SEED_AD_VARIANTS: Record<string, AdVariantContent[]> = {
  'app-strong-demand': [
    {
      id: 'ad-variant-1',
      headline: 'Still matching invoices at 10 PM on a Friday?',
      supporting_copy: 'Let DocuFlow AI automate your QuickBooks & Xero reconciliation with zero manual entry. Join 200+ accountants on our early waitlist.',
      cta: 'Get Early Access',
      target_audience: 'Busy SMB accountants and freelance bookkeepers',
      marketing_angle: 'Pain relief & time liberation'
    },
    {
      id: 'ad-variant-2',
      headline: 'The AI Finance Analyst Your Firm Was Missing',
      supporting_copy: 'Extract invoice line items, calculate tax splits, and audit discrepancies autonomously for just ₹499/month.',
      cta: 'Lock In Early Pricing',
      target_audience: 'Bootstrapped founders & CFOs of tech agencies',
      marketing_angle: 'Cost efficiency & modern tooling'
    },
    {
      id: 'ad-variant-3',
      headline: 'Say Goodbye to Invoice Hallucinations',
      supporting_copy: 'Built specifically for financial accuracy: DocuFlow AI provides deterministic mathematical verification for every scanned receipt.',
      cta: 'Explore DocuFlow',
      target_audience: 'Risk-averse corporate controllers',
      marketing_angle: 'Trust, accuracy & enterprise security'
    }
  ]
};

export const SEED_COMMUNITY_POSTS: Record<string, CommunityPostContent[]> = {
  'app-strong-demand': [
    {
      id: 'post-reddit',
      platform: 'reddit',
      title: 'r/Bookkeeping — How we automated our month-end receipt reconciliation without enterprise software',
      body: `Hey r/Bookkeeping,\n\nLike many of you, our team was losing 15-20 hours every month manually cross-referencing supplier PDFs with bank feed exports. We tested several tools, but most required huge enterprise setup fees.\n\nWe decided to build a lightweight API called DocuFlow AI that pulls line items directly and syncs to Xero/QuickBooks with zero data retention.\n\nWe are running a small demand test before public launch. Would love honest feedback from other bookkeepers on what features are missing: https://tractionlab.dev/l/app-strong-demand`,
      tags: ['Bookkeeping', 'Automation', 'SMBFinance']
    },
    {
      id: 'post-linkedin',
      platform: 'linkedin',
      body: `Reconciliation shouldn't be the most stressful part of month-end close.\n\nFinance teams spend nearly 20% of their operational hours tracking missing receipts and reconciling ledger discrepancies.\n\nWe're testing a modern approach: DocuFlow AI provides autonomous invoice extraction and ledger reconciliation designed specifically for lean finance teams.\n\nWe're currently offering early access to our beta cohort. If your firm handles 100+ invoices/month, check out our early demand test: https://tractionlab.dev/l/app-strong-demand\n\n#FinanceAutomation #Accounting #SaaS #FinTech`,
      tags: ['FinTech', 'Accounting', 'Automation']
    },
    {
      id: 'post-x',
      platform: 'x',
      body: `Vibe-coded an invoice reconciliation daemon for SMB finance teams over the weekend.\n\nDrop in a messy PDF, get validated ledger entries in QuickBooks. Zero retention.\n\nTesting demand right now: https://tractionlab.dev/l/app-strong-demand\n\nRTs appreciated! 🧾✨`,
      tags: ['buildinpublic', 'indiehackers']
    },
    {
      id: 'post-indiehackers',
      platform: 'indiehackers',
      title: 'Validating DocuFlow AI: Pre-revenue demand test results',
      body: `Hey IH! Wanted to share our real validation data before writing production backend code. We launched a simple demand test and captured 24 waitlist signups out of 200 visitors (12% conversion) and 6 price interest clicks at ₹499/mo.\n\nRead our raw signals and test the page here: https://tractionlab.dev/l/app-strong-demand`,
      tags: ['Validation', 'PreRevenue', 'Growth']
    }
  ]
};

export const SEED_PERSONAS: Record<string, PersonaRating[]> = {
  'app-strong-demand': [
    {
      id: 'p-1',
      variant_id: 'ad-variant-1',
      persona: 'Maya Sharma, Senior Partner at an Accounting Firm',
      persona_role: 'Accounting Practice Owner',
      rating: 8,
      reason: 'Directly addresses our Friday evening overtime problem. Clear call to action.'
    },
    {
      id: 'p-2',
      variant_id: 'ad-variant-1',
      persona: 'Alex Chen, Freelance Bookkeeper for 8 Startups',
      persona_role: 'Freelance Bookkeeper',
      rating: 9,
      reason: 'Mentions QuickBooks and Xero specifically. Exactly what my clients ask for.'
    },
    {
      id: 'p-3',
      variant_id: 'ad-variant-2',
      persona: 'Devin Thorne, Operations Director at Logistics Agency',
      persona_role: 'SMB Ops Director',
      rating: 7,
      reason: 'Pricing at ₹499 is very approachable for SMBs; headline is slightly generic.'
    },
    {
      id: 'p-4',
      variant_id: 'ad-variant-3',
      persona: 'Siddharth Rao, Fractional CFO',
      persona_role: 'Fractional CFO',
      rating: 8,
      reason: 'Highlighting deterministic mathematical verification gives me confidence in compliance.'
    },
    {
      id: 'p-5',
      variant_id: 'ad-variant-2',
      persona: 'Elena Rostova, Boutique Agency Founder',
      persona_role: 'Agency Founder',
      rating: 6,
      reason: 'Good value proposition, but would want to see integrations with Stripe billing first.'
    }
  ]
};

export const SEED_BUYER_NEEDS: BuyerNeed[] = [
  {
    id: 'need-1',
    buyer_id: 'buyer-investor-1',
    text: 'Acquiring micro-SaaS in productivity, developer tooling, or automated accounting with proven waitlist conversion >10% and clear pricing interest.',
    budget_min: 200000,
    budget_max: 1000000,
    category: 'Productivity & Finance',
    created_at: '2026-11-24T09:00:00Z'
  },
  {
    id: 'need-2',
    buyer_id: 'buyer-investor-2',
    text: 'Looking for pre-revenue B2B workflow or content automation tools with high buyer intent and verified Demand Score >70.',
    budget_min: 300000,
    budget_max: 600000,
    category: 'Productivity & Finance',
    created_at: '2026-11-25T11:30:00Z'
  },
  {
    id: 'need-3',
    buyer_id: 'buyer-investor-3',
    text: 'Seeking indie developer utility or terminal developer tools with organic community pull and high developer resonance.',
    budget_min: 50000,
    budget_max: 250000,
    category: 'Developer Tools',
    created_at: '2026-11-26T14:00:00Z'
  }
];

export const SEED_MATCHES: AppMatch[] = [
  {
    id: 'match-1',
    app_id: 'app-strong-demand',
    need_id: 'need-1',
    match_score: 94,
    similarity: 0.89,
    budget_fit: 1.0,
    app: SEED_APPS[0],
    score: SEED_SCORES['app-strong-demand'],
    created_at: '2026-11-26T10:00:00Z'
  },
  {
    id: 'match-2',
    app_id: 'app-strong-demand',
    need_id: 'need-2',
    match_score: 88,
    similarity: 0.84,
    budget_fit: 1.0,
    app: SEED_APPS[0],
    score: SEED_SCORES['app-strong-demand'],
    created_at: '2026-11-26T12:00:00Z'
  },
  {
    id: 'match-3',
    app_id: 'app-insufficient-data',
    need_id: 'need-3',
    match_score: 62,
    similarity: 0.78,
    budget_fit: 1.0,
    app: SEED_APPS[2],
    score: SEED_SCORES['app-insufficient-data'],
    created_at: '2026-11-27T15:00:00Z'
  }
];
