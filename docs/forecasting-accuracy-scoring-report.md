# Forecasting Accuracy Scoring Foundation

Date: 2026-06-04

## Summary

This work starts the foundation for Musashi's forecasting accuracy and track record product.

The goal of this product direction is to help Musashi answer:

> How accurate have prediction markets been historically?

Instead of only showing live market prices, this foundation lets Musashi score markets after they resolve. That creates the basis for category-level reliability, platform-level reliability, calibration analysis, and future MCP tools that can explain whether a market or category should be trusted.

## Files Added

### `src/types/resolved-market.ts`

Defines historical market data types.

The existing `Market` type represents live markets. Live markets have fields like:

- `yesPrice`
- `noPrice`
- `volume24h`
- `lastUpdated`

For track record scoring, Musashi needs a separate resolved market shape with fields like:

- `finalOutcome`
- `resolvedAt`
- `probabilityAtClose`
- `probabilityHistory`

That separation keeps the live market layer clean while preparing the codebase for historical scoring.

### `src/analysis/accuracy-scoring.ts`

Adds the core scoring logic.

Implemented functions:

- `calculateBrierScore(probability, finalOutcome)`
- `calculateMarketBrierScore(market)`
- `summarizeResolvedMarkets(markets)`
- `buildCalibrationBuckets(markets, bucketSize)`
- `summarizeCategoryAccuracy(markets, category)`
- `summarizeAllCategories(markets)`

### `src/analysis/accuracy-scoring.examples.ts`

Adds a temporary executable example with mock resolved markets.

This is useful because the repo currently does not have a formal test runner configured in this local copy. The example proves the scoring logic works with realistic sample inputs.

### `src/analysis/README.md`

Adds local documentation for the analysis folder and forecasting accuracy scoring module.

## What The Scoring Functions Do

### Brier Score

Brier score measures how accurate a probability forecast was.

Formula:

```text
(forecast_probability - actual_outcome)^2
```

Where:

```text
YES = 1
NO = 0
```

Lower is better:

```text
0.00 = perfect forecast
0.25 = 50/50 forecast on a binary event
1.00 = completely wrong forecast
```

Example:

```text
Market forecast: 72% YES
Final outcome: YES

(0.72 - 1)^2 = 0.0784
```

### Category Accuracy

`summarizeCategoryAccuracy()` filters resolved markets by category and returns aggregate scoring stats for that category.

Example:

```text
All markets
  -> only economics markets
  -> calculate average Brier score
  -> return economics track record summary
```

This supports future questions like:

- Are economics markets historically reliable?
- Are crypto markets less calibrated?
- Which category has the best historical accuracy?

### All Category Ranking

`summarizeAllCategories()` finds every unique category, summarizes each one, and sorts them by average Brier score, lowest first.

That creates the first version of a track record leaderboard.

### Calibration Buckets

`buildCalibrationBuckets()` groups markets into probability ranges and compares forecast probability with actual YES resolution rate.

Example:

```text
70%-80% bucket:
If markets in this bucket resolve YES about 70%-80% of the time, they are well-calibrated.
```

This is important because prediction markets are most useful when their probabilities are calibrated, not just directionally right.

## Mock Example Data

The example file includes 5 mock resolved markets across:

- economics
- crypto
- sports

The example then calls:

- `calculateBrierScore()`
- `summarizeResolvedMarkets()`
- `summarizeCategoryAccuracy()`
- `summarizeAllCategories()`
- `buildCalibrationBuckets()`

## Verification Commands

The new TypeScript files were checked with:

```bash
./node_modules/.bin/tsc --noEmit --target ES2020 --module commonjs src/types/resolved-market.ts src/analysis/accuracy-scoring.ts src/analysis/accuracy-scoring.examples.ts
```

Result:

```text
Passed with no TypeScript errors.
```

The example was run with:

```bash
./node_modules/.bin/tsx src/analysis/accuracy-scoring.examples.ts
```

## Example Test Output

```text
Single Brier score: 0.07840000000000001
All markets summary: {
  marketsAnalyzed: 5,
  averageBrierScore: 0.17326000000000003,
  averageProbabilityAtClose: 0.626
}
Economics summary: {
  category: 'economics',
  marketsAnalyzed: 2,
  averageBrierScore: 0.1114,
  averageProbabilityAtClose: 0.55
}
Category ranking: [
  {
    category: 'sports',
    marketsAnalyzed: 1,
    averageBrierScore: 0.03609999999999998,
    averageProbabilityAtClose: 0.81
  },
  {
    category: 'economics',
    marketsAnalyzed: 2,
    averageBrierScore: 0.1114,
    averageProbabilityAtClose: 0.55
  },
  {
    category: 'crypto',
    marketsAnalyzed: 2,
    averageBrierScore: 0.3037,
    averageProbabilityAtClose: 0.61
  }
]
Calibration buckets: [
  {
    bucketStart: 0,
    bucketEnd: 0.25,
    marketsAnalyzed: 0,
    averageForecastProbability: null,
    actualYesRate: null,
    averageBrierScore: null
  },
  {
    bucketStart: 0.25,
    bucketEnd: 0.5,
    marketsAnalyzed: 1,
    averageForecastProbability: 0.38,
    actualYesRate: 0,
    averageBrierScore: 0.1444
  },
  {
    bucketStart: 0.5,
    bucketEnd: 0.75,
    marketsAnalyzed: 3,
    averageForecastProbability: 0.6466666666666666,
    actualYesRate: 0.6666666666666666,
    averageBrierScore: 0.22860000000000003
  },
  {
    bucketStart: 0.75,
    bucketEnd: 1,
    marketsAnalyzed: 1,
    averageForecastProbability: 0.81,
    actualYesRate: 1,
    averageBrierScore: 0.03609999999999998
  }
]
```

## Interpretation Of Results

The mock output shows the scoring module is behaving correctly:

- A 72% YES forecast that resolved YES received a low Brier score of `0.0784`.
- The all-market summary correctly analyzed 5 markets.
- Category ranking sorted categories by lowest average Brier score.
- Sports ranked first in the mock data because its single example was highly accurate.
- Economics ranked above crypto because its mock examples had a lower average Brier score.
- Calibration buckets grouped markets by forecast probability range and calculated actual YES resolution rates.

These are mock results, not real Musashi market performance results.

## Why This Matters For Product #5

This gives Musashi the first reusable layer for a forecasting track record product.

With real resolved market data, Musashi can eventually answer:

- Which categories are most reliable?
- Which platforms are most accurate?
- Are markets calibrated?
- Should an AI agent trust this market as evidence?
- What is the historical track record of this type of prediction?
