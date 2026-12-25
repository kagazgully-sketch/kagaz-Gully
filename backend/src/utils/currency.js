const DEFAULT_USD_RATE = 84;
const DEFAULT_INTL_MARKUP_INR = 100;

export function getUsdRate() {
  const raw = Number(process.env.USD_INR_RATE);
  return Number.isFinite(raw) && raw > 0 ? raw : DEFAULT_USD_RATE;
}

export function getIntlMarkupInr() {
  const raw = Number(process.env.USD_MARKUP_INR);
  return Number.isFinite(raw) && raw >= 0 ? raw : DEFAULT_INTL_MARKUP_INR;
}

export function detectRequestCountry(req) {
  const isProd = process.env.NODE_ENV === 'production';

  // Production: trust only platform edge headers
  const cfCountry = String(req.headers['cf-ipcountry'] || '').trim().toUpperCase();
  if (/^[A-Z]{2}$/.test(cfCountry)) return cfCountry;

  const vercelCountry = String(req.headers['x-vercel-ip-country'] || '').trim().toUpperCase();
  if (/^[A-Z]{2}$/.test(vercelCountry)) return vercelCountry;

  // Non-production: allow local testing via header/query override
  if (!isProd) {
    const overrideHeader = String(req.headers['x-country-override'] || '').trim().toUpperCase();
    if (/^[A-Z]{2}$/.test(overrideHeader)) return overrideHeader;

    const overrideQuery = String(req.query?.country || '').trim().toUpperCase();
    if (/^[A-Z]{2}$/.test(overrideQuery)) return overrideQuery;
  }

  return 'IN';
}

export function getPricingContext(countryCode) {
  const country = /^[A-Z]{2}$/.test(countryCode) ? countryCode : 'IN';
  const isIndia = country === 'IN';
  return {
    country,
    isIndia,
    currency: isIndia ? 'INR' : 'USD',
    markupInr: isIndia ? 0 : getIntlMarkupInr(),
    usdRate: getUsdRate(),
  };
}

export function applyCountryMarkupInr(inrAmount, countryCode) {
  const base = Math.max(0, Number(inrAmount) || 0);
  const ctx = getPricingContext(countryCode);
  return ctx.isIndia ? base : base + ctx.markupInr;
}

export function isTestCheckoutEnabled() {
  if (process.env.NODE_ENV === 'production') {
    return false;
  }
  return process.env.ALLOW_TEST_CHECKOUT !== 'false';
}
