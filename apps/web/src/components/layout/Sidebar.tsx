import { NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  LayoutDashboard,
  ScanLine,
  Users,
  Dumbbell,
  TrendingUp,
  Camera,
  CreditCard,
  DollarSign,
  Heart,
  BarChart2,
  Settings,
  UserCheck,
  ChevronRight,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useAuthStore } from '@/stores/authStore';
import type { Role } from '@gymflow/shared';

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
    label: 'OVERVIEW',
    items: [
      { label: 'Dashboard', to: '/dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
    ],
  },
  {
    label: 'MY CLIENTS',
    items: [
      { label: 'My Clients', to: '/trainers/my-clients', icon: <Users className="h-4 w-4" />, roles: ['TRAINER'] as Role[] },
    ],
  },
  {
    label: 'MEMBERS',
    items: [
      { label: 'Members', to: '/members', icon: <Users className="h-4 w-4" />, roles: ['ORG_ADMIN', 'BRANCH_OWNER', 'TRAINER'] as Role[] },
      { label: 'Attendance', to: '/attendance', icon: <ScanLine className="h-4 w-4" /> },
      { label: 'Trainers', to: '/trainers', icon: <UserCheck className="h-4 w-4" />, roles: ['ORG_ADMIN', 'BRANCH_OWNER'] as Role[] },
    ],
  },
  {
    label: 'FITNESS',
    items: [
      { label: 'Workouts', to: '/workouts', icon: <Dumbbell className="h-4 w-4" /> },
      { label: 'My Progress', to: '/progress', icon: <TrendingUp className="h-4 w-4" /> },
      { label: 'Body Transformation', to: '/transformation', icon: <Camera className="h-4 w-4" /> },
    ],
  },
  {
    label: 'COMMUNITY',
    items: [
      { label: 'Feed', to: '/community', icon: <Heart className="h-4 w-4" /> },
    ],
  },
  {
    label: 'FINANCE',
    items: [
      { label: 'Subscriptions', to: '/subscriptions', icon: <CreditCard className="h-4 w-4" />, roles: ['ORG_ADMIN', 'BRANCH_OWNER'] as Role[] },
      { label: 'Payments', to: '/payments', icon: <DollarSign className="h-4 w-4" />, roles: ['ORG_ADMIN', 'BRANCH_OWNER'] as Role[] },
      { label: 'Reports', to: '/reports', icon: <BarChart2 className="h-4 w-4" />, roles: ['ORG_ADMIN', 'BRANCH_OWNER'] as Role[] },
    ],
  },
  {
    label: 'SETTINGS',
    items: [
      { label: 'Settings', to: '/settings', icon: <Settings className="h-4 w-4" />, roles: ['ORG_ADMIN', 'BRANCH_OWNER'] as Role[] },
    ],
  },
];

const ROLE_INFO: Record<string, { name: string; role: string; initials: string }> = {
  admin: { name: 'Alex', role: 'Org Admin', initials: 'A' },
  trainer: { name: 'Sam', role: 'Trainer', initials: 'S' },
  member: { name: 'Jordan', role: 'Member', initials: 'J' },
};

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

function NavItemComp({ item, open }: { item: NavItem; open: boolean }) {
  const location = useLocation();
  const isActive =
    item.to === '/dashboard'
      ? location.pathname === '/dashboard'
      : location.pathname.startsWith(item.to);

  return (
    <NavLink
      to={item.to}
      className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 ${
        isActive
          ? 'bg-blue-600 text-white font-semibold'
          : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
      }`}
    >
      <span className="shrink-0">{item.icon}</span>
      <AnimatePresence initial={false}>
        {open && (
          <motion.span
            initial={{ opacity: 0, width: 0 }}
            animate={{ opacity: 1, width: 'auto' }}
            exit={{ opacity: 0, width: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden whitespace-nowrap"
          >
            {item.label}
          </motion.span>
        )}
      </AnimatePresence>
      {isActive && open && (
        <ChevronRight className="ml-auto h-3.5 w-3.5 text-white/70 shrink-0" />
      )}
    </NavLink>
  );
}

export function Sidebar({ open, onClose: _onClose }: SidebarProps) {
  const { isAuthorized } = useAuth();
  const { demoRole } = useAuthStore();

  const filteredGroups = NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => !item.roles || isAuthorized(item.roles)),
  })).filter((group) => group.items.length > 0);

  const persona = demoRole ? ROLE_INFO[demoRole] : null;

  return (
    <motion.aside
      animate={{ width: open ? 240 : 68 }}
      transition={{ type: 'spring', bounce: 0, duration: 0.35 }}
      className="flex flex-col h-full overflow-hidden shrink-0 z-10 bg-white border-r border-gray-200"
    >
      {/* Logo */}
      <div className="flex h-14 items-center px-4 border-b border-gray-200 shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-600 shadow-sm">
            <Dumbbell className="h-4 w-4 text-white" />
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
                <div className="whitespace-nowrap">
                  <div className="text-base font-black text-blue-600">GetFit</div>
                  <div className="text-[10px] text-gray-400 leading-tight">Fitness Platform</div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto overflow-x-hidden py-3 px-2 space-y-4">
        {filteredGroups.map((group) => (
          <div key={group.label}>
            <AnimatePresence initial={false}>
              {open && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="mb-1 px-3 text-[10px] font-semibold uppercase tracking-widest text-gray-400"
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

      {/* User card at bottom */}
      {persona && (
        <div className="border-t border-gray-200 px-3 py-3 shrink-0 bg-white">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
              {persona.initials}
            </div>
            <AnimatePresence initial={false}>
              {open && (
                <motion.div
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: 'auto' }}
                  exit={{ opacity: 0, width: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden min-w-0"
                >
                  <div className="whitespace-nowrap text-sm font-medium text-gray-900 leading-tight">{persona.name}</div>
                  <div className="whitespace-nowrap text-xs text-gray-500 leading-tight">{persona.role}</div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}
    </motion.aside>
  );
}
