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
  blue: 'bg-blue-50 text-blue-600',
  green: 'bg-emerald-50 text-emerald-600',
  purple: 'bg-purple-50 text-purple-600',
  orange: 'bg-orange-50 text-orange-600',
  red: 'bg-red-50 text-red-600',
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
      <div className="rounded-2xl bg-white border border-gray-100 shadow-sm p-5 animate-pulse">
        <div className="flex items-center justify-between mb-4">
          <div className="h-11 w-11 rounded-xl bg-gray-100" />
          <div className="h-4 w-16 rounded bg-gray-100" />
        </div>
        <div className="h-8 w-24 rounded bg-gray-100 mb-2" />
        <div className="h-3 w-20 rounded bg-gray-100" />
      </div>
    );
  }

  const isPositive = trend !== undefined && trend >= 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.4 }}
      className="rounded-2xl bg-white border border-gray-100 shadow-sm p-5 hover:shadow-md transition-all duration-300"
    >
      <div className="flex items-start justify-between mb-4">
        <div className={cn('flex h-11 w-11 items-center justify-center rounded-xl', iconColors[iconColor])}>
          {icon}
        </div>
        {trend !== undefined && (
          <div
            className={cn(
              'flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold',
              isPositive ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'
            )}
          >
            {isPositive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
            {Math.abs(trend)}%
          </div>
        )}
      </div>
      <div className="text-2xl font-bold text-gray-900 tracking-tight">
        {prefix}
        {typeof value === 'number' ? value.toLocaleString() : value}
        {suffix && <span className="text-base font-medium text-gray-400 ml-1">{suffix}</span>}
      </div>
      <p className="mt-1 text-sm text-gray-500">{label}</p>
    </motion.div>
  );
}
