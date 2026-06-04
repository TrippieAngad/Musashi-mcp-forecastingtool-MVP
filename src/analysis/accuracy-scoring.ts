import type { ResolvedMarket, ResolvedOutcome } from '../types/resolved-market';

export interface CalibrationBucket {
  bucketStart: number;
  bucketEnd: number;
  marketsAnalyzed: number;
  averageForecastProbability: number | null;
  actualYesRate: number | null;
  averageBrierScore: number | null;
}

export interface ResolvedMarketSummary {
  marketsAnalyzed: number;
  averageBrierScore: number | null;
  averageProbabilityAtClose: number | null;
}

function assertProbability(probability: number): void {
  if (!Number.isFinite(probability) || probability < 0 || probability > 1) {
    throw new Error(`Probability must be between 0 and 1. Received: ${probability}`);
  }
}

function outcomeToNumber(finalOutcome: ResolvedOutcome): number {
  return finalOutcome === 'YES' ? 1 : 0;
}

function average(values: number[]): number | null {
  if (values.length === 0) return null;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

/**
 * Brier score measures probability accuracy.
 *
 * Lower is better:
 * - 0.00 means the forecast was perfectly right.
 * - 0.25 is the score for a 50/50 forecast on a binary event.
 * - 1.00 means the forecast was completely wrong.
 */

// cost function for evaluating how close actual outcome was to predicted outcome
export function calculateBrierScore(
  probability: number,
  finalOutcome: ResolvedOutcome
): number {
  assertProbability(probability);

  const outcome = outcomeToNumber(finalOutcome);
  return Math.pow(probability - outcome, 2); // MSE formula
}

export function calculateMarketBrierScore(market: ResolvedMarket): number {
  return calculateBrierScore(market.probabilityAtClose, market.finalOutcome);
}

export function summarizeResolvedMarkets(markets: ResolvedMarket[]): ResolvedMarketSummary {
  const brierScores = markets.map(calculateMarketBrierScore);
  const probabilities = markets.map(market => {
    assertProbability(market.probabilityAtClose);
    return market.probabilityAtClose;
  });

  return {
    marketsAnalyzed: markets.length,
    averageBrierScore: average(brierScores),
    averageProbabilityAtClose: average(probabilities),
  };
}

/**
 * Groups resolved markets into probability ranges so we can test calibration.
 *
 * Example: if markets priced from 70% to 80% resolved YES about 75% of the time,
 * that bucket is well-calibrated.
 */
export function buildCalibrationBuckets(
  markets: ResolvedMarket[],
  bucketSize = 0.1
): CalibrationBucket[] {
  assertProbability(bucketSize);
  if (bucketSize === 0) {
    throw new Error('Calibration bucket size must be greater than 0.');
  }

  const bucketCount = Math.ceil(1 / bucketSize);

  return Array.from({ length: bucketCount }, (_, index) => {
    const bucketStart = +(index * bucketSize).toFixed(10);
    const bucketEnd = index === bucketCount - 1 ? 1 : +((index + 1) * bucketSize).toFixed(10);

    const bucketMarkets = markets.filter(market => {
      assertProbability(market.probabilityAtClose);
      const probability = market.probabilityAtClose;
      return index === bucketCount - 1
        ? probability >= bucketStart && probability <= bucketEnd
        : probability >= bucketStart && probability < bucketEnd;
    });

    const probabilities = bucketMarkets.map(market => market.probabilityAtClose);
    const outcomes = bucketMarkets.map(market => outcomeToNumber(market.finalOutcome));
    const scores = bucketMarkets.map(calculateMarketBrierScore);

    return {
      bucketStart,
      bucketEnd,
      marketsAnalyzed: bucketMarkets.length,
      averageForecastProbability: average(probabilities),
      actualYesRate: average(outcomes),
      averageBrierScore: average(scores),
    };
  });
}

export interface CategoryAccuracySummary extends ResolvedMarketSummary {
  category: string;
}

export function summarizeCategoryAccuracy(
  markets: ResolvedMarket[],
  category: string
): CategoryAccuracySummary {
  if (markets == null || category == null) {
    throw new Error('Markets are unavailable or category is unavailable');
  }

  const relevantMarkets = markets.filter(market => market.category === category);
  const summary: ResolvedMarketSummary = summarizeResolvedMarkets(relevantMarkets);

  return { category, ...summary };
}

export function summarizeAllCategories(markets: ResolvedMarket[]): CategoryAccuracySummary[] {
  const categories = Array.from(new Set(markets.map(market => market.category)));

  return categories
    .map(category => summarizeCategoryAccuracy(markets, category))
    .sort((a, b) => {
      if (a.averageBrierScore == null) return 1;
      if (b.averageBrierScore == null) return -1;

      return a.averageBrierScore - b.averageBrierScore;
    });
}
