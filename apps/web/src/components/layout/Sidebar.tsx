import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  ScanLine,
  Users,
  Dumbbell,
  TrendingUp,
  Camera,
  CreditCard,
  Wallet,
  MessageSquare,
  BarChart3,
  Settings,
  UserCheck,
  ChevronRight,
  Zap,
} from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { useAuth } from '@/hooks/useAuth';
import type { Role } from '@gymflow/shared';

const cn = (...args: Parameters<typeof clsx>) => twMerge(clsx(...args));

interface NavItem {
  label: string;
  to: string;
  icon: React.ReactNode;
  roles?: Role[];
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Overview',
    items: [
      { label: 'Dashboard', to: '/', icon: <LayoutDashboard className="h-4.5 w-4.5" /> },
      { label: 'Attendance', to: '/attendance', icon: <ScanLine className="h-4.5 w-4.5" /> },
    ],
  },
  {
    label: 'Members',
    items: [
      {
        label: 'Members',
        to: '/members',
        icon: <Users className="h-4.5 w-4.5" />,
        roles: ['SUPER_ADMIN', 'ORG_ADMIN', 'BRANCH_OWNER', 'TRAINER'],
      },
      {
        label: 'Trainers',
        to: '/trainers',
        icon: <UserCheck className="h-4.5 w-4.5" />,
        roles: ['SUPER_ADMIN', 'ORG_ADMIN', 'BRANCH_OWNER'],
      },
    ],
  },
  {
    label: 'Training',
    items: [
      { label: 'Workouts', to: '/workouts', icon: <Dumbbell className="h-4.5 w-4.5" /> },
      { label: 'Progress', to: '/progress', icon: <TrendingUp className="h-4.5 w-4.5" /> },
      { label: 'Transformation', to: '/transformation', icon: <Camera className="h-4.5 w-4.5" /> },
    ],
  },
  {
    label: 'Finance',
    items: [
      {
        label: 'Subscriptions',
        to: '/subscriptions',
        icon: <CreditCard className="h-4.5 w-4.5" />,
        roles: ['SUPER_ADMIN', 'ORG_ADMIN', 'BRANCH_OWNER'],
      },
      {
        label: 'Payments',
        to: '/payments',
        icon: <Wallet className="h-4.5 w-4.5" />,
        roles: ['SUPER_ADMIN', 'ORG_ADMIN', 'BRANCH_OWNER'],
      },
    ],
  },
  {
    label: 'Community',
    items: [
      { label: 'Feed', to: '/community', icon: <MessageSquare className="h-4.5 w-4.5" /> },
    ],
  },
  {
    label: 'Analytics',
    items: [
      {
        label: 'Reports',
        to: '/reports',
        icon: <BarChart3 className="h-4.5 w-4.5" />,
        roles: ['SUPER_ADMIN', 'ORG_ADMIN', 'BRANCH_OWNER'],
      },
    ],
  },
  {
    label: 'System',
    items: [
      {
        label: 'Settings',
        to: '/settings',
        icon: <Settings className="h-4.5 w-4.5" />,
        roles: ['SUPER_ADMIN', 'ORG_ADMIN', 'BRANCH_OWNER'],
      },
    ],
  },
];

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

function NavItemComp({ item, open }: { item: NavItem; open: boolean }) {
  const location = useLocation();
  const isActive = item.to === '/' ? location.pathname === '/' : location.pathname.startsWith(item.to);

  return (
    <NavLink
      to={item.to}
      className={cn(
        'group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150',
        isActive
          ? 'bg-primary-500/15 text-primary-400'
          : 'text-gray-400 hover:bg-white/5 hover:text-gray-200'
      )}
    >
      {isActive && (
        <motion.div
          layoutId="sidebar-active"
          className="absolute inset-0 rounded-xl bg-primary-500/10 border border-primary-500/20"
          transition={{ type: 'spring', bounce: 0.2, duration: 0.4 }}
        />
      )}
      <span className="relative z-10 shrink-0">{item.icon}</span>
      <AnimatePresence initial={false}>
        {open && (
          <motion.span
            initial={{ opacity: 0, width: 0 }}
            animate={{ opacity: 1, width: 'auto' }}
            exit={{ opacity: 0, width: 0 }}
            transition={{ duration: 0.2 }}
            className="relative z-10 overflow-hidden whitespace-nowrap"
          >
            {item.label}
          </motion.span>
        )}
      </AnimatePresence>
      {isActive && open && (
        <ChevronRight className="relative z-10 ml-auto h-3.5 w-3.5 text-primary-400" />
      )}
    </NavLink>
  );
}

export function Sidebar({ open, onClose }: SidebarProps) {
  const { isAuthorized } = useAuth();

  const filteredGroups = NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => !item.roles || isAuthorized(item.roles)),
  })).filter((group) => group.items.length > 0);

  return (
    <>
      {!open && (
        <div
          className="fixed inset-0 z-20 bg-black/40 lg:hidden"
          onClick={onClose}
        />
      )}

      <motion.aside
        animate={{ width: open ? 240 : 68 }}
        transition={{ type: 'spring', bounce: 0, duration: 0.35 }}
        className="flex flex-col h-full bg-surface-950 border-r border-white/8 overflow-hidden shrink-0"
      >
        <div className="flex h-16 items-center px-4 border-b border-white/8 shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-accent-500">
              <Zap className="h-4 w-4 text-white" />
            </div>
            <AnimatePresence initial={false}>
              {open && (
                <motion.div
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: 'auto' }}
                  exit={{ opacity: 0, width: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <span className="whitespace-nowrap text-base font-bold text-white">GymFlow</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto overflow-x-hidden py-3 px-2 space-y-5">
          {filteredGroups.map((group) => (
            <div key={group.label}>
              <AnimatePresence initial={false}>
                {open && (
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-widest text-gray-600"
                  >
                    {group.label}
                  </motion.p>
                )}
              </AnimatePresence>
              <div className="space-y-0.5">
                {group.items.map((item) => (
                  <NavItemComp key={item.to} item={item} open={open} />
                ))}
              </div>
            </div>
          ))}
        </nav>
      </motion.aside>
    </>
  );
}
