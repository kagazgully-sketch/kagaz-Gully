'use client';

import { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';

interface SaleCountdownProps {
  endIso?: string;
  totalMinutes?: number;
}

function formatRemaining(ms: number) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;

  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(hours)}h ${pad(mins)}m ${pad(secs)}s`;
}

export function SaleCountdown({
  endIso,
  totalMinutes = 180,
}: SaleCountdownProps) {
  const [remainingMs, setRemainingMs] = useState<number | null>(null);

  useEffect(() => {
    if (!endIso) {
      setRemainingMs(null);
      return;
    }

    const target = new Date(endIso).getTime();
    const update = () => setRemainingMs(target - Date.now());
    update();

    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [endIso]);

  if (!endIso || remainingMs === null || remainingMs <= 0) {
    return null;
  }

  const totalMs = Math.max(60_000, totalMinutes * 60_000);
  const progressPct = Math.min(100, Math.max(8, (remainingMs / totalMs) * 100));

  return (
    <div className="mt-2.5 space-y-1.5 rounded-xl bg-brand-red/8 px-3 py-2">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="inline-flex items-center gap-1.5 font-bold text-plum">
          <Clock className="h-3.5 w-3.5 text-brand-red" aria-hidden="true" />
          <span>Sale ends in</span>
        </span>
        <span className="font-extrabold tabular-nums text-plum">
          {formatRemaining(remainingMs)}
        </span>
      </div>

      <div className="h-1.5 w-full overflow-hidden rounded-full bg-brand-red/20">
        <div
          style={{ width: `${progressPct.toFixed(2)}%` }}
          className="h-full rounded-full bg-brand-red transition-all duration-500"
        />
      </div>
    </div>
  );
}
