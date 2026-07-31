import { useNavigate } from 'react-router-dom';
import { Shield, Users, User, ChevronRight, Dumbbell } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import type { DemoRole } from '@/stores/authStore';

const GYM_HERO = 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1600&q=80';

export default function DemoLanding() {
  const { selectRole } = useAuthStore();
  const navigate = useNavigate();

  const handleRole = (role: DemoRole) => {
    selectRole(role);
    navigate('/dashboard');
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-white">
      {/* Left: Hero Image */}
      <div className="relative hidden lg:flex w-1/2 flex-col justify-end">
        <img
          src={GYM_HERO}
          alt="Gym"
          className="absolute inset-0 h-full w-full object-cover"
        />
        {/* Dark gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
        {/* Logo + tagline over image */}
        <div className="relative z-10 p-12">
          <div className="flex items-center gap-3 mb-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500 shadow-lg">
              <Dumbbell className="h-5 w-5 text-white" />
            </div>
            <span className="text-3xl font-black text-white">GymFlow</span>
          </div>
          <h2 className="text-4xl font-bold text-white leading-tight mb-3">
            Train Smart.<br />Track Everything.<br />Grow Together.
          </h2>
          <p className="text-white/70 text-lg">
            Enterprise gym management — streaks, workouts, community, all in one place.
          </p>
        </div>
      </div>

      {/* Right: Role selector */}
      <div className="flex w-full lg:w-1/2 flex-col items-center justify-center bg-[#faf9f7] px-8 py-12 overflow-y-auto">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-orange-500">
              <Dumbbell className="h-4 w-4 text-white" />
            </div>
            <span className="text-2xl font-black text-stone-900">GymFlow</span>
          </div>

          <h1 className="text-3xl font-bold text-stone-900 mb-1">Welcome to GymFlow</h1>
          <p className="text-stone-500 mb-8">Select your role to explore the demo</p>

          <div className="flex flex-col gap-4">
            {/* Admin Card */}
            <button
              onClick={() => handleRole('admin')}
              className="group w-full text-left rounded-2xl border border-orange-200 bg-white p-5 shadow-sm hover:shadow-md hover:border-orange-400 transition-all"
              style={{ borderLeft: '4px solid #f97316' }}
            >
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-orange-100">
                  <Shield className="h-6 w-6 text-orange-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-base font-semibold text-stone-900">Arjun Sharma</span>
                    <span className="inline-flex items-center rounded-full bg-orange-100 px-2 py-0.5 text-xs font-semibold text-orange-700">Org Admin</span>
                  </div>
                  <p className="text-sm text-stone-500 mt-0.5">Full platform access — members, finances, reports & settings</p>
                </div>
                <ChevronRight className="h-5 w-5 text-orange-400 group-hover:translate-x-1 transition-transform shrink-0" />
              </div>
              <div className="mt-4">
                <div className="rounded-xl bg-orange-500 px-4 py-2.5 text-center text-sm font-semibold text-white group-hover:bg-orange-600 transition-colors">
                  Sign in as Administrator →
                </div>
              </div>
            </button>

            {/* Trainer Card */}
            <button
              onClick={() => handleRole('trainer')}
              className="group w-full text-left rounded-2xl border border-green-200 bg-white p-5 shadow-sm hover:shadow-md hover:border-green-400 transition-all"
              style={{ borderLeft: '4px solid #16a34a' }}
            >
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-green-100">
                  <Users className="h-6 w-6 text-green-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-base font-semibold text-stone-900">Priya Nair</span>
                    <span className="inline-flex items-center rounded-full bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-700">Certified Trainer</span>
                  </div>
                  <p className="text-sm text-stone-500 mt-0.5">Manage 8 clients, track workouts, monitor arrivals & streaks</p>
                </div>
                <ChevronRight className="h-5 w-5 text-green-400 group-hover:translate-x-1 transition-transform shrink-0" />
              </div>
              <div className="mt-4">
                <div className="rounded-xl bg-green-600 px-4 py-2.5 text-center text-sm font-semibold text-white group-hover:bg-green-700 transition-colors">
                  Sign in as Trainer →
                </div>
              </div>
            </button>

            {/* Member Card */}
            <button
              onClick={() => handleRole('member')}
              className="group w-full text-left rounded-2xl border border-purple-200 bg-white p-5 shadow-sm hover:shadow-md hover:border-purple-400 transition-all"
              style={{ borderLeft: '4px solid #7c3aed' }}
            >
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-purple-100">
                  <User className="h-6 w-6 text-purple-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-base font-semibold text-stone-900">Rahul Verma</span>
                    <span className="inline-flex items-center rounded-full bg-purple-100 px-2 py-0.5 text-xs font-semibold text-purple-700">Premium Member</span>
                  </div>
                  <p className="text-sm text-stone-500 mt-0.5">Your fitness journey — workouts, streaks, progress & community</p>
                </div>
                <ChevronRight className="h-5 w-5 text-purple-400 group-hover:translate-x-1 transition-transform shrink-0" />
              </div>
              <div className="mt-4">
                <div className="rounded-xl bg-purple-600 px-4 py-2.5 text-center text-sm font-semibold text-white group-hover:bg-purple-700 transition-colors">
                  Sign in as Member →
                </div>
              </div>
            </button>
          </div>

          <p className="mt-6 text-center text-xs text-stone-400">No password required for this demo</p>
        </div>
      </div>
    </div>
  );
}
