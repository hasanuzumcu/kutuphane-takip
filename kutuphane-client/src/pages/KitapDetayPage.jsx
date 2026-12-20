import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const yazarAdiGetir = (k) =>
  k?.yazarAdSoyad ||
  k?.yazarAdi ||
  k?.yazarAd ||
  (typeof k?.yazar === 'string' ? k.yazar : k?.yazar?.adSoyad || k?.yazar?.ad) ||
  'Bilinmeyen Yazar';

export default function KitapDetayPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { toastGoster } = useToast();
  const navigate = useNavigate();

  const [kitap, setKitap] = useState(null);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [islemde, setIslemde] = useState(false);

  const kitabiGetir = async () => {
    try {
      const res = await api.get(`/kitaplar/${id}`);
      setKitap(res.data);
    } catch {
      toastGoster('Kitap bilgileri yüklenemedi.', 'error');
    } finally {
      setYukleniyor(false);
    }
  };

  useEffect(() => {
    kitabiGetir();
  }, [id]);

  const handleOduncAl = async () => {
    if (!user) {
      navigate('/giris');
      return;
    }
    setIslemde(true);
    try {
      const res = await api.post('/odunc', { kitapId: Number(id) });
      toastGoster(res.data?.mesaj || 'Kitap ödünç alındı.', 'success');
      await kitabiGetir();
    } catch (err) {
      toastGoster(err.response?.data?.mesaj || 'Ödünç alma işlemi başarısız.', 'error');
    } finally {
      setIslemde(false);
    }
  };

  const handleSil = async () => {
    if (!window.confirm('Bu kitabı katalogdan silmek istediğinize emin misiniz?')) return;
    setIslemde(true);
    try {
      await api.delete(`/kitaplar/${id}`);
      toastGoster('Kitap katalogdan silindi.', 'info');
      navigate('/');
    } catch (err) {
      toastGoster(err.response?.data?.mesaj || 'Kitap silinemedi.', 'error');
      setIslemde(false);
    }
  };

  if (yukleniyor) {
    return (
      <main className="container" style={{ maxWidth: '820px' }}>
        <div className="card" style={{ color: 'var(--muted)' }}>
          Kitap bilgileri yükleniyor...
        </div>
      </main>
    );
  }

  if (!kitap) {
    return (
      <main className="container" style={{ maxWidth: '820px' }}>
        <div className="card">
          <p style={{ color: 'var(--muted)', marginBottom: '1rem' }}>Kitap bulunamadı.</p>
          <Link to="/" className="btn btn-secondary">
            Kataloğa Dön
          </Link>
        </div>
      </main>
    );
  }

  const musait = (kitap.mevcutAdet ?? 0) > 0;
  const kunyeSatiri = {
    display: 'flex',
    justifyContent: 'space-between',
    gap: '1rem',
    padding: '0.75rem 0',
    borderBottom: '1px solid var(--border)',
    fontSize: '0.94rem',
  };

  return (
    <main className="container" style={{ maxWidth: '820px' }}>
      <div style={{ marginBottom: '1.25rem' }}>
        <Link
          to="/"
          style={{
            fontSize: '0.9rem',
            fontWeight: 600,
            color: 'var(--muted)',
            textDecoration: 'none',
          }}
        >
          ← Kataloğa Dön
        </Link>
      </div>

      <article className="card" style={{ padding: '2rem' }}>
        <header
          style={{
            display: 'flex',
            gap: '1.75rem',
            alignItems: 'flex-start',
            flexWrap: 'wrap',
            paddingBottom: '1.5rem',
            borderBottom: '1px solid var(--border-strong)',
          }}
        >
          {kitap.kapakUrl && (
            <div
              style={{
                width: '170px',
                aspectRatio: '2 / 3',
                flexShrink: 0,
                borderRadius: '10px',
                overflow: 'hidden',
                border: '1px solid var(--border)',
                background: 'var(--bg)',
              }}
            >
              <img
                src={kitap.kapakUrl}
                alt={kitap.baslik}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  display: 'block',
                }}
              />
            </div>
          )}

          <div style={{ flex: 1, minWidth: '240px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.6rem' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--muted)' }}>
                {kitap.kategori || 'Genel'}
              </span>
              <span className={`badge ${musait ? 'badge-ok' : 'badge-info'}`}>
                {musait ? `${kitap.mevcutAdet} adet rafta` : 'Şu an ödünçte'}
              </span>
            </div>

            <h1 style={{ fontSize: '2rem', fontWeight: 600, lineHeight: 1.25 }}>
              {kitap.baslik}
            </h1>
            <p style={{ fontSize: '1.05rem', color: 'var(--muted)', marginTop: '0.35rem' }}>
              {yazarAdiGetir(kitap)}
            </p>
          </div>
        </header>

        {/* Künye Bilgileri */}
        <section style={{ marginTop: '1.25rem' }}>
          <div style={kunyeSatiri}>
            <span style={{ color: 'var(--muted)' }}>ISBN</span>
            <span style={{ fontFamily: 'monospace', fontWeight: 600 }}>{kitap.isbn || '—'}</span>
          </div>
          <div style={kunyeSatiri}>
            <span style={{ color: 'var(--muted)' }}>Yayın Yılı</span>
            <span style={{ fontWeight: 600 }}>{kitap.yayinYili || '—'}</span>
          </div>
          <div style={kunyeSatiri}>
            <span style={{ color: 'var(--muted)' }}>Toplam / Mevcut Adet</span>
            <span style={{ fontWeight: 600 }}>
              {kitap.mevcutAdet ?? 0} / {kitap.toplamAdet ?? kitap.mevcutAdet ?? 0}
            </span>
          </div>
          {kitap.aciklama && (
            <div style={{ paddingTop: '1rem' }}>
              <div style={{ fontSize: '0.82rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--muted)', marginBottom: '0.4rem' }}>
                Açıklama
              </div>
              <p style={{ fontSize: '0.96rem', lineHeight: 1.7 }}>{kitap.aciklama}</p>
            </div>
          )}
        </section>

        {/* İşlem Butonları */}
        <footer style={{ marginTop: '1.75rem', paddingTop: '1.25rem', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div>
            {user ? (
              <button
                type="button"
                className="btn btn-primary"
                disabled={!musait || islemde}
                onClick={handleOduncAl}
              >
                {islemde ? 'İşleniyor...' : musait ? 'Ödünç Al' : 'Stokta Yok'}
              </button>
            ) : (
              <Link to="/giris" className="btn btn-primary">
                Ödünç Almak İçin Giriş Yap
              </Link>
            )}
          </div>

          {user?.rol === 'Admin' && (
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <Link to={`/kitap-duzenle/${kitap.id}`} className="btn btn-secondary">
                Düzenle
              </Link>
              <button
                type="button"
                className="btn btn-danger"
                disabled={islemde}
                onClick={handleSil}
              >
                Sil
              </button>
            </div>
          )}
        </footer>
      </article>
    </main>
  );
}