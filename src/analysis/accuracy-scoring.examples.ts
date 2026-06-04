import {
  buildCalibrationBuckets,
  calculateBrierScore,
  summarizeAllCategories,
  summarizeCategoryAccuracy,
  summarizeResolvedMarkets,
} from './accuracy-scoring';
import type { ResolvedMarket } from '../types/resolved-market';

const mockResolvedMarkets: ResolvedMarket[] = [
  {
    id: 'fed-cut-before-september-2026',
    platform: 'polymarket',
    title: 'Will the Fed cut rates before September 2026?',
    category: 'economics',
    finalOutcome: 'YES',
    resolvedAt: '2026-09-01T00:00:00Z',
    probabilityAtClose: 0.72,
  },
  {
    id: 'cpi-above-three-percent',
    platform: 'kalshi',
    title: 'Will CPI be above 3% in May?',
    category: 'economics',
    finalOutcome: 'NO',
    resolvedAt: '2026-06-12T00:00:00Z',
    probabilityAtClose: 0.38,
  },
  {
    id: 'bitcoin-above-100k-june',
    platform: 'polymarket',
    title: 'Will Bitcoin be above $100,000 by June?',
    category: 'crypto',
    finalOutcome: 'NO',
    resolvedAt: '2026-06-01T00:00:00Z',
    probabilityAtClose: 0.65,
  },
  {
    id: 'ethereum-above-5000',
    platform: 'kalshi',
    title: 'Will Ethereum be above $5,000 by July?',
    category: 'crypto',
    finalOutcome: 'YES',
    resolvedAt: '2026-07-01T00:00:00Z',
    probabilityAtClose: 0.57,
  },
  {
    id: 'team-win-finals',
    platform: 'polymarket',
    title: 'Will the favorite win the finals?',
    category: 'sports',
    finalOutcome: 'YES',
    resolvedAt: '2026-06-20T00:00:00Z',
    probabilityAtClose: 0.81,
  },
];

console.log('Single Brier score:', calculateBrierScore(0.72, 'YES'));
console.log('All markets summary:', summarizeResolvedMarkets(mockResolvedMarkets));
console.log('Economics summary:', summarizeCategoryAccuracy(mockResolvedMarkets, 'economics'));
console.log('Category ranking:', summarizeAllCategories(mockResolvedMarkets));
console.log('Calibration buckets:', buildCalibrationBuckets(mockResolvedMarkets, 0.25));
