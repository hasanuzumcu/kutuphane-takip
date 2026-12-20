import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const yazarAdiGetir = (k) =>
  k?.yazarAdSoyad ||
  k?.yazarAdi ||
  k?.yazarAd ||
  (typeof k?.yazar === 'string' ? k.yazar : k?.yazar?.adSoyad || k?.yazar?.ad) ||
  '';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [menuAcik, setMenuAcik] = useState(false);
  const [profilMenuAcik, setProfilMenuAcik] = useState(false);
  const [bildirimAcik, setBildirimAcik] = useState(false);

  const [avatarRenk, setAvatarRenk] = useState('#8c1d4f');
  const [avatarIkon, setAvatarIkon] = useState('');
  const [avatarFoto, setAvatarFoto] = useState('');
  const [tema, setTema] = useState(() => localStorage.getItem('tema') || 'light');

  // Genel Arama State'leri
  const [aramaMetni, setAramaMetni] = useState('');
  const [aramaAcik, setAramaAcik] = useState(false);
  const [aramaYukleniyor, setAramaYukleniyor] = useState(false);
  const [bulunanKitaplar, setBulunanKitaplar] = useState([]);
  const [bulunanUyeler, setBulunanUyeler] = useState([]);

  // Bildirim State'leri
  const [bildirimler, setBildirimler] = useState([]);
  const [okunmamisSayisi, setOkunmamisSayisi] = useState(0);

  const profilMenuRef = useRef(null);
  const bildirimRef = useRef(null);
  const aramaRef = useRef(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', tema);
    localStorage.setItem('tema', tema);
  }, [tema]);

  const temaDegistir = () => {
    setTema((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Profil avatar senkronizasyonu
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

  // Bildirimleri getir (her 30 saniyede bir yenile)
  const bildirimleriGetir = async () => {
    if (!user) return;
    try {
      const res = await api.get('/bildirim');
      setBildirimler(res.data.bildirimler || []);
      setOkunmamisSayisi(res.data.okunmamisSayisi || 0);
    } catch {
      // Sessizce geç
    }
  };

  useEffect(() => {
    if (!user) {
      setBildirimler([]);
      setOkunmamisSayisi(0);
      return;
    }
    bildirimleriGetir();
    const interval = setInterval(bildirimleriGetir, 30000);
    return () => clearInterval(interval);
  }, [user]);

  const bildirimMenusuAc = async () => {
    const yeniDurum = !bildirimAcik;
    setBildirimAcik(yeniDurum);
    setProfilMenuAcik(false);
    if (yeniDurum) {
      await bildirimleriGetir();
    }
  };

  const tumunuOkunduYap = async () => {
    try {
      await api.patch('/bildirim/tumunu-oku');
      setOkunmamisSayisi(0);
      setBildirimler((prev) => prev.map((b) => ({ ...b, okunduMu: true })));
    } catch {
      // Sessizce geç
    }
  };

  // Canlı Genel Arama (Kitap + Üye)
  useEffect(() => {
    const temiz = aramaMetni.trim();
    if (temiz.length < 2) {
      setBulunanKitaplar([]);
      setBulunanUyeler([]);
      setAramaYukleniyor(false);
      return;
    }

    const timer = setTimeout(async () => {
      setAramaYukleniyor(true);
      try {
        const istekler = [api.get('/kitaplar', { params: { arama: temiz } })];
        if (user) {
          istekler.push(api.get('/arkadas/ara', { params: { q: temiz } }));
        }

        const sonuclar = await Promise.allSettled(istekler);

        if (sonuclar[0].status === 'fulfilled') {
          const gelen = sonuclar[0].value.data;
          const tumKitaplar = Array.isArray(gelen)
            ? gelen
            : Object.values(gelen || {}).find((v) => Array.isArray(v)) || [];
          const kucuk = temiz.toLowerCase();
          const eslesen = tumKitaplar
            .filter(
              (k) =>
                k.baslik?.toLowerCase().includes(kucuk) ||
                yazarAdiGetir(k).toLowerCase().includes(kucuk)
            )
            .slice(0, 5);
          setBulunanKitaplar(eslesen);
        }

        if (user && sonuclar[1]?.status === 'fulfilled') {
          setBulunanUyeler((sonuclar[1].value.data || []).slice(0, 5));
        } else {
          setBulunanUyeler([]);
        }
      } finally {
        setAramaYukleniyor(false);
      }
    }, 280);

    return () => clearTimeout(timer);
  }, [aramaMetni, user]);

  // Sayfa değişince açık menüleri kapat
  useEffect(() => {
    setMenuAcik(false);
    setProfilMenuAcik(false);
    setBildirimAcik(false);
    setAramaAcik(false);
  }, [location.pathname]);

  // ESC ve dışarı tıklama kontrolleri
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMenuAcik(false);
        setProfilMenuAcik(false);
        setBildirimAcik(false);
        setAramaAcik(false);
      }
    };
    const handleClickOutside = (e) => {
      if (profilMenuRef.current && !profilMenuRef.current.contains(e.target)) {
        setProfilMenuAcik(false);
      }
      if (bildirimRef.current && !bildirimRef.current.contains(e.target)) {
        setBildirimAcik(false);
      }
      if (aramaRef.current && !aramaRef.current.contains(e.target)) {
        setAramaAcik(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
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

        {/* Genel Arama Çubuğu (Kitap & Üye) */}
        <div className="navbar-search-wrapper" ref={aramaRef}>
          <input
            type="text"
            className="navbar-search-input"
            value={aramaMetni}
            onFocus={() => setAramaAcik(true)}
            onChange={(e) => {
              setAramaMetni(e.target.value);
              setAramaAcik(true);
            }}
            placeholder="Kitap, yazar veya @kullaniciadi ara..."
          />

          {aramaAcik && aramaMetni.trim().length >= 2 && (
            <div className="search-results-dropdown">
              {aramaYukleniyor ? (
                <div style={{ padding: '0.85rem', textAlign: 'center', color: 'var(--muted)', fontSize: '0.9rem' }}>
                  Aranıyor...
                </div>
              ) : bulunanKitaplar.length === 0 && bulunanUyeler.length === 0 ? (
                <div style={{ padding: '0.85rem', textAlign: 'center', color: 'var(--muted)', fontSize: '0.9rem' }}>
                  Eşleşen kitap veya üye bulunamadı.
                </div>
              ) : (
                <>
                  {bulunanUyeler.length > 0 && (
                    <div>
                      <div className="search-group-title">Üyeler</div>
                      {bulunanUyeler.map((u) => (
                        <button
                          key={`u-${u.id}`}
                          type="button"
                          className="search-result-item"
                          onClick={() => {
                            setAramaAcik(false);
                            setAramaMetni('');
                            navigate(`/uye/${u.id}`);
                          }}
                        >
                          <div>
                            <div style={{ fontWeight: 600, fontSize: '0.94rem' }}>{u.adSoyad}</div>
                            <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
                              {u.kullaniciAdi ? `@${u.kullaniciAdi}` : 'Üye'}
                            </div>
                          </div>
                          <span className="badge badge-info" style={{ fontSize: '0.75rem', padding: '0.2rem 0.6rem' }}>
                            Profil
                          </span>
                        </button>
                      ))}
                    </div>
                  )}

                  {bulunanKitaplar.length > 0 && (
                    <div style={{ marginTop: bulunanUyeler.length > 0 ? '0.4rem' : 0 }}>
                      <div className="search-group-title">Kitaplar</div>
                      {bulunanKitaplar.map((k) => (
                        <button
                          key={`k-${k.id}`}
                          type="button"
                          className="search-result-item"
                          onClick={() => {
                            setAramaAcik(false);
                            setAramaMetni('');
                            navigate(`/kitap/${k.id}`);
                          }}
                        >
                          <div>
                            <div style={{ fontWeight: 600, fontSize: '0.94rem' }}>{k.baslik}</div>
                            <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
                              {yazarAdiGetir(k)}
                            </div>
                          </div>
                          <span className="badge badge-ok" style={{ fontSize: '0.75rem', padding: '0.2rem 0.6rem' }}>
                            Kitap
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>

        <div className="navbar-right">
          {user && (
            /* Bildirim Zili */
            <div className="notif-wrapper" ref={bildirimRef}>
              <button
                type="button"
                className="notif-btn"
                aria-label="Bildirimler"
                onClick={bildirimMenusuAc}
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                  <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                </svg>
                {okunmamisSayisi > 0 && (
                  <span className="notif-badge">
                    {okunmamisSayisi > 9 ? '9+' : okunmamisSayisi}
                  </span>
                )}
              </button>

              {bildirimAcik && (
                <div className="notif-dropdown">
                  <div className="notif-header">
                    <span>Bildirimler</span>
                    {okunmamisSayisi > 0 && (
                      <button
                        type="button"
                        onClick={tumunuOkunduYap}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'var(--accent)',
                          fontSize: '0.82rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        Tümünü okundu yap
                      </button>
                    )}
                  </div>

                  {bildirimler.length === 0 ? (
                    <div style={{ padding: '1.25rem', textAlign: 'center', color: 'var(--muted)', fontSize: '0.9rem' }}>
                      Henüz bildiriminiz yok.
                    </div>
                  ) : (
                    bildirimler.map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        className={`notif-item ${!b.okunduMu ? 'unread' : ''}`}
                        onClick={() => {
                          setBildirimAcik(false);
                          if (b.link) navigate(b.link);
                        }}
                      >
                        <div style={{ fontSize: '0.92rem', fontWeight: b.okunduMu ? 500 : 700 }}>
                          {b.mesaj}
                        </div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--muted)', marginTop: '0.25rem' }}>
                          {new Date(b.olusturmaTarihi).toLocaleString('tr-TR', {
                            day: '2-digit',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </div>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          )}

          {user ? (
            <div className="profile-menu-wrapper" ref={profilMenuRef}>
              <button
                type="button"
                className="profile-trigger"
                aria-expanded={profilMenuAcik}
                aria-haspopup="menu"
                onClick={() => {
                  setProfilMenuAcik((prev) => !prev);
                  setBildirimAcik(false);
                }}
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
                    className="theme-switch-row"
                    role="menuitemcheckbox"
                    aria-checked={tema === 'dark'}
                    onClick={temaDegistir}
                  >
                    <span>Koyu Mod</span>
                    <span className={`switch-track ${tema === 'dark' ? 'active' : ''}`}>
                      <span className="switch-thumb" />
                    </span>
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
                <Link to="/akis" className={isActive('/akis')}>
                  Sosyal Akış
                </Link>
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
  <>
    <Link to="/admin" className={isActive('/admin')}>
      Admin İstatistik Paneli
    </Link>
    <Link to="/kitap-ekle" className={isActive('/kitap-ekle')}>
      Kitap / Yazar Ekle
    </Link>
  </>
)}
          </nav>
        </div>

        <div className="sidebar-footer">
          <button
            type="button"
            className="theme-switch-sidebar"
            role="switch"
            aria-checked={tema === 'dark'}
            onClick={temaDegistir}
          >
            <span>Koyu Mod</span>
            <span className={`switch-track ${tema === 'dark' ? 'active' : ''}`}>
              <span className="switch-thumb" />
            </span>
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