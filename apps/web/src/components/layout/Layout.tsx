import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Menu,
  Bell,
  LogOut,
  User as UserIcon,
  Settings,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { useUiStore } from '@/stores/uiStore';
import { useAuth } from '@/hooks/useAuth';
import { Sidebar } from './Sidebar';
import { Avatar } from '@/components/ui/Avatar';

function useBreadcrumb() {
  const location = useLocation();
  const segments = location.pathname.split('/').filter(Boolean);

  if (segments.length === 0) return [{ label: 'Dashboard', to: '/' }];

  return [
    { label: 'Home', to: '/' },
    ...segments.map((seg, i) => ({
      label: seg.charAt(0).toUpperCase() + seg.slice(1).replace(/-/g, ' '),
      to: '/' + segments.slice(0, i + 1).join('/'),
    })),
  ];
}

export default function Layout() {
  const { sidebarOpen, toggleSidebar, setSidebarOpen } = useUiStore();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const breadcrumb = useBreadcrumb();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-surface-950 overflow-hidden">
      <div className="hidden lg:flex h-full">
        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      </div>

      <div className="lg:hidden fixed inset-y-0 left-0 z-30" style={{ display: sidebarOpen ? 'flex' : 'none' }}>
        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      </div>

      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
        <header className="flex h-16 shrink-0 items-center gap-3 border-b border-white/8 px-4 lg:px-6 bg-surface-950/80 backdrop-blur-sm z-10">
          <button
            onClick={toggleSidebar}
            className="flex items-center justify-center h-9 w-9 rounded-xl text-gray-400 hover:text-white hover:bg-white/8 transition-colors"
          >
            {sidebarOpen ? (
              <PanelLeftClose className="h-4.5 w-4.5" />
            ) : (
              <PanelLeftOpen className="h-4.5 w-4.5" />
            )}
          </button>

          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden flex items-center justify-center h-9 w-9 rounded-xl text-gray-400 hover:text-white hover:bg-white/8 transition-colors"
          >
            <Menu className="h-4.5 w-4.5" />
          </button>

          <nav className="hidden sm:flex items-center gap-1.5 text-sm">
            {breadcrumb.map((crumb, i) => (
              <span key={crumb.to} className="flex items-center gap-1.5">
                {i > 0 && <ChevronRight className="h-3.5 w-3.5 text-gray-600" />}
                <span
                  className={
                    i === breadcrumb.length - 1
                      ? 'text-white font-medium'
                      : 'text-gray-500 hover:text-gray-300 cursor-pointer transition-colors'
                  }
                  onClick={() => i < breadcrumb.length - 1 && navigate(crumb.to)}
                >
                  {crumb.label}
                </span>
              </span>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <button className="relative flex h-9 w-9 items-center justify-center rounded-xl text-gray-400 hover:text-white hover:bg-white/8 transition-colors">
              <Bell className="h-4.5 w-4.5" />
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-primary-500" />
            </button>

            <DropdownMenu.Root>
              <DropdownMenu.Trigger asChild>
                <button className="flex items-center gap-2.5 rounded-xl px-2 py-1.5 hover:bg-white/8 transition-colors">
                  <Avatar
                    src={user?.photoUrl}
                    firstName={user?.firstName}
                    lastName={user?.lastName}
                    size="sm"
                  />
                  <div className="hidden sm:flex flex-col items-start">
                    <span className="text-sm font-medium text-white leading-tight">
                      {user?.firstName} {user?.lastName}
                    </span>
                    <span className="text-xs text-gray-500 leading-tight capitalize">
                      {user?.role?.toLowerCase().replace('_', ' ')}
                    </span>
                  </div>
                </button>
              </DropdownMenu.Trigger>

              <DropdownMenu.Portal>
                <DropdownMenu.Content
                  className="z-50 min-w-[180px] rounded-xl bg-surface-900 border border-white/10 p-1.5 shadow-glass animate-slide-up"
                  align="end"
                  sideOffset={8}
                >
                  <DropdownMenu.Item
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-gray-300 hover:text-white hover:bg-white/8 cursor-pointer outline-none transition-colors"
                    onClick={() => navigate('/settings')}
                  >
                    <UserIcon className="h-4 w-4" />
                    Profile
                  </DropdownMenu.Item>
                  <DropdownMenu.Item
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-gray-300 hover:text-white hover:bg-white/8 cursor-pointer outline-none transition-colors"
                    onClick={() => navigate('/settings')}
                  >
                    <Settings className="h-4 w-4" />
                    Settings
                  </DropdownMenu.Item>
                  <DropdownMenu.Separator className="my-1 h-px bg-white/8" />
                  <DropdownMenu.Item
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 cursor-pointer outline-none transition-colors"
                    onClick={handleLogout}
                  >
                    <LogOut className="h-4 w-4" />
                    Sign out
                  </DropdownMenu.Item>
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          <motion.div
            key={useLocation().pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="h-full"
          >
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  );
}
