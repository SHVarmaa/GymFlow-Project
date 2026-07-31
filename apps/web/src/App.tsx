import { Routes, Route, Navigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import { useAuthStore } from '@/stores/authStore';

import DemoLanding from '@/pages/demo/DemoLanding';
import Dashboard from '@/pages/dashboard/Dashboard';
import Attendance from '@/pages/attendance/Attendance';
import Members from '@/pages/members/Members';
import MemberProfile from '@/pages/members/MemberProfile';
import Workouts from '@/pages/workout/Workouts';
import Templates from '@/pages/workout/Templates';
import Progress from '@/pages/progress/Progress';
import Transformation from '@/pages/transformation/Transformation';
import Subscriptions from '@/pages/subscriptions/Subscriptions';
import Payments from '@/pages/payments/Payments';
import Community from '@/pages/community/Community';
import Reports from '@/pages/reports/Reports';
import Settings from '@/pages/settings/Settings';
import MyClients from '@/pages/trainers/MyClients';
import Trainers from '@/pages/trainers/Trainers';

function RootRedirect() {
  const { isAuthenticated } = useAuthStore();
  return <Navigate to={isAuthenticated ? '/dashboard' : '/demo'} replace />;
}

export default function App() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        {/* Root redirect */}
        <Route path="/" element={<RootRedirect />} />

        {/* Demo landing — role selector */}
        <Route path="/demo" element={<DemoLanding />} />

        {/* All app routes — no auth guard, DemoBar handles role switching */}
        <Route element={<Layout />}>
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="attendance" element={<Attendance />} />
          <Route path="members" element={<Members />} />
          <Route path="members/:memberId" element={<MemberProfile />} />
          <Route path="workouts" element={<Workouts />} />
          <Route path="workouts/templates" element={<Templates />} />
          <Route path="progress" element={<Progress />} />
          <Route path="transformation" element={<Transformation />} />
          <Route path="subscriptions" element={<Subscriptions />} />
          <Route path="payments" element={<Payments />} />
          <Route path="community" element={<Community />} />
          <Route path="reports" element={<Reports />} />
          <Route path="settings" element={<Settings />} />
          {/* Trainer routes */}
          <Route path="trainers/my-clients" element={<MyClients />} />
          <Route path="trainers" element={<Trainers />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  );
}
