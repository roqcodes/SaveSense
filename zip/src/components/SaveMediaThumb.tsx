import { useState } from 'react';
import { Calendar, FileText, Film, MapPin, Package, Utensils } from 'lucide-react';
import { SaveCategory } from '../types';

interface SaveMediaThumbProps {
  imageUrl?: string;
  alt: string;
  title: string;
  category: SaveCategory;
  sourceDomain: string;
  className?: string;
  compact?: boolean;
}

const CATEGORY_ACCENT: Record<SaveCategory, { bg: string; fg: string; Icon: typeof Utensils }> = {
  Food: { bg: 'bg-[#ECE6DC]', fg: 'text-ink', Icon: Utensils },
  Travel: { bg: 'bg-[#E5EAE4]', fg: 'text-ink', Icon: MapPin },
  Events: { bg: 'bg-terracotta-soft', fg: 'text-terracotta', Icon: Calendar },
  Watchlist: { bg: 'bg-[#242422]', fg: 'text-stone', Icon: Film },
  Products: { bg: 'bg-[#EAE7E1]', fg: 'text-ink', Icon: Package },
  General: { bg: 'bg-[#E6E1D8]', fg: 'text-ink', Icon: FileText },
};

export function SaveMediaThumb({
  imageUrl,
  alt,
  title,
  category,
  sourceDomain,
  className = '',
  compact = false,
}: SaveMediaThumbProps) {
  const [failed, setFailed] = useState(false);
  const { bg, fg, Icon } = CATEGORY_ACCENT[category];

  if (imageUrl && !failed) {
    return (
      <img
        src={imageUrl}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`object-cover ${className}`}
      />
    );
  }

  if (compact) {
    return (
      <div
        aria-hidden="true"
        className={`${bg} ${fg} flex items-center justify-center ${className}`}
      >
        <Icon className="w-4 h-4" strokeWidth={1.75} />
      </div>
    );
  }

  return (
    <div
      className={`${bg} ${fg} flex flex-col justify-between p-4 select-none ${className}`}
      role="img"
      aria-label={alt}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-xs uppercase tracking-wider opacity-75">
          {category}
        </span>
        <Icon className="w-4 h-4 opacity-75" strokeWidth={1.75} />
      </div>
      <div>
        <p className="font-semibold text-base leading-snug line-clamp-2">{title}</p>
        <p className="font-mono text-xs opacity-70 mt-1 truncate">{sourceDomain}</p>
      </div>
    </div>
  );
}
