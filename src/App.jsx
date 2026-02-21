import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import Layout from './components/Layout.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import QuestsPage from './pages/QuestsPage.jsx';
import StatsPage from './pages/StatsPage.jsx';
import AchievementsPage from './pages/AchievementsPage.jsx';

const ProtectedRoute = ({ children }) => {
  const { player, loading } = useAuth();
  if (loading) return (
    <div className="h-screen flex items-center justify-center bg-void">
      <div className="text-mana-light font-display text-xl animate-pulse">
        Awakening Hunter System...
      </div>
    </div>
  );
  return player ? children : <Navigate to="/login" />;
};

const PublicRoute = ({ children }) => {
  const { player, loading } = useAuth();
  if (loading) return null;
  return !player ? children : <Navigate to="/dashboard" />;
};

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" />} />
      <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />
      <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="quests" element={<QuestsPage />} />
        <Route path="stats" element={<StatsPage />} />
        <Route path="achievements" element={<AchievementsPage />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}
