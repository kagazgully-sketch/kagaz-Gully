'use client';

import { useEffect, useState } from 'react';
import { Volume2, VolumeX, X } from 'lucide-react';

interface FloatingProductVideoProps {
  title: string;
  videoUrl: string;
  thumbnailUrl?: string;
}

export function FloatingProductVideo({
  title,
  videoUrl,
  thumbnailUrl,
}: FloatingProductVideoProps) {
  const [mounted, setMounted] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || dismissed || !videoUrl) {
    return null;
  }

  return (
    <div
      suppressHydrationWarning
      aria-label={`${title} video preview`}
      className="fixed right-3 bottom-[9.25rem] z-30 w-24 overflow-hidden rounded-2xl border-2 border-white bg-black shadow-2xl sm:right-5 sm:bottom-[5.5rem] sm:w-36 lg:right-6 lg:bottom-[5.75rem] lg:w-40"
    >
      <div className="relative aspect-[9/14] w-full">
        <video
          src={videoUrl}
          poster={thumbnailUrl || undefined}
          autoPlay
          loop
          muted={muted}
          playsInline
          className="h-full w-full object-cover"
        />

        {/* Top-Right Close (X) Button */}
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Close video preview"
          className="absolute top-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-black/65 text-white transition-colors hover:bg-brand-red"
        >
          <X className="h-3.5 w-3.5" />
        </button>

        {/* Bottom-Right Mute/Unmute Toggle */}
        <button
          type="button"
          onClick={() => setMuted((prev) => !prev)}
          aria-label={muted ? 'Unmute video' : 'Mute video'}
          className="absolute right-1.5 bottom-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-black/65 text-white transition-colors hover:bg-black/85"
        >
          {muted ? (
            <VolumeX className="h-3.5 w-3.5" />
          ) : (
            <Volume2 className="h-3.5 w-3.5" />
          )}
        </button>
      </div>
    </div>
  );
}
