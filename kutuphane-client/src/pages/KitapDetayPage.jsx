import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function KitapDetayPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { toastGoster } = useToast();
  const navigate = useNavigate();
  const [kitap, setKitap] = useState(null);
  const [hata, setHata] = useState('');

  const detayiGetir = async () => {
    try {
      const res = await api.get(`/kitaplar/${id}`);
      setKitap(res.data);
    } catch {
      setHata('Kitap bulunamadı.');
    }
  };

  useEffect(() => {
    detayiGetir();
  }, [id]);

  const handleOduncAl = async () => {
    try {
      const res = await api.post('/odunc', { kitapId: Number(id) });
      toastGoster(res.data.mesaj || 'Kitap başarıyla ödünç alındı.', 'success');
      detayiGetir();
    } catch (err) {
      toastGoster(err.response?.data?.mesaj || 'Ödünç alma sırasında bir hata oluştu.', 'error');
    }
  };

  const handleSil = async () => {
    if (!window.confirm('Bu kitabı silmek istediğinize emin misiniz?')) return;
    try {
      await api.delete(`/kitaplar/${id}`);
      toastGoster('Kitap başarıyla silindi.', 'info');
      navigate('/');
    } catch (err) {
      toastGoster(err.response?.data?.mesaj || 'Silme işlemi başarısız.', 'error');
    }
  };

  if (hata && !kitap) {
    return (
      <main className="container" style={{ maxWidth: '780px' }}>
        <div className="error-box" role="alert">{hata}</div>
        <Link to="/" className="btn btn-secondary">Kataloğa Dön</Link>
      </main>
    );
  }

  if (!kitap) {
    return (
      <main className="container">
        <p style={{ fontSize: '1.1rem' }}>Yükleniyor...</p>
      </main>
    );
  }

  return (
    <main className="container" style={{ maxWidth: '780px' }}>
      <article className="card" style={{ borderTop: '4px solid var(--accent)' }}>
        <Link to="/" style={{ color: 'var(--accent)', textDecoration: 'none', fontWeight: 600, fontSize: '0.98rem' }}>
          &larr; Kataloğa Dön
        </Link>

        <h1 style={{ fontSize: '2rem', fontWeight: 700, margin: '1rem 0 0.35rem' }}>{kitap.baslik}</h1>
        <p style={{ color: 'var(--muted)', fontSize: '1.1rem', marginBottom: '1.5rem' }}>
          Yazar: <strong style={{ color: 'var(--text)' }}>{kitap.yazarAdi}</strong>
        </p>

        <dl style={{ display: 'grid', gridTemplateColumns: '160px 1fr', rowGap: '0.85rem', marginBottom: '2rem', fontSize: '1.05rem' }}>
          <dt><strong>ISBN:</strong></dt><dd>{kitap.isbn}</dd>
          <dt><strong>Kategori:</strong></dt><dd>{kitap.kategori}</dd>
          <dt><strong>Yayın Yılı:</strong></dt><dd>{kitap.yayinYili}</dd>
          <dt><strong>Stok Durumu:</strong></dt>
          <dd>
            <span className={`badge ${kitap.mevcutAdet > 0 ? 'badge-ok' : 'badge-warn'}`}>
              {kitap.mevcutAdet} / {kitap.toplamAdet} mevcut
            </span>
          </dd>
        </dl>

        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          {user ? (
            <button
              className="btn btn-accent"
              disabled={kitap.mevcutAdet <= 0}
              onClick={handleOduncAl}
            >
              {kitap.mevcutAdet > 0 ? 'Ödünç Al (14 Gün)' : 'Stokta Yok'}
            </button>
          ) : (
            <Link to="/giris" className="btn btn-accent">Ödünç Almak İçin Giriş Yap</Link>
          )}

          {user?.rol === 'Admin' && (
            <>
              <Link to={`/kitap-duzenle/${kitap.id}`} className="btn btn-secondary">Düzenle</Link>
              <button className="btn btn-danger" onClick={handleSil}>Sil</button>
            </>
          )}
        </div>
      </article>
    </main>
  );
}