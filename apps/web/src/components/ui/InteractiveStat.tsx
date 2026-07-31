import { useEffect, useRef, useState } from 'react';

interface InteractiveStatProps {
  icon: string;
  value: number;
  label: string;
  trend?: number;
  prefix?: string;
  suffix?: string;
  color?: 'orange' | 'green' | 'amber' | 'red';
}

const COLOR_MAP = {
  orange: { bg: 'bg-orange-100', icon: 'text-orange-600', value: 'text-orange-600', trend: 'text-orange-600 bg-orange-50' },
  green: { bg: 'bg-green-100', icon: 'text-green-600', value: 'text-green-600', trend: 'text-green-600 bg-green-50' },
  amber: { bg: 'bg-amber-100', icon: 'text-amber-600', value: 'text-amber-600', trend: 'text-amber-600 bg-amber-50' },
  red: { bg: 'bg-red-100', icon: 'text-red-600', value: 'text-red-600', trend: 'text-red-600 bg-red-50' },
};

export function InteractiveStat({
  icon,
  value,
  label,
  trend,
  prefix = '',
  suffix = '',
  color = 'orange',
}: InteractiveStatProps) {
  const [displayed, setDisplayed] = useState(0);
  const rafRef = useRef<number | null>(null);
  const colors = COLOR_MAP[color];

  useEffect(() => {
    const duration = 1200;
    const start = Date.now();
    const tick = () => {
      const elapsed = Date.now() - start;
      const t = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplayed(Math.round(eased * value));
      if (t < 1) rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [value]);

  const formatVal = (n: number) => {
    if (n >= 100000) return prefix + (n / 100000).toFixed(1) + 'L' + suffix;
    if (n >= 1000) return prefix + n.toLocaleString('en-IN') + suffix;
    return prefix + n + suffix;
  };

  return (
    <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${colors.bg}`}>
          <span className="text-xl">{icon}</span>
        </div>
        {trend !== undefined && (
          <span className={`text-xs font-semibold rounded-full px-2 py-0.5 ${colors.trend}`}>
            +{trend}%
          </span>
        )}
      </div>
      <div className={`text-3xl font-black ${colors.value} animate-countup`}>
        {formatVal(displayed)}
      </div>
      <div className="mt-1 text-sm text-stone-500">{label}</div>
    </div>
  );
}
