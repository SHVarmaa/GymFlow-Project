import { Lock } from 'lucide-react';
import { format } from 'date-fns';

interface AchievementCardProps {
  title: string;
  description: string;
  icon: string;
  unlockedAt: string | null;
  tier?: 'bronze' | 'silver' | 'gold';
  compact?: boolean;
}

const TIER_STYLES = {
  bronze: 'from-amber-700 to-amber-500',
  silver: 'from-slate-400 to-slate-300',
  gold: 'from-yellow-500 to-amber-400',
};

export function AchievementCard({
  title,
  description,
  icon,
  unlockedAt,
  tier = 'bronze',
  compact = false,
}: AchievementCardProps) {
  const locked = !unlockedAt;

  return (
    <div
      className={`relative flex flex-col items-center rounded-xl border p-3 text-center transition-all ${
        locked
          ? 'border-stone-200 bg-stone-50 grayscale opacity-60'
          : 'border-orange-100 bg-white shadow-sm hover:shadow-md'
      }`}
    >
      <div
        className={`mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br ${TIER_STYLES[tier]} shadow-md`}
      >
        {locked ? (
          <Lock className="h-5 w-5 text-white" />
        ) : (
          <span className="text-2xl">{icon}</span>
        )}
      </div>
      <div className="text-xs font-semibold text-stone-800">{title}</div>
      {!compact && (
        <div className="mt-0.5 text-[10px] text-stone-500 leading-tight">{description}</div>
      )}
      {unlockedAt && (
        <div className="mt-1 text-[9px] text-orange-500 font-medium">
          {format(new Date(unlockedAt), 'MMM d, yyyy')}
        </div>
      )}
    </div>
  );
}
