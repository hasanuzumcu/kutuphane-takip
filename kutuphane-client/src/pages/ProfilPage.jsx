import { useEffect, useRef, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const AVATAR_RENKLERI = [
  { ad: 'Koyu Fuşya', kod: '#8c1d4f' },
  { ad: 'Petrol Yeşili', kod: '#06282d' },
  { ad: 'Zümrüt', kod: '#14532d' },
  { ad: 'Bordo', kod: '#7f1d1d' },
  { ad: 'Gece Mavisi', kod: '#1e3a5f' },
  { ad: 'Kehribar', kod: '#92400e' },
];

const AVATAR_IKONLARI = [
  { ad: 'Baş Harfler', deger: '' },
  { ad: 'Kitap', deger: '📚' },
  { ad: 'Baykuş', deger: '🦉' },
  { ad: 'Dolma Kalem', deger: '✒️' },
  { ad: 'Yaprak', deger: '🌿' },
  { ad: 'Yıldız', deger: '⭐' },
];

const FLAIRLER = [
  { id: 'Tavsiye', ad: 'Tavsiye', bg: 'rgba(21, 128, 61, 0.16)', renk: '#15803d', border: 'rgba(21, 128, 61, 0.35)' },
  { id: 'Gündelik', ad: 'Gündelik', bg: 'rgba(14, 116, 144, 0.16)', renk: '#0e7490', border: 'rgba(14, 116, 144, 0.35)' },
  { id: 'Soru-Cevap', ad: 'Soru-Cevap', bg: 'rgba(180, 83, 9, 0.16)', renk: '#b45309', border: 'rgba(180, 83, 9, 0.35)' },
];

const gorselOptimizeEt = (file, maxWidth, quality = 0.8) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

export default function ProfilPage() {
  const { user, token, login } = useAuth();
  const { toastGoster } = useToast();
  const storageKey = `profil_ayar_${user?.email || 'varsayilan'}`;
  const postsKey = `profil_gonderiler_${user?.email || 'varsayilan'}`;

  const avatarInputRef = useRef(null);
  const headerInputRef = useRef(null);

  // Profil Ayarları & Modal
  const [duzenleAcik, setDuzenleAcik] = useState(false);
  const [kullaniciAdiInput, setKullaniciAdiInput] = useState(user?.kullaniciAdi || '');
  const [kullaniciAdiYukleniyor, setKullaniciAdiYukleniyor] = useState(false);
  const [avatarRenk, setAvatarRenk] = useState('#8c1d4f');
  const [avatarIkon, setAvatarIkon] = useState('');
  const [avatarFoto, setAvatarFoto] = useState('');
  const [headerFoto, setHeaderFoto] = useState('');
  const [biyografi, setBiyografi] = useState('');
  const [favoriTur, setFavoriTur] = useState('Roman');
  const [okumaHedefi, setOkumaHedefi] = useState(12);
  const [okunanSayisi, setOkunanSayisi] = useState(0);

  // Gönderi (Twitter Akışı) State'leri
  const [gonderiler, setGonderiler] = useState([]);
  const [yeniMetin, setYeniMetin] = useState('');
  const [seciliFlair, setSeciliFlair] = useState('Tavsiye');
  const [ilgiliKitap, setIlgiliKitap] = useState('');
  const [filtreFlair, setFiltreFlair] = useState('Tümü');

  useEffect(() => {
    setKullaniciAdiInput(user?.kullaniciAdi || '');
  }, [user?.kullaniciAdi]);

  // Modal açıkken arka plan kaydırmasını kilitle ve ESC ile kapat
  useEffect(() => {
    if (!duzenleAcik) return;
    const eskiOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setDuzenleAcik(false);
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = eskiOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [duzenleAcik]);

  useEffect(() => {
    const kayitli = localStorage.getItem(storageKey);
    if (kayitli) {
      try {
        const veri = JSON.parse(kayitli);
        if (veri.avatarRenk) setAvatarRenk(veri.avatarRenk);
        if (veri.avatarIkon !== undefined) setAvatarIkon(veri.avatarIkon);
        if (veri.avatarFoto !== undefined) setAvatarFoto(veri.avatarFoto);
        if (veri.headerFoto !== undefined) setHeaderFoto(veri.headerFoto);
        if (veri.biyografi !== undefined) setBiyografi(veri.biyografi);
        if (veri.favoriTur) setFavoriTur(veri.favoriTur);
        if (veri.okumaHedefi) setOkumaHedefi(veri.okumaHedefi);
      } catch {
        // Bozuk kayıt varsa varsayılanlarla devam et
      }
    }

    const kayitliGonderiler = localStorage.getItem(postsKey);
    if (kayitliGonderiler) {
      try {
        setGonderiler(JSON.parse(kayitliGonderiler));
      } catch {
        setGonderiler([]);
      }
    }
  }, [storageKey, postsKey]);

  useEffect(() => {
    api.get('/odunc')
      .then((res) => {
        const liste = res.data || [];
        const benimKayitlar = user?.rol === 'Admin'
          ? liste.filter((k) => k.uyeAdSoyad === user.adSoyad)
          : liste;
        setOkunanSayisi(benimKayitlar.length);
      })
      .catch(() => {});
  }, [user]);

  const ayarlariDepola = (guncelAyar) => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(guncelAyar));
      window.dispatchEvent(new Event('profilGuncellendi'));
      return true;
    } catch {
      toastGoster('Görsel boyutu çok büyük, lütfen daha küçük bir dosya seçin.', 'error');
      return false;
    }
  };

  const handleKullaniciAdiGuncelle = async () => {
    const temiz = kullaniciAdiInput.trim().replace(/^@+/, '').toLowerCase();
    if (!temiz) {
      toastGoster('Lütfen geçerli bir kullanıcı adı girin.', 'error');
      return;
    }

    setKullaniciAdiYukleniyor(true);
    try {
      const res = await api.put('/auth/kullanici-adi', { kullaniciAdi: temiz });
      const mevcutToken = token || localStorage.getItem('token');
      if (mevcutToken && res.data?.uye) {
        login(mevcutToken, res.data.uye);
      }
      setKullaniciAdiInput(res.data?.uye?.kullaniciAdi || temiz);
      toastGoster(res.data?.mesaj || 'Kullanıcı adınız güncellendi.', 'success');
    } catch (err) {
      toastGoster(err.response?.data?.mesaj || 'Kullanıcı adı güncellenemedi.', 'error');
    } finally {
      setKullaniciAdiYukleniyor(false);
    }
  };

  const handleAvatarDosyaSec = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toastGoster('Lütfen geçerli bir görsel dosyası seçin.', 'error');
      return;
    }
    try {
      const base64 = await gorselOptimizeEt(file, 320, 0.82);
      setAvatarFoto(base64);
      const ok = ayarlariDepola({
        avatarRenk,
        avatarIkon,
        avatarFoto: base64,
        headerFoto,
        biyografi: biyografi.trim(),
        favoriTur,
        okumaHedefi: Math.max(1, Number(okumaHedefi) || 12),
      });
      if (ok) toastGoster('Profil fotoğrafınız güncellendi.', 'success');
    } catch {
      toastGoster('Fotoğraf yüklenirken bir hata oluştu.', 'error');
    }
  };

  const handleHeaderDosyaSec = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toastGoster('Lütfen geçerli bir görsel dosyası seçin.', 'error');
      return;
    }
    try {
      const base64 = await gorselOptimizeEt(file, 1200, 0.78);
      setHeaderFoto(base64);
      const ok = ayarlariDepola({
        avatarRenk,
        avatarIkon,
        avatarFoto,
        headerFoto: base64,
        biyografi: biyografi.trim(),
        favoriTur,
        okumaHedefi: Math.max(1, Number(okumaHedefi) || 12),
      });
      if (ok) toastGoster('Kapak fotoğrafınız güncellendi.', 'success');
    } catch {
      toastGoster('Kapak fotoğrafı yüklenirken bir hata oluştu.', 'error');
    }
  };

  const handleKaydet = (e) => {
    e.preventDefault();
    const ok = ayarlariDepola({
      avatarRenk,
      avatarIkon,
      avatarFoto,
      headerFoto,
      biyografi: biyografi.trim(),
      favoriTur,
      okumaHedefi: Math.max(1, Number(okumaHedefi) || 12),
    });
    if (ok) {
      toastGoster('Profil ayarlarınız başarıyla kaydedildi.', 'success');
      setDuzenleAcik(false);
    }
  };

  const handleGonderiEkle = (e) => {
    e.preventDefault();
    const temizMetin = yeniMetin.trim();
    if (!temizMetin) {
      toastGoster('Lütfen paylaşmak için bir şeyler yazın.', 'error');
      return;
    }

    const yeniGonderi = {
      id: Date.now(),
      metin: temizMetin,
      flair: seciliFlair,
      kitap: ilgiliKitap.trim(),
      tarih: new Date().toISOString(),
      begeni: 0,
      begenildi: false,
    };

    const guncelListe = [yeniGonderi, ...gonderiler];
    setGonderiler(guncelListe);
    localStorage.setItem(postsKey, JSON.stringify(guncelListe));
    setYeniMetin('');
    setIlgiliKitap('');
    toastGoster('Düşünceniz profilinizde paylaşıldı.', 'success');
  };

  const handleBegeni = (id) => {
    const guncelListe = gonderiler.map((g) => {
      if (g.id !== id) return g;
      const yeniDurum = !g.begenildi;
      return {
        ...g,
        begenildi: yeniDurum,
        begeni: yeniDurum ? (g.begeni || 0) + 1 : Math.max(0, (g.begeni || 1) - 1),
      };
    });
    setGonderiler(guncelListe);
    localStorage.setItem(postsKey, JSON.stringify(guncelListe));
  };

  const handleGonderiSil = (id) => {
    const guncelListe = gonderiler.filter((g) => g.id !== id);
    setGonderiler(guncelListe);
    localStorage.setItem(postsKey, JSON.stringify(guncelListe));
    toastGoster('Gönderi silindi.', 'info');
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

  const flairStilGetir = (flairAd) =>
    FLAIRLER.find((f) => f.id === flairAd) || FLAIRLER[0];

  const yuzde = Math.min(100, Math.round((okunanSayisi / Math.max(1, okumaHedefi)) * 100));
  const filtrelenmisGonderiler =
    filtreFlair === 'Tümü'
      ? gonderiler
      : gonderiler.filter((g) => g.flair === filtreFlair);

  return (
    <main className="container" style={{ maxWidth: '860px', display: 'grid', gap: '1.75rem' }}>
      {/* Gizli Dosya Seçiciler */}
      <input
        ref={avatarInputRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={handleAvatarDosyaSec}
      />
      <input
        ref={headerInputRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={handleHeaderDosyaSec}
      />

      {/* Twitter Tarzı Profil Kartı */}
      <section className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div
          style={{
            height: '200px',
            position: 'relative',
            background: headerFoto
              ? `url(${headerFoto}) center/cover no-repeat`
              : `linear-gradient(135deg, #06282d 0%, ${avatarRenk} 100%)`,
          }}
        >
          <button
            type="button"
            onClick={() => headerInputRef.current?.click()}
            style={{
              position: 'absolute',
              right: '1rem',
              bottom: '1rem',
              background: 'rgba(6, 40, 45, 0.78)',
              color: '#ffffff',
              border: '1px solid rgba(255, 255, 255, 0.3)',
              borderRadius: '999px',
              padding: '0.45rem 0.95rem',
              fontSize: '0.86rem',
              fontWeight: 600,
              cursor: 'pointer',
              backdropFilter: 'blur(4px)',
            }}
          >
            📷 Kapak Fotoğrafı Değiştir
          </button>
        </div>

        <div style={{ padding: '0 2rem 2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem' }}>
            <div style={{ position: 'relative', marginTop: '-56px' }}>
              <div
                onClick={() => avatarInputRef.current?.click()}
                title="Profil fotoğrafını değiştirmek için tıklayın"
                style={{
                  width: '112px',
                  height: '112px',
                  borderRadius: '50%',
                  backgroundColor: avatarRenk,
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: avatarIkon ? '2.5rem' : '2.1rem',
                  fontWeight: 700,
                  border: '4px solid var(--surface)',
                  boxShadow: '0 6px 18px rgba(0, 0, 0, 0.2)',
                  overflow: 'hidden',
                  cursor: 'pointer',
                }}
              >
                {avatarFoto ? (
                  <img
                    src={avatarFoto}
                    alt={user?.adSoyad}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  avatarIkon || basHarfler(user?.adSoyad)
                )}
              </div>
              <button
                type="button"
                aria-label="Avatar Yükle"
                onClick={() => avatarInputRef.current?.click()}
                style={{
                  position: 'absolute',
                  right: '2px',
                  bottom: '2px',
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  border: '2px solid var(--surface)',
                  backgroundColor: 'var(--primary)',
                  color: '#ffffff',
                  cursor: 'pointer',
                  fontSize: '0.85rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                📷
              </button>
            </div>

            <button
              type="button"
              className="btn btn-secondary"
              style={{ marginTop: '0.85rem', padding: '0.55rem 1.2rem', fontSize: '0.92rem' }}
              onClick={() => setDuzenleAcik(true)}
            >
              Profili Düzenle
            </button>
          </div>

          <div style={{ marginTop: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
              <h1 style={{ fontSize: '1.7rem', fontWeight: 700 }}>{user?.adSoyad}</h1>
              <span className="badge badge-info">
                {user?.rol === 'Uye' ? 'Üye' : user?.rol}
              </span>
            </div>
            <p style={{ color: 'var(--muted)', fontSize: '0.95rem' }}>
              {user?.kullaniciAdi ? `@${user.kullaniciAdi} • ` : ''}
              {user?.email}
            </p>

            {biyografi && (
              <p style={{ marginTop: '0.8rem', fontSize: '1.02rem', color: 'var(--text)' }}>
                {biyografi}
              </p>
            )}

            <div style={{ marginTop: '0.9rem', display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
              <span className="badge badge-ok">Favori Tür: {favoriTur}</span>
              <span className="badge badge-info">Ödünç Alınan: {okunanSayisi} kitap</span>
              <span className="badge badge-info">{gonderiler.length} Gönderi</span>
            </div>
          </div>

          <div style={{ marginTop: '1.5rem', paddingTop: '1.25rem', borderTop: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontWeight: 600, fontSize: '0.95rem' }}>
              <span>Yıllık Okuma Hedefi</span>
              <span style={{ color: 'var(--accent)' }}>
                {okunanSayisi} / {okumaHedefi} kitap (%{yuzde})
              </span>
            </div>
            <div
              style={{
                width: '100%',
                height: '10px',
                backgroundColor: 'var(--secondary-bg)',
                borderRadius: '999px',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${yuzde}%`,
                  height: '100%',
                  backgroundColor: avatarRenk,
                  borderRadius: '999px',
                  transition: 'width 0.4s ease',
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Twitter Tarzı Buğulu Modal Katmanı */}
      {duzenleAcik && (
        <div
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="profil-duzenle-baslik"
          onClick={() => setDuzenleAcik(false)}
        >
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 id="profil-duzenle-baslik" style={{ fontSize: '1.3rem', fontWeight: 700 }}>
                Profili Düzenle
              </h2>
              <button
                type="button"
                className="modal-close-btn"
                aria-label="Kapat"
                onClick={() => setDuzenleAcik(false)}
              >
                ✕
              </button>
            </div>

            <div className="modal-body">
              {/* Kullanıcı Adı Belirleme / Güncelleme */}
              <div
                style={{
                  marginBottom: '1.5rem',
                  paddingBottom: '1.25rem',
                  borderBottom: '1px solid var(--border)',
                }}
              >
                <label style={{ marginBottom: '0.5rem' }}>
                  Kullanıcı Adı (Benzersiz)
                </label>
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
                  <input
                    type="text"
                    value={kullaniciAdiInput}
                    onChange={(e) => setKullaniciAdiInput(e.target.value)}
                    placeholder="Örnek: hasanuzumcu"
                    style={{ flex: 1, minWidth: '180px', marginTop: 0 }}
                  />
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={kullaniciAdiYukleniyor}
                    onClick={handleKullaniciAdiGuncelle}
                    style={{ padding: '0.8rem 1.15rem' }}
                  >
                    {kullaniciAdiYukleniyor ? 'Kaydediliyor...' : 'Güncelle'}
                  </button>
                </div>
                <p style={{ fontSize: '0.84rem', color: 'var(--muted)', marginTop: '0.45rem' }}>
                  3–30 karakter; yalnızca küçük harf, rakam, nokta ve alt çizgi kullanılabilir.
                </p>
              </div>

              <form onSubmit={handleKaydet}>
                <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{ padding: '0.5rem 0.95rem', fontSize: '0.88rem' }}
                    onClick={() => avatarInputRef.current?.click()}
                  >
                    Bilgisayardan Avatar Seç
                  </button>
                  {avatarFoto && (
                    <button
                      type="button"
                      className="btn btn-danger"
                      style={{ padding: '0.5rem 0.95rem', fontSize: '0.88rem' }}
                      onClick={() => setAvatarFoto('')}
                    >
                      Avatarı Kaldır
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{ padding: '0.5rem 0.95rem', fontSize: '0.88rem' }}
                    onClick={() => headerInputRef.current?.click()}
                  >
                    Kapak Fotoğrafı Seç
                  </button>
                  {headerFoto && (
                    <button
                      type="button"
                      className="btn btn-danger"
                      style={{ padding: '0.5rem 0.95rem', fontSize: '0.88rem' }}
                      onClick={() => setHeaderFoto('')}
                    >
                      Kapağı Kaldır
                    </button>
                  )}
                </div>

                <div style={{ marginBottom: '1.25rem' }}>
                  <span style={{ display: 'block', fontWeight: 600, fontSize: '0.95rem', marginBottom: '0.6rem' }}>
                    Tema / Varsayılan Avatar Rengi
                  </span>
                  <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                    {AVATAR_RENKLERI.map((r) => (
                      <button
                        key={r.kod}
                        type="button"
                        title={r.ad}
                        onClick={() => setAvatarRenk(r.kod)}
                        style={{
                          width: '36px',
                          height: '36px',
                          borderRadius: '50%',
                          backgroundColor: r.kod,
                          border: avatarRenk === r.kod ? '3px solid var(--text)' : '2px solid transparent',
                          outline: avatarRenk === r.kod ? '2px solid #ffffff' : 'none',
                          cursor: 'pointer',
                        }}
                      />
                    ))}
                  </div>
                </div>

                {!avatarFoto && (
                  <div style={{ marginBottom: '1.25rem' }}>
                    <span style={{ display: 'block', fontWeight: 600, fontSize: '0.95rem', marginBottom: '0.6rem' }}>
                      Avatar Simgesi
                    </span>
                    <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                      {AVATAR_IKONLARI.map((ikon) => (
                        <button
                          key={ikon.ad}
                          type="button"
                          onClick={() => setAvatarIkon(ikon.deger)}
                          className={avatarIkon === ikon.deger ? 'btn btn-accent' : 'btn btn-secondary'}
                          style={{ padding: '0.45rem 0.9rem', fontSize: '0.88rem' }}
                        >
                          {ikon.deger ? `${ikon.deger} ${ikon.ad}` : ikon.ad}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                  <label>
                    Favori Kitap Türü
                    <select value={favoriTur} onChange={(e) => setFavoriTur(e.target.value)}>
                      <option value="Roman">Roman</option>
                      <option value="Bilim">Bilim</option>
                      <option value="Tarih">Tarih</option>
                      <option value="Felsefe">Felsefe</option>
                      <option value="Bilim Kurgu">Bilim Kurgu</option>
                      <option value="Biyografi">Biyografi</option>
                    </select>
                  </label>

                  <label>
                    Yıllık Okuma Hedefi (Kitap Sayısı)
                    <input
                      type="number"
                      min={1}
                      max={200}
                      value={okumaHedefi}
                      onChange={(e) => setOkumaHedefi(e.target.value)}
                    />
                  </label>
                </div>

                <label>
                  Kısa Biyografi
                  <textarea
                    rows={3}
                    maxLength={200}
                    value={biyografi}
                    onChange={(e) => setBiyografi(e.target.value)}
                    placeholder="Kendinizden ve okuma zevkinizden kısaca bahsedin..."
                  />
                </label>

                <button type="submit" className="btn btn-accent" style={{ width: '100%' }}>
                  Değişiklikleri Kaydet
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Twitter + Reddit Flair Tarzı Düşünce Paylaşım Bloğu */}
      <section className="card">
        <h2 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '1rem' }}>
          Kitaplar Hakkında Düşünceni Paylaş
        </h2>

        <form onSubmit={handleGonderiEkle}>
          <textarea
            rows={3}
            maxLength={280}
            value={yeniMetin}
            onChange={(e) => setYeniMetin(e.target.value)}
            placeholder="Şu an hangi kitabı okuyorsun? Bir tavsiye, soru veya düşünceni paylaş..."
            style={{ marginTop: 0, resize: 'vertical' }}
          />

          <div style={{ marginTop: '0.85rem', display: 'grid', gridTemplateColumns: '1fr', gap: '0.85rem' }}>
            <input
              type="text"
              maxLength={80}
              value={ilgiliKitap}
              onChange={(e) => setIlgiliKitap(e.target.value)}
              placeholder="İlgili kitap adı (Opsiyonel — Örnek: Kürk Mantolu Madonna)"
              style={{ marginTop: 0, padding: '0.65rem 0.9rem', fontSize: '0.94rem' }}
            />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.85rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--muted)' }}>Flair:</span>
                {FLAIRLER.map((f) => {
                  const aktif = seciliFlair === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setSeciliFlair(f.id)}
                      style={{
                        padding: '0.38rem 0.85rem',
                        borderRadius: '999px',
                        fontSize: '0.86rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        backgroundColor: aktif ? f.renk : f.bg,
                        color: aktif ? '#ffffff' : f.renk,
                        border: `1.5px solid ${aktif ? f.renk : f.border}`,
                        transition: 'all 0.15s ease',
                      }}
                    >
                      {f.ad}
                    </button>
                  );
                })}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                <span style={{ fontSize: '0.85rem', color: yeniMetin.length > 250 ? 'var(--danger)' : 'var(--muted)', fontWeight: 600 }}>
                  {yeniMetin.length} / 280
                </span>
                <button type="submit" className="btn btn-accent" style={{ padding: '0.6rem 1.4rem' }}>
                  Gönder
                </button>
              </div>
            </div>
          </div>
        </form>
      </section>

      {/* Paylaşımlar Akışı ve Flair Filtresi */}
      <section style={{ display: 'grid', gap: '1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
          <h2 style={{ fontSize: '1.35rem', fontWeight: 700 }}>Paylaşımlarım</h2>
          <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
            {['Tümü', ...FLAIRLER.map((f) => f.id)].map((sekme) => (
              <button
                key={sekme}
                type="button"
                onClick={() => setFiltreFlair(sekme)}
                className={filtreFlair === sekme ? 'btn btn-accent' : 'btn btn-secondary'}
                style={{ padding: '0.4rem 0.85rem', fontSize: '0.85rem' }}
              >
                {sekme}
              </button>
            ))}
          </div>
        </div>

        {filtrelenmisGonderiler.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', color: 'var(--muted)' }}>
            Bu kategoride henüz bir paylaşımınız yok. Yukarıdan ilk düşüncenizi paylaşabilirsiniz!
          </div>
        ) : (
          filtrelenmisGonderiler.map((g) => {
            const fStil = flairStilGetir(g.flair);
            return (
              <article key={g.id} className="card" style={{ padding: '1.35rem 1.5rem' }}>
                <div style={{ display: 'flex', gap: '0.9rem', alignItems: 'flex-start' }}>
                  <div
                    style={{
                      width: '44px',
                      height: '44px',
                      borderRadius: '50%',
                      backgroundColor: avatarRenk,
                      color: '#ffffff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 700,
                      fontSize: avatarIkon ? '1.2rem' : '1rem',
                      overflow: 'hidden',
                      flexShrink: 0,
                    }}
                  >
                    {avatarFoto ? (
                      <img src={avatarFoto} alt={user?.adSoyad} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      avatarIkon || basHarfler(user?.adSoyad)
                    )}
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
                        <strong style={{ fontSize: '1.02rem' }}>{user?.adSoyad}</strong>
                        {user?.kullaniciAdi && (
                          <span style={{ fontSize: '0.86rem', color: 'var(--muted)' }}>
                            @{user.kullaniciAdi}
                          </span>
                        )}
                        <span
                          style={{
                            padding: '0.18rem 0.65rem',
                            borderRadius: '999px',
                            fontSize: '0.78rem',
                            fontWeight: 700,
                            backgroundColor: fStil.bg,
                            color: fStil.renk,
                            border: `1px solid ${fStil.border}`,
                          }}
                        >
                          {g.flair}
                        </span>
                      </div>
                      <span style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
                        {new Date(g.tarih).toLocaleString('tr-TR', {
                          day: '2-digit',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>

                    {g.kitap && (
                      <div style={{ marginTop: '0.4rem', fontSize: '0.88rem', color: 'var(--accent)', fontWeight: 600 }}>
                        📖 {g.kitap}
                      </div>
                    )}

                    <p style={{ marginTop: '0.55rem', fontSize: '1.02rem', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                      {g.metin}
                    </p>

                    <div style={{ marginTop: '0.9rem', display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                      <button
                        type="button"
                        onClick={() => handleBegeni(g.id)}
                        style={{
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          color: g.begenildi ? 'var(--accent)' : 'var(--muted)',
                          fontWeight: 600,
                          fontSize: '0.92rem',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.35rem',
                        }}
                      >
                        {g.begenildi ? '❤️' : '🤍'} {g.begeni || 0}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleGonderiSil(g.id)}
                        style={{
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          color: 'var(--danger)',
                          fontWeight: 600,
                          fontSize: '0.88rem',
                        }}
                      >
                        Sil
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })
        )}
      </section>
    </main>
  );
}