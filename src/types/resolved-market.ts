// Historical market types used to score how accurate predictions were after resolution.
export type ResolvedMarketPlatform = 'kalshi' | 'polymarket';
export type ResolvedOutcome = 'YES' | 'NO';

// A point-in-time YES probability, e.g. May 1 at 72%.
export interface ProbabilitySnapshot {
  timestamp: string;
  yesProbability: number;
}

// A market with a known final outcome. This is separate from the live Market type.
export interface ResolvedMarket {
  id: string;
  platform: ResolvedMarketPlatform;
  title: string;
  category: string;
  url?: string;

  finalOutcome: ResolvedOutcome;
  resolvedAt: string;

  probabilityAtClose: number;
  probabilityHistory?: ProbabilitySnapshot[];

  volume24hAtClose?: number;
  liquidityAtClose?: number;
}
