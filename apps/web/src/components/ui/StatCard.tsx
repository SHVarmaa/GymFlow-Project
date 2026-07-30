import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

const cn = (...args: Parameters<typeof clsx>) => twMerge(clsx(...args));

interface StatCardProps {
  label: string;
  value: string | number;
  trend?: number;
  icon: React.ReactNode;
  iconColor?: 'blue' | 'green' | 'purple' | 'orange' | 'red';
  loading?: boolean;
  prefix?: string;
  suffix?: string;
  index?: number;
}

const iconColors = {
  blue: 'from-blue-500/20 to-blue-600/10 text-blue-400',
  green: 'from-green-500/20 to-green-600/10 text-green-400',
  purple: 'from-purple-500/20 to-purple-600/10 text-purple-400',
  orange: 'from-orange-500/20 to-orange-600/10 text-orange-400',
  red: 'from-red-500/20 to-red-600/10 text-red-400',
};

export function StatCard({
  label,
  value,
  trend,
  icon,
  iconColor = 'blue',
  loading = false,
  prefix,
  suffix,
  index = 0,
}: StatCardProps) {
  if (loading) {
    return (
      <div className="rounded-2xl bg-surface-900 border border-white/8 p-5 animate-pulse">
        <div className="flex items-center justify-between mb-4">
          <div className="h-10 w-10 rounded-xl bg-surface-800" />
          <div className="h-4 w-16 rounded bg-surface-800" />
        </div>
        <div className="h-8 w-24 rounded bg-surface-800 mb-2" />
        <div className="h-3 w-20 rounded bg-surface-800" />
      </div>
    );
  }

  const isPositive = trend !== undefined && trend >= 0;
  const isNegative = trend !== undefined && trend < 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.4 }}
      className="rounded-2xl bg-surface-900 border border-white/8 p-5 hover:border-white/15 transition-all duration-300 group"
      style={{ background: 'linear-gradient(135deg, rgba(30,30,48,0.8) 0%, rgba(10,10,15,0.9) 100%)' }}
    >
      <div className="flex items-start justify-between mb-4">
        <div
          className={cn(
            'flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br',
            iconColors[iconColor]
          )}
        >
          {icon}
        </div>
        {trend !== undefined && (
          <div
            className={cn(
              'flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium',
              isPositive
                ? 'bg-green-500/10 text-green-400'
                : 'bg-red-500/10 text-red-400'
            )}
          >
            {isPositive ? (
              <TrendingUp className="h-3 w-3" />
            ) : (
              <TrendingDown className="h-3 w-3" />
            )}
            {Math.abs(trend)}%
          </div>
        )}
      </div>
      <div className="text-2xl font-bold text-white tracking-tight">
        {prefix}
        {typeof value === 'number' ? value.toLocaleString() : value}
        {suffix && <span className="text-base font-medium text-gray-400 ml-1">{suffix}</span>}
      </div>
      <p className="mt-1 text-sm text-gray-400">{label}</p>
    </motion.div>
  );
}
