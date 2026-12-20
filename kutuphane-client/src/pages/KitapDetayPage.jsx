import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const yazarAdiGetir = (k) =>
  k?.yazarAdSoyad ||
  k?.yazarAdi ||
  k?.yazarAd ||
  (typeof k?.yazar === 'string' ? k.yazar : k?.yazar?.adSoyad || k?.yazar?.ad) ||
  'Bilinmeyen Yazar';

const RAF_SECENEKLERI = [
  { id: 'Okuyacaklarim', etiket: 'Okuyacaklarım' },
  { id: 'Okuyorum', etiket: 'Şu An Okuyorum' },
  { id: 'Okudum', etiket: 'Okudum' },
];

function basHarfler(adSoyad) {
  if (!adSoyad) return '?';
  return adSoyad
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');
}

function YildizGoster({ puan, boyut = 16 }) {
  const yuvarlanmis = Math.round(puan || 0);
  return (
    <span style={{ display: 'inline-flex', gap: '2px', alignItems: 'center' }} aria-label={`${puan} / 5 yıldız`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span
          key={n}
          style={{
            fontSize: `${boyut}px`,
            lineHeight: 1,
            color: n <= yuvarlanmis ? '#d97706' : 'var(--border-strong)',
          }}
        >
          ★
        </span>
      ))}
    </span>
  );
}

export default function KitapDetayPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { toastGoster } = useToast();
  const navigate = useNavigate();

  const [kitap, setKitap] = useState(null);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [islemde, setIslemde] = useState(false);

  // Okuma Rafı State'leri
  const [rafDurumu, setRafDurumu] = useState(null);
  const [rafIslemde, setRafIslemde] = useState(false);

  // İnceleme & Puan State'leri
  const [ortalamaPuan, setOrtalamaPuan] = useState(0);
  const [toplamInceleme, setToplamInceleme] = useState(0);
  const [incelemeler, setIncelemeler] = useState([]);
  const [benimIncelememVar, setBenimIncelememVar] = useState(false);

  const [seciliPuan, setSeciliPuan] = useState(0);
  const [hoverPuan, setHoverPuan] = useState(0);
  const [incelemeYorum, setIncelemeYorum] = useState('');
  const [incelemeIslemde, setIncelemeIslemde] = useState(false);

  const kitabiGetir = async () => {
    try {
      const res = await api.get(`/kitaplar/${id}`);
      setKitap(res.data);
    } catch {
      toastGoster('Kitap bilgileri yüklenemedi.', 'error');
    } finally {
      setYukleniyor(false);
    }
  };

  const rafDurumunuGetir = async () => {
    if (!user) {
      setRafDurumu(null);
      return;
    }
    try {
      const res = await api.get(`/raf/kitap/${id}`);
      setRafDurumu(res.data?.durum || null);
    } catch {
      // Sessizce geç
    }
  };

  const incelemeleriGetir = async () => {
    try {
      const res = await api.get(`/inceleme/kitap/${id}`);
      setOrtalamaPuan(res.data?.ortalamaPuan || 0);
      setToplamInceleme(res.data?.toplamSayi || 0);
      setIncelemeler(res.data?.incelemeler || []);

      const benimki = res.data?.benimIncelemem;
      if (benimki) {
        setBenimIncelememVar(true);
        setSeciliPuan(benimki.puan || 0);
        setIncelemeYorum(benimki.yorum || '');
      } else {
        setBenimIncelememVar(false);
        setSeciliPuan(0);
        setIncelemeYorum('');
      }
    } catch {
      // Sessizce geç
    }
  };

  useEffect(() => {
    kitabiGetir();
    rafDurumunuGetir();
    incelemeleriGetir();
  }, [id, user]);

  const handleOduncAl = async () => {
    if (!user) {
      navigate('/giris');
      return;
    }
    setIslemde(true);
    try {
      const res = await api.post('/odunc', { kitapId: Number(id) });
      toastGoster(res.data?.mesaj || 'Kitap ödünç alındı.', 'success');
      await kitabiGetir();
    } catch (err) {
      toastGoster(err.response?.data?.mesaj || 'Ödünç alma işlemi başarısız.', 'error');
    } finally {
      setIslemde(false);
    }
  };

  const handleRafSec = async (yeniDurum) => {
    if (!user) {
      navigate('/giris');
      return;
    }
    setRafIslemde(true);
    try {
      if (rafDurumu === yeniDurum) {
        await api.delete(`/raf/${id}`);
        setRafDurumu(null);
        toastGoster('Kitap okuma rafınızdan kaldırıldı.', 'info');
      } else {
        const res = await api.post('/raf', { kitapId: Number(id), durum: yeniDurum });
        setRafDurumu(res.data?.durum || yeniDurum);
        toastGoster(res.data?.mesaj || 'Okuma rafınız güncellendi.', 'success');
      }
    } catch (err) {
      toastGoster(err.response?.data?.mesaj || 'Raf güncellenemedi.', 'error');
    } finally {
      setRafIslemde(false);
    }
  };

  const handleIncelemeKaydet = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/giris');
      return;
    }
    if (seciliPuan < 1 || seciliPuan > 5) {
      toastGoster('Lütfen 1 ile 5 arasında bir yıldız puanı seçin.', 'error');
      return;
    }

    setIncelemeIslemde(true);
    try {
      const res = await api.post('/inceleme', {
        kitapId: Number(id),
        puan: seciliPuan,
        yorum: incelemeYorum.trim() || null,
      });
      toastGoster(res.data?.mesaj || 'İncelemeniz kaydedildi.', 'success');
      await incelemeleriGetir();
    } catch (err) {
      toastGoster(err.response?.data?.mesaj || 'İnceleme kaydedilemedi.', 'error');
    } finally {
      setIncelemeIslemde(false);
    }
  };

  const handleIncelemeSil = async () => {
    if (!window.confirm('Bu kitap için yazdığınız incelemeyi silmek istediğinize emin misiniz?')) return;
    setIncelemeIslemde(true);
    try {
      await api.delete(`/inceleme/${id}`);
      toastGoster('İncelemeniz silindi.', 'info');
      await incelemeleriGetir();
    } catch (err) {
      toastGoster(err.response?.data?.mesaj || 'İnceleme silinemedi.', 'error');
    } finally {
      setIncelemeIslemde(false);
    }
  };

  const handleSil = async () => {
    if (!window.confirm('Bu kitabı katalogdan silmek istediğinize emin misiniz?')) return;
    setIslemde(true);
    try {
      await api.delete(`/kitaplar/${id}`);
      toastGoster('Kitap katalogdan silindi.', 'info');
      navigate('/');
    } catch (err) {
      toastGoster(err.response?.data?.mesaj || 'Kitap silinemedi.', 'error');
      setIslemde(false);
    }
  };

  if (yukleniyor) {
    return (
      <main className="container" style={{ maxWidth: '820px' }}>
        <div className="card" style={{ color: 'var(--muted)' }}>
          Kitap bilgileri yükleniyor...
        </div>
      </main>
    );
  }

  if (!kitap) {
    return (
      <main className="container" style={{ maxWidth: '820px' }}>
        <div className="card">
          <p style={{ color: 'var(--muted)', marginBottom: '1rem' }}>Kitap bulunamadı.</p>
          <Link to="/" className="btn btn-secondary">
            Kataloğa Dön
          </Link>
        </div>
      </main>
    );
  }

  const musait = (kitap.mevcutAdet ?? 0) > 0;
  const kunyeSatiri = {
    display: 'flex',
    justifyContent: 'space-between',
    gap: '1rem',
    padding: '0.75rem 0',
    borderBottom: '1px solid var(--border)',
    fontSize: '0.94rem',
  };

  return (
    <main className="container" style={{ maxWidth: '820px', display: 'grid', gap: '1.5rem' }}>
      <div>
        <Link
          to="/"
          style={{
            fontSize: '0.9rem',
            fontWeight: 600,
            color: 'var(--muted)',
            textDecoration: 'none',
          }}
        >
          ← Kataloğa Dön
        </Link>
      </div>

      {/* KİTAP KÜNYE KARTI */}
      <article className="card" style={{ padding: '2rem' }}>
        <header
          style={{
            display: 'flex',
            gap: '1.75rem',
            alignItems: 'flex-start',
            flexWrap: 'wrap',
            paddingBottom: '1.5rem',
            borderBottom: '1px solid var(--border-strong)',
          }}
        >
          {kitap.kapakUrl && (
            <div
              style={{
                width: '170px',
                aspectRatio: '2 / 3',
                flexShrink: 0,
                borderRadius: '10px',
                overflow: 'hidden',
                border: '1px solid var(--border)',
                background: 'var(--bg)',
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
            </div>
          )}

          <div style={{ flex: 1, minWidth: '240px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.6rem' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--muted)' }}>
                {kitap.kategori || 'Genel'}
              </span>
              <span className={`badge ${musait ? 'badge-ok' : 'badge-info'}`}>
                {musait ? `${kitap.mevcutAdet} adet rafta` : 'Şu an ödünçte'}
              </span>
            </div>

            <h1 style={{ fontSize: '2rem', fontWeight: 600, lineHeight: 1.25 }}>
              {kitap.baslik}
            </h1>
            <p style={{ fontSize: '1.05rem', color: 'var(--muted)', marginTop: '0.35rem' }}>
              {yazarAdiGetir(kitap)}
            </p>

            {/* Ortalama Puan Özeti */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', marginTop: '0.9rem' }}>
              <YildizGoster puan={ortalamaPuan} boyut={19} />
              <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>
                {toplamInceleme > 0 ? ortalamaPuan.toFixed(1) : '—'}
              </span>
              <span style={{ fontSize: '0.86rem', color: 'var(--muted)' }}>
                ({toplamInceleme} değerlendirme)
              </span>
            </div>
          </div>
        </header>

        {/* Künye Bilgileri */}
        <section style={{ marginTop: '1.25rem' }}>
          <div style={kunyeSatiri}>
            <span style={{ color: 'var(--muted)' }}>ISBN</span>
            <span style={{ fontFamily: 'monospace', fontWeight: 600 }}>{kitap.isbn || '—'}</span>
          </div>
          <div style={kunyeSatiri}>
            <span style={{ color: 'var(--muted)' }}>Yayın Yılı</span>
            <span style={{ fontWeight: 600 }}>{kitap.yayinYili || '—'}</span>
          </div>
          <div style={kunyeSatiri}>
            <span style={{ color: 'var(--muted)' }}>Toplam / Mevcut Adet</span>
            <span style={{ fontWeight: 600 }}>
              {kitap.mevcutAdet ?? 0} / {kitap.toplamAdet ?? kitap.mevcutAdet ?? 0}
            </span>
          </div>
          {kitap.aciklama && (
            <div style={{ paddingTop: '1rem' }}>
              <div style={{ fontSize: '0.82rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--muted)', marginBottom: '0.4rem' }}>
                Açıklama
              </div>
              <p style={{ fontSize: '0.96rem', lineHeight: 1.7 }}>{kitap.aciklama}</p>
            </div>
          )}
        </section>

        {/* Okuma Rafı Seçimi */}
        {user && (
          <section style={{ marginTop: '1.5rem', paddingTop: '1.25rem', borderTop: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem', flexWrap: 'wrap', gap: '0.5rem' }}>
              <span style={{ fontSize: '0.84rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--muted)' }}>
                Okuma Rafım
              </span>
              {rafDurumu && (
                <span style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
                  Kaldırmak için seçili rafa tekrar tıklayın
                </span>
              )}
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {RAF_SECENEKLERI.map((secenek) => {
                const aktif = rafDurumu === secenek.id;
                return (
                  <button
                    key={secenek.id}
                    type="button"
                    disabled={rafIslemde}
                    onClick={() => handleRafSec(secenek.id)}
                    className={aktif ? 'btn btn-primary' : 'btn btn-secondary'}
                    style={{ padding: '0.45rem 0.95rem', fontSize: '0.86rem' }}
                  >
                    {aktif ? `✓ ${secenek.etiket}` : secenek.etiket}
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* İşlem Butonları */}
        <footer style={{ marginTop: '1.5rem', paddingTop: '1.25rem', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div>
            {user ? (
              <button
                type="button"
                className="btn btn-primary"
                disabled={!musait || islemde}
                onClick={handleOduncAl}
              >
                {islemde ? 'İşleniyor...' : musait ? 'Ödünç Al' : 'Stokta Yok'}
              </button>
            ) : (
              <Link to="/giris" className="btn btn-primary">
                Ödünç Almak İçin Giriş Yap
              </Link>
            )}
          </div>

          {user?.rol === 'Admin' && (
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <Link to={`/kitap-duzenle/${kitap.id}`} className="btn btn-secondary">
                Düzenle
              </Link>
              <button
                type="button"
                className="btn btn-danger"
                disabled={islemde}
                onClick={handleSil}
              >
                Sil
              </button>
            </div>
          )}
        </footer>
      </article>

      {/* DEĞERLENDİRME VE İNCELEMELER */}
      <section className="card" style={{ padding: '1.75rem 2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.25rem' }}>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 600 }}>
            Okur İncelemeleri ({toplamInceleme})
          </h2>
          {toplamInceleme > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.92rem', color: 'var(--muted)' }}>
              <span>Ortalama:</span>
              <strong style={{ color: 'var(--text)' }}>{ortalamaPuan.toFixed(1)} / 5</strong>
            </div>
          )}
        </div>

        {/* Puanlama ve İnceleme Formu */}
        {user ? (
          <form
            onSubmit={handleIncelemeKaydet}
            style={{
              padding: '1.15rem',
              borderRadius: '10px',
              background: 'var(--bg)',
              border: '1px solid var(--border)',
              marginBottom: '1.5rem',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.75rem' }}>
              <span style={{ fontWeight: 600, fontSize: '0.92rem' }}>
                {benimIncelememVar ? 'Değerlendirmenizi Güncelleyin' : 'Bu Kitabı Puanlayın'}
              </span>

              <div
                style={{ display: 'inline-flex', gap: '4px' }}
                onMouseLeave={() => setHoverPuan(0)}
              >
                {[1, 2, 3, 4, 5].map((yildiz) => {
                  const dolu = yildiz <= (hoverPuan || seciliPuan);
                  return (
                    <button
                      key={yildiz}
                      type="button"
                      onClick={() => setSeciliPuan(yildiz)}
                      onMouseEnter={() => setHoverPuan(yildiz)}
                      aria-label={`${yildiz} yıldız`}
                      style={{
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: '1.65rem',
                        lineHeight: 1,
                        padding: '0 2px',
                        color: dolu ? '#d97706' : 'var(--border-strong)',
                        transition: 'transform 0.12s ease',
                      }}
                    >
                      ★
                    </button>
                  );
                })}
              </div>
            </div>

            <textarea
              rows={3}
              maxLength={600}
              value={incelemeYorum}
              onChange={(e) => setIncelemeYorum(e.target.value)}
              placeholder="Kitap hakkındaki düşüncelerinizi yazın (opsiyonel)..."
              style={{ marginTop: 0, resize: 'vertical' }}
            />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
                {incelemeYorum.length} / 600
              </span>

              <div style={{ display: 'flex', gap: '0.5rem' }}>
                {benimIncelememVar && (
                  <button
                    type="button"
                    className="btn btn-danger"
                    disabled={incelemeIslemde}
                    onClick={handleIncelemeSil}
                    style={{ padding: '0.45rem 0.9rem', fontSize: '0.85rem' }}
                  >
                    İncelememi Sil
                  </button>
                )}
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={incelemeIslemde || seciliPuan < 1}
                  style={{ padding: '0.45rem 1.15rem', fontSize: '0.86rem' }}
                >
                  {incelemeIslemde
                    ? 'Kaydediliyor...'
                    : benimIncelememVar
                    ? 'Güncelle'
                    : 'Değerlendirmeyi Gönder'}
                </button>
              </div>
            </div>
          </form>
        ) : (
          <div style={{ marginBottom: '1.5rem', padding: '1rem', borderRadius: '10px', background: 'var(--bg)', border: '1px solid var(--border)', fontSize: '0.92rem', color: 'var(--muted)' }}>
            Puan vermek ve inceleme yazmak için <Link to="/giris" style={{ color: 'var(--accent)', fontWeight: 600 }}>giriş yapın</Link>.
          </div>
        )}

        {/* İnceleme Listesi */}
        {incelemeler.length === 0 ? (
          <p style={{ color: 'var(--muted)', textAlign: 'center', padding: '1rem 0', fontSize: '0.94rem' }}>
            Bu kitap için henüz değerlendirme yapılmamış. İlk incelemeyi sen yazabilirsin.
          </p>
        ) : (
          <div style={{ display: 'grid', gap: '1rem' }}>
            {incelemeler.map((inc) => {
              const profilYolu = inc.uyeId === user?.id ? '/profil' : `/uye/${inc.uyeId}`;
              return (
                <div
                  key={inc.id}
                  style={{
                    padding: '1rem 1.15rem',
                    borderRadius: '10px',
                    border: '1px solid var(--border)',
                    background: 'var(--bg)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
                    <Link
                      to={profilYolu}
                      style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', textDecoration: 'none', color: 'inherit' }}
                    >
                      {inc.yazarAvatarFoto ? (
                        <img
                          src={inc.yazarAvatarFoto}
                          alt={inc.yazarAdSoyad}
                          style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }}
                        />
                      ) : (
                        <div
                          style={{
                            width: '36px',
                            height: '36px',
                            borderRadius: '50%',
                            backgroundColor: inc.yazarAvatarRenk || '#7c233a',
                            color: '#fcfbf8',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 600,
                            fontSize: '0.82rem',
                          }}
                        >
                          {basHarfler(inc.yazarAdSoyad)}
                        </div>
                      )}

                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.94rem' }}>{inc.yazarAdSoyad}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
                          {inc.yazarKullaniciAdi ? `@${inc.yazarKullaniciAdi} · ` : ''}
                          {new Date(inc.guncellemeTarihi).toLocaleDateString('tr-TR', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </div>
                      </div>
                    </Link>

                    <YildizGoster puan={inc.puan} boyut={17} />
                  </div>

                  {inc.yorum && (
                    <p style={{ marginTop: '0.75rem', fontSize: '0.94rem', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                      {inc.yorum}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
} 