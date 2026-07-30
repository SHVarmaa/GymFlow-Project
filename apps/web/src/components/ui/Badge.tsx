import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { SubscriptionStatus, PaymentStatus } from '@gymflow/shared';

const cn = (...args: Parameters<typeof clsx>) => twMerge(clsx(...args));

type BadgeVariant =
  | 'active'
  | 'inactive'
  | 'expired'
  | 'paused'
  | 'cancelled'
  | 'pending'
  | 'success'
  | 'failed'
  | 'refunded'
  | 'default';

const variantStyles: Record<BadgeVariant, string> = {
  active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  inactive: 'bg-gray-100 text-gray-600 border-gray-200',
  expired: 'bg-red-50 text-red-700 border-red-200',
  paused: 'bg-amber-50 text-amber-700 border-amber-200',
  cancelled: 'bg-gray-100 text-gray-500 border-gray-200',
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  failed: 'bg-red-50 text-red-700 border-red-200',
  refunded: 'bg-purple-50 text-purple-700 border-purple-200',
  default: 'bg-gray-100 text-gray-600 border-gray-200',
};

const dotColors: Record<BadgeVariant, string> = {
  active: 'bg-emerald-500',
  inactive: 'bg-gray-400',
  expired: 'bg-red-500',
  paused: 'bg-amber-500',
  cancelled: 'bg-gray-400',
  pending: 'bg-amber-500',
  success: 'bg-emerald-500',
  failed: 'bg-red-500',
  refunded: 'bg-purple-500',
  default: 'bg-gray-400',
};

const statusMap: Record<SubscriptionStatus | PaymentStatus | string, BadgeVariant> = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  EXPIRED: 'expired',
  PAUSED: 'paused',
  CANCELLED: 'cancelled',
  PENDING: 'pending',
  SUCCESS: 'success',
  FAILED: 'failed',
  REFUNDED: 'refunded',
};

interface BadgeProps {
  status?: SubscriptionStatus | PaymentStatus | string;
  variant?: BadgeVariant;
  label?: string;
  className?: string;
  dot?: boolean;
}

export function Badge({ status, variant, label, className, dot = false }: BadgeProps) {
  const resolvedVariant = variant ?? (status ? (statusMap[status] ?? 'default') : 'default');
  const displayLabel = label ?? status ?? '';

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border',
        variantStyles[resolvedVariant],
        className
      )}
    >
      {dot && (
        <span className={cn('h-1.5 w-1.5 rounded-full', dotColors[resolvedVariant])} />
      )}
      {displayLabel.charAt(0) + displayLabel.slice(1).toLowerCase()}
    </span>
  );
}
