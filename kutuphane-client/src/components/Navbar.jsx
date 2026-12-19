import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuAcik, setMenuAcik] = useState(false);
  const [profilMenuAcik, setProfilMenuAcik] = useState(false);
  const [avatarRenk, setAvatarRenk] = useState('#8c1d4f');
  const [avatarIkon, setAvatarIkon] = useState('');
  const [avatarFoto, setAvatarFoto] = useState('');
  const [tema, setTema] = useState(() => localStorage.getItem('tema') || 'light');
  const profilMenuRef = useRef(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', tema);
    localStorage.setItem('tema', tema);
  }, [tema]);

  const temaDegistir = () => {
    setTema((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const profilAyarlariniYukle = () => {
    if (!user?.email) {
      setAvatarRenk('#8c1d4f');
      setAvatarIkon('');
      setAvatarFoto('');
      return;
    }
    const kayitli = localStorage.getItem(`profil_ayar_${user.email}`);
    if (kayitli) {
      try {
        const veri = JSON.parse(kayitli);
        setAvatarRenk(veri.avatarRenk || '#8c1d4f');
        setAvatarIkon(veri.avatarIkon || '');
        setAvatarFoto(veri.avatarFoto || '');
      } catch {
        setAvatarRenk('#8c1d4f');
        setAvatarIkon('');
        setAvatarFoto('');
      }
    } else {
      setAvatarRenk('#8c1d4f');
      setAvatarIkon('');
      setAvatarFoto('');
    }
  };

  useEffect(() => {
    profilAyarlariniYukle();
    window.addEventListener('profilGuncellendi', profilAyarlariniYukle);
    return () => window.removeEventListener('profilGuncellendi', profilAyarlariniYukle);
  }, [user]);

  useEffect(() => {
    setMenuAcik(false);
    setProfilMenuAcik(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMenuAcik(false);
        setProfilMenuAcik(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profilMenuRef.current && !profilMenuRef.current.contains(e.target)) {
        setProfilMenuAcik(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    setMenuAcik(false);
    setProfilMenuAcik(false);
    logout();
    navigate('/giris');
  };

  const basHarfler = (adSoyad) => {
    if (!adSoyad) return '?';
    return adSoyad
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0].toUpperCase())
      .join('');
  };

  const isActive = (path) => (location.pathname === path ? 'sidebar-link active' : 'sidebar-link');

  const avatarStil = {
    backgroundColor: avatarRenk,
    fontSize: avatarIkon ? '1.15rem' : '0.95rem',
    overflow: 'hidden',
  };

  const avatarRender = () =>
    avatarFoto ? (
      <img
        src={avatarFoto}
        alt={user?.adSoyad}
        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
      />
    ) : (
      avatarIkon || basHarfler(user?.adSoyad)
    );

  return (
    <>
      <header className="navbar">
        <div className="navbar-left">
          <button
            type="button"
            className="menu-btn"
            aria-label="Menüyü Aç"
            onClick={() => setMenuAcik(true)}
          >
            &#9776;
          </button>
          <Link to="/" className="brand-title">
            Kütüphane Ödünç Takip Sistemi
          </Link>
        </div>

        <div className="navbar-right">
          {user ? (
            <div className="profile-menu-wrapper" ref={profilMenuRef}>
              <button
                type="button"
                className="profile-trigger"
                aria-expanded={profilMenuAcik}
                aria-haspopup="menu"
                onClick={() => setProfilMenuAcik((prev) => !prev)}
              >
                <span className="avatar-circle" style={avatarStil}>
                  {avatarRender()}
                </span>
                <span>{user.adSoyad}</span>
                <span style={{ fontSize: '0.75rem', opacity: 0.8 }}>
                  {profilMenuAcik ? '▲' : '▼'}
                </span>
              </button>

              {profilMenuAcik && (
                <div className="profile-dropdown" role="menu">
                  <Link
                    to="/profil"
                    className="profile-dropdown-item"
                    role="menuitem"
                    onClick={() => setProfilMenuAcik(false)}
                  >
                    Profilim
                  </Link>

                  <button
                    type="button"
                    className="profile-dropdown-item"
                    role="menuitem"
                    onClick={temaDegistir}
                  >
                    {tema === 'dark' ? '☀️ Açık Mod' : '🌙 Koyu Mod'}
                  </button>

                  <button
                    type="button"
                    className="profile-dropdown-item danger"
                    role="menuitem"
                    onClick={handleLogout}
                  >
                    Çıkış Yap
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/giris" className="btn btn-accent" style={{ padding: '0.55rem 1.1rem', fontSize: '0.92rem' }}>
              Giriş / Üye Ol
            </Link>
          )}
        </div>
      </header>

      <div
        className={`sidebar-overlay ${menuAcik ? 'open' : ''}`}
        onClick={() => setMenuAcik(false)}
      />

      <aside className={`sidebar-drawer ${menuAcik ? 'open' : ''}`} aria-label="Yan Menü">
        <div>
          <div className="sidebar-header">
            <span style={{ fontWeight: 700, fontSize: '1.1rem' }}>Menü</span>
            <button
              type="button"
              className="menu-btn"
              aria-label="Menüyü Kapat"
              onClick={() => setMenuAcik(false)}
              style={{ width: '36px', height: '36px', fontSize: '1.1rem' }}
            >
              &#10005;
            </button>
          </div>

          {user && (
            <div className="sidebar-user">
              <span className="avatar-circle" style={avatarStil}>
                {avatarRender()}
              </span>
              <div style={{ overflow: 'hidden' }}>
                <div style={{ fontWeight: 700, fontSize: '0.98rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {user.adSoyad}
                </div>
                <div style={{ fontSize: '0.82rem', color: '#f3c4d9' }}>
                  {user.kullaniciAdi ? `@${user.kullaniciAdi}` : user.rol === 'Uye' ? 'Üye' : user.rol}
                </div>
              </div>
            </div>
          )}

          <nav className="sidebar-nav">
            <Link to="/" className={isActive('/')}>
              Kütüphane Kataloğu
            </Link>
            {user && (
              <>
                <Link to="/odunc" className={isActive('/odunc')}>
                  {user.rol === 'Admin' ? 'Tüm Ödünç Kayıtları' : 'Ödünç Kayıtlarım'}
                </Link>
                <Link to="/arkadaslar" className={isActive('/arkadaslar')}>
                  Arkadaşlarım
                </Link>
                <Link to="/profil" className={isActive('/profil')}>
                  Profilim & Ayarlar
                </Link>
              </>
            )}
            {user?.rol === 'Admin' && (
              <Link to="/kitap-ekle" className={isActive('/kitap-ekle')}>
                Kitap / Yazar Ekle
              </Link>
            )}
          </nav>
        </div>

        <div className="sidebar-footer">
          <button
            type="button"
            className="theme-toggle-sidebar"
            onClick={temaDegistir}
          >
            {tema === 'dark' ? '☀️ Açık Moda Geç' : '🌙 Koyu Moda Geç'}
          </button>

          {user ? (
            <button
              type="button"
              className="btn btn-accent"
              style={{ width: '100%' }}
              onClick={handleLogout}
            >
              Çıkış Yap
            </button>
          ) : (
            <Link to="/giris" className="btn btn-accent" style={{ width: '100%' }}>
              Giriş / Üye Ol
            </Link>
          )}
        </div>
      </aside>
    </>
  );
}