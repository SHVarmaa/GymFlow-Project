import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Bell, LogOut, Search, Menu, ChevronRight } from 'lucide-react';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { useUiStore } from '@/stores/uiStore';
import { useAuth } from '@/hooks/useAuth';
import { useAuthStore } from '@/stores/authStore';
import { Sidebar } from './Sidebar';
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
  const { user } = useAuth();
  const { logout } = useAuthStore();
  const navigate = useNavigate();
  const breadcrumb = useBreadcrumb();

  const handleLogout = () => {
    logout();
    navigate('/demo');
  };

  const initials = user
    ? `${user.firstName?.[0] ?? ''}${user.lastName?.[0] ?? ''}`.toUpperCase()
    : 'U';

  return (
    <div className="flex flex-col h-screen overflow-hidden" style={{ background: '#faf9f7' }}>
      {/* Demo bar at top */}
      <DemoBar />

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar — desktop */}
        <div className="hidden lg:flex h-full">
          <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        </div>

        {/* Sidebar — mobile overlay */}
        {sidebarOpen && (
          <div className="lg:hidden fixed inset-0 z-30 flex">
            <div className="fixed inset-0 bg-black/40" onClick={() => setSidebarOpen(false)} />
            <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
          </div>
        )}

        {/* Main content */}
        <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
          {/* Top navbar */}
          <header className="flex h-14 shrink-0 items-center gap-3 border-b border-orange-100 bg-white px-4 lg:px-6 shadow-sm z-10">
            {/* Mobile menu */}
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden flex items-center justify-center h-8 w-8 rounded-lg text-stone-500 hover:text-stone-900 hover:bg-orange-50 transition-colors"
            >
              <Menu className="h-4.5 w-4.5" />
            </button>
            {/* Desktop sidebar toggle */}
            <button
              onClick={toggleSidebar}
              className="hidden lg:flex items-center justify-center h-8 w-8 rounded-lg text-stone-500 hover:text-stone-900 hover:bg-orange-50 transition-colors"
            >
              <Menu className="h-4.5 w-4.5" />
            </button>

            {/* Breadcrumb */}
            <nav className="hidden sm:flex items-center gap-1.5 text-sm">
              {breadcrumb.map((crumb, i) => (
                <span key={crumb.to} className="flex items-center gap-1.5">
                  {i > 0 && <ChevronRight className="h-3.5 w-3.5 text-stone-300" />}
                  <span
                    className={
                      i === breadcrumb.length - 1
                        ? 'text-orange-600 font-semibold'
                        : 'text-stone-400 hover:text-stone-700 cursor-pointer transition-colors'
                    }
                    onClick={() => i < breadcrumb.length - 1 && navigate(crumb.to)}
                  >
                    {crumb.label}
                  </span>
                </span>
              ))}
            </nav>

            <div className="ml-auto flex items-center gap-2">
              {/* Search */}
              <div className="hidden md:flex items-center gap-2 rounded-lg border border-stone-200 bg-stone-50 px-3 py-1.5 focus-within:border-orange-400 focus-within:ring-1 focus-within:ring-orange-200 transition-all">
                <Search className="h-3.5 w-3.5 text-stone-400" />
                <input
                  type="text"
                  placeholder="Search..."
                  className="bg-transparent text-sm text-stone-700 placeholder:text-stone-400 outline-none w-32"
                />
              </div>

              {/* Bell */}
              <button className="relative flex h-8 w-8 items-center justify-center rounded-lg text-stone-500 hover:text-stone-900 hover:bg-orange-50 transition-colors">
                <Bell className="h-4 w-4" />
                <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-orange-500" />
              </button>

              {/* User dropdown */}
              <DropdownMenu.Root>
                <DropdownMenu.Trigger asChild>
                  <button className="flex items-center gap-2 rounded-lg px-2 py-1 hover:bg-orange-50 transition-colors">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-orange-500 text-xs font-bold text-white">
                      {initials}
                    </div>
                    <div className="hidden sm:flex flex-col items-start">
                      <span className="text-sm font-medium text-stone-900 leading-tight">
                        {user?.firstName} {user?.lastName}
                      </span>
                      <span className="text-xs text-stone-500 leading-tight capitalize">
                        {user?.role?.toLowerCase().replace(/_/g, ' ')}
                      </span>
                    </div>
                  </button>
                </DropdownMenu.Trigger>
                <DropdownMenu.Portal>
                  <DropdownMenu.Content
                    className="z-50 min-w-[180px] rounded-xl bg-white border border-orange-100 p-1.5 shadow-lg animate-slide-up"
                    align="end"
                    sideOffset={8}
                  >
                    <DropdownMenu.Item
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-stone-700 hover:text-stone-900 hover:bg-orange-50 cursor-pointer outline-none transition-colors"
                      onClick={() => navigate('/settings')}
                    >
                      Settings
                    </DropdownMenu.Item>
                    <DropdownMenu.Separator className="my-1 h-px bg-stone-100" />
                    <DropdownMenu.Item
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50 cursor-pointer outline-none transition-colors"
                      onClick={handleLogout}
                    >
                      <LogOut className="h-4 w-4" />
                      Switch Role
                    </DropdownMenu.Item>
                  </DropdownMenu.Content>
                </DropdownMenu.Portal>
              </DropdownMenu.Root>
            </div>
          </header>

          {/* Page content */}
          <main className="flex-1 overflow-y-auto" style={{ background: '#faf9f7' }}>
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
