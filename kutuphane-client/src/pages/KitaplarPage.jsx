import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const yazarAdiGetir = (k) =>
  k?.yazarAdSoyad ||
  k?.yazarAdi ||
  k?.yazarAd ||
  (typeof k?.yazar === 'string' ? k.yazar : k?.yazar?.adSoyad || k?.yazar?.ad) ||
  'Bilinmeyen Yazar';

export default function KitaplarPage() {
  const { user } = useAuth();
  const [kitaplar, setKitaplar] = useState([]);
  const [arama, setArama] = useState('');
  const [kategori, setKategori] = useState('Tümü');
  const [yukleniyor, setYukleniyor] = useState(true);

  useEffect(() => {
    api.get('/kitaplar')
      .then((res) => {
        const gelen = res.data;
        const liste = Array.isArray(gelen)
          ? gelen
          : Object.values(gelen || {}).find((v) => Array.isArray(v)) || [];
        setKitaplar(liste);
      })
      .catch(() => setKitaplar([]))
      .finally(() => setYukleniyor(false));
  }, []);

  const kategoriler = [
    'Tümü',
    ...Array.from(new Set(kitaplar.map((k) => k.kategori).filter(Boolean))),
  ];

  const filtrelenmis = kitaplar.filter((k) => {
    const metin = arama.trim().toLowerCase();
    const aramaUygun =
      !metin ||
      k.baslik?.toLowerCase().includes(metin) ||
      yazarAdiGetir(k).toLowerCase().includes(metin) ||
      k.isbn?.toLowerCase().includes(metin);
    const kategoriUygun = kategori === 'Tümü' || k.kategori === kategori;
    return aramaUygun && kategoriUygun;
  });

  return (
    <main className="container">
      {/* Editoryal Üst Başlık */}
      <header
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          flexWrap: 'wrap',
          gap: '1rem',
          paddingBottom: '1.25rem',
          marginBottom: '1.75rem',
          borderBottom: '1px solid var(--border-strong)',
        }}
      >
        <div>
          <p style={{ fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--muted)', fontWeight: 600 }}>
            Arşiv ve Katalog
          </p>
          <h1 style={{ fontSize: '2rem', fontWeight: 600, marginTop: '0.2rem' }}>
            Kütüphane Kataloğu
          </h1>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span style={{ fontSize: '0.9rem', color: 'var(--muted)' }}>
            Toplam {filtrelenmis.length} eser
          </span>
          {user?.rol === 'Admin' && (
            <Link to="/kitap-ekle" className="btn btn-primary">
              Yeni Kitap Ekle
            </Link>
          )}
        </div>
      </header>

      {/* Sade Arama ve Kategori Filtresi */}
      <section
        style={{
          display: 'flex',
          gap: '0.75rem',
          flexWrap: 'wrap',
          alignItems: 'center',
          marginBottom: '1.75rem',
        }}
      >
        <input
          type="text"
          value={arama}
          onChange={(e) => setArama(e.target.value)}
          placeholder="Kitap adı, yazar veya ISBN ile filtrele..."
          style={{ flex: 1, minWidth: '240px', marginTop: 0 }}
        />

        {kategoriler.length > 1 && (
          <select
            value={kategori}
            onChange={(e) => setKategori(e.target.value)}
            style={{ width: 'auto', minWidth: '170px', marginTop: 0 }}
          >
            {kategoriler.map((kat) => (
              <option key={kat} value={kat}>
                {kat}
              </option>
            ))}
          </select>
        )}
      </section>

      {/* Kitap Listesi */}
      {yukleniyor ? (
        <div className="card" style={{ color: 'var(--muted)' }}>
          Katalog yükleniyor...
        </div>
      ) : filtrelenmis.length === 0 ? (
        <div className="card" style={{ color: 'var(--muted)', textAlign: 'center', padding: '2.5rem' }}>
          Aradığınız kriterlere uygun kitap bulunamadı.
        </div>
      ) : (
        <section
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: '1.25rem',
          }}
        >
          {filtrelenmis.map((kitap) => {
            const musait = (kitap.mevcutAdet ?? 0) > 0;
            return (
              <article
                key={kitap.id}
                className="card"
                style={{
                  padding: '1.25rem',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '1rem',
                }}
              >
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                  {kitap.kapakUrl && (
                    <Link
                      to={`/kitap/${kitap.id}`}
                      style={{
                        width: '84px',
                        aspectRatio: '2 / 3',
                        flexShrink: 0,
                        borderRadius: '6px',
                        overflow: 'hidden',
                        border: '1px solid var(--border)',
                        background: 'var(--bg)',
                        display: 'block',
                      }}
                    >
                      <img
                        src={kitap.kapakUrl}
                        alt={kitap.baslik}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          display: 'block',
                        }}
                      />
                    </Link>
                  )}

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '0.76rem', fontWeight: 600, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                        {kitap.kategori || 'Genel'}
                      </span>
                      <span className={`badge ${musait ? 'badge-ok' : 'badge-info'}`}>
                        {musait ? `${kitap.mevcutAdet} adet rafta` : 'Ödünçte'}
                      </span>
                    </div>

                    <Link
                      to={`/kitap/${kitap.id}`}
                      style={{ textDecoration: 'none', color: 'var(--text)' }}
                    >
                      <h2 style={{ fontSize: '1.15rem', fontWeight: 600, lineHeight: 1.35 }}>
                        {kitap.baslik}
                      </h2>
                    </Link>

                    <p style={{ fontSize: '0.9rem', color: 'var(--muted)', marginTop: '0.3rem' }}>
                      {yazarAdiGetir(kitap)}
                      {kitap.yayinYili ? ` • ${kitap.yayinYili}` : ''}
                    </p>
                  </div>
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    paddingTop: '0.85rem',
                    borderTop: '1px solid var(--border)',
                  }}
                >
                  <span style={{ fontSize: '0.8rem', color: 'var(--muted)', fontFamily: 'monospace' }}>
                    {kitap.isbn || '—'}
                  </span>
                  <Link
                    to={`/kitap/${kitap.id}`}
                    className="btn btn-secondary"
                    style={{ padding: '0.4rem 0.85rem', fontSize: '0.85rem' }}
                  >
                    İncele
                  </Link>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
}