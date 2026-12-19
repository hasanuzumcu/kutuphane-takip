import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function OduncPage() {
  const { user } = useAuth();
  const { toastGoster } = useToast();
  const [kayitlar, setKayitlar] = useState([]);
  const [filtre, setFiltre] = useState('Tümü');
  const [yukleniyor, setYukleniyor] = useState(true);

  const kayitlariGetir = async () => {
    try {
      const res = await api.get('/odunc');
      const gelen = res.data;
      const liste = Array.isArray(gelen)
        ? gelen
        : Object.values(gelen || {}).find((v) => Array.isArray(v)) || [];
      setKayitlar(liste);
    } catch {
      toastGoster('Ödünç kayıtları yüklenemedi.', 'error');
    } finally {
      setYukleniyor(false);
    }
  };

  useEffect(() => {
    kayitlariGetir();
  }, []);

  const handleIade = async (id) => {
    try {
      const res = await api.patch(`/odunc/${id}/iade`);
      toastGoster(res.data?.mesaj || 'Kitap iade edildi.', 'success');
      await kayitlariGetir();
    } catch (err) {
      toastGoster(err.response?.data?.mesaj || 'İade işlemi başarısız.', 'error');
    }
  const handleSil = async (id) => {
    if (!window.confirm('Bu ödünç kaydını kalıcı olarak silmek istediğinize emin misiniz?')) return;
    try {
      const res = await api.delete(`/odunc/${id}`);
      toastGoster(res.data?.mesaj || 'Ödünç kaydı silindi.', 'info');
      await kayitlariGetir();
    } catch (err) {
      toastGoster(err.response?.data?.mesaj || 'Kayıt silinemedi.', 'error');
    }
  };
  };
  const handleSil = async (id) => {
    if (!window.confirm('Bu ödünç kaydını kalıcı olarak silmek istediğinize emin misiniz?')) return;
    try {
      const res = await api.delete(`/odunc/${id}`);
      toastGoster(res.data?.mesaj || 'Ödünç kaydı silindi.', 'info');
      await kayitlariGetir();
    } catch (err) {
      toastGoster(err.response?.data?.mesaj || 'Kayıt silinemedi.', 'error');
    }
  };

  const filtrelenmis = kayitlar.filter((k) => {
    const iadeEdildi = Boolean(k.iadeTarihi || k.iadeEdildiMi);
    if (filtre === 'Aktif') return !iadeEdildi;
    if (filtre === 'İade') return iadeEdildi;
    return true;
  });

  const tarihFormatla = (t) => {
    if (!t) return '—';
    return new Date(t).toLocaleDateString('tr-TR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <main className="container">
      <header
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          flexWrap: 'wrap',
          gap: '1rem',
          paddingBottom: '1.25rem',
          marginBottom: '1.5rem',
          borderBottom: '1px solid var(--border-strong)',
        }}
      >
        <div>
          <p style={{ fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--muted)', fontWeight: 600 }}>
            Ödünç Takibi
          </p>
          <h1 style={{ fontSize: '1.9rem', fontWeight: 600, marginTop: '0.2rem' }}>
            {user?.rol === 'Admin' ? 'Tüm Ödünç Kayıtları' : 'Ödünç Kayıtlarım'}
          </h1>
        </div>

        <div style={{ display: 'flex', gap: '0.45rem' }}>
          {[
            { id: 'Tümü', ad: 'Tümü' },
            { id: 'Aktif', ad: 'Aktif' },
            { id: 'İade', ad: 'İade Edilenler' },
          ].map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setFiltre(s.id)}
              className={filtre === s.id ? 'btn btn-primary' : 'btn btn-secondary'}
              style={{ padding: '0.42rem 0.9rem', fontSize: '0.85rem' }}
            >
              {s.ad}
            </button>
          ))}
        </div>
      </header>

      <section className="card" style={{ padding: '0.5rem 0' }}>
        {yukleniyor ? (
          <p style={{ padding: '1.5rem', color: 'var(--muted)' }}>Kayıtlar yükleniyor...</p>
        ) : filtrelenmis.length === 0 ? (
          <p style={{ padding: '2rem', textAlign: 'center', color: 'var(--muted)' }}>
            Bu görünümde ödünç kaydı bulunmuyor.
          </p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Kitap</th>
                  {user?.rol === 'Admin' && <th>Üye</th>}
                  <th>Alış Tarihi</th>
                  <th>Son Teslim</th>
                  <th>Durum</th>
                  <th style={{ textAlign: 'right' }}>İşlem</th>
                </tr>
              </thead>
              <tbody>
                {filtrelenmis.map((k) => {
                  const iadeEdildi = Boolean(k.iadeTarihi || k.iadeEdildiMi);
                  const kitapBaslik = k.kitapBaslik || k.kitap?.baslik || `Kitap #${k.kitapId}`;
                  const uyeAd = k.uyeAdSoyad || k.uye?.adSoyad || '—';

                  return (
                    <tr key={k.id}>
                      <td>
                        <Link
                          to={`/kitap/${k.kitapId}`}
                          style={{ fontWeight: 600, textDecoration: 'none' }}
                        >
                          {kitapBaslik}
                        </Link>
                      </td>
                      {user?.rol === 'Admin' && <td>{uyeAd}</td>}
                      <td>{tarihFormatla(k.oduncTarihi)}</td>
                      <td>{tarihFormatla(k.sonTeslimTarihi)}</td>
                      <td>
                        <span className={`badge ${iadeEdildi ? 'badge-ok' : 'badge-info'}`}>
                          {iadeEdildi ? 'İade Edildi' : 'Ödünçte'}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                          {!iadeEdildi ? (
                            <button
                              type="button"
                              className="btn btn-secondary"
                              style={{ padding: '0.38rem 0.8rem', fontSize: '0.84rem' }}
                              onClick={() => handleIade(k.id)}
                            >
                              İade Et
                            </button>
                          ) : (
                            <span style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
                              {tarihFormatla(k.iadeTarihi)}
                            </span>
                          )}
                          <button
                            type="button"
                            className="btn btn-danger"
                            style={{ padding: '0.38rem 0.75rem', fontSize: '0.82rem' }}
                            onClick={() => handleSil(k.id)}
                          >
                            Sil
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}