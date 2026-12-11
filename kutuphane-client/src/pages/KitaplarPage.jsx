import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

export default function KitaplarPage() {
  const [kitaplar, setKitaplar] = useState([]);
  const [enCokOkunanlar, setEnCokOkunanlar] = useState([]);
  const [cacheKaynak, setCacheKaynak] = useState('');
  const [arama, setArama] = useState('');
  const [kategori, setKategori] = useState('');
  const [sadeceMevcut, setSadeceMevcut] = useState(false);
  const [sayfa, setSayfa] = useState(1);
  const [toplamSayfa, setToplamSayfa] = useState(1);
  const [yukleniyor, setYukleniyor] = useState(false);
  const [hata, setHata] = useState('');

  const kitaplariGetir = async (hedefSayfa = sayfa) => {
    setYukleniyor(true);
    setHata('');
    try {
      const params = { sayfa: hedefSayfa, sayfaBoyutu: 6 };
      if (arama.trim()) params.arama = arama.trim();
      if (kategori.trim()) params.kategori = kategori.trim();
      if (sadeceMevcut) params.sadeceMevcut = true;

      const res = await api.get('/kitaplar', { params });
      setKitaplar(res.data.veriler || []);
      setToplamSayfa(res.data.toplamSayfa || 1);
    } catch {
      setHata('Kitaplar yuklenirken bir hata olustu.');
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
      // Redis veya API kapaliysa sessizce gec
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

  return (
    <main className="container">
      {enCokOkunanlar.length > 0 && (
        <section className="card" style={{ marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <h2 style={{ fontSize: '1.2rem' }}>En Cok Okunan Kitaplar</h2>
            {cacheKaynak && (
              <span className="badge badge-info">Kaynak: {cacheKaynak}</span>
            )}
          </div>
          <div className="grid">
            {enCokOkunanlar.map((k) => (
              <article key={k.id} style={{ border: '1px solid var(--border)', borderRadius: '8px', padding: '0.75rem' }}>
                <Link to={`/kitap/${k.id}`} style={{ fontWeight: 600, color: 'var(--primary)', textDecoration: 'none' }}>
                  {k.baslik}
                </Link>
                <p style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>{k.yazarAdi} • {k.kategori}</p>
                <span className="badge badge-ok" style={{ marginTop: '0.4rem' }}>{k.oduncSayisi} odunc</span>
              </article>
            ))}
          </div>
        </section>
      )}

      <section className="card" style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.4rem', marginBottom: '1rem' }}>Kutuphane Katalogu</h1>
        <form onSubmit={handleAra} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem', alignItems: 'end' }}>
          <label style={{ marginBottom: 0 }}>
            Arama (Baslik, Yazar, ISBN)
            <input
              type="text"
              value={arama}
              onChange={(e) => setArama(e.target.value)}
              placeholder="Ornek: Madonna, 978..."
            />
          </label>

          <label style={{ marginBottom: 0 }}>
            Kategori
            <input
              type="text"
              value={kategori}
              onChange={(e) => setKategori(e.target.value)}
              placeholder="Ornek: Roman, Bilim"
            />
          </label>

          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={sadeceMevcut}
              onChange={(e) => { setSadeceMevcut(e.target.checked); setSayfa(1); }}
              style={{ width: 'auto', marginTop: 0 }}
            />
            Sadece mevcutlar
          </label>

          <button type="submit" className="btn btn-primary">Filtrele</button>
        </form>
      </section>

      {hata && <div className="error-box" role="alert">{hata}</div>}

      {yukleniyor ? (
        <p>Yukleniyor...</p>
      ) : kitaplar.length === 0 ? (
        <section className="card">
          <p>Arama kriterlerine uygun kitap bulunamadi.</p>
        </section>
      ) : (
        <section className="grid">
          {kitaplar.map((kitap) => (
            <article key={kitap.id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '0.75rem' }}>
              <div>
                <h2 style={{ fontSize: '1.1rem', marginBottom: '0.25rem' }}>{kitap.baslik}</h2>
                <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>{kitap.yazarAdi}</p>
                <p style={{ fontSize: '0.85rem', marginTop: '0.4rem' }}>
                  <strong>Kategori:</strong> {kitap.kategori} • <strong>Yil:</strong> {kitap.yayinYili}
                </p>
                <div style={{ marginTop: '0.5rem' }}>
                  <span className={`badge ${kitap.mevcutAdet > 0 ? 'badge-ok' : 'badge-warn'}`}>
                    Stok: {kitap.mevcutAdet} / {kitap.toplamAdet}
                  </span>
                </div>
              </div>
              <Link to={`/kitap/${kitap.id}`} className="btn btn-primary">
                Detayi Gor
              </Link>
            </article>
          ))}
        </section>
      )}

      <nav aria-label="Sayfalama" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1rem', marginTop: '1.5rem' }}>
        <button
          className="btn btn-secondary"
          disabled={sayfa <= 1}
          onClick={() => setSayfa((s) => s - 1)}
        >
          Onceki
        </button>
        <span>Sayfa {sayfa} / {toplamSayfa}</span>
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