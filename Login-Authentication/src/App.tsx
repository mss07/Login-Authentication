import { BrowserRouter, Routes, Route } from 'react-router-dom';
import LoginPage2 from './pages/LoginPagedummy';
import DashboardPage from './pages/dashboardPage';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LoginPage2 />} />

        {/* Protected Routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardPage />} />
        </Route>

      </Routes>
    </BrowserRouter>
  );
}

export default App
