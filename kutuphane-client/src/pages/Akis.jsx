import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const FLAIRLER = ['Tümü', 'Tavsiye', 'Gündelik', 'Soru-Cevap'];
const PAYLASIM_FLAIRLERI = ['Tavsiye', 'Gündelik', 'Soru-Cevap'];

function tarihFormatla(tarihStr) {
  if (!tarihStr) return '';
  const tarih = new Date(tarihStr);
  return tarih.toLocaleString('tr-TR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function basHarfler(adSoyad) {
  if (!adSoyad) return '?';
  return adSoyad
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');
}

export default function Akis() {
  const { user } = useAuth();
  const benimId = Number(user?.id ?? user?.uyeId ?? 0);

  const [kapsam, setKapsam] = useState('tumu');
  const [seciliFlair, setSeciliFlair] = useState('Tümü');
  const [gonderiler, setGonderiler] = useState([]);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [hata, setHata] = useState('');

  const [metin, setMetin] = useState('');
  const [flair, setFlair] = useState('Tavsiye');
  const [ilgiliKitap, setIlgiliKitap] = useState('');
  const [paylasiliyor, setPaylasiliyor] = useState(false);

  const [acikYorumlar, setAcikYorumlar] = useState({});
  const [yorumMetinleri, setYorumMetinleri] = useState({});
  const [yorumGonderiliyor, setYorumGonderiliyor] = useState({});

  const akisiYukle = useCallback(async () => {
    setYukleniyor(true);
    setHata('');
    try {
      const params = { kapsam };
      if (seciliFlair !== 'Tümü') params.flair = seciliFlair;
      const res = await api.get('/gonderi/akis', { params });
      setGonderiler(res.data || []);
    } catch (err) {
      setHata(err.response?.data?.mesaj || 'Akış yüklenirken bir hata oluştu.');
    } finally {
      setYukleniyor(false);
    }
  }, [kapsam, seciliFlair]);

  useEffect(() => {
    akisiYukle();
  }, [akisiYukle]);

  const handlePaylas = async (e) => {
    e.preventDefault();
    if (!metin.trim()) return;
    setPaylasiliyor(true);
    setHata('');
    try {
      await api.post('/gonderi', {
        metin: metin.trim(),
        flair,
        ilgiliKitap: ilgiliKitap.trim() || null,
      });
      setMetin('');
      setIlgiliKitap('');
      setFlair('Tavsiye');
      await akisiYukle();
    } catch (err) {
      setHata(err.response?.data?.mesaj || 'Paylaşım gönderilemedi.');
    } finally {
      setPaylasiliyor(false);
    }
  };

  const handleBegen = async (gonderiId) => {
    try {
      const res = await api.post(`/gonderi/${gonderiId}/begen`);
      const { begeniSayisi, begendiMi } = res.data;
      setGonderiler((prev) =>
        prev.map((g) =>
          g.id === gonderiId ? { ...g, begeniSayisi, begendiMi } : g
        )
      );
    } catch {
      setHata('Beğeni işlemi sırasında bir hata oluştu.');
    }
  };

  const handleSil = async (gonderiId) => {
    if (!window.confirm('Bu paylaşımı silmek istediğinize emin misiniz?')) return;
    try {
      await api.delete(`/gonderi/${gonderiId}`);
      setGonderiler((prev) => prev.filter((g) => g.id !== gonderiId));
    } catch {
      setHata('Paylaşım silinemedi.');
    }
  };

  const yorumPanelToggle = (gonderiId) => {
    setAcikYorumlar((prev) => ({ ...prev, [gonderiId]: !prev[gonderiId] }));
  };

  const handleYorumEkle = async (e, gonderiId) => {
    e.preventDefault();
    const yorumMetin = (yorumMetinleri[gonderiId] || '').trim();
    if (!yorumMetin) return;

    setYorumGonderiliyor((prev) => ({ ...prev, [gonderiId]: true }));
    try {
      await api.post(`/gonderi/${gonderiId}/yorum`, { metin: yorumMetin });
      setYorumMetinleri((prev) => ({ ...prev, [gonderiId]: '' }));
      await akisiYukle();
    } catch {
      setHata('Yorum eklenemedi.');
    } finally {
      setYorumGonderiliyor((prev) => ({ ...prev, [gonderiId]: false }));
    }
  };

  return (
    <main className="akis-sayfa">
      <style>{`
        .akis-sayfa {
          --akis-card-bg: var(--card-bg, var(--surface, #ffffff));
          --akis-soft-bg: var(--bg-soft, #f8faf9);
          --akis-border: var(--border, #dce5e0);
          --akis-text: var(--text, #0f172a);
          --akis-text-body: var(--text, #1e293b);
          --akis-muted: var(--muted, #64748b);
          --akis-accent: var(--accent, #14532d);
          --akis-accent-soft: #e6f4ea;
          --akis-tab-bg: #e8f0ec;
          --akis-input-bg: var(--input-bg, #ffffff);
          --akis-input-border: var(--border, #cbd5e1);

          max-width: 780px;
          margin: 0 auto;
          padding: 24px 16px 48px;
          color: var(--akis-text);
        }

        [data-theme="dark"] .akis-sayfa {
          --akis-card-bg: var(--card-bg, var(--surface, #161d24));
          --akis-soft-bg: var(--bg-soft, #1e2730);
          --akis-border: var(--border, #2a3541);
          --akis-text: var(--text, #f1f5f9);
          --akis-text-body: var(--text, #e2e8f0);
          --akis-muted: var(--muted, #94a3b8);
          --akis-accent: var(--accent, #22c55e);
          --akis-accent-soft: rgba(34, 197, 94, 0.16);
          --akis-tab-bg: #1e2730;
          --akis-input-bg: var(--input-bg, #0f151b);
          --akis-input-border: var(--border, #334155);
        }

        .akis-ust {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          flex-wrap: wrap;
          gap: 16px;
          margin-bottom: 20px;
        }
        .akis-baslik {
          margin: 0;
          font-size: 1.75rem;
          color: var(--akis-accent);
        }
        .akis-alt-baslik {
          margin: 4px 0 0;
          font-size: 0.92rem;
          color: var(--akis-muted);
        }
        .akis-sekme-grubu {
          display: inline-flex;
          background-color: var(--akis-tab-bg);
          padding: 4px;
          border-radius: 10px;
          gap: 4px;
          border: 1px solid var(--akis-border);
        }
        .akis-sekme-btn {
          border: none;
          background: transparent;
          padding: 8px 16px;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 600;
          font-size: 0.9rem;
          color: var(--akis-muted);
        }
        .akis-sekme-btn.aktif {
          background-color: #14532d;
          color: #ffffff;
        }
        .akis-kart {
          background-color: var(--akis-card-bg);
          border: 1px solid var(--akis-border);
          border-radius: 14px;
          padding: 18px;
          margin-bottom: 16px;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.06);
        }
        .akis-form {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .akis-textarea,
        .akis-select,
        .akis-input {
          background-color: var(--akis-input-bg);
          color: var(--akis-text);
          border: 1px solid var(--akis-input-border);
          border-radius: 8px;
          font-family: inherit;
        }
        .akis-textarea {
          width: 100%;
          resize: vertical;
          border-radius: 10px;
          padding: 12px;
          font-size: 0.95rem;
          box-sizing: border-box;
        }
        .akis-form-alt {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 10px;
        }
        .akis-form-sol {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
          flex: 1;
        }
        .akis-select {
          padding: 8px 10px;
          font-size: 0.88rem;
        }
        .akis-input {
          flex: 1;
          min-width: 180px;
          padding: 8px 12px;
          font-size: 0.88rem;
        }
        .akis-paylas-btn {
          background-color: #14532d;
          color: #ffffff;
          border: none;
          border-radius: 8px;
          padding: 9px 20px;
          font-weight: 600;
          cursor: pointer;
        }
        .akis-paylas-btn:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }
        .akis-filtre-bar {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
          margin-bottom: 16px;
        }
        .akis-filtre-btn {
          border: 1px solid var(--akis-border);
          background-color: var(--akis-card-bg);
          color: var(--akis-text);
          border-radius: 999px;
          padding: 6px 14px;
          font-size: 0.85rem;
          font-weight: 500;
          cursor: pointer;
        }
        .akis-filtre-btn.aktif {
          background-color: #14532d;
          border-color: #14532d;
          color: #ffffff;
        }
        .akis-hata {
          background-color: rgba(220, 38, 38, 0.12);
          color: #ef4444;
          border: 1px solid rgba(220, 38, 38, 0.35);
          padding: 10px 14px;
          border-radius: 10px;
          margin-bottom: 16px;
          font-size: 0.9rem;
        }
        .akis-bos {
          text-align: center;
          padding: 40px 16px;
          color: var(--akis-muted);
          background-color: var(--akis-soft-bg);
          border-radius: 14px;
          border: 1px dashed var(--akis-border);
        }
        .akis-kart-ust {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          margin-bottom: 12px;
        }
        .akis-yazar-link {
          display: flex;
          align-items: center;
          gap: 10px;
          text-decoration: none;
          color: inherit;
        }
        .akis-avatar-foto {
          width: 42px;
          height: 42px;
          border-radius: 50%;
          object-fit: cover;
        }
        .akis-avatar-kutu {
          width: 42px;
          height: 42px;
          border-radius: 50%;
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 0.95rem;
          flex-shrink: 0;
        }
        .akis-yazar-ad {
          font-weight: 700;
          font-size: 0.96rem;
          color: var(--akis-text);
        }
        .akis-yazar-meta {
          font-size: 0.8rem;
          color: var(--akis-muted);
        }
        .akis-etiketler {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .akis-flair {
          background-color: var(--akis-accent-soft);
          color: var(--akis-accent);
          font-size: 0.78rem;
          font-weight: 600;
          padding: 4px 10px;
          border-radius: 999px;
        }
        .akis-sil-btn {
          border: none;
          background: transparent;
          color: #ef4444;
          font-size: 0.8rem;
          cursor: pointer;
          font-weight: 600;
        }
        .akis-kitap-etiket {
          display: inline-block;
          background-color: var(--akis-soft-bg);
          color: var(--akis-text);
          border: 1px solid var(--akis-border);
          font-size: 0.82rem;
          padding: 4px 10px;
          border-radius: 8px;
          margin-bottom: 10px;
        }
        .akis-metin {
          margin: 0 0 14px;
          font-size: 0.96rem;
          line-height: 1.55;
          color: var(--akis-text-body);
          white-space: pre-wrap;
        }
        .akis-aksiyon-bar {
          display: flex;
          gap: 16px;
          border-top: 1px solid var(--akis-border);
          padding-top: 10px;
        }
        .akis-aksiyon-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          border: none;
          background: transparent;
          color: var(--akis-accent);
          font-weight: 600;
          font-size: 0.88rem;
          cursor: pointer;
          padding: 4px 8px;
          border-radius: 8px;
        }
        .akis-aksiyon-btn.aktif {
          background-color: var(--akis-accent-soft);
        }
        .akis-yorum-alani {
          margin-top: 12px;
          padding-top: 12px;
          border-top: 1px solid var(--akis-border);
        }
        .akis-yorum-liste {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-bottom: 10px;
        }
        .akis-yorum-item {
          background-color: var(--akis-soft-bg);
          border: 1px solid var(--akis-border);
          border-radius: 10px;
          padding: 8px 12px;
        }
        .akis-yorum-ust {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 4px;
        }
        .akis-yorum-yazar {
          font-weight: 600;
          font-size: 0.84rem;
          color: var(--akis-accent);
          text-decoration: none;
        }
        .akis-yorum-tarih {
          font-size: 0.75rem;
          color: var(--akis-muted);
        }
        .akis-yorum-metin {
          margin: 0;
          font-size: 0.88rem;
          color: var(--akis-text-body);
        }
        .akis-yorum-bos {
          font-size: 0.84rem;
          color: var(--akis-muted);
          margin-bottom: 10px;
        }
        .akis-yorum-form {
          display: flex;
          gap: 8px;
        }
        .akis-yorum-gonder {
          background-color: #14532d;
          color: #ffffff;
          border: none;
          border-radius: 8px;
          padding: 8px 14px;
          font-weight: 600;
          font-size: 0.85rem;
          cursor: pointer;
        }
      `}</style>

      <header className="akis-ust">
        <div>
          <h1 className="akis-baslik">Sosyal Akış</h1>
          <p className="akis-alt-baslik">
            Okuma notlarını, kitap tavsiyelerini ve tartışmaları tek yerden takip et.
          </p>
        </div>

        <div className="akis-sekme-grubu" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={kapsam === 'tumu'}
            onClick={() => setKapsam('tumu')}
            className={`akis-sekme-btn ${kapsam === 'tumu' ? 'aktif' : ''}`}
          >
            Keşfet
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={kapsam === 'arkadaslar'}
            onClick={() => setKapsam('arkadaslar')}
            className={`akis-sekme-btn ${kapsam === 'arkadaslar' ? 'aktif' : ''}`}
          >
            Arkadaşlarım
          </button>
        </div>
      </header>

      <section className="akis-kart">
        <form onSubmit={handlePaylas} className="akis-form">
          <textarea
            rows={3}
            placeholder="Bir kitap hakkında düşünceni, alıntını veya sorunu paylaş..."
            value={metin}
            onChange={(e) => setMetin(e.target.value)}
            className="akis-textarea"
            maxLength={1000}
          />
          <div className="akis-form-alt">
            <div className="akis-form-sol">
              <select
                value={flair}
                onChange={(e) => setFlair(e.target.value)}
                className="akis-select"
                aria-label="Paylaşım etiketi"
              >
                {PAYLASIM_FLAIRLERI.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
              <input
                type="text"
                placeholder="İlgili kitap (opsiyonel)"
                value={ilgiliKitap}
                onChange={(e) => setIlgiliKitap(e.target.value)}
                className="akis-input"
              />
            </div>
            <button
              type="submit"
              disabled={paylasiliyor || !metin.trim()}
              className="akis-paylas-btn"
            >
              {paylasiliyor ? 'Paylaşılıyor...' : 'Paylaş'}
            </button>
          </div>
        </form>
      </section>

      <div className="akis-filtre-bar">
        {FLAIRLER.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setSeciliFlair(f)}
            className={`akis-filtre-btn ${seciliFlair === f ? 'aktif' : ''}`}
          >
            {f}
          </button>
        ))}
      </div>

      {hata && <div className="akis-hata">{hata}</div>}

      {yukleniyor ? (
        <div className="akis-bos">Akış yükleniyor...</div>
      ) : gonderiler.length === 0 ? (
        <div className="akis-bos">
          {kapsam === 'arkadaslar'
            ? 'Arkadaşlarından henüz bir paylaşım yok. Keşfet sekmesine göz atabilirsin.'
            : 'Bu filtrede henüz paylaşım bulunmuyor.'}
        </div>
      ) : (
        <div>
          {gonderiler.map((g) => {
            const profilLink = g.uyeId === benimId ? '/profil' : `/uye/${g.uyeId}`;
            const yorumlarAcik = Boolean(acikYorumlar[g.id]);

            return (
              <article key={g.id} className="akis-kart">
                <div className="akis-kart-ust">
                  <Link to={profilLink} className="akis-yazar-link">
                    {g.yazarAvatarFoto ? (
                      <img
                        src={g.yazarAvatarFoto}
                        alt={g.yazarAdSoyad}
                        className="akis-avatar-foto"
                      />
                    ) : (
                      <div
                        className="akis-avatar-kutu"
                        style={{ backgroundColor: g.yazarAvatarRenk || '#14532d' }}
                      >
                        {g.yazarAvatarIkon || basHarfler(g.yazarAdSoyad)}
                      </div>
                    )}
                    <div>
                      <div className="akis-yazar-ad">{g.yazarAdSoyad}</div>
                      <div className="akis-yazar-meta">
                        @{g.yazarKullaniciAdi} · {tarihFormatla(g.olusturmaTarihi)}
                      </div>
                    </div>
                  </Link>

                  <div className="akis-etiketler">
                    {g.flair && <span className="akis-flair">{g.flair}</span>}
                    {g.uyeId === benimId && (
                      <button
                        type="button"
                        onClick={() => handleSil(g.id)}
                        className="akis-sil-btn"
                        title="Paylaşımı sil"
                      >
                        Sil
                      </button>
                    )}
                  </div>
                </div>

                {g.ilgiliKitap && (
                  <div className="akis-kitap-etiket">📖 {g.ilgiliKitap}</div>
                )}

                <p className="akis-metin">{g.metin}</p>

                <div className="akis-aksiyon-bar">
                  <button
                    type="button"
                    onClick={() => handleBegen(g.id)}
                    className={`akis-aksiyon-btn ${g.begendiMi ? 'aktif' : ''}`}
                  >
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill={g.begendiMi ? 'currentColor' : 'none'}
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                    </svg>
                    <span>{g.begeniSayisi}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => yorumPanelToggle(g.id)}
                    className="akis-aksiyon-btn"
                  >
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                    </svg>
                    <span>{g.yorumlar?.length || 0} Yorum</span>
                  </button>
                </div>

                {yorumlarAcik && (
                  <div className="akis-yorum-alani">
                    {g.yorumlar?.length > 0 ? (
                      <div className="akis-yorum-liste">
                        {g.yorumlar.map((y) => (
                          <div key={y.id} className="akis-yorum-item">
                            <div className="akis-yorum-ust">
                              <Link
                                to={y.uyeId === benimId ? '/profil' : `/uye/${y.uyeId}`}
                                className="akis-yorum-yazar"
                              >
                                {y.yazarAdSoyad}
                              </Link>
                              <span className="akis-yorum-tarih">
                                {tarihFormatla(y.olusturmaTarihi)}
                              </span>
                            </div>
                            <p className="akis-yorum-metin">{y.metin}</p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="akis-yorum-bos">Henüz yorum yapılmamış.</div>
                    )}

                    <form
                      onSubmit={(e) => handleYorumEkle(e, g.id)}
                      className="akis-yorum-form"
                    >
                      <input
                        type="text"
                        placeholder="Yorum yaz..."
                        value={yorumMetinleri[g.id] || ''}
                        onChange={(e) =>
                          setYorumMetinleri((prev) => ({
                            ...prev,
                            [g.id]: e.target.value,
                          }))
                        }
                        className="akis-input"
                      />
                      <button
                        type="submit"
                        disabled={
                          yorumGonderiliyor[g.id] ||
                          !(yorumMetinleri[g.id] || '').trim()
                        }
                        className="akis-yorum-gonder"
                      >
                        Gönder
                      </button>
                    </form>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}