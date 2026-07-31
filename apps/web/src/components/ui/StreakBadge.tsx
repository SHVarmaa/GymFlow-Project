interface StreakBadgeProps {
  streak: number;
  size?: 'sm' | 'md' | 'lg';
}

export function StreakBadge({ streak, size = 'md' }: StreakBadgeProps) {
  if (size === 'sm') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-orange-100 px-2 py-0.5 text-xs font-semibold text-orange-700">
        🔥 {streak}d
      </span>
    );
  }

  if (size === 'md') {
    return (
      <div className="inline-flex items-center gap-2 rounded-xl bg-orange-50 border border-orange-200 px-3 py-2">
        <span className="animate-flame text-xl">🔥</span>
        <div>
          <div className="text-lg font-bold text-orange-600">{streak}</div>
          <div className="text-xs text-orange-500 leading-none">day streak</div>
        </div>
      </div>
    );
  }

  // lg
  return (
    <div className="flex flex-col items-center gap-2 rounded-2xl bg-gradient-to-br from-orange-50 to-amber-50 border border-orange-200 p-6">
      <span className="animate-flame text-5xl">🔥</span>
      <div className="text-6xl font-black text-orange-600 leading-none">{streak}</div>
      <div className="text-sm font-semibold text-orange-500 uppercase tracking-wide">Day Streak</div>
      <div className="text-xs text-stone-500">Keep it up!</div>
    </div>
  );
}
