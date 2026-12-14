import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function KitapDetayPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [kitap, setKitap] = useState(null);
  const [hata, setHata] = useState('');
  const [mesaj, setMesaj] = useState('');

  const detayiGetir = async () => {
    try {
      const res = await api.get(`/kitaplar/${id}`);
      setKitap(res.data);
    } catch {
      setHata('Kitap bulunamadi.');
    }
  };

  useEffect(() => {
    detayiGetir();
  }, [id]);

  const handleOduncAl = async () => {
    setHata('');
    setMesaj('');
    try {
      const res = await api.post('/odunc', { kitapId: Number(id) });
      setMesaj(res.data.mesaj || 'Kitap odunc alindi.');
      detayiGetir();
    } catch (err) {
      setHata(err.response?.data?.mesaj || 'Odunc alma sirasinda hata olustu.');
    }
  };

  const handleSil = async () => {
    if (!window.confirm('Bu kitabi silmek istediginize emin misiniz?')) return;
    try {
      await api.delete(`/kitaplar/${id}`);
      navigate('/');
    } catch (err) {
      setHata(err.response?.data?.mesaj || 'Silme islemi basarisiz.');
    }
  };

  if (hata && !kitap) {
    return (
      <main className="container">
        <div className="error-box" role="alert">{hata}</div>
        <Link to="/" className="btn btn-secondary">Kataloga Don</Link>
      </main>
    );
  }

  if (!kitap) return <main className="container"><p>Yukleniyor...</p></main>;

  return (
    <main className="container" style={{ maxWidth: '720px' }}>
      <article className="card">
        <Link to="/" style={{ color: 'var(--primary)', textDecoration: 'none', fontSize: '0.9rem' }}>
          &larr; Kataloga Don
        </Link>

        <h1 style={{ fontSize: '1.6rem', margin: '0.75rem 0 0.25rem' }}>{kitap.baslik}</h1>
        <p style={{ color: 'var(--muted)', marginBottom: '1rem' }}>Yazar: <strong>{kitap.yazarAdi}</strong></p>

        {hata && <div className="error-box" role="alert">{hata}</div>}
        {mesaj && <div className="success-box" role="status">{mesaj}</div>}

        <dl style={{ display: 'grid', gridTemplateColumns: '140px 1fr', rowGap: '0.5rem', marginBottom: '1.25rem' }}>
          <dt><strong>ISBN:</strong></dt><dd>{kitap.isbn}</dd>
          <dt><strong>Kategori:</strong></dt><dd>{kitap.kategori}</dd>
          <dt><strong>Yayin Yili:</strong></dt><dd>{kitap.yayinYili}</dd>
          <dt><strong>Stok Durumu:</strong></dt>
          <dd>
            <span className={`badge ${kitap.mevcutAdet > 0 ? 'badge-ok' : 'badge-warn'}`}>
              {kitap.mevcutAdet} / {kitap.toplamAdet} mevcut
            </span>
          </dd>
        </dl>

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          {user ? (
            <button
              className="btn btn-primary"
              disabled={kitap.mevcutAdet <= 0}
              onClick={handleOduncAl}
            >
              {kitap.mevcutAdet > 0 ? 'Odunc Al (14 Gun)' : 'Stokta Yok'}
            </button>
          ) : (
            <Link to="/giris" className="btn btn-primary">Odunc Almak Icin Giris Yap</Link>
          )}

          {user?.rol === 'Admin' && (
            <>
              <Link to={`/kitap-duzenle/${kitap.id}`} className="btn btn-secondary">Duzenle</Link>
              <button className="btn btn-danger" onClick={handleSil}>Sil</button>
            </>
          )}
        </div>
      </article>
    </main>
  );
}
