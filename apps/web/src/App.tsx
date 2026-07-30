import { Routes, Route, Navigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import { useAuthStore } from '@/stores/authStore';
import type { Role } from '@gymflow/shared';

import Login from '@/pages/auth/Login';
import Register from '@/pages/auth/Register';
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

function RequireAuth({ children, roles }: { children: React.ReactNode; roles?: Role[] }) {
  const { isAuthenticated, user } = useAuthStore();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (roles && user && !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

function PublicOnly({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore();
  if (isAuthenticated) return <Navigate to="/" replace />;
  return <>{children}</>;
}

export default function App() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route
          path="/login"
          element={
            <PublicOnly>
              <Login />
            </PublicOnly>
          }
        />
        <Route
          path="/register"
          element={
            <PublicOnly>
              <Register />
            </PublicOnly>
          }
        />

        <Route
          element={
            <RequireAuth>
              <Layout />
            </RequireAuth>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="attendance" element={<Attendance />} />
          <Route
            path="members"
            element={
              <RequireAuth roles={['SUPER_ADMIN', 'ORG_ADMIN', 'BRANCH_OWNER', 'TRAINER']}>
                <Members />
              </RequireAuth>
            }
          />
          <Route
            path="members/:memberId"
            element={
              <RequireAuth roles={['SUPER_ADMIN', 'ORG_ADMIN', 'BRANCH_OWNER', 'TRAINER']}>
                <MemberProfile />
              </RequireAuth>
            }
          />
          <Route path="workouts" element={<Workouts />} />
          <Route
            path="workouts/templates"
            element={
              <RequireAuth roles={['SUPER_ADMIN', 'ORG_ADMIN', 'BRANCH_OWNER', 'TRAINER']}>
                <Templates />
              </RequireAuth>
            }
          />
          <Route path="progress" element={<Progress />} />
          <Route path="transformation" element={<Transformation />} />
          <Route
            path="subscriptions"
            element={
              <RequireAuth roles={['SUPER_ADMIN', 'ORG_ADMIN', 'BRANCH_OWNER']}>
                <Subscriptions />
              </RequireAuth>
            }
          />
          <Route
            path="payments"
            element={
              <RequireAuth roles={['SUPER_ADMIN', 'ORG_ADMIN', 'BRANCH_OWNER']}>
                <Payments />
              </RequireAuth>
            }
          />
          <Route path="community" element={<Community />} />
          <Route
            path="reports"
            element={
              <RequireAuth roles={['SUPER_ADMIN', 'ORG_ADMIN', 'BRANCH_OWNER']}>
                <Reports />
              </RequireAuth>
            }
          />
          <Route
            path="settings"
            element={
              <RequireAuth roles={['SUPER_ADMIN', 'ORG_ADMIN', 'BRANCH_OWNER']}>
                <Settings />
              </RequireAuth>
            }
          />
          <Route
            path="trainers"
            element={
              <RequireAuth roles={['SUPER_ADMIN', 'ORG_ADMIN', 'BRANCH_OWNER']}>
                <Members />
              </RequireAuth>
            }
          />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  );
}
