import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function OduncPage() {
  const { user } = useAuth();
  const { toastGoster } = useToast();
  const [kayitlar, setKayitlar] = useState([]);

  const kayitlariGetir = async () => {
    try {
      const res = await api.get('/odunc');
      setKayitlar(res.data || []);
    } catch {
      toastGoster('Ödünç kayıtları yüklenemedi.', 'error');
    }
  };

  useEffect(() => {
    kayitlariGetir();
  }, []);

  const handleIade = async (id) => {
    try {
      const res = await api.patch(`/odunc/${id}/iade`);
      toastGoster(res.data.mesaj || 'Kitap başarıyla iade edildi.', 'success');
      kayitlariGetir();
    } catch (err) {
      toastGoster(err.response?.data?.mesaj || 'İade işlemi başarısız.', 'error');
    }
  };

  const durumMetni = (kayit) => {
    if (kayit.iadeTarihi) return 'İade Edildi';
    return 'Ödünç Alındı';
  };

  return (
    <main className="container">
      <h1 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '1.5rem' }}>
        {user?.rol === 'Admin' ? 'Tüm Ödünç Kayıtları' : 'Ödünç Kayıtlarım'}
      </h1>

      {kayitlar.length === 0 ? (
        <section className="card">
          <p style={{ fontSize: '1.05rem' }}>
            Henüz ödünç kaydınız bulunmuyor.{' '}
            <Link to="/" style={{ color: 'var(--accent)', fontWeight: 600 }}>Kataloğa göz atın</Link>.
          </p>
        </section>
      ) : (
        <div className="grid">
          {kayitlar.map((k) => (
            <article
              key={k.id}
              className="card"
              style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1rem' }}
            >
              <div>
                <h2 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                  {k.kitapBaslik}
                </h2>
                {user?.rol === 'Admin' && (
                  <p style={{ fontSize: '0.98rem', color: 'var(--muted)', marginBottom: '0.5rem' }}>
                    Üye: <strong style={{ color: 'var(--text)' }}>{k.uyeAdSoyad}</strong>
                  </p>
                )}
                <p style={{ fontSize: '0.95rem', marginTop: '0.5rem' }}>
                  <strong>Ödünç Tarihi:</strong> {new Date(k.oduncTarihi).toLocaleDateString('tr-TR')}
                </p>
                <p style={{ fontSize: '0.95rem', marginTop: '0.25rem' }}>
                  <strong>Son Teslim Tarihi:</strong> {new Date(k.sonTeslimTarihi).toLocaleDateString('tr-TR')}
                </p>
                <div style={{ marginTop: '0.85rem' }}>
                  <span className={`badge ${k.iadeTarihi ? 'badge-ok' : 'badge-warn'}`}>
                    {durumMetni(k)}
                  </span>
                </div>
              </div>

              {!k.iadeTarihi && (
                <button className="btn btn-accent" style={{ width: '100%' }} onClick={() => handleIade(k.id)}>
                  İade Et
                </button>
              )}
            </article>
          ))}
        </div>
      )}
    </main>
  );
}