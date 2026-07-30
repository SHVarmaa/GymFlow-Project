import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Bell,
  LogOut,
  User as UserIcon,
  Settings,
  ChevronRight,
  Menu,
} from 'lucide-react';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { useUiStore } from '@/stores/uiStore';
import { useAuth } from '@/hooks/useAuth';
import { Sidebar } from './Sidebar';
import { Avatar } from '@/components/ui/Avatar';
import { DemoBar } from '@/components/demo/DemoBar';

function useBreadcrumb() {
  const location = useLocation();
  const segments = location.pathname.split('/').filter(Boolean);

  if (segments.length === 0 || segments[0] === 'dashboard') {
    return [{ label: 'Dashboard', to: '/dashboard' }];
  }

  return [
    { label: 'Home', to: '/dashboard' },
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
    navigate('/demo');
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-gray-50">
      {/* Demo bar at the very top */}
      <DemoBar />

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar — desktop */}
        <div className="hidden lg:flex h-full">
          <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        </div>

        {/* Sidebar — mobile overlay */}
        {sidebarOpen && (
          <div className="lg:hidden fixed inset-0 z-30 flex">
            <div className="fixed inset-0 bg-black/30" onClick={() => setSidebarOpen(false)} />
            <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
          </div>
        )}

        {/* Main content */}
        <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
          {/* Top navbar */}
          <header className="flex h-14 shrink-0 items-center gap-3 border-b border-gray-200 bg-white px-4 lg:px-6 shadow-sm z-10">
            {/* Mobile menu button */}
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden flex items-center justify-center h-8 w-8 rounded-lg text-gray-500 hover:text-gray-900 hover:bg-gray-100 transition-colors"
            >
              <Menu className="h-4.5 w-4.5" />
            </button>

            {/* Desktop sidebar toggle */}
            <button
              onClick={toggleSidebar}
              className="hidden lg:flex items-center justify-center h-8 w-8 rounded-lg text-gray-500 hover:text-gray-900 hover:bg-gray-100 transition-colors"
            >
              <Menu className="h-4.5 w-4.5" />
            </button>

            {/* Breadcrumb */}
            <nav className="hidden sm:flex items-center gap-1.5 text-sm">
              {breadcrumb.map((crumb, i) => (
                <span key={crumb.to} className="flex items-center gap-1.5">
                  {i > 0 && <ChevronRight className="h-3.5 w-3.5 text-gray-300" />}
                  <span
                    className={
                      i === breadcrumb.length - 1
                        ? 'text-gray-900 font-medium'
                        : 'text-gray-400 hover:text-gray-700 cursor-pointer transition-colors'
                    }
                    onClick={() => i < breadcrumb.length - 1 && navigate(crumb.to)}
                  >
                    {crumb.label}
                  </span>
                </span>
              ))}
            </nav>

            <div className="ml-auto flex items-center gap-2">
              {/* Notifications */}
              <button className="relative flex h-8 w-8 items-center justify-center rounded-lg text-gray-500 hover:text-gray-900 hover:bg-gray-100 transition-colors">
                <Bell className="h-4.5 w-4.5" />
                <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-blue-500" />
              </button>

              {/* User dropdown */}
              <DropdownMenu.Root>
                <DropdownMenu.Trigger asChild>
                  <button className="flex items-center gap-2 rounded-lg px-2 py-1 hover:bg-gray-100 transition-colors">
                    <Avatar
                      src={user?.photoUrl}
                      firstName={user?.firstName}
                      lastName={user?.lastName}
                      size="sm"
                    />
                    <div className="hidden sm:flex flex-col items-start">
                      <span className="text-sm font-medium text-gray-900 leading-tight">
                        {user?.firstName} {user?.lastName}
                      </span>
                      <span className="text-xs text-gray-500 leading-tight capitalize">
                        {user?.role?.toLowerCase().replace(/_/g, ' ')}
                      </span>
                    </div>
                  </button>
                </DropdownMenu.Trigger>

                <DropdownMenu.Portal>
                  <DropdownMenu.Content
                    className="z-50 min-w-[180px] rounded-xl bg-white border border-gray-200 p-1.5 shadow-lg animate-slide-up"
                    align="end"
                    sideOffset={8}
                  >
                    <DropdownMenu.Item
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-gray-700 hover:text-gray-900 hover:bg-gray-100 cursor-pointer outline-none transition-colors"
                      onClick={() => navigate('/settings')}
                    >
                      <UserIcon className="h-4 w-4" />
                      Profile
                    </DropdownMenu.Item>
                    <DropdownMenu.Item
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-gray-700 hover:text-gray-900 hover:bg-gray-100 cursor-pointer outline-none transition-colors"
                      onClick={() => navigate('/settings')}
                    >
                      <Settings className="h-4 w-4" />
                      Settings
                    </DropdownMenu.Item>
                    <DropdownMenu.Separator className="my-1 h-px bg-gray-100" />
                    <DropdownMenu.Item
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50 cursor-pointer outline-none transition-colors"
                      onClick={handleLogout}
                    >
                      <LogOut className="h-4 w-4" />
                      Change role
                    </DropdownMenu.Item>
                  </DropdownMenu.Content>
                </DropdownMenu.Portal>
              </DropdownMenu.Root>
            </div>
          </header>

          {/* Page content */}
          <main className="flex-1 overflow-y-auto bg-gray-50">
            <motion.div
              key={useLocation().pathname}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className="h-full"
            >
              <Outlet />
            </motion.div>
          </main>
        </div>
      </div>
    </div>
  );
}
