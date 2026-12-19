import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';

export default function KitaplarPage() {
  const { toastGoster } = useToast();
  const [kitaplar, setKitaplar] = useState([]);
  const [enCokOkunanlar, setEnCokOkunanlar] = useState([]);
  const [cacheKaynak, setCacheKaynak] = useState('');
  const [arama, setArama] = useState('');
  const [kategori, setKategori] = useState('');
  const [sadeceMevcut, setSadeceMevcut] = useState(false);
  const [sayfa, setSayfa] = useState(1);
  const [toplamSayfa, setToplamSayfa] = useState(1);
  const [yukleniyor, setYukleniyor] = useState(true);

  const kitaplariGetir = async (hedefSayfa = sayfa) => {
    setYukleniyor(true);
    try {
      const params = { sayfa: hedefSayfa, sayfaBoyutu: 6 };
      if (arama.trim()) params.arama = arama.trim();
      if (kategori.trim()) params.kategori = kategori.trim();
      if (sadeceMevcut) params.sadeceMevcut = true;

      const res = await api.get('/kitaplar', { params });
      setKitaplar(res.data.veriler || []);
      setToplamSayfa(res.data.toplamSayfa || 1);
    } catch {
      toastGoster('Kitaplar yüklenirken bir hata oluştu.', 'error');
    } finally {
      setYukleniyor(false);
    }
  };

  const enCokOkunanlariGetir = async () => {
    try {
      const res = await api.get('/kitaplar/en-cok-okunanlar');
      setEnCokOkunanlar(res.data.veriler || []);
      setCacheKaynak(res.data.kaynak || '');
    } catch {
      // Redis veya API kapalıysa sessizce geç
    }
  };

  useEffect(() => {
    kitaplariGetir(sayfa);
  }, [sayfa, sadeceMevcut]);

  useEffect(() => {
    enCokOkunanlariGetir();
  }, []);

  const handleAra = (e) => {
    e.preventDefault();
    setSayfa(1);
    kitaplariGetir(1);
  };

  const kaynakMetni = cacheKaynak === 'Veritabani' ? 'Veritabanı' : cacheKaynak;

  return (
    <main className="container">
      {enCokOkunanlar.length > 0 && (
        <section className="card" style={{ marginBottom: '2rem', borderTop: '4px solid var(--accent)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
            <h2 style={{ fontSize: '1.45rem', fontWeight: 700 }}>En Çok Okunan Kitaplar</h2>
            {kaynakMetni && (
              <span className="badge badge-info">Kaynak: {kaynakMetni}</span>
            )}
          </div>
          <div className="grid">
            {enCokOkunanlar.map((k, idx) => {
              const id = k.id ?? k.Id;
              const baslik = k.baslik ?? k.Baslik ?? 'Bilinmeyen Kitap';
              const yazarAdi = k.yazarAdi ?? k.YazarAdi ?? '';
              const kat = k.kategori ?? k.Kategori ?? '';
              const oduncSayisi = k.oduncSayisi ?? k.OduncSayisi ?? 0;

              return (
                <article
                  key={id ?? idx}
                  style={{
                    border: '1px solid var(--border)',
                    borderRadius: '12px',
                    padding: '1.25rem',
                    backgroundColor: 'var(--surface-alt)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.45rem',
                  }}
                >
                  <Link
                    to={`/kitap/${id}`}
                    style={{ fontWeight: 700, fontSize: '1.15rem', color: 'var(--text)', textDecoration: 'none' }}
                  >
                    {baslik}
                  </Link>
                  <p style={{ fontSize: '0.95rem', color: 'var(--muted)' }}>
                    {yazarAdi}{kat ? ` • ${kat}` : ''}
                  </p>
                  <div style={{ marginTop: '0.35rem' }}>
                    <span className="badge badge-info">{oduncSayisi} kez ödünç alındı</span>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      <section className="card" style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '1.25rem' }}>
          Kütüphane Kataloğu
        </h1>
        <form
          onSubmit={handleAra}
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '1rem',
            alignItems: 'end',
          }}
        >
          <label style={{ marginBottom: 0 }}>
            Arama (Başlık, Yazar, ISBN)
            <input
              type="text"
              value={arama}
              onChange={(e) => setArama(e.target.value)}
              placeholder="Örnek: Madonna, 978..."
            />
          </label>

          <label style={{ marginBottom: 0 }}>
            Kategori
            <input
              type="text"
              value={kategori}
              onChange={(e) => setKategori(e.target.value)}
              placeholder="Örnek: Roman, Bilim"
            />
          </label>

          <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.75rem', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={sadeceMevcut}
              onChange={(e) => { setSadeceMevcut(e.target.checked); setSayfa(1); }}
              style={{ width: '18px', height: '18px', marginTop: 0, accentColor: 'var(--accent)' }}
            />
            Sadece mevcut kitaplar
          </label>

          <button type="submit" className="btn btn-accent">
            Filtrele
          </button>
        </form>
      </section>

      {yukleniyor ? (
        <section className="grid" aria-label="Kitaplar yükleniyor">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="card skeleton-card">
              <div className="skeleton skeleton-title" />
              <div className="skeleton skeleton-text" style={{ width: '60%' }} />
              <div className="skeleton skeleton-text" style={{ width: '80%' }} />
              <div className="skeleton skeleton-badge" />
              <div className="skeleton skeleton-btn" />
            </div>
          ))}
        </section>
      ) : kitaplar.length === 0 ? (
        <section className="card">
          <p style={{ fontSize: '1.05rem' }}>Arama kriterlerine uygun kitap bulunamadı.</p>
        </section>
      ) : (
        <section className="grid">
          {kitaplar.map((kitap) => (
            <article
              key={kitap.id}
              className="card"
              style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1.25rem' }}
            >
              <div>
                <h2 style={{ fontSize: '1.35rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                  {kitap.baslik}
                </h2>
                <p style={{ color: 'var(--muted)', fontSize: '1.02rem', fontWeight: 500 }}>
                  {kitap.yazarAdi}
                </p>
                <p style={{ fontSize: '0.95rem', marginTop: '0.75rem' }}>
                  <strong>Kategori:</strong> {kitap.kategori} • <strong>Yıl:</strong> {kitap.yayinYili}
                </p>
                <div style={{ marginTop: '0.85rem' }}>
                  <span className={`badge ${kitap.mevcutAdet > 0 ? 'badge-ok' : 'badge-warn'}`}>
                    Stok: {kitap.mevcutAdet} / {kitap.toplamAdet}
                  </span>
                </div>
              </div>
              <Link to={`/kitap/${kitap.id}`} className="btn btn-primary" style={{ width: '100%' }}>
                Detayı Gör
              </Link>
            </article>
          ))}
        </section>
      )}

      <nav
        aria-label="Sayfalama"
        style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1.25rem', marginTop: '2.25rem' }}
      >
        <button
          className="btn btn-secondary"
          disabled={sayfa <= 1}
          onClick={() => setSayfa((s) => s - 1)}
        >
          Önceki
        </button>
        <span style={{ fontWeight: 600, fontSize: '1.02rem' }}>
          Sayfa {sayfa} / {toplamSayfa}
        </span>
        <button
          className="btn btn-secondary"
          disabled={sayfa >= toplamSayfa}
          onClick={() => setSayfa((s) => s + 1)}
        >
          Sonraki
        </button>
      </nav>
    </main>
  );
}