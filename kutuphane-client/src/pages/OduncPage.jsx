import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function OduncPage() {
  const { user } = useAuth();
  const [kayitlar, setKayitlar] = useState([]);
  const [hata, setHata] = useState('');
  const [mesaj, setMesaj] = useState('');

  const kayitlariGetir = async () => {
    try {
      const res = await api.get('/odunc');
      setKayitlar(res.data || []);
    } catch {
      setHata('Odunc kayitlari yuklenemedi.');
    }
  };

  useEffect(() => {
    kayitlariGetir();
  }, []);

  const handleIade = async (id) => {
    setHata('');
    setMesaj('');
    try {
      const res = await api.patch(`/odunc/${id}/iade`);
      setMesaj(res.data.mesaj || 'Kitap iade edildi.');
      kayitlariGetir();
    } catch (err) {
      setHata(err.response?.data?.mesaj || 'Iade islemi basarisiz.');
    }
  };

  return (
    <main className="container">
      <h1 style={{ fontSize: '1.4rem', marginBottom: '1rem' }}>
        {user?.rol === 'Admin' ? 'Tum Odunc Kayitlari' : 'Odunc Kayitlarim'}
      </h1>

      {hata && <div className="error-box" role="alert">{hata}</div>}
      {mesaj && <div className="success-box" role="status">{mesaj}</div>}

      {kayitlar.length === 0 ? (
        <section className="card">
          <p>Henuz odunc kaydiniz bulunmuyor. <Link to="/">Kataloga goz atin</Link>.</p>
        </section>
      ) : (
        <div className="grid">
          {kayitlar.map((k) => (
            <article key={k.id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '0.6rem' }}>
              <div>
                <h2 style={{ fontSize: '1.05rem' }}>{k.kitapBaslik}</h2>
                {user?.rol === 'Admin' && (
                  <p style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>Uye: {k.uyeAdSoyad}</p>
                )}
                <p style={{ fontSize: '0.85rem', marginTop: '0.35rem' }}>
                  <strong>Odunc:</strong> {new Date(k.oduncTarihi).toLocaleDateString('tr-TR')}
                </p>
                <p style={{ fontSize: '0.85rem' }}>
                  <strong>Son Teslim:</strong> {new Date(k.sonTeslimTarihi).toLocaleDateString('tr-TR')}
                </p>
                <div style={{ marginTop: '0.5rem' }}>
                  <span className={`badge ${k.iadeTarihi ? 'badge-ok' : 'badge-warn'}`}>
                    {k.durum}
                  </span>
                </div>
              </div>

              {!k.iadeTarihi && (
                <button className="btn btn-primary" onClick={() => handleIade(k.id)}>
                  Iade Et
                </button>
              )}
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
