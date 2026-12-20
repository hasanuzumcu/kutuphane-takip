import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const AVATAR_RENKLERI = [
  { ad: 'Bordo', kod: '#7c233a' },
  { ad: 'Cilt Yeşili', kod: '#182926' },
  { ad: 'Orman', kod: '#234232' },
  { ad: 'Kiremit', kod: '#7f2d24' },
  { ad: 'Lacivert', kod: '#1e324a' },
  { ad: 'Toprak', kod: '#7a4b25' },
];

const FLAIRLER = [
  { id: 'Tavsiye', ad: 'Tavsiye' },
  { id: 'Gündelik', ad: 'Gündelik' },
  { id: 'Soru-Cevap', ad: 'Soru-Cevap' },
];

const RAF_SEKMELERI = [
  { id: 'Okuyorum', ad: 'Şu An Okuyorum' },
  { id: 'Okuyacaklarim', ad: 'Okuyacaklarım' },
  { id: 'Okudum', ad: 'Okudum' },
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
  const { id: paramId } = useParams();
  const { user, token, login } = useAuth();
  const { toastGoster } = useToast();

  const hedefUyeId = paramId ? Number(paramId) : user?.id;
  const kendiProfilim = !paramId || Number(paramId) === user?.id;

  const avatarInputRef = useRef(null);
  const headerInputRef = useRef(null);

  const [profilBilgi, setProfilBilgi] = useState(null);
  const [gonderiler, setGonderiler] = useState([]);
  const [yukleniyor, setYukleniyor] = useState(true);

  // Okuma Rafları State'leri
  const [rafKayitlari, setRafKayitlari] = useState([]);
  const [buYilOkunan, setBuYilOkunan] = useState(0);
  const [aktifRafSekme, setAktifRafSekme] = useState('Okuyorum');

  const storageKey = `profil_ayar_${user?.email || 'varsayilan'}`;
  const [duzenleAcik, setDuzenleAcik] = useState(false);
  const [kullaniciAdiInput, setKullaniciAdiInput] = useState(user?.kullaniciAdi || '');
  const [kullaniciAdiYukleniyor, setKullaniciAdiYukleniyor] = useState(false);

  const [avatarRenk, setAvatarRenk] = useState('#7c233a');
  const [avatarIkon, setAvatarIkon] = useState('');
  const [avatarFoto, setAvatarFoto] = useState('');
  const [headerFoto, setHeaderFoto] = useState('');
  const [biyografi, setBiyografi] = useState('');
  const [favoriTur, setFavoriTur] = useState('Roman');
  const [okumaHedefi, setOkumaHedefi] = useState(12);

  const [yeniMetin, setYeniMetin] = useState('');
  const [seciliFlair, setSeciliFlair] = useState('Tavsiye');
  const [ilgiliKitap, setIlgiliKitap] = useState('');
  const [filtreFlair, setFiltreFlair] = useState('Tümü');
  const [yorumMetinleri, setYorumMetinleri] = useState({});
  const [acikYorumlar, setAcikYorumlar] = useState({});

  const profilVerisiniGetir = async () => {
    if (!hedefUyeId) return;
    setYukleniyor(true);
    try {
      const [profilRes, rafRes] = await Promise.allSettled([
        api.get(`/gonderi/profil/${hedefUyeId}`),
        api.get(`/raf/uye/${hedefUyeId}`),
      ]);

      if (profilRes.status === 'fulfilled') {
        const p = profilRes.value.data.profil;
        setProfilBilgi(p);
        setGonderiler(profilRes.value.data.gonderiler || []);

        setAvatarRenk(p.avatarRenk || '#7c233a');
        setAvatarIkon(p.avatarIkon || '');
        setAvatarFoto(p.avatarFoto || '');
        setHeaderFoto(p.headerFoto || '');
        setBiyografi(p.biyografi || '');
        setFavoriTur(p.favoriTur || 'Roman');
        setOkumaHedefi(p.okumaHedefi || 12);
      } else {
        toastGoster('Profil bilgileri yüklenemedi.', 'error');
      }

      if (rafRes.status === 'fulfilled') {
        setRafKayitlari(rafRes.value.data.kayitlar || []);
        setBuYilOkunan(rafRes.value.data.buYilOkunan || 0);
      }
    } finally {
      setYukleniyor(false);
    }
  };

  useEffect(() => {
    profilVerisiniGetir();
  }, [hedefUyeId]);

  useEffect(() => {
    setKullaniciAdiInput(user?.kullaniciAdi || '');
  }, [user?.kullaniciAdi]);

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

  const ayarlariDepola = async (guncelAyar) => {
    try {
      await api.put('/gonderi/profil-ayarlari', guncelAyar);
      try {
        localStorage.setItem(storageKey, JSON.stringify(guncelAyar));
        window.dispatchEvent(new Event('profilGuncellendi'));
      } catch {
        // localStorage kotası dolarsa sorun etme
      }
      return true;
    } catch {
      toastGoster('Profil ayarları sunucuya kaydedilemedi.', 'error');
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
      await profilVerisiniGetir();
    } catch (err) {
      toastGoster(err.response?.data?.mesaj || 'Kullanıcı adı güncellenemedi.', 'error');
    } finally {
      setKullaniciAdiYukleniyor(false);
    }
  };

  const handleAvatarDosyaSec = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    try {
      const base64 = await gorselOptimizeEt(file, 320, 0.8);
      setAvatarFoto(base64);
      const ok = await ayarlariDepola({
        avatarRenk,
        avatarIkon: '',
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
    if (!file || !file.type.startsWith('image/')) return;
    try {
      const base64 = await gorselOptimizeEt(file, 1400, 0.75);
      setHeaderFoto(base64);
      const ok = await ayarlariDepola({
        avatarRenk,
        avatarIkon: '',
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

  const handleKaydet = async (e) => {
    e.preventDefault();
    const ok = await ayarlariDepola({
      avatarRenk,
      avatarIkon: '',
      avatarFoto,
      headerFoto,
      biyografi: biyografi.trim(),
      favoriTur,
      okumaHedefi: Math.max(1, Number(okumaHedefi) || 12),
    });
    if (ok) {
      toastGoster('Profil ayarlarınız kaydedildi.', 'success');
      setDuzenleAcik(false);
    }
  };

  const handleArkadasEkle = async () => {
    try {
      const res = await api.post(`/arkadas/istek/${profilBilgi.id}`);
      toastGoster(res.data.mesaj || 'Arkadaşlık isteği gönderildi.', 'success');
      await profilVerisiniGetir();
    } catch (err) {
      toastGoster(err.response?.data?.mesaj || 'İstek gönderilemedi.', 'error');
    }
  };

  const handleIstekKabul = async () => {
    try {
      const res = await api.patch(`/arkadas/istek/${profilBilgi.arkadaslikId}/kabul`);
      toastGoster(res.data.mesaj || 'Arkadaşlık isteği kabul edildi.', 'success');
      await profilVerisiniGetir();
    } catch (err) {
      toastGoster(err.response?.data?.mesaj || 'İşlem başarısız.', 'error');
    }
  };

  const handleArkadasSil = async (mesaj) => {
    try {
      await api.delete(`/arkadas/${profilBilgi.arkadaslikId}`);
      toastGoster(mesaj, 'info');
      await profilVerisiniGetir();
    } catch (err) {
      toastGoster(err.response?.data?.mesaj || 'İşlem başarısız.', 'error');
    }
  };

  const handleGonderiEkle = async (e) => {
    e.preventDefault();
    const temizMetin = yeniMetin.trim();
    if (!temizMetin) {
      toastGoster('Lütfen paylaşmak için bir şeyler yazın.', 'error');
      return;
    }

    try {
      await api.post('/gonderi', {
        metin: temizMetin,
        flair: seciliFlair,
        ilgiliKitap: ilgiliKitap.trim() || null,
      });
      setYeniMetin('');
      setIlgiliKitap('');
      toastGoster('Düşünceniz paylaşıldı.', 'success');
      await profilVerisiniGetir();
    } catch (err) {
      toastGoster(err.response?.data?.mesaj || 'Gönderi paylaşılamadı.', 'error');
    }
  };

  const handleBegeni = async (gonderiId) => {
    try {
      const res = await api.post(`/gonderi/${gonderiId}/begen`);
      setGonderiler((prev) =>
        prev.map((g) =>
          g.id === gonderiId
            ? {
                ...g,
                begeniSayisi: res.data.begeniSayisi,
                begendiMi: res.data.begendiMi,
              }
            : g
        )
      );
    } catch {
      toastGoster('Beğeni kaydedilemedi.', 'error');
    }
  };

  const handleGonderiSil = async (gonderiId) => {
    try {
      await api.delete(`/gonderi/${gonderiId}`);
      toastGoster('Gönderi silindi.', 'info');
      setGonderiler((prev) => prev.filter((g) => g.id !== gonderiId));
    } catch {
      toastGoster('Gönderi silinemedi.', 'error');
    }
  };

  const handleYorumEkle = async (e, gonderiId) => {
    e.preventDefault();
    const metin = (yorumMetinleri[gonderiId] || '').trim();
    if (!metin) return;

    try {
      await api.post(`/gonderi/${gonderiId}/yorum`, { metin });
      setYorumMetinleri((prev) => ({ ...prev, [gonderiId]: '' }));
      setAcikYorumlar((prev) => ({ ...prev, [gonderiId]: true }));
      toastGoster('Yorumunuz eklendi.', 'success');
      await profilVerisiniGetir();
    } catch (err) {
      toastGoster(err.response?.data?.mesaj || 'Yorum eklenemedi.', 'error');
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

  if (yukleniyor && !profilBilgi) {
    return (
      <main className="container" style={{ maxWidth: '860px' }}>
        <div className="card" style={{ color: 'var(--muted)' }}>Profil yükleniyor...</div>
      </main>
    );
  }

  if (!profilBilgi) {
    return (
      <main className="container" style={{ maxWidth: '860px' }}>
        <div className="card" style={{ color: 'var(--muted)' }}>Kullanıcı bulunamadı.</div>
      </main>
    );
  }

  const oduncSayisi = profilBilgi.oduncSayisi || 0;
  const yuzde = Math.min(100, Math.round((buYilOkunan / Math.max(1, okumaHedefi)) * 100));
  const seciliRafKitaplari = rafKayitlari.filter((r) => r.durum === aktifRafSekme);
  const filtrelenmisGonderiler =
    filtreFlair === 'Tümü'
      ? gonderiler
      : gonderiler.filter((g) => g.flair === filtreFlair);

  return (
    <div>
      {kendiProfilim && (
        <>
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
        </>
      )}

      {/* TAM GENİŞLİKLİ EDİTORYAL PROFİL HEADER */}
      <section className="profile-hero-wrapper">
        <div
          className="profile-banner-full"
          style={{
            background: headerFoto
              ? `url(${headerFoto}) center/cover no-repeat`
              : avatarRenk,
          }}
        >
          {kendiProfilim && (
            <button
              type="button"
              onClick={() => headerInputRef.current?.click()}
              style={{
                position: 'absolute',
                right: '1.5rem',
                bottom: '1.15rem',
                background: 'rgba(20, 19, 17, 0.72)',
                color: '#fcfbf8',
                border: '1px solid rgba(252, 251, 248, 0.25)',
                borderRadius: '6px',
                padding: '0.45rem 0.9rem',
                fontSize: '0.84rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Kapak Görselini Değiştir
            </button>
          )}
        </div>

        <div className="profile-hero-inner">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem' }}>
            <div style={{ position: 'relative', marginTop: '-60px' }}>
              <div
                onClick={() => kendiProfilim && avatarInputRef.current?.click()}
                title={kendiProfilim ? 'Profil fotoğrafını değiştirmek için tıklayın' : profilBilgi.adSoyad}
                style={{
                  width: '116px',
                  height: '116px',
                  borderRadius: '50%',
                  backgroundColor: avatarRenk,
                  color: '#fcfbf8',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '2rem',
                  fontWeight: 600,
                  fontFamily: 'Lora, Georgia, serif',
                  border: '4px solid var(--surface)',
                  overflow: 'hidden',
                  cursor: kendiProfilim ? 'pointer' : 'default',
                }}
              >
                {avatarFoto ? (
                  <img
                    src={avatarFoto}
                    alt={profilBilgi.adSoyad}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  avatarIkon || basHarfler(profilBilgi.adSoyad)
                )}
              </div>
            </div>

            <div style={{ marginTop: '0.8rem', display: 'flex', gap: '0.55rem', flexWrap: 'wrap' }}>
              {kendiProfilim ? (
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ padding: '0.5rem 1.1rem', fontSize: '0.88rem' }}
                  onClick={() => setDuzenleAcik(true)}
                >
                  Profili Düzenle
                </button>
              ) : (
                <>
                  {profilBilgi.iliskiDurumu === 'Yok' && (
                    <button type="button" className="btn btn-primary" onClick={handleArkadasEkle}>
                      Arkadaş Ekle
                    </button>
                  )}
                  {profilBilgi.iliskiDurumu === 'IstekGonderildi' && (
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => handleArkadasSil('İstek iptal edildi.')}
                    >
                      İsteği İptal Et
                    </button>
                  )}
                  {profilBilgi.iliskiDurumu === 'IstekGeldi' && (
                    <button type="button" className="btn btn-accent" onClick={handleIstekKabul}>
                      İsteği Kabul Et
                    </button>
                  )}
                  {profilBilgi.iliskiDurumu === 'Arkadas' && (
                    <button
                      type="button"
                      className="btn btn-danger"
                      onClick={() => handleArkadasSil('Arkadaşlıktan çıkarıldı.')}
                    >
                      Arkadaşlıktan Çıkar
                    </button>
                  )}
                </>
              )}
            </div>
          </div>

          <div style={{ marginTop: '0.9rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
              <h1 style={{ fontSize: '1.8rem', fontWeight: 600 }}>{profilBilgi.adSoyad}</h1>
              <span className="badge badge-info">
                {profilBilgi.rol === 'Uye' ? 'Üye' : profilBilgi.rol}
              </span>
            </div>

            <p style={{ color: 'var(--muted)', fontSize: '0.92rem', marginTop: '0.15rem' }}>
              {profilBilgi.kullaniciAdi ? `@${profilBilgi.kullaniciAdi}` : ''}
              {kendiProfilim ? ` • ${profilBilgi.email}` : ''}
            </p>

            {biyografi && (
              <p style={{ marginTop: '0.75rem', fontSize: '0.98rem', color: 'var(--text)', maxWidth: '640px' }}>
                {biyografi}
              </p>
            )}

            {/* İstatistik Satırı */}
            <div
              style={{
                marginTop: '1rem',
                display: 'flex',
                gap: '1.5rem',
                flexWrap: 'wrap',
                fontSize: '0.9rem',
                color: 'var(--muted)',
              }}
            >
              <span>
                <strong style={{ color: 'var(--text)' }}>{favoriTur}</strong> favori türü
              </span>
              <span>
                <strong style={{ color: 'var(--text)' }}>{oduncSayisi}</strong> ödünç alınan kitap
              </span>
              <span>
                <strong style={{ color: 'var(--text)' }}>{profilBilgi.arkadasSayisi}</strong> arkadaş
              </span>
              <span>
                <strong style={{ color: 'var(--text)' }}>{gonderiler.length}</strong> paylaşım
              </span>
            </div>
          </div>

          {/* Yıllık Okuma Hedefi Çubuğu (Okudum Rafından Canlı) */}
          <div style={{ marginTop: '1.35rem', paddingTop: '1.1rem', borderTop: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.45rem', fontSize: '0.88rem' }}>
              <span style={{ fontWeight: 600 }}>Yıllık Okuma Hedefi ({new Date().getFullYear()})</span>
              <span style={{ color: 'var(--muted)' }}>
                {buYilOkunan} / {okumaHedefi} kitap (%{yuzde})
              </span>
            </div>
            <div
              style={{
                width: '100%',
                height: '6px',
                backgroundColor: 'var(--secondary-bg)',
                borderRadius: '3px',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${yuzde}%`,
                  height: '100%',
                  backgroundColor: 'var(--primary)',
                  transition: 'width 0.35s ease',
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ALT İÇERİK: OKUMA RAFLARI + PAYLAŞIM VE AKIŞ */}
      <main className="container" style={{ maxWidth: '860px', display: 'grid', gap: '1.75rem' }}>
        {/* Okuma Rafları Bölümü */}
        <section className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Okuma Rafları</h2>
            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
              {RAF_SEKMELERI.map((sekme) => {
                const sayi = rafKayitlari.filter((r) => r.durum === sekme.id).length;
                return (
                  <button
                    key={sekme.id}
                    type="button"
                    onClick={() => setAktifRafSekme(sekme.id)}
                    className={aktifRafSekme === sekme.id ? 'btn btn-primary' : 'btn btn-secondary'}
                    style={{ padding: '0.35rem 0.8rem', fontSize: '0.82rem' }}
                  >
                    {sekme.ad} ({sayi})
                  </button>
                );
              })}
            </div>
          </div>

          {seciliRafKitaplari.length === 0 ? (
            <div style={{ color: 'var(--muted)', fontSize: '0.92rem', textAlign: 'center', padding: '1rem 0' }}>
              Bu rafta henüz kitap bulunmuyor.
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '0.85rem' }}>
              {seciliRafKitaplari.map((r) => (
                <Link
                  key={r.id}
                  to={`/kitap/${r.kitapId}`}
                  style={{
                    display: 'flex',
                    gap: '0.75rem',
                    alignItems: 'center',
                    padding: '0.65rem',
                    borderRadius: '10px',
                    border: '1px solid var(--border)',
                    textDecoration: 'none',
                    color: 'inherit',
                    background: 'var(--bg)',
                  }}
                >
                  {r.kapakUrl ? (
                    <img
                      src={r.kapakUrl}
                      alt={r.baslik}
                      style={{
                        width: '44px',
                        height: '64px',
                        objectFit: 'cover',
                        borderRadius: '6px',
                        flexShrink: 0,
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        width: '44px',
                        height: '64px',
                        borderRadius: '6px',
                        backgroundColor: 'var(--secondary-bg)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.75rem',
                        color: 'var(--muted)',
                        flexShrink: 0,
                      }}
                    >
                      Kitap
                    </div>
                  )}
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.92rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {r.baslik}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--muted)', marginTop: '0.15rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {r.yazarAdSoyad}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {kendiProfilim && (
          <section className="card">
            <h2 style={{ fontSize: '1.2rem', fontWeight: 600, marginBottom: '0.9rem' }}>
              Yeni Not Paylaş
            </h2>

            <form onSubmit={handleGonderiEkle}>
              <textarea
                rows={3}
                maxLength={280}
                value={yeniMetin}
                onChange={(e) => setYeniMetin(e.target.value)}
                placeholder="Şu an hangi kitabı okuyorsun? Bir tavsiye, soru veya notunu paylaş..."
                style={{ marginTop: 0, resize: 'vertical' }}
              />

              <div style={{ marginTop: '0.75rem', display: 'grid', gap: '0.75rem' }}>
                <input
                  type="text"
                  maxLength={80}
                  value={ilgiliKitap}
                  onChange={(e) => setIlgiliKitap(e.target.value)}
                  placeholder="İlgili kitap adı (Opsiyonel)"
                  style={{ marginTop: 0, padding: '0.6rem 0.85rem', fontSize: '0.92rem' }}
                />

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
                    {FLAIRLER.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setSeciliFlair(f.id)}
                        className={seciliFlair === f.id ? 'btn btn-primary' : 'btn btn-secondary'}
                        style={{ padding: '0.35rem 0.75rem', fontSize: '0.82rem' }}
                      >
                        {f.ad}
                      </button>
                    ))}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                    <span style={{ fontSize: '0.82rem', color: yeniMetin.length > 250 ? 'var(--danger)' : 'var(--muted)' }}>
                      {yeniMetin.length} / 280
                    </span>
                    <button type="submit" className="btn btn-accent" style={{ padding: '0.5rem 1.25rem' }}>
                      Paylaş
                    </button>
                  </div>
                </div>
              </div>
            </form>
          </section>
        )}

        {/* Paylaşımlar Akışı */}
        <section style={{ display: 'grid', gap: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border-strong)' }}>
            <h2 style={{ fontSize: '1.3rem', fontWeight: 600 }}>
              {kendiProfilim ? 'Paylaşımlarım' : `${profilBilgi.adSoyad} — Paylaşımlar`}
            </h2>
            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
              {['Tümü', ...FLAIRLER.map((f) => f.id)].map((sekme) => (
                <button
                  key={sekme}
                  type="button"
                  onClick={() => setFiltreFlair(sekme)}
                  className={filtreFlair === sekme ? 'btn btn-primary' : 'btn btn-secondary'}
                  style={{ padding: '0.35rem 0.8rem', fontSize: '0.82rem' }}
                >
                  {sekme}
                </button>
              ))}
            </div>
          </div>

          {filtrelenmisGonderiler.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', color: 'var(--muted)' }}>
              Bu kategoride henüz bir paylaşım yok.
            </div>
          ) : (
            filtrelenmisGonderiler.map((g) => {
              const yorumSayisi = g.yorumlar?.length || 0;
              const yorumAcik = !!acikYorumlar[g.id];

              return (
                <article key={g.id} className="card" style={{ padding: '1.35rem 1.5rem' }}>
                  <div style={{ display: 'flex', gap: '0.85rem', alignItems: 'flex-start' }}>
                    <div
                      style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '50%',
                        backgroundColor: avatarRenk,
                        color: '#fcfbf8',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 600,
                        fontSize: '0.92rem',
                        overflow: 'hidden',
                        flexShrink: 0,
                      }}
                    >
                      {avatarFoto ? (
                        <img src={avatarFoto} alt={g.yazarAdSoyad} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        basHarfler(g.yazarAdSoyad)
                      )}
                    </div>

                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                          <strong style={{ fontSize: '0.98rem' }}>{g.yazarAdSoyad}</strong>
                          {g.yazarKullaniciAdi && (
                            <span style={{ fontSize: '0.84rem', color: 'var(--muted)' }}>
                              @{g.yazarKullaniciAdi}
                            </span>
                          )}
                          <span className="badge badge-info" style={{ fontSize: '0.75rem' }}>
                            {g.flair}
                          </span>
                        </div>
                        <span style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
                          {new Date(g.olusturmaTarihi).toLocaleString('tr-TR', {
                            day: '2-digit',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>

                      {g.ilgiliKitap && (
                        <div style={{ marginTop: '0.35rem', fontSize: '0.86rem', color: 'var(--accent)', fontWeight: 600 }}>
                          {g.ilgiliKitap}
                        </div>
                      )}

                      <p style={{ marginTop: '0.5rem', fontSize: '0.98rem', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                        {g.metin}
                      </p>

                      <div style={{ marginTop: '0.85rem', display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                        <button
                          type="button"
                          onClick={() => handleBegeni(g.id)}
                          aria-pressed={!!g.begendiMi}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.4rem',
                            background: 'none',
                            border: 'none',
                            padding: 0,
                            cursor: 'pointer',
                            color: '#14532d',
                            fontWeight: 600,
                            fontSize: '0.88rem',
                          }}
                        >
                          <svg
                            width="17"
                            height="17"
                            viewBox="0 0 24 24"
                            fill={g.begendiMi ? '#14532d' : 'none'}
                            stroke="#14532d"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <path d="M7 10v12" />
                            <path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z" />
                          </svg>
                          <span>{g.begendiMi ? 'Beğenildi' : 'Beğen'} ({g.begeniSayisi || 0})</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setAcikYorumlar((prev) => ({ ...prev, [g.id]: !prev[g.id] }))
                          }
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.4rem',
                            background: 'none',
                            border: 'none',
                            padding: 0,
                            cursor: 'pointer',
                            color: '#14532d',
                            fontWeight: 600,
                            fontSize: '0.88rem',
                          }}
                        >
                          <svg
                            width="17"
                            height="17"
                            viewBox="0 0 24 24"
                            fill={yorumAcik ? '#14532d' : 'none'}
                            stroke="#14532d"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                          </svg>
                          <span>Yorumlar ({yorumSayisi})</span>
                        </button>

                        {g.uyeId === user?.id && (
                          <button
                            type="button"
                            onClick={() => handleGonderiSil(g.id)}
                            style={{
                              background: 'none',
                              border: 'none',
                              padding: 0,
                              cursor: 'pointer',
                              color: 'var(--danger)',
                              fontWeight: 600,
                              fontSize: '0.86rem',
                            }}
                          >
                            Sil
                          </button>
                        )}
                      </div>

                      {(yorumAcik || yorumSayisi > 0) && (
                        <div className="comment-box">
                          {(g.yorumlar || []).map((y) => (
                            <div key={y.id} className="comment-item">
                              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', fontSize: '0.84rem' }}>
                                <Link
                                  to={`/uye/${y.uyeId}`}
                                  style={{ fontWeight: 600, color: 'var(--text)', textDecoration: 'none' }}
                                >
                                  {y.yazarAdSoyad}{' '}
                                  {y.yazarKullaniciAdi && (
                                    <span style={{ fontWeight: 400, color: 'var(--muted)' }}>
                                      @{y.yazarKullaniciAdi}
                                    </span>
                                  )}
                                </Link>
                                <span style={{ color: 'var(--muted)', fontSize: '0.76rem' }}>
                                  {new Date(y.olusturmaTarihi).toLocaleString('tr-TR', {
                                    day: '2-digit',
                                    month: 'short',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })}
                                </span>
                              </div>
                              <p style={{ marginTop: '0.25rem', fontSize: '0.92rem' }}>{y.metin}</p>
                            </div>
                          ))}

                          <form className="comment-form" onSubmit={(e) => handleYorumEkle(e, g.id)}>
                            <input
                              type="text"
                              maxLength={280}
                              value={yorumMetinleri[g.id] || ''}
                              onChange={(e) =>
                                setYorumMetinleri((prev) => ({ ...prev, [g.id]: e.target.value }))
                              }
                              placeholder="Yorum yaz..."
                            />
                            <button
                              type="submit"
                              className="btn btn-primary"
                              style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
                            >
                              Gönder
                            </button>
                          </form>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </section>
      </main>

      {/* Profil Düzenleme Modalı */}
      {kendiProfilim && duzenleAcik && (
        <div
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="profil-duzenle-baslik"
          onClick={() => setDuzenleAcik(false)}
        >
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 id="profil-duzenle-baslik" style={{ fontSize: '1.25rem', fontWeight: 600 }}>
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
              <div style={{ marginBottom: '1.35rem', paddingBottom: '1.2rem', borderBottom: '1px solid var(--border)' }}>
                <label style={{ marginBottom: '0.45rem' }}>Kullanıcı Adı</label>
                <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', alignItems: 'center' }}>
                  <input
                    type="text"
                    value={kullaniciAdiInput}
                    onChange={(e) => setKullaniciAdiInput(e.target.value)}
                    placeholder="kullaniciadi"
                    style={{ flex: 1, minWidth: '180px', marginTop: 0 }}
                  />
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={kullaniciAdiYukleniyor}
                    onClick={handleKullaniciAdiGuncelle}
                  >
                    {kullaniciAdiYukleniyor ? 'Kaydediliyor...' : 'Güncelle'}
                  </button>
                </div>
                <p style={{ fontSize: '0.82rem', color: 'var(--muted)', marginTop: '0.4rem' }}>
                  3–30 karakter; yalnızca küçük harf, rakam, nokta ve alt çizgi.
                </p>
              </div>

              <form onSubmit={handleKaydet}>
                <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap', marginBottom: '1.2rem' }}>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{ padding: '0.45rem 0.9rem', fontSize: '0.85rem' }}
                    onClick={() => avatarInputRef.current?.click()}
                  >
                    Profil Fotoğrafı Seç
                  </button>
                  {avatarFoto && (
                    <button
                      type="button"
                      className="btn btn-danger"
                      style={{ padding: '0.45rem 0.9rem', fontSize: '0.85rem' }}
                      onClick={() => setAvatarFoto('')}
                    >
                      Fotoğrafı Kaldır
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{ padding: '0.45rem 0.9rem', fontSize: '0.85rem' }}
                    onClick={() => headerInputRef.current?.click()}
                  >
                    Kapak Görseli Seç
                  </button>
                  {headerFoto && (
                    <button
                      type="button"
                      className="btn btn-danger"
                      style={{ padding: '0.45rem 0.9rem', fontSize: '0.85rem' }}
                      onClick={() => setHeaderFoto('')}
                    >
                      Kapağı Kaldır
                    </button>
                  )}
                </div>

                <div style={{ marginBottom: '1.2rem' }}>
                  <span style={{ display: 'block', fontWeight: 600, fontSize: '0.9rem', marginBottom: '0.55rem' }}>
                    Kapak ve Avatar Rengi
                  </span>
                  <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
                    {AVATAR_RENKLERI.map((r) => (
                      <button
                        key={r.kod}
                        type="button"
                        title={r.ad}
                        onClick={() => setAvatarRenk(r.kod)}
                        style={{
                          width: '32px',
                          height: '32px',
                          borderRadius: '6px',
                          backgroundColor: r.kod,
                          border: avatarRenk === r.kod ? '2px solid var(--text)' : '1px solid var(--border)',
                          cursor: 'pointer',
                        }}
                      />
                    ))}
                  </div>
                </div>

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
                    Yıllık Okuma Hedefi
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

                <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                  Değişiklikleri Kaydet
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}