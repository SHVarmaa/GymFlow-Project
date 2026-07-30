import { useNavigate } from 'react-router-dom';
import { Zap } from 'lucide-react';
import { useAuthStore, type DemoRole } from '@/stores/authStore';

const ROLE_BUTTONS: { key: DemoRole; label: string; active: string; inactive: string }[] = [
  {
    key: 'admin',
    label: 'Admin',
    active: 'bg-blue-600 text-white shadow-sm',
    inactive: 'text-gray-600 hover:bg-gray-200',
  },
  {
    key: 'trainer',
    label: 'Trainer',
    active: 'bg-green-600 text-white shadow-sm',
    inactive: 'text-gray-600 hover:bg-gray-200',
  },
  {
    key: 'member',
    label: 'Member',
    active: 'bg-purple-600 text-white shadow-sm',
    inactive: 'text-gray-600 hover:bg-gray-200',
  },
];

export function DemoBar() {
  const { demoRole, selectRole } = useAuthStore();
  const navigate = useNavigate();

  const handleRoleSwitch = (role: DemoRole) => {
    selectRole(role);
    navigate('/dashboard');
  };

  return (
    <div className="flex h-10 shrink-0 items-center justify-between gap-3 border-b border-gray-200 bg-gray-100 px-4 z-20">
      {/* Left: logo + demo badge */}
      <div className="flex items-center gap-2 min-w-0">
        <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-gradient-to-br from-blue-500 to-green-500">
          <Zap className="h-3 w-3 text-white" />
        </div>
        <span className="text-xs font-semibold text-gray-700 hidden sm:inline">GymFlow</span>
        <span className="text-xs text-gray-400 hidden sm:inline">·</span>
        <span className="text-xs font-medium text-amber-600 bg-amber-50 border border-amber-200 rounded-full px-2 py-0.5 whitespace-nowrap">
          Demo Mode
        </span>
      </div>

      {/* Center: role switcher */}
      <div className="flex items-center gap-1 bg-gray-200 rounded-lg p-0.5">
        {ROLE_BUTTONS.map((btn) => (
          <button
            key={btn.key}
            onClick={() => handleRoleSwitch(btn.key)}
            className={`px-3 py-1 rounded-md text-xs font-semibold transition-all duration-150 ${
              demoRole === btn.key ? btn.active : btn.inactive
            }`}
          >
            {btn.label}
          </button>
        ))}
      </div>

      {/* Right: contact CTA */}
      <a
        href="mailto:hello@gymflow.in"
        className="text-xs font-medium text-blue-600 hover:text-blue-700 transition-colors whitespace-nowrap hidden sm:inline"
      >
        Contact us to get started →
      </a>
    </div>
  );
}
