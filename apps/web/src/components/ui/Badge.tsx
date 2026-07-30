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
  active: 'bg-accent-500/15 text-accent-400 border-accent-500/30',
  inactive: 'bg-gray-500/15 text-gray-400 border-gray-500/30',
  expired: 'bg-red-500/15 text-red-400 border-red-500/30',
  paused: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/30',
  cancelled: 'bg-gray-500/15 text-gray-500 border-gray-500/30',
  pending: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/30',
  success: 'bg-accent-500/15 text-accent-400 border-accent-500/30',
  failed: 'bg-red-500/15 text-red-400 border-red-500/30',
  refunded: 'bg-purple-500/15 text-purple-400 border-purple-500/30',
  default: 'bg-surface-700 text-gray-300 border-white/10',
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
        <span
          className={cn(
            'h-1.5 w-1.5 rounded-full',
            resolvedVariant === 'active' || resolvedVariant === 'success'
              ? 'bg-accent-400'
              : resolvedVariant === 'expired' || resolvedVariant === 'failed'
              ? 'bg-red-400'
              : resolvedVariant === 'pending' || resolvedVariant === 'paused'
              ? 'bg-yellow-400'
              : 'bg-gray-400'
          )}
        />
      )}
      {displayLabel.charAt(0) + displayLabel.slice(1).toLowerCase()}
    </span>
  );
}
