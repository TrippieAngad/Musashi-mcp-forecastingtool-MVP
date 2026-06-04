# Analysis Modules

This folder contains analysis helpers that sit above raw market fetching and below API/MCP-facing responses.

## Forecasting Accuracy Scoring

`accuracy-scoring.ts` is the first foundation layer for Musashi's forecasting track record product.

It answers questions like:

- How accurate was a resolved prediction market?
- How accurate were markets in a specific category?
- Which categories have the strongest historical track record?
- Are markets calibrated across probability ranges?

### Core Types

Resolved market data is defined in:

```text
src/types/resolved-market.ts
```

That type is separate from the live `Market` type because historical scoring needs fields like:

- `finalOutcome`
- `resolvedAt`
- `probabilityAtClose`
- `probabilityHistory`

### Core Functions

`calculateBrierScore(probability, finalOutcome)`

Scores one probability forecast. Lower is better.

```text
0.00 = perfect
0.25 = 50/50 binary forecast
1.00 = completely wrong
```

`calculateMarketBrierScore(market)`

Scores a single resolved market using its closing probability and final outcome.

`summarizeResolvedMarkets(markets)`

Returns aggregate scoring stats across a list of resolved markets.

`summarizeCategoryAccuracy(markets, category)`

Filters resolved markets by category and returns the category's accuracy summary.

`summarizeAllCategories(markets)`

Ranks all categories by average Brier score, lowest first.

`buildCalibrationBuckets(markets, bucketSize)`

Groups markets into probability ranges and compares forecast probability against actual YES resolution rate.

### Example

An executable example is available at:

```text
src/analysis/accuracy-scoring.examples.ts
```

Run it with:

```bash
./node_modules/.bin/tsx src/analysis/accuracy-scoring.examples.ts
```

Use the example as a temporary proof of behavior until the repo has a formal test setup.
