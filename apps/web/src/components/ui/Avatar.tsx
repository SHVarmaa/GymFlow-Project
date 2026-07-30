import * as RadixAvatar from '@radix-ui/react-avatar';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

const cn = (...args: Parameters<typeof clsx>) => twMerge(clsx(...args));

interface AvatarProps {
  src?: string | null;
  firstName?: string;
  lastName?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const sizes = {
  xs: 'h-6 w-6 text-[10px]',
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-12 w-12 text-base',
  xl: 'h-16 w-16 text-lg',
};

function getInitials(firstName?: string, lastName?: string) {
  const f = (firstName?.[0] ?? '').toUpperCase();
  const l = (lastName?.[0] ?? '').toUpperCase();
  return f + l || '?';
}

function hashColor(name: string) {
  const colors = [
    'from-blue-500 to-blue-600',
    'from-purple-500 to-purple-600',
    'from-pink-500 to-pink-600',
    'from-green-500 to-green-600',
    'from-orange-500 to-orange-600',
    'from-cyan-500 to-cyan-600',
    'from-indigo-500 to-indigo-600',
    'from-rose-500 to-rose-600',
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  return colors[hash % colors.length];
}

export function Avatar({ src, firstName, lastName, size = 'md', className }: AvatarProps) {
  const initials = getInitials(firstName, lastName);
  const gradient = hashColor((firstName ?? '') + (lastName ?? ''));

  return (
    <RadixAvatar.Root
      className={cn('relative shrink-0 overflow-hidden rounded-full', sizes[size], className)}
    >
      <RadixAvatar.Image
        src={src ?? undefined}
        alt={`${firstName} ${lastName}`}
        className="h-full w-full object-cover"
      />
      <RadixAvatar.Fallback
        className={cn('flex h-full w-full items-center justify-center bg-gradient-to-br font-semibold text-white', gradient)}
        delayMs={0}
      >
        {initials}
      </RadixAvatar.Fallback>
    </RadixAvatar.Root>
  );
}
