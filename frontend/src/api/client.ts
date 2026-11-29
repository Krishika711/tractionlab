import {
  AppProduct,
  DemandScoreResult,
  BuyerNeed,
  AppMatch,
  LandingContent,
  AdVariantContent,
  PersonaRating,
  EventRecord,
} from '../types';
import {
  SEED_APPS,
  SEED_SCORES,
  SEED_LANDING_CONTENT,
  SEED_AD_VARIANTS,
  SEED_COMMUNITY_POSTS,
  SEED_PERSONAS,
  SEED_BUYER_NEEDS,
  SEED_MATCHES,
} from './seedData';

const rawBase = import.meta.env.VITE_API_BASE_URL || '/api';
const BASE_URL = rawBase.endsWith('/api') ? rawBase : `${rawBase.replace(/\/$/, '')}/api`;
const DEMO_MODE = import.meta.env.VITE_ENABLE_DEMO_MODE === 'true';

let _demoModeTriggered = false;
const _demoListeners: Array<(active: boolean) => void> = [];

export const isDemoModeActive = () => _demoModeTriggered;
export const onDemoModeChange = (listener: (active: boolean) => void) => {
  _demoListeners.push(listener);
  return () => {
    const idx = _demoListeners.indexOf(listener);
    if (idx !== -1) _demoListeners.splice(idx, 1);
  };
};

function markDemoModeActive() {
  if (!_demoModeTriggered) {
    _demoModeTriggered = true;
    _demoListeners.forEach((fn) => fn(true));
  }
}

class ApiClient {
  private async request<T>(
    endpoint: string,
    options: RequestInit = {},
    fallbackData?: T
  ): Promise<T> {
    try {
      const response = await fetch(`${BASE_URL}${endpoint}`, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...(options.headers || {}),
        },
      });

      if (!response.ok) {
        const errorJson = await response.json().catch(() => ({ error: 'Network error' }));
        throw new Error(errorJson.error || `HTTP ${response.status}`);
      }

      return await response.json();
    } catch (err) {
      // ONLY use offline fallback when DEMO_MODE is explicitly enabled AND fetch fails
      if (DEMO_MODE && fallbackData !== undefined) {
        console.warn(`[TractionLab Demo Adapter] Fallback active for ${endpoint}:`, err);
        markDemoModeActive();
        return fallbackData;
      }
      throw err;
    }
  }

  // GET /apps
  async listApps(category?: string, includeScore?: boolean): Promise<AppProduct[]> {
    const params = new URLSearchParams();
    if (category) params.append('category', category);
    if (includeScore !== undefined) params.append('include_score', String(includeScore));
    const qs = params.toString() ? `?${params.toString()}` : '';

    return this.request(`/apps${qs}`, {
      method: 'GET',
    }, SEED_APPS);
  }

  // GET /apps/{id}
  async getApp(appId: string): Promise<AppProduct> {
    const fallback = SEED_APPS.find((a) => a.id === appId) || SEED_APPS[0];
    return this.request(`/apps/${appId}`, {
      method: 'GET',
    }, fallback);
  }

  // PATCH /apps/{id}
  async updateApp(appId: string, updates: Partial<AppProduct>): Promise<AppProduct> {
    const fallback = { ...(SEED_APPS.find((a) => a.id === appId) || SEED_APPS[0]), ...updates };
    return this.request(`/apps/${appId}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    }, fallback);
  }

  // POST /apps
  async createApp(payload: Partial<AppProduct>): Promise<AppProduct> {
    const fallback: AppProduct = {
      id: `app-${Date.now()}`,
      owner_id: payload.owner_id || '',
      name: payload.name || 'Untitled App',
      url: payload.url || '',
      summary: payload.summary || '',
      target_user: payload.target_user || '',
      features: payload.features || [],
      price: payload.price || 499,
      reachable_audience: payload.reachable_audience || 5000,
      margin: payload.margin || 0.60,
      status: 'draft',
      category: payload.category || 'Productivity & SaaS',
      created_at: new Date().toISOString(),
    };

    return this.request('/apps', {
      method: 'POST',
      body: JSON.stringify(payload),
    }, fallback);
  }

  // POST /apps/intake
  async extractIntake(url?: string, description?: string): Promise<Partial<AppProduct>> {
    const fallback: Partial<AppProduct> = {
      name: 'Custom Product Concept',
      category: 'Productivity & SaaS',
      summary: description || 'Autonomous workflow assistant',
      target_user: 'Indie software engineers, creators, and remote tech founders',
      features: [
        'Intelligent automated workflow engine',
        'Real-time webhook and API integration',
        'Deterministic privacy with local execution',
      ],
      price: 499,
      reachable_audience: 5000,
      margin: 0.60,
    };

    return this.request('/apps/intake', {
      method: 'POST',
      body: JSON.stringify({ url, description }),
    }, fallback);
  }

  // POST /apps/{id}/intake (F1)
  async runIntake(appId: string, payload: { url?: string; description?: string }): Promise<Partial<AppProduct>> {
    const fallback: Partial<AppProduct> = {
      name: 'Custom Product Concept',
      category: 'Productivity & Finance',
      summary: payload.description || 'Autonomous document extraction and invoice reconciliation API for SMB finance teams.',
      target_user: 'B2B finance managers, accounting firms, and freelance bookkeepers',
      features: [
        'Multi-format PDF & invoice OCR extraction',
        'Automated reconciliation with QuickBooks & Xero',
        'Natural language audit query engine',
      ],
      price: 499,
      reachable_audience: 5000,
      margin: 0.60,
    };

    return this.request(`/apps/${appId}/intake`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }, fallback);
  }

  // GET /apps/{id}/generated
  async getGeneratedAssets(appId: string): Promise<{
    landing: LandingContent | null;
    ads: AdVariantContent[];
    posts: any[];
    personas: PersonaRating[];
  }> {
    const fallback = {
      landing: SEED_LANDING_CONTENT[appId] || null,
      ads: SEED_AD_VARIANTS[appId] || [],
      posts: SEED_COMMUNITY_POSTS[appId] || [],
      personas: SEED_PERSONAS[appId] || [],
    };

    return this.request(`/apps/${appId}/generated`, {
      method: 'GET',
    }, fallback);
  }

  // POST /apps/{id}/generate (F2, F3)
  async generateMarketing(appId: string): Promise<{ landing: LandingContent; ads: AdVariantContent[] }> {
    const fallback = {
      landing: SEED_LANDING_CONTENT[appId] || SEED_LANDING_CONTENT['app-strong-demand'],
      ads: SEED_AD_VARIANTS[appId] || SEED_AD_VARIANTS['app-strong-demand'],
    };

    return this.request(`/apps/${appId}/generate`, {
      method: 'POST',
    }, fallback);
  }

  // GET /l/{app_id}
  async getLandingData(appId: string): Promise<{
    app: AppProduct;
    landing: LandingContent;
    variant_id: string;
  }> {
    const fallbackApp = SEED_APPS.find((a) => a.id === appId) || SEED_APPS[0];
    const fallbackLanding = SEED_LANDING_CONTENT[appId] || SEED_LANDING_CONTENT['app-strong-demand'];
    return this.request(`/l/${appId}`, {
      method: 'GET',
    }, {
      app: fallbackApp,
      landing: fallbackLanding,
      variant_id: `var-${appId}-demo`,
    });
  }

  // POST /l/{app_id}/signup
  async signupWaitlist(appId: string, email: string): Promise<{ success: boolean; message?: string }> {
    return this.request(`/l/${appId}/signup`, {
      method: 'POST',
      body: JSON.stringify({ email }),
    }, { success: true, message: "Added to waitlist (demo mode)" });
  }

  // POST /l/{app_id}/price-click
  async recordPriceClick(appId: string, visitorId?: string): Promise<{ success: boolean; message?: string }> {
    return this.request(`/l/${appId}/price-click`, {
      method: 'POST',
      body: JSON.stringify({ visitor_id: visitorId || 'anon-visitor' }),
    }, { success: true, message: "Price click recorded (demo mode)" });
  }

  // POST /events
  async recordEvent(event: Partial<EventRecord>): Promise<{ success: boolean }> {
    return this.request('/events', {
      method: 'POST',
      body: JSON.stringify(event),
    }, { success: true });
  }

  // POST /apps/{id}/resonance (F5)
  async runPersonaResonance(appId: string): Promise<PersonaRating[]> {
    return this.request(`/apps/${appId}/resonance`, {
      method: 'POST',
    }, SEED_PERSONAS[appId] || SEED_PERSONAS['app-strong-demand']);
  }

  // POST /apps/{id}/score (F6, F7)
  async computeScore(appId: string): Promise<DemandScoreResult> {
    return this.request(`/apps/${appId}/score`, {
      method: 'POST',
    }, SEED_SCORES[appId] || SEED_SCORES['app-strong-demand']);
  }

  // GET /apps/{id}/listing (F10)
  async getPublicListing(appId: string): Promise<{ app: AppProduct; score: DemandScoreResult }> {
    const app = SEED_APPS.find((a) => a.id === appId) || SEED_APPS[0];
    const score = SEED_SCORES[appId] || SEED_SCORES['app-strong-demand'];

    return this.request(`/apps/${appId}/listing`, {
      method: 'GET',
    }, { app, score });
  }

  // GET /needs
  async listNeeds(buyerId?: string): Promise<BuyerNeed[]> {
    const qs = buyerId ? `?buyer_id=${encodeURIComponent(buyerId)}` : '';
    return this.request(`/needs${qs}`, {
      method: 'GET',
    }, SEED_BUYER_NEEDS);
  }

  // POST /needs (F9)
  async createBuyerNeed(payload: Partial<BuyerNeed>): Promise<BuyerNeed> {
    const fallback: BuyerNeed = {
      id: `need-${Date.now()}`,
      buyer_id: payload.buyer_id || '',
      text: payload.text || '',
      budget_min: payload.budget_min || 100000,
      budget_max: payload.budget_max || 500000,
      category: payload.category || 'General',
      created_at: new Date().toISOString(),
    };

    return this.request('/needs', {
      method: 'POST',
      body: JSON.stringify(payload),
    }, fallback);
  }

  // GET /needs/{id}/matches (F8)
  async getMatchesForNeed(needId: string): Promise<AppMatch[]> {
    return this.request(`/needs/${needId}/matches`, {
      method: 'GET',
    }, SEED_MATCHES);
  }

  // GET /apps/{id}/matches (F8)
  async getMatchesForApp(appId: string): Promise<AppMatch[]> {
    return this.request(`/apps/${appId}/matches`, {
      method: 'GET',
    }, SEED_MATCHES.filter((m) => m.app_id === appId));
  }

  // GET /config
  async getConfig(): Promise<any> {
    return this.request('/config', {
      method: 'GET',
    });
  }
}

export const api = new ApiClient();
