import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import KitaplarPage from './pages/KitaplarPage';
import AuthPage from './pages/AuthPage';
import KitapDetayPage from './pages/KitapDetayPage';
import OduncPage from './pages/OduncPage';
import KitapFormPage from './pages/KitapFormPage';

function PrivateRoute({ children, adminOnly = false }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/giris" replace />;
  if (adminOnly && user.rol !== 'Admin') return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<KitaplarPage />} />
          <Route path="/giris" element={<AuthPage />} />
          <Route path="/kitap/:id" element={<KitapDetayPage />} />
          <Route
            path="/odunc"
            element={
              <PrivateRoute>
                <OduncPage />
              </PrivateRoute>
            }
          />
          <Route
            path="/kitap-ekle"
            element={
              <PrivateRoute adminOnly>
                <KitapFormPage />
              </PrivateRoute>
            }
          />
          <Route
            path="/kitap-duzenle/:id"
            element={
              <PrivateRoute adminOnly>
                <KitapFormPage />
              </PrivateRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
