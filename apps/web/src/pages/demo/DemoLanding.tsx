import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Zap, Shield, Dumbbell, Users, ArrowRight, Check } from 'lucide-react';
import { useAuthStore, type DemoRole } from '@/stores/authStore';

const ROLES: {
  key: DemoRole;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  color: string;
  borderHover: string;
  iconBg: string;
  pill: string;
  features: string[];
}[] = [
  {
    key: 'admin',
    title: 'Admin',
    subtitle: 'Arjun Sharma · FitZone Gyms',
    icon: <Shield className="h-7 w-7" />,
    color: 'text-blue-600',
    borderHover: 'hover:border-blue-300 hover:shadow-blue-100',
    iconBg: 'bg-blue-50 text-blue-600',
    pill: 'bg-blue-50 text-blue-700',
    features: [
      'Full member management',
      'Payment & revenue tracking',
      'Analytics & reports',
      'Settings & plan configuration',
    ],
  },
  {
    key: 'trainer',
    title: 'Trainer',
    subtitle: 'Priya Nair · Senior Trainer',
    icon: <Dumbbell className="h-7 w-7" />,
    color: 'text-green-600',
    borderHover: 'hover:border-green-300 hover:shadow-green-100',
    iconBg: 'bg-green-50 text-green-600',
    pill: 'bg-green-50 text-green-700',
    features: [
      'Member attendance tracking',
      'Workout template creation',
      'Member progress monitoring',
      'Community engagement',
    ],
  },
  {
    key: 'member',
    title: 'Member',
    subtitle: 'Rahul Verma · Annual Plan',
    icon: <Users className="h-7 w-7" />,
    color: 'text-purple-600',
    borderHover: 'hover:border-purple-300 hover:shadow-purple-100',
    iconBg: 'bg-purple-50 text-purple-600',
    pill: 'bg-purple-50 text-purple-700',
    features: [
      'Personal workout tracking',
      'Progress & body measurements',
      'Transformation photos',
      'Community feed',
    ],
  },
];

export default function DemoLanding() {
  const navigate = useNavigate();
  const { selectRole } = useAuthStore();

  const handleSelect = (role: DemoRole) => {
    selectRole(role);
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-5 border-b border-gray-100 bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-green-500 shadow-sm">
            <Zap className="h-4.5 w-4.5 text-white" />
          </div>
          <span className="text-lg font-bold text-gray-900">GymFlow</span>
        </div>
        <a
          href="mailto:hello@gymflow.in"
          className="text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors"
        >
          Contact us →
        </a>
      </header>

      {/* Hero */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-14 max-w-2xl"
        >
          <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 border border-blue-100 px-4 py-1.5 text-sm font-medium text-blue-700 mb-6">
            <Zap className="h-3.5 w-3.5" />
            Interactive Demo
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 leading-tight mb-4">
            Experience GymFlow
            <br />
            <span className="bg-gradient-to-r from-blue-600 to-green-500 bg-clip-text text-transparent">
              as any role
            </span>
          </h1>
          <p className="text-lg text-gray-500 max-w-lg mx-auto">
            Explore the full GymFlow platform with realistic mock data. Pick a role below to get started — no account needed.
          </p>
        </motion.div>

        {/* Role Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-4xl">
          {ROLES.map((role, i) => (
            <motion.div
              key={role.key}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + i * 0.1, duration: 0.4 }}
              className={`group relative bg-white rounded-2xl border-2 border-gray-100 p-7 cursor-pointer transition-all duration-300 hover:shadow-xl ${role.borderHover}`}
              onClick={() => handleSelect(role.key)}
            >
              {/* Icon */}
              <div className={`inline-flex items-center justify-center h-14 w-14 rounded-2xl mb-5 ${role.iconBg}`}>
                {role.icon}
              </div>

              {/* Title */}
              <div className="mb-1">
                <span className={`text-xs font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full ${role.pill}`}>
                  {role.key}
                </span>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mt-3 mb-0.5">{role.title}</h2>
              <p className="text-sm text-gray-400 mb-5">{role.subtitle}</p>

              {/* Features */}
              <ul className="space-y-2.5 mb-7">
                {role.features.map((f) => (
                  <li key={f} className="flex items-center gap-2.5 text-sm text-gray-600">
                    <Check className={`h-4 w-4 shrink-0 ${role.color}`} />
                    {f}
                  </li>
                ))}
              </ul>

              {/* CTA */}
              <button
                className={`flex w-full items-center justify-center gap-2 rounded-xl py-3 px-4 text-sm font-semibold transition-all duration-200 border-2 ${
                  role.key === 'admin'
                    ? 'border-blue-200 text-blue-700 bg-blue-50 hover:bg-blue-600 hover:text-white hover:border-blue-600'
                    : role.key === 'trainer'
                    ? 'border-green-200 text-green-700 bg-green-50 hover:bg-green-600 hover:text-white hover:border-green-600'
                    : 'border-purple-200 text-purple-700 bg-purple-50 hover:bg-purple-600 hover:text-white hover:border-purple-600'
                }`}
              >
                Explore as {role.title}
                <ArrowRight className="h-4 w-4" />
              </button>
            </motion.div>
          ))}
        </div>

        {/* Footer note */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-12 text-sm text-gray-400 text-center"
        >
          All data is simulated — no real API calls are made in this demo.
        </motion.p>
      </div>
    </div>
  );
}
