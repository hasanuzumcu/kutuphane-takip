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

  const durumHesapla = (k) => {
    const iadeEdildi = Boolean(k.iadeTarihi || k.iadeEdildiMi);
    if (iadeEdildi) {
      return { iadeEdildi: true, geciktiMi: false, yaklastiMi: false, kalanGun: 0 };
    }

    if (typeof k.kalanGun === 'number') {
      return {
        iadeEdildi: false,
        geciktiMi: Boolean(k.geciktiMi),
        yaklastiMi: Boolean(k.yaklastiMi),
        kalanGun: k.kalanGun,
      };
    }

    const bugun = new Date();
    bugun.setHours(0, 0, 0, 0);
    const sonTeslim = new Date(k.sonTeslimTarihi);
    sonTeslim.setHours(0, 0, 0, 0);
    const kalanGun = Math.round((sonTeslim - bugun) / (1000 * 60 * 60 * 24));

    return {
      iadeEdildi: false,
      geciktiMi: kalanGun < 0,
      yaklastiMi: kalanGun >= 0 && kalanGun <= 2,
      kalanGun,
    };
  };

  const gecikenSayisi = kayitlar.filter((k) => durumHesapla(k).geciktiMi).length;
  const yaklasanSayisi = kayitlar.filter((k) => durumHesapla(k).yaklastiMi).length;

  const filtrelenmis = kayitlar.filter((k) => {
    const d = durumHesapla(k);
    if (filtre === 'Aktif') return !d.iadeEdildi;
    if (filtre === 'Geciken') return d.geciktiMi;
    if (filtre === 'İade') return d.iadeEdildi;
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

        <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
          {[
            { id: 'Tümü', ad: 'Tümü' },
            { id: 'Aktif', ad: 'Aktif' },
            { id: 'Geciken', ad: `Gecikenler (${gecikenSayisi})` },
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

      {(gecikenSayisi > 0 || yaklasanSayisi > 0) && (
        <div
          style={{
            marginBottom: '1.25rem',
            padding: '0.9rem 1.15rem',
            borderRadius: '10px',
            border: gecikenSayisi > 0 ? '1px solid rgba(220, 38, 38, 0.4)' : '1px solid rgba(217, 119, 6, 0.4)',
            background: gecikenSayisi > 0 ? 'rgba(220, 38, 38, 0.1)' : 'rgba(217, 119, 6, 0.1)',
            color: gecikenSayisi > 0 ? '#dc2626' : '#b45309',
            fontSize: '0.92rem',
            fontWeight: 600,
          }}
        >
          {gecikenSayisi > 0
            ? `⚠️ Süresi geçmiş ${gecikenSayisi} adet ödünç kaydı bulunuyor.`
            : `⏰ İade tarihine 2 gün veya daha az kalan ${yaklasanSayisi} adet kitap bulunuyor.`}
        </div>
      )}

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
                  const d = durumHesapla(k);
                  const kitapBaslik = k.kitapBaslik || k.kitap?.baslik || `Kitap #${k.kitapId}`;
                  const uyeAd = k.uyeAdSoyad || k.uye?.adSoyad || '—';

                  let rozetMetni = 'Ödünçte';
                  let rozetStil = {};

                  if (d.iadeEdildi) {
                    rozetMetni = 'İade Edildi';
                  } else if (d.geciktiMi) {
                    rozetMetni = `${Math.abs(d.kalanGun)} gün gecikti`;
                    rozetStil = {
                      background: 'rgba(220, 38, 38, 0.15)',
                      color: '#dc2626',
                      border: '1px solid rgba(220, 38, 38, 0.35)',
                    };
                  } else if (d.yaklastiMi) {
                    rozetMetni = d.kalanGun === 0 ? 'Son gün!' : `Son ${d.kalanGun} gün`;
                    rozetStil = {
                      background: 'rgba(217, 119, 6, 0.15)',
                      color: '#b45309',
                      border: '1px solid rgba(217, 119, 6, 0.35)',
                    };
                  } else {
                    rozetMetni = `${d.kalanGun} gün kaldı`;
                  }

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
                        <span
                          className={`badge ${d.iadeEdildi ? 'badge-ok' : 'badge-info'}`}
                          style={rozetStil}
                        >
                          {rozetMetni}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                          {!d.iadeEdildi ? (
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