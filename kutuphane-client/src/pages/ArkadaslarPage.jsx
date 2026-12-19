import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';

export default function ArkadaslarPage() {
  const { toastGoster } = useToast();
  const [arama, setArama] = useState('');
  const [aramaSonuclari, setAramaSonuclari] = useState([]);
  const [araniyor, setAraniyor] = useState(false);

  const [arkadaslar, setArkadaslar] = useState([]);
  const [gelenIstekler, setGelenIstekler] = useState([]);
  const [gonderilenIstekler, setGonderilenIstekler] = useState([]);
  const [yukleniyor, setYukleniyor] = useState(true);

  const listeyiGetir = async () => {
    try {
      const res = await api.get('/arkadas');
      setArkadaslar(res.data.arkadaslar || []);
      setGelenIstekler(res.data.gelenIstekler || []);
      setGonderilenIstekler(res.data.gonderilenIstekler || []);
    } catch {
      toastGoster('Arkadaş listesi yüklenemedi.', 'error');
    } finally {
      setYukleniyor(false);
    }
  };

  useEffect(() => {
    listeyiGetir();
  }, []);

  const handleAra = async (e) => {
    e.preventDefault();
    const temiz = arama.trim();
    if (!temiz) {
      setAramaSonuclari([]);
      return;
    }
    setAraniyor(true);
    try {
      const res = await api.get('/arkadas/ara', { params: { q: temiz } });
      setAramaSonuclari(res.data || []);
    } catch {
      toastGoster('Kullanıcı araması sırasında hata oluştu.', 'error');
    } finally {
      setAraniyor(false);
    }
  };

  const handleIstekGonder = async (hedefUyeId) => {
    try {
      const res = await api.post(`/arkadas/istek/${hedefUyeId}`);
      toastGoster(res.data.mesaj || 'Arkadaşlık isteği gönderildi.', 'success');
      await listeyiGetir();
      if (arama.trim()) {
        const guncel = await api.get('/arkadas/ara', { params: { q: arama.trim() } });
        setAramaSonuclari(guncel.data || []);
      }
    } catch (err) {
      toastGoster(err.response?.data?.mesaj || 'İstek gönderilemedi.', 'error');
    }
  };

  const handleKabul = async (arkadaslikId) => {
    try {
      const res = await api.patch(`/arkadas/istek/${arkadaslikId}/kabul`);
      toastGoster(res.data.mesaj || 'Arkadaşlık isteği kabul edildi.', 'success');
      await listeyiGetir();
    } catch (err) {
      toastGoster(err.response?.data?.mesaj || 'İşlem başarısız.', 'error');
    }
  };

  const handleReddet = async (arkadaslikId) => {
    try {
      const res = await api.patch(`/arkadas/istek/${arkadaslikId}/reddet`);
      toastGoster(res.data.mesaj || 'Arkadaşlık isteği reddedildi.', 'info');
      await listeyiGetir();
    } catch (err) {
      toastGoster(err.response?.data?.mesaj || 'İşlem başarısız.', 'error');
    }
  };

  const handleSil = async (arkadaslikId, mesaj) => {
    try {
      await api.delete(`/arkadas/${arkadaslikId}`);
      toastGoster(mesaj, 'info');
      await listeyiGetir();
      if (arama.trim()) {
        const guncel = await api.get('/arkadas/ara', { params: { q: arama.trim() } });
        setAramaSonuclari(guncel.data || []);
      }
    } catch (err) {
      toastGoster(err.response?.data?.mesaj || 'İşlem başarısız.', 'error');
    }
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

  return (
    <main className="container" style={{ maxWidth: '900px', display: 'grid', gap: '1.75rem' }}>
      {/* Kullanıcı Arama */}
      <section className="card" style={{ borderTop: '4px solid var(--accent)' }}>
        <h1 style={{ fontSize: '1.7rem', fontWeight: 700, marginBottom: '1rem' }}>
          Arkadaşlarım & Üye Bul
        </h1>
        <form onSubmit={handleAra} style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <input
            type="text"
            value={arama}
            onChange={(e) => setArama(e.target.value)}
            placeholder="@kullaniciadi veya ad soyad ile üye ara..."
            style={{ flex: 1, minWidth: '220px', marginTop: 0 }}
          />
          <button type="submit" className="btn btn-accent" disabled={araniyor}>
            {araniyor ? 'Aranıyor...' : 'Ara'}
          </button>
        </form>

        {aramaSonuclari.length > 0 && (
          <div style={{ marginTop: '1.25rem', display: 'grid', gap: '0.75rem' }}>
            {aramaSonuclari.map((u) => (
              <div
                key={u.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '1rem',
                  padding: '0.9rem 1rem',
                  borderRadius: '12px',
                  border: '1px solid var(--border)',
                  backgroundColor: 'var(--surface-alt)',
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                  <span className="avatar-circle">{basHarfler(u.adSoyad)}</span>
                  <div>
                    <div style={{ fontWeight: 700 }}>{u.adSoyad}</div>
                    <div style={{ fontSize: '0.88rem', color: 'var(--muted)' }}>
                      {u.kullaniciAdi ? `@${u.kullaniciAdi}` : 'Kullanıcı adı yok'}
                    </div>
                  </div>
                </div>

                <div>
                  {u.iliskiDurumu === 'Arkadas' && (
                    <span className="badge badge-ok">Arkadaşınız</span>
                  )}
                  {u.iliskiDurumu === 'IstekGonderildi' && (
                    <button
                      type="button"
                      className="btn btn-secondary"
                      style={{ padding: '0.45rem 0.9rem', fontSize: '0.88rem' }}
                      onClick={() => handleSil(u.arkadaslikId, 'İstek iptal edildi.')}
                    >
                      İsteği İptal Et
                    </button>
                  )}
                  {u.iliskiDurumu === 'IstekGeldi' && (
                    <button
                      type="button"
                      className="btn btn-accent"
                      style={{ padding: '0.45rem 0.9rem', fontSize: '0.88rem' }}
                      onClick={() => handleKabul(u.arkadaslikId)}
                    >
                      İsteği Kabul Et
                    </button>
                  )}
                  {u.iliskiDurumu === 'Yok' && (
                    <button
                      type="button"
                      className="btn btn-accent"
                      style={{ padding: '0.45rem 0.95rem', fontSize: '0.88rem' }}
                      onClick={() => handleIstekGonder(u.id)}
                    >
                      Arkadaş Ekle
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Gelen Arkadaşlık İstekleri */}
      {gelenIstekler.length > 0 && (
        <section className="card">
          <h2 style={{ fontSize: '1.35rem', fontWeight: 700, marginBottom: '1rem' }}>
            Gelen İstekler ({gelenIstekler.length})
          </h2>
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            {gelenIstekler.map((istek) => (
              <div
                key={istek.arkadaslikId}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '1rem',
                  padding: '0.9rem 1rem',
                  borderRadius: '12px',
                  border: '1px solid var(--border)',
                  backgroundColor: 'var(--surface-alt)',
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                  <span className="avatar-circle">{basHarfler(istek.adSoyad)}</span>
                  <div>
                    <div style={{ fontWeight: 700 }}>{istek.adSoyad}</div>
                    <div style={{ fontSize: '0.88rem', color: 'var(--muted)' }}>
                      {istek.kullaniciAdi ? `@${istek.kullaniciAdi}` : ''}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    type="button"
                    className="btn btn-accent"
                    style={{ padding: '0.45rem 0.9rem', fontSize: '0.88rem' }}
                    onClick={() => handleKabul(istek.arkadaslikId)}
                  >
                    Kabul Et
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{ padding: '0.45rem 0.9rem', fontSize: '0.88rem' }}
                    onClick={() => handleReddet(istek.arkadaslikId)}
                  >
                    Reddet
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Arkadaşlarım Listesi */}
      <section className="card">
        <h2 style={{ fontSize: '1.35rem', fontWeight: 700, marginBottom: '1rem' }}>
          Arkadaşlarım ({arkadaslar.length})
        </h2>

        {yukleniyor ? (
          <p style={{ color: 'var(--muted)' }}>Yükleniyor...</p>
        ) : arkadaslar.length === 0 ? (
          <p style={{ color: 'var(--muted)' }}>
            Henüz arkadaşınız yok. Yukarıdan kullanıcı adı aratarak ilk arkadaşınızı ekleyebilirsiniz.
          </p>
        ) : (
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            {arkadaslar.map((a) => (
              <div
                key={a.arkadaslikId}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '1rem',
                  padding: '0.9rem 1rem',
                  borderRadius: '12px',
                  border: '1px solid var(--border)',
                  backgroundColor: 'var(--surface-alt)',
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                  <span className="avatar-circle">{basHarfler(a.adSoyad)}</span>
                  <div>
                    <div style={{ fontWeight: 700 }}>{a.adSoyad}</div>
                    <div style={{ fontSize: '0.88rem', color: 'var(--muted)' }}>
                      {a.kullaniciAdi ? `@${a.kullaniciAdi}` : ''}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-danger"
                  style={{ padding: '0.45rem 0.9rem', fontSize: '0.88rem' }}
                  onClick={() => handleSil(a.arkadaslikId, 'Arkadaşlıktan çıkarıldı.')}
                >
                  Çıkar
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Gönderilen İstekler */}
      {gonderilenIstekler.length > 0 && (
        <section className="card">
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem' }}>
            Gönderilen İstekler ({gonderilenIstekler.length})
          </h2>
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            {gonderilenIstekler.map((istek) => (
              <div
                key={istek.arkadaslikId}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '1rem',
                  padding: '0.85rem 1rem',
                  borderRadius: '12px',
                  border: '1px solid var(--border)',
                  backgroundColor: 'var(--surface-alt)',
                  flexWrap: 'wrap',
                }}
              >
                <div>
                  <strong>{istek.adSoyad}</strong>{' '}
                  <span style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>
                    {istek.kullaniciAdi ? `@${istek.kullaniciAdi}` : ''}
                  </span>
                </div>
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ padding: '0.4rem 0.85rem', fontSize: '0.86rem' }}
                  onClick={() => handleSil(istek.arkadaslikId, 'Gönderilen istek iptal edildi.')}
                >
                  İptal Et
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}