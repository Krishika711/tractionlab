import { CountryIntelligence } from '../types';

export const GEO_DATA: Record<string, CountryIntelligence> = {
  IN: {
    code: 'IN',
    name: 'India',
    region: 'Asia-Pacific',
    market_opportunity: 'Very High',
    estimated_audience: 142000,
    demand_signals: {
      search_volume: '42,000 / mo',
      vibe_app_interest: 'Very High (Rank #1 in dev tools)',
      trend: '+24%',
    },
    competition_level: 'Medium',
    willingness_to_pay: 'Medium',
    estimated_monthly_potential_inr: '₹8,50,000',
    confidence: 'High',
    data_source: 'Regional Developer Ecosystem Index (Simulated Demonstration Adapter)',
    is_demo: true,
  },
  US: {
    code: 'US',
    name: 'United States',
    region: 'North America',
    market_opportunity: 'Very High',
    estimated_audience: 98000,
    demand_signals: {
      search_volume: '68,000 / mo',
      vibe_app_interest: 'Extreme (High SaaS adoption)',
      trend: '+18%',
    },
    competition_level: 'High',
    willingness_to_pay: 'High',
    estimated_monthly_potential_inr: '₹24,00,000',
    confidence: 'High',
    data_source: 'North American B2B SaaS Pulse (Demonstration Adapter)',
    is_demo: true,
  },
  GB: {
    code: 'GB',
    name: 'United Kingdom',
    region: 'Europe',
    market_opportunity: 'High',
    estimated_audience: 34000,
    demand_signals: {
      search_volume: '19,000 / mo',
      vibe_app_interest: 'High (Accounting & SMB APIs)',
      trend: '+18%',
    },
    competition_level: 'Medium',
    willingness_to_pay: 'High',
    estimated_monthly_potential_inr: '₹7,20,000',
    confidence: 'High',
    data_source: 'UK Tech Cluster Survey (Demonstration Adapter)',
    is_demo: true,
  },
  DE: {
    code: 'DE',
    name: 'Germany',
    region: 'Europe',
    market_opportunity: 'High',
    estimated_audience: 38000,
    demand_signals: {
      search_volume: '22,000 / mo',
      vibe_app_interest: 'High (Enterprise security & compliance)',
      trend: '+8%',
    },
    competition_level: 'Low',
    willingness_to_pay: 'High',
    estimated_monthly_potential_inr: '₹9,10,000',
    confidence: 'High',
    data_source: 'DACH Tech Index (Demonstration Adapter)',
    is_demo: true,
  },
  SG: {
    code: 'SG',
    name: 'Singapore',
    region: 'Asia-Pacific',
    market_opportunity: 'High',
    estimated_audience: 16000,
    demand_signals: {
      search_volume: '11,000 / mo',
      vibe_app_interest: 'Very High (FinTech hub)',
      trend: '+32%',
    },
    competition_level: 'Medium',
    willingness_to_pay: 'High',
    estimated_monthly_potential_inr: '₹5,80,000',
    confidence: 'High',
    data_source: 'ASEAN Tech Observatory (Demonstration Adapter)',
    is_demo: true,
  },
  JP: {
    code: 'JP',
    name: 'Japan',
    region: 'Asia-Pacific',
    market_opportunity: 'Moderate',
    estimated_audience: 41000,
    demand_signals: {
      search_volume: '14,000 / mo',
      vibe_app_interest: 'Moderate (Localization required)',
      trend: '+8%',
    },
    competition_level: 'Low',
    willingness_to_pay: 'High',
    estimated_monthly_potential_inr: '₹6,40,000',
    confidence: 'Medium',
    data_source: 'Tokyo Venture Telemetry (Demonstration Adapter)',
    is_demo: true,
  },
  BR: {
    code: 'BR',
    name: 'Brazil',
    region: 'Latin America',
    market_opportunity: 'Emerging',
    estimated_audience: 52000,
    demand_signals: {
      search_volume: '18,000 / mo',
      vibe_app_interest: 'Emerging (High mobile growth)',
      trend: '+24%',
    },
    competition_level: 'Low',
    willingness_to_pay: 'Low',
    estimated_monthly_potential_inr: '₹3,20,000',
    confidence: 'Medium',
    data_source: 'LATAM Builder Census (Demonstration Adapter)',
    is_demo: true,
  },
  CA: {
    code: 'CA',
    name: 'Canada',
    region: 'North America',
    market_opportunity: 'High',
    estimated_audience: 26000,
    demand_signals: {
      search_volume: '15,000 / mo',
      vibe_app_interest: 'High (Similar to US adoption)',
      trend: '+18%',
    },
    competition_level: 'Medium',
    willingness_to_pay: 'High',
    estimated_monthly_potential_inr: '₹5,10,000',
    confidence: 'High',
    data_source: 'Canadian Tech Innovation Survey',
    is_demo: true,
  },
  AU: {
    code: 'AU',
    name: 'Australia',
    region: 'Asia-Pacific',
    market_opportunity: 'High',
    estimated_audience: 21000,
    demand_signals: {
      search_volume: '12,500 / mo',
      vibe_app_interest: 'High (Strong B2B purchasing)',
      trend: '+18%',
    },
    competition_level: 'Low',
    willingness_to_pay: 'High',
    estimated_monthly_potential_inr: '₹4,90,000',
    confidence: 'High',
    data_source: 'ANZ Tech Index',
    is_demo: true,
  },
  FR: {
    code: 'FR',
    name: 'France',
    region: 'Europe',
    market_opportunity: 'Moderate',
    estimated_audience: 28000,
    demand_signals: {
      search_volume: '13,000 / mo',
      vibe_app_interest: 'Moderate',
      trend: '+8%',
    },
    competition_level: 'Medium',
    willingness_to_pay: 'Medium',
    estimated_monthly_potential_inr: '₹4,30,000',
    confidence: 'Medium',
    data_source: 'European Tech Monitor',
    is_demo: true,
  }
};

// Simplified SVG Vector Country Polygons for World Map (equirectangular projection 1000x500)
export interface CountryPath {
  code: string;
  name: string;
  path: string;
  centroid: [number, number];
}

export const WORLD_COUNTRIES_PATHS: CountryPath[] = [
  // India
  {
    code: 'IN',
    name: 'India',
    path: 'M680,215 L715,200 L735,215 L750,240 L740,285 L720,320 L710,305 L690,265 L670,240 Z',
    centroid: [710, 250],
  },
  // United States
  {
    code: 'US',
    name: 'United States',
    path: 'M160,140 L280,140 L300,165 L310,210 L280,240 L240,245 L200,230 L160,200 Z M100,70 L150,60 L140,110 L90,100 Z',
    centroid: [230, 185],
  },
  // Canada
  {
    code: 'CA',
    name: 'Canada',
    path: 'M140,50 L290,50 L310,120 L270,140 L160,140 L120,90 Z',
    centroid: [220, 95],
  },
  // United Kingdom
  {
    code: 'GB',
    name: 'United Kingdom',
    path: 'M480,115 L495,110 L495,140 L480,145 Z',
    centroid: [488, 128],
  },
  // Germany
  {
    code: 'DE',
    name: 'Germany',
    path: 'M515,130 L535,130 L535,155 L515,155 Z',
    centroid: [525, 142],
  },
  // France
  {
    code: 'FR',
    name: 'France',
    path: 'M490,145 L515,145 L510,175 L485,170 Z',
    centroid: [500, 158],
  },
  // Japan
  {
    code: 'JP',
    name: 'Japan',
    path: 'M870,180 L885,175 L895,205 L875,225 Z',
    centroid: [880, 200],
  },
  // Singapore
  {
    code: 'SG',
    name: 'Singapore',
    path: 'M760,310 L768,310 L768,318 L760,318 Z',
    centroid: [764, 314],
  },
  // Australia
  {
    code: 'AU',
    name: 'Australia',
    path: 'M810,340 L885,340 L905,390 L870,440 L805,410 L790,370 Z',
    centroid: [845, 385],
  },
  // Brazil
  {
    code: 'BR',
    name: 'Brazil',
    path: 'M320,280 L380,285 L415,330 L395,395 L345,390 L310,330 Z',
    centroid: [360, 335],
  },
  // Generic Rest of World Continents / Outlines for realism
  {
    code: 'RU',
    name: 'Russia / North Asia',
    path: 'M550,60 L850,55 L890,130 L810,150 L650,150 L560,110 Z',
    centroid: [710, 100],
  },
  // China
  {
    code: 'CN',
    name: 'China',
    path: 'M720,160 L830,165 L845,230 L760,250 L720,210 Z',
    centroid: [780, 205],
  },
  // Africa
  {
    code: 'AF',
    name: 'African Region',
    path: 'M490,200 L580,205 L600,280 L560,380 L510,380 L480,260 Z',
    centroid: [540, 280],
  },
  // Rest of South America
  {
    code: 'SA',
    name: 'South America (West)',
    path: 'M290,270 L320,280 L345,390 L320,460 L295,430 L275,320 Z',
    centroid: [305, 360],
  },
  // Rest of Europe
  {
    code: 'EU',
    name: 'Rest of Europe',
    path: 'M535,115 L620,115 L600,180 L520,180 Z',
    centroid: [565, 145],
  },
  // Southeast Asia
  {
    code: 'SE',
    name: 'Southeast Asia',
    path: 'M750,250 L790,260 L810,310 L760,310 Z',
    centroid: [780, 280],
  }
];
