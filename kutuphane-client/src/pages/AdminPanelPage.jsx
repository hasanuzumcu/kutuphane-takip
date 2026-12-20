import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';

export default function AdminPanelPage() {
  const { toastGoster } = useToast();
  const [veri, setVeri] = useState(null);
  const [yukleniyor, setYukleniyor] = useState(true);

  const verileriGetir = async () => {
    setYukleniyor(true);
    try {
      const res = await api.get('/admin/istatistikler');
      setVeri(res.data);
    } catch (err) {
      toastGoster(err.response?.data?.mesaj || 'İstatistikler yüklenemedi.', 'error');
    } finally {
      setYukleniyor(false);
    }
  };

  useEffect(() => {
    verileriGetir();
  }, []);

  if (yukleniyor) {
    return (
      <main className="container" style={{ maxWidth: '1040px' }}>
        <div className="card" style={{ color: 'var(--muted)' }}>
          İstatistikler yükleniyor...
        </div>
      </main>
    );
  }

  if (!veri) {
    return (
      <main className="container" style={{ maxWidth: '1040px' }}>
        <div className="card">
          <p style={{ color: 'var(--muted)', marginBottom: '1rem' }}>
            İstatistik verileri alınamadı.
          </p>
          <button type="button" className="btn btn-primary" onClick={verileriGetir}>
            Tekrar Dene
          </button>
        </div>
      </main>
    );
  }

  const { ozet, kategoriDagilimi = [], enYuksekPuanliKitaplar = [], enCokOkunanKitaplar = [] } = veri;
  const maxKategoriAdet = Math.max(1, ...kategoriDagilimi.map((k) => k.adet));

  const ozetKartlar = [
    { baslik: 'Toplam Kitap', deger: ozet?.toplamKitap ?? 0 },
    { baslik: 'Toplam Üye', deger: ozet?.toplamUye ?? 0 },
    { baslik: 'Toplam İnceleme', deger: ozet?.toplamInceleme ?? 0 },
    { baslik: 'Genel Ortalama Puan', deger: ozet?.toplamInceleme > 0 ? `${Number(ozet.ortalamaPuan).toFixed(1)} / 5` : '—' },
    { baslik: 'Okuma Rafı Kaydı', deger: ozet?.toplamRafKaydi ?? 0 },
    { baslik: 'Stokta Olmayan Kitap', deger: ozet?.stoktaOlmayanKitap ?? 0, uyari: (ozet?.stoktaOlmayanKitap ?? 0) > 0 },
  ];

  return (
    <main className="container" style={{ maxWidth: '1040px', display: 'grid', gap: '1.5rem' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.85rem', fontWeight: 600 }}>Admin İstatistik Paneli</h1>
          <p style={{ color: 'var(--muted)', fontSize: '0.94rem', marginTop: '0.25rem' }}>
            Katalog, üye etkileşimi, okuma rafları ve puanlama özeti.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <Link to="/kitap-ekle" className="btn btn-primary">
            + Kitap / Yazar Ekle
          </Link>
          <Link to="/odunc" className="btn btn-secondary">
            Ödünç Kayıtları
          </Link>
          <button type="button" className="btn btn-secondary" onClick={verileriGetir}>
            Yenile
          </button>
        </div>
      </header>

      {/* ÖZET KARTLARI */}
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '1rem' }}>
        {ozetKartlar.map((k) => (
          <div key={k.baslik} className="card" style={{ padding: '1.2rem 1.35rem' }}>
            <div style={{ fontSize: '0.82rem', color: 'var(--muted)', fontWeight: 600 }}>
              {k.baslik}
            </div>
            <div
              style={{
                fontSize: '1.75rem',
                fontWeight: 700,
                marginTop: '0.4rem',
                color: k.uyari ? 'var(--danger)' : 'var(--text)',
              }}
            >
              {k.deger}
            </div>
          </div>
        ))}
      </section>

      {/* KATEGORİ DAĞILIMI */}
      <section className="card" style={{ padding: '1.5rem 1.75rem' }}>
        <h2 style={{ fontSize: '1.2rem', fontWeight: 600, marginBottom: '1rem' }}>
          Kategori Dağılımı
        </h2>

        {kategoriDagilimi.length === 0 ? (
          <p style={{ color: 'var(--muted)', fontSize: '0.92rem' }}>Henüz kategori verisi yok.</p>
        ) : (
          <div style={{ display: 'grid', gap: '0.85rem' }}>
            {kategoriDagilimi.map((kat) => {
              const yuzde = Math.round((kat.adet / maxKategoriAdet) * 100);
              return (
                <div key={kat.kategori}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '0.3rem' }}>
                    <span style={{ fontWeight: 600 }}>{kat.kategori}</span>
                    <span style={{ color: 'var(--muted)' }}>{kat.adet} kitap</span>
                  </div>
                  <div style={{ width: '100%', height: '8px', background: 'var(--secondary-bg)', borderRadius: '4px', overflow: 'hidden' }}>
                    <div
                      style={{
                        width: `${yuzde}%`,
                        height: '100%',
                        background: 'var(--primary)',
                        borderRadius: '4px',
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* İKİ SÜTUNLU LİSTELER */}
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
        {/* En Yüksek Puanlı Kitaplar */}
        <div className="card" style={{ padding: '1.5rem 1.75rem' }}>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 600, marginBottom: '1rem' }}>
            En Yüksek Puanlı Kitaplar
          </h2>

          {enYuksekPuanliKitaplar.length === 0 ? (
            <p style={{ color: 'var(--muted)', fontSize: '0.92rem' }}>Henüz puanlanan kitap yok.</p>
          ) : (
            <div style={{ display: 'grid', gap: '0.75rem' }}>
              {enYuksekPuanliKitaplar.map((k, idx) => (
                <Link
                  key={k.kitapId}
                  to={`/kitap/${k.kitapId}`}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '0.75rem',
                    padding: '0.7rem 0.9rem',
                    borderRadius: '8px',
                    border: '1px solid var(--border)',
                    background: 'var(--bg)',
                    textDecoration: 'none',
                    color: 'inherit',
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.94rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {idx + 1}. {k.baslik}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
                      {k.yazarAdSoyad || 'Bilinmeyen Yazar'}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <div style={{ fontWeight: 700, color: '#d97706', fontSize: '0.94rem' }}>
                      ★ {Number(k.ortalamaPuan).toFixed(1)}
                    </div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--muted)' }}>
                      {k.incelemeSayisi} oy
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* En Çok Okunan Kitaplar */}
        <div className="card" style={{ padding: '1.5rem 1.75rem' }}>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 600, marginBottom: '1rem' }}>
            En Çok Okunan Kitaplar
          </h2>

          {enCokOkunanKitaplar.length === 0 ? (
            <p style={{ color: 'var(--muted)', fontSize: '0.92rem' }}>
              Henüz "Okudum" rafına eklenen kitap yok.
            </p>
          ) : (
            <div style={{ display: 'grid', gap: '0.75rem' }}>
              {enCokOkunanKitaplar.map((k, idx) => (
                <Link
                  key={k.kitapId}
                  to={`/kitap/${k.kitapId}`}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '0.75rem',
                    padding: '0.7rem 0.9rem',
                    borderRadius: '8px',
                    border: '1px solid var(--border)',
                    background: 'var(--bg)',
                    textDecoration: 'none',
                    color: 'inherit',
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.94rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {idx + 1}. {k.baslik}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
                      {k.yazarAdSoyad || 'Bilinmeyen Yazar'}
                    </div>
                  </div>
                  <span className="badge badge-ok" style={{ flexShrink: 0 }}>
                    {k.okunmaSayisi} okur
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}