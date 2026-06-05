/** Convert API percent metrics (0.35 or 35) to a 0–100 scale. */

export const normalizePercentMetric = (

  value: number | null | undefined,

): number | null => {

  if (value === null || value === undefined || !Number.isFinite(value)) {

    return null;

  }

  if (Math.abs(value) <= 1.5) return value * 100;

  return value;

};



/**

 * Normalize market cap to USD.

 * Handles API values in dollars, Finviz-style millions (7790 = $7.79B),

 * and decimal billions (7.79 = $7.79B).

 */

export const normalizeMarketCapToDollars = (

  value: number | null | undefined,

): number | null => {

  if (value === null || value === undefined || !Number.isFinite(value)) {

    return null;

  }



  const abs = Math.abs(value);

  if (abs <= 0) return null;



  // Already full USD (e.g. 7_790_000_000).

  if (abs >= 1e8) return value;



  // Finviz-style millions (e.g. 7790 → $7.79B).

  if (abs >= 1_000) return value * 1_000_000;



  // Decimal billions (e.g. 7.79 → $7.79B).

  if (abs >= 1) return value * 1_000_000_000;



  return value;

};



const isPlausibleMarketCap = (value: number): boolean =>

  value >= 1e6 && value <= 5e12;



/**

 * Pick the first plausible USD market cap in source priority order.

 * Avoids trillion-scale outliers when the API mixes units across fields.

 */

export const pickMarketCapDollars = (

  candidates: Array<number | null | undefined>,

): number | null => {

  for (const candidate of candidates) {

    const normalized = normalizeMarketCapToDollars(candidate);

    if (normalized !== null && isPlausibleMarketCap(normalized)) {

      return normalized;

    }

  }



  for (const candidate of candidates) {

    const normalized = normalizeMarketCapToDollars(candidate);

    if (normalized !== null && normalized > 0) {

      return normalized;

    }

  }



  return null;

};

