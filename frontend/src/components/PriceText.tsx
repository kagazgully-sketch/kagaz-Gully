'use client';

import { useCurrency } from './CurrencyProvider';

export function PriceText({
  amount,
  className = '',
}: {
  amount: number;
  className?: string;
}) {
  const { formatPrice } = useCurrency();
  return <span className={className}>{formatPrice(amount)}</span>;
}

export function SavingsPill({
  mrp,
  price,
  className = '',
}: {
  mrp: number;
  price: number;
  className?: string;
}) {
  const { isIndia, usdRate } = useCurrency();
  if (!(mrp > price)) return null;
  const diffInr = mrp - price;
  const label = isIndia
    ? `Save ₹${diffInr}`
    : `Save $${(diffInr / usdRate).toFixed(2)}`;
  return <span className={className}>{label}</span>;
}
