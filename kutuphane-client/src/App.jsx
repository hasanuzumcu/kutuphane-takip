import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import Navbar from './components/Navbar';
import KitaplarPage from './pages/KitaplarPage';
import AuthPage from './pages/AuthPage';
import KitapDetayPage from './pages/KitapDetayPage';
import OduncPage from './pages/OduncPage';
import KitapFormPage from './pages/KitapFormPage';
import ProfilPage from './pages/ProfilPage';
import ArkadaslarPage from './pages/ArkadaslarPage';
import Akis from './pages/Akis';
import AdminPanelPage from './pages/AdminPanelPage';

function PrivateRoute({ children, adminOnly = false }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/giris" replace />;
  if (adminOnly && user.rol !== 'Admin') return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <Navbar />
          <Routes>
            <Route
  path="/admin"
  element={
    <PrivateRoute adminOnly>
      <AdminPanelPage />
    </PrivateRoute>
  }
/>
            <Route path="/" element={<KitaplarPage />} />
            <Route path="/giris" element={<AuthPage />} />
            <Route path="/kitap/:id" element={<KitapDetayPage />} />
            <Route
              path="/akis"
              element={
                <PrivateRoute>
                  <Akis />
                </PrivateRoute>
              }
            />
            <Route
              path="/odunc"
              element={
                <PrivateRoute>
                  <OduncPage />
                </PrivateRoute>
              }
            />
            <Route
              path="/arkadaslar"
              element={
                <PrivateRoute>
                  <ArkadaslarPage />
                </PrivateRoute>
              }
            />
            <Route
              path="/profil"
              element={
                <PrivateRoute>
                  <ProfilPage />
                </PrivateRoute>
              }
            />
            <Route
              path="/uye/:id"
              element={
                <PrivateRoute>
                  <ProfilPage />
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
      </ToastProvider>
    </AuthProvider>
  );
}