'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

interface CurrencyContextValue {
  country: string;
  isIndia: boolean;
  currency: 'INR' | 'USD';
  markupInr: number;
  usdRate: number;
  /** Formats a base INR price (adds +₹100 markup and converts to USD outside India). */
  formatPrice: (inrAmount: number) => string;
  /** Converts a base INR amount (with markup if international) to the display currency number. */
  convertPrice: (inrAmount: number) => number;
  /** Set override country strictly for testing (persists in cookie). */
  setCountryOverride: (countryCode: string) => void;
}

const DEFAULT_USD_RATE = 84;
const DEFAULT_MARKUP_INR = 100;
const COUNTRY_COOKIE = 'kg_country';

const CurrencyContext = createContext<CurrencyContextValue>({
  country: 'IN',
  isIndia: true,
  currency: 'INR',
  markupInr: 0,
  usdRate: DEFAULT_USD_RATE,
  formatPrice: (n) => `₹${Math.round(n)}`,
  convertPrice: (n) => Math.round(n),
  setCountryOverride: () => {},
});

function readCountryCookie(): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(/(?:^|;\s*)kg_country=([A-Z]{2})/);
  return match ? match[1] : null;
}

export function CurrencyProvider({
  children,
  initialCountry = 'IN',
  usdRate = DEFAULT_USD_RATE,
  markupInr = DEFAULT_MARKUP_INR,
}: {
  children: React.ReactNode;
  initialCountry?: string;
  usdRate?: number;
  markupInr?: number;
}) {
  const [country, setCountry] = useState(initialCountry || 'IN');

  // Support ?country=US or ?country=IN testing param cleanly on client
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const qCountry = params.get('country')?.trim().toUpperCase();
      if (qCountry === 'IN') {
        document.cookie = `${COUNTRY_COOKIE}=; path=/; max-age=0; SameSite=Lax`;
        setCountry('IN');
        return;
      }
      if (qCountry && /^[A-Z]{2}$/.test(qCountry)) {
        document.cookie = `${COUNTRY_COOKIE}=${qCountry}; path=/; max-age=${7 * 86400}; SameSite=Lax`;
        setCountry(qCountry);
        return;
      }
      const cookieCountry = readCountryCookie();
      if (cookieCountry && cookieCountry !== country) {
        setCountry(cookieCountry);
      }
    } catch {
      // ignore
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setCountryOverride = useCallback((code: string) => {
    const clean = code.trim().toUpperCase();
    if (!/^[A-Z]{2}$/.test(clean)) return;
    document.cookie = `${COUNTRY_COOKIE}=${clean}; path=/; max-age=${7 * 86400}; SameSite=Lax`;
    setCountry(clean);
  }, []);

  const isIndia = country === 'IN';
  const currency: 'INR' | 'USD' = isIndia ? 'INR' : 'USD';
  const activeMarkup = isIndia ? 0 : markupInr;

  const convertPrice = useCallback(
    (inrAmount: number) => {
      const safe = Math.max(0, Number(inrAmount) || 0);
      if (isIndia) return Math.round(safe);
      const markedUp = safe + activeMarkup;
      return Number((markedUp / usdRate).toFixed(2));
    },
    [isIndia, activeMarkup, usdRate]
  );

  const formatPrice = useCallback(
    (inrAmount: number) => {
      const safe = Math.max(0, Number(inrAmount) || 0);
      if (isIndia) return `₹${Math.round(safe)}`;
      const usd = (safe + activeMarkup) / usdRate;
      return `$${usd.toFixed(2)}`;
    },
    [isIndia, activeMarkup, usdRate]
  );

  const value = useMemo(
    () => ({
      country,
      isIndia,
      currency,
      markupInr: activeMarkup,
      usdRate,
      formatPrice,
      convertPrice,
      setCountryOverride,
    }),
    [country, isIndia, currency, activeMarkup, usdRate, formatPrice, convertPrice, setCountryOverride]
  );

  return (
    <CurrencyContext.Provider value={value}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  return useContext(CurrencyContext);
}
