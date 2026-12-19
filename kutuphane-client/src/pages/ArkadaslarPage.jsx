import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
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

  const satirStili = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '1rem',
    padding: '0.9rem 0',
    borderBottom: '1px solid var(--border)',
    flexWrap: 'wrap',
  };

  return (
    <main className="container" style={{ maxWidth: '880px', display: 'grid', gap: '1.75rem' }}>
      <header style={{ paddingBottom: '1rem', borderBottom: '1px solid var(--border-strong)' }}>
        <p style={{ fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--muted)', fontWeight: 600 }}>
          Topluluk
        </p>
        <h1 style={{ fontSize: '1.9rem', fontWeight: 600, marginTop: '0.2rem' }}>
          Arkadaşlarım ve Üye Dizini
        </h1>
      </header>

      {/* Üye Arama */}
      <section className="card">
        <form onSubmit={handleAra} style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <input
            type="text"
            value={arama}
            onChange={(e) => setArama(e.target.value)}
            placeholder="@kullaniciadi veya ad soyad ile üye ara..."
            style={{ flex: 1, minWidth: '220px', marginTop: 0 }}
          />
          <button type="submit" className="btn btn-primary" disabled={araniyor}>
            {araniyor ? 'Aranıyor...' : 'Ara'}
          </button>
        </form>

        {aramaSonuclari.length > 0 && (
          <div style={{ marginTop: '1rem' }}>
            {aramaSonuclari.map((u) => (
              <div key={u.id} style={satirStili}>
                <Link
                  to={`/uye/${u.id}`}
                  style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', textDecoration: 'none', color: 'inherit' }}
                >
                  <span className="avatar-circle">{basHarfler(u.adSoyad)}</span>
                  <div>
                    <div style={{ fontWeight: 600 }}>{u.adSoyad}</div>
                    <div style={{ fontSize: '0.86rem', color: 'var(--muted)' }}>
                      {u.kullaniciAdi ? `@${u.kullaniciAdi}` : 'Kullanıcı adı yok'}
                    </div>
                  </div>
                </Link>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Link to={`/uye/${u.id}`} className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}>
                    Profil
                  </Link>
                  {u.iliskiDurumu === 'Arkadas' && <span className="badge badge-ok">Arkadaşınız</span>}
                  {u.iliskiDurumu === 'IstekGonderildi' && (
                    <button type="button" className="btn btn-secondary" style={{ padding: '0.4rem 0.85rem', fontSize: '0.85rem' }} onClick={() => handleSil(u.arkadaslikId, 'İstek iptal edildi.')}>
                      İptal Et
                    </button>
                  )}
                  {u.iliskiDurumu === 'IstekGeldi' && (
                    <button type="button" className="btn btn-accent" style={{ padding: '0.4rem 0.85rem', fontSize: '0.85rem' }} onClick={() => handleKabul(u.arkadaslikId)}>
                      Kabul Et
                    </button>
                  )}
                  {u.iliskiDurumu === 'Yok' && (
                    <button type="button" className="btn btn-accent" style={{ padding: '0.4rem 0.9rem', fontSize: '0.85rem' }} onClick={() => handleIstekGonder(u.id)}>
                      Arkadaş Ekle
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Gelen İstekler */}
      {gelenIstekler.length > 0 && (
        <section className="card">
          <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '0.5rem' }}>
            Gelen İstekler ({gelenIstekler.length})
          </h2>
          {gelenIstekler.map((istek) => (
            <div key={istek.arkadaslikId} style={satirStili}>
              <Link to={`/uye/${istek.uyeId}`} style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', textDecoration: 'none', color: 'inherit' }}>
                <span className="avatar-circle">{basHarfler(istek.adSoyad)}</span>
                <div>
                  <div style={{ fontWeight: 600 }}>{istek.adSoyad}</div>
                  <div style={{ fontSize: '0.86rem', color: 'var(--muted)' }}>
                    {istek.kullaniciAdi ? `@${istek.kullaniciAdi}` : ''}
                  </div>
                </div>
              </Link>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button type="button" className="btn btn-accent" style={{ padding: '0.4rem 0.85rem', fontSize: '0.85rem' }} onClick={() => handleKabul(istek.arkadaslikId)}>
                  Kabul Et
                </button>
                <button type="button" className="btn btn-secondary" style={{ padding: '0.4rem 0.85rem', fontSize: '0.85rem' }} onClick={() => handleReddet(istek.arkadaslikId)}>
                  Reddet
                </button>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* Arkadaşlarım */}
      <section className="card">
        <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '0.5rem' }}>
          Arkadaşlarım ({arkadaslar.length})
        </h2>
        {yukleniyor ? (
          <p style={{ color: 'var(--muted)', paddingTop: '0.5rem' }}>Yükleniyor...</p>
        ) : arkadaslar.length === 0 ? (
          <p style={{ color: 'var(--muted)', paddingTop: '0.5rem' }}>
            Henüz arkadaşınız yok. Yukarıdan üye aratarak ekleyebilirsiniz.
          </p>
        ) : (
          arkadaslar.map((a) => (
            <div key={a.arkadaslikId} style={satirStili}>
              <Link to={`/uye/${a.uyeId}`} style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', textDecoration: 'none', color: 'inherit' }}>
                <span className="avatar-circle">{basHarfler(a.adSoyad)}</span>
                <div>
                  <div style={{ fontWeight: 600 }}>{a.adSoyad}</div>
                  <div style={{ fontSize: '0.86rem', color: 'var(--muted)' }}>
                    {a.kullaniciAdi ? `@${a.kullaniciAdi}` : ''}
                  </div>
                </div>
              </Link>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <Link to={`/uye/${a.uyeId}`} className="btn btn-secondary" style={{ padding: '0.4rem 0.85rem', fontSize: '0.85rem' }}>
                  Profil
                </Link>
                <button type="button" className="btn btn-danger" style={{ padding: '0.4rem 0.85rem', fontSize: '0.85rem' }} onClick={() => handleSil(a.arkadaslikId, 'Arkadaşlıktan çıkarıldı.')}>
                  Çıkar
                </button>
              </div>
            </div>
          ))
        )}
      </section>

      {/* Gönderilen İstekler */}
      {gonderilenIstekler.length > 0 && (
        <section className="card">
          <h2 style={{ fontSize: '1.2rem', fontWeight: 600, marginBottom: '0.5rem' }}>
            Gönderilen İstekler ({gonderilenIstekler.length})
          </h2>
          {gonderilenIstekler.map((istek) => (
            <div key={istek.arkadaslikId} style={satirStili}>
              <Link to={`/uye/${istek.uyeId}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                <strong>{istek.adSoyad}</strong>{' '}
                <span style={{ color: 'var(--muted)', fontSize: '0.88rem' }}>
                  {istek.kullaniciAdi ? `@${istek.kullaniciAdi}` : ''}
                </span>
              </Link>
              <button type="button" className="btn btn-secondary" style={{ padding: '0.38rem 0.8rem', fontSize: '0.84rem' }} onClick={() => handleSil(istek.arkadaslikId, 'Gönderilen istek iptal edildi.')}>
                İptal Et
              </button>
            </div>
          ))}
        </section>
      )}
    </main>
  );
}