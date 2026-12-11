import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/giris');
  };

  return (
    <header className="navbar">
      <Link to="/" style={{ fontSize: '1.2rem', fontWeight: 700 }}>
        Kutuphane Takip
      </Link>
      <nav className="nav-links" aria-label="Ana Menu">
        <Link to="/">Kitaplar</Link>
        {user && <Link to="/odunc">Odunc Kayitlarim</Link>}
        {user?.rol === 'Admin' && <Link to="/kitap-ekle">Kitap / Yazar Ekle</Link>}
        {user ? (
          <>
            <span className="badge badge-info">{user.adSoyad} ({user.rol})</span>
            <button className="btn btn-secondary" onClick={handleLogout}>Cikis</button>
          </>
        ) : (
          <Link to="/giris" className="btn btn-secondary">Giris / Kayit</Link>
        )}
      </nav>
    </header>
  );
}
