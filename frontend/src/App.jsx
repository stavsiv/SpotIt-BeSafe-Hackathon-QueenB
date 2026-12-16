import { Navigate, Route, Routes } from 'react-router-dom';
import { GuestOnly, RequireAuth, RequireRole } from './routes/Guards';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import HomePage from './pages/HomePage';
import OperatorPage from './pages/OperatorPage';
import OperatorReportPage from './pages/OperatorReportPage';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<GuestOnly><LoginPage /></GuestOnly>} />
      <Route path="/register" element={<GuestOnly><RegisterPage /></GuestOnly>} />
      <Route path="/operator" element={<RequireRole role="operator"><OperatorPage /></RequireRole>} />
      <Route path="/operator/report" element={<RequireRole role="operator"><OperatorReportPage /></RequireRole>} />
      <Route path="/" element={<RequireAuth><HomePage /></RequireAuth>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
