import { useNavigate } from 'react-router-dom';
import { useAuthStore, type DemoRole } from '@/stores/authStore';
import { LogOut } from 'lucide-react';

const ROLE_CONFIG: { key: DemoRole; label: string; badge: string }[] = [
  { key: 'admin', label: 'Admin', badge: 'bg-blue-200 text-blue-900' },
  { key: 'trainer', label: 'Trainer', badge: 'bg-green-200 text-green-900' },
  { key: 'member', label: 'Member', badge: 'bg-purple-200 text-purple-900' },
];

const ROLE_LABELS: Record<DemoRole, string> = {
  admin: 'Administrator',
  trainer: 'Trainer',
  member: 'Member',
};

export function DemoBar() {
  const { demoRole, selectRole, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleRoleSwitch = (role: DemoRole) => {
    selectRole(role);
    navigate('/dashboard');
  };

  const handleExit = () => {
    logout();
    navigate('/demo');
  };

  return (
    <div className="flex h-10 shrink-0 items-center justify-between gap-2 bg-blue-600 px-3 z-20">
      {/* Left */}
      <div className="flex items-center gap-2 min-w-0">
        <span className="text-sm">💪</span>
        <span className="text-xs font-bold text-white hidden sm:inline">GetFit Demo</span>
        {demoRole && (
          <>
            <span className="text-white/50 text-xs hidden sm:inline">|</span>
            <span className="text-xs text-white/80 hidden sm:inline">
              Role: <span className="font-semibold text-white">{ROLE_LABELS[demoRole]}</span>
            </span>
          </>
        )}
      </div>

      {/* Center: role switcher */}
      <div className="flex items-center gap-1">
        {ROLE_CONFIG.map((r) => (
          <button
            key={r.key}
            onClick={() => handleRoleSwitch(r.key)}
            className={`px-3 py-0.5 rounded-full text-xs font-semibold transition-all ${
              demoRole === r.key
                ? 'bg-white text-blue-600 shadow-sm'
                : 'bg-blue-500 text-white hover:bg-blue-400'
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>

      {/* Right: exit */}
      <button
        onClick={handleExit}
        className="flex items-center gap-1 text-xs text-white/80 hover:text-white transition-colors"
      >
        <LogOut className="h-3 w-3" />
        <span className="hidden sm:inline">Exit</span>
      </button>
    </div>
  );
}
