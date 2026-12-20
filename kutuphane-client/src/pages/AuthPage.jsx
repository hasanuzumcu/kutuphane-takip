import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
const ALINTILAR = [
  {
    soz: 'A book is a dream that you hold in your hands.',
    yazar: 'Neil Gaiman',
  },
  {
    soz: 'A reader lives a thousand lives before he dies. The man who never reads lives only one.',
    yazar: 'George R. R. Martin',
  },
  {
    soz: 'Books are a uniquely portable magic.',
    yazar: 'Stephen King',
  },
  {
    soz: 'I have always imagined that Paradise will be a kind of library.',
    yazar: 'Jorge Luis Borges',
  },
  {
    soz: 'A book must be the axe for the frozen sea within us.',
    yazar: 'Franz Kafka',
  },
  {
    soz: 'A room without books is like a body without a soul.',
    yazar: 'Marcus Tullius Cicero',
  },
];
export default function AuthPage() {
  const [kayitModu, setKayitModu] = useState(false);
  const [adSoyad, setAdSoyad] = useState('');
  const [kullaniciAdi, setKullaniciAdi] = useState('');
  const [email, setEmail] = useState('');
  const [sifre, setSifre] = useState('');
  const [yukleniyor, setYukleniyor] = useState(false);

  const { login } = useAuth();
  const { toastGoster } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setYukleniyor(true);
    try {
      if (kayitModu) {
        const res = await api.post('/auth/register', {
          adSoyad: adSoyad.trim(),
          kullaniciAdi: kullaniciAdi.trim(),
          email: email.trim(),
          sifre,
        });
        login(res.data.token, res.data.uye);
        toastGoster('Hesabınız oluşturuldu.', 'success');
      } else {
        const res = await api.post('/auth/login', {
          email: email.trim(),
          sifre,
        });
        login(res.data.token, res.data.uye);
        toastGoster('Tekrar hoş geldiniz.', 'success');
      }
      navigate('/');
    } catch (err) {
      toastGoster(err.response?.data?.mesaj || 'İşlem sırasında bir hata oluştu.', 'error');
    } finally {
      setYukleniyor(false);
    }
  };

  return (
    <div
      style={{
        position: 'relative',
        minHeight: 'calc(100vh - 70px)',
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.5rem',
        backgroundColor: 'var(--bg)',
        overflow: 'hidden',
        boxSizing: 'border-box',
      }}
    >
      {/* SAYFANIN TAM ORTASINDAKİ GİRİŞ / KAYIT KUTUSU */}
      <section
        className="card"
        style={{
          position: 'relative',
          zIndex: 2,
          width: '100%',
          maxWidth: '420px',
          padding: '2.25rem',
          backgroundColor: 'var(--surface)',
          border: '1px solid var(--border)',
          boxShadow: '0 8px 30px rgba(0, 0, 0, 0.08)',
          boxSizing: 'border-box',
        }}
      >
        <header style={{ marginBottom: '1.5rem', textAlign: 'center' }}>
          <p
            style={{
              fontSize: '0.75rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.12em',
              color: 'var(--muted)',
              display: 'inline-block',
              marginBottom: '0.4rem',
            }}
          >
            Kütüphane Takip Sistemi
          </p>
          <h1
            style={{
              fontSize: '1.75rem',
              fontWeight: 600,
              margin: 0,
              color: 'var(--text)',
              letterSpacing: '-0.02em',
            }}
          >
            {kayitModu ? 'Kayıt Ol' : 'Giriş Yap'}
          </h1>
          <p style={{ fontSize: '0.86rem', color: 'var(--muted)', marginTop: '0.35rem' }}>
            {kayitModu
              ? 'Yeni bir okuyucu hesabı oluşturun.'
              : 'Hesabınıza giriş yaparak ödünç işlemlerine devam edin.'}
          </p>
        </header>

        {/* Sekmeler */}
        <div
          style={{
            display: 'flex',
            backgroundColor: 'var(--bg)',
            borderRadius: '8px',
            padding: '0.25rem',
            marginBottom: '1.25rem',
            border: '1px solid var(--border)',
          }}
        >
          <button
            type="button"
            className={`btn ${!kayitModu ? 'btn-primary' : 'btn-secondary'}`}
            style={{
              flex: 1,
              border: 'none',
              padding: '0.5rem',
              fontSize: '0.86rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
            onClick={() => setKayitModu(false)}
          >
            Giriş Yap
          </button>
          <button
            type="button"
            className={`btn ${kayitModu ? 'btn-primary' : 'btn-secondary'}`}
            style={{
              flex: 1,
              border: 'none',
              padding: '0.5rem',
              fontSize: '0.86rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
            onClick={() => setKayitModu(true)}
          >
            Kayıt Ol
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {kayitModu && (
            <>
              <div>
                <label htmlFor="adSoyad" style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: '0.35rem', color: 'var(--text)' }}>
                  Ad Soyad
                </label>
                <input
                  id="adSoyad"
                  type="text"
                  value={adSoyad}
                  onChange={(e) => setAdSoyad(e.target.value)}
                  placeholder="Adınız Soyadınız"
                  required
                  disabled={yukleniyor}
                  style={{ marginTop: 0, width: '100%', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label htmlFor="kullaniciAdi" style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: '0.35rem', color: 'var(--text)' }}>
                  Kullanıcı Adı
                </label>
                <input
                  id="kullaniciAdi"
                  type="text"
                  value={kullaniciAdi}
                  onChange={(e) => setKullaniciAdi(e.target.value)}
                  placeholder="kullaniciadi"
                  required
                  disabled={yukleniyor}
                  style={{ marginTop: 0, width: '100%', boxSizing: 'border-box' }}
                />
              </div>
            </>
          )}

          <div>
            <label htmlFor="email" style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: '0.35rem', color: 'var(--text)' }}>
              E-posta
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ornek@kutuphane.com"
              required
              disabled={yukleniyor}
              style={{ marginTop: 0, width: '100%', boxSizing: 'border-box' }}
            />
          </div>

          <div>
            <label htmlFor="password" style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: '0.35rem', color: 'var(--text)' }}>
              Şifre
            </label>
            <input
              id="password"
              type="password"
              value={sifre}
              onChange={(e) => setSifre(e.target.value)}
              placeholder="••••••••"
              required
              disabled={yukleniyor}
              style={{ marginTop: 0, width: '100%', boxSizing: 'border-box' }}
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={yukleniyor}
            style={{ width: '100%', marginTop: '0.4rem', padding: '0.75rem' }}
          >
            {yukleniyor
              ? kayitModu
                ? 'Kayıt Olunuyor...'
                : 'Giriş Yapılıyor...'
              : kayitModu
              ? 'Kayıt Ol'
              : 'Giriş Yap'}
          </button>
        </form>
      </section>

     {/* SOL TARAF ALINTI SÜTUNU */}
      <aside
        className="auth-left-quotes"
        aria-hidden="true"
        style={{
          position: 'absolute',
          left: '2.5rem',
          top: '1.rem',
          bottom: '0rem',
          width: '420px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: '1rem',
          pointerEvents: 'none',
          zIndex: 1,
        }}
      >
        {ALINTILAR.map((item) => (
          <blockquote
            key={item.yazar}
            style={{
              margin: 15,
              paddingLeft: '1.9rem',
              borderLeft: '2.5px solid var(--border-strong, var(--border))',
            }}
          >
            <p
              style={{
                fontFamily: 'Georgia, "Times New Roman", serif',
                fontStyle: 'italic',
                fontSize: '0.98rem',
                lineHeight: 1.7,
                color: 'var(--text)',
                opacity: 0.72,
                margin: 0,
              }}
            >
              “{item.soz}”
            </p>
            <footer
              style={{
                marginTop: '1rem',
                fontSize: '0.72rem',
                fontWeight: 600,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                color: 'var(--muted)',
              }}
            >
              — {item.yazar}
            </footer>
          </blockquote>
        ))}
      </aside>
      {/* SAĞ ALT KÖŞEDEKİ ŞEFFAF GÖRSEL */}
      <div
        className="auth-corner-visual"
        aria-hidden="true"
        style={{
          position: 'absolute',
          right: '0rem',
          bottom: '0rem',
          height: '90vh',
          maxHeight: '1780px',
          width: 'auto',
          pointerEvents: 'none',
          zIndex: 1,
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'flex-end',
        }}
      >
        <img
          src="/giris-gorsel.png"
          alt=""
          style={{
            height: '100%',
            width: 'auto',
            objectFit: 'contain',
            objectPosition: 'right bottom',
            background: 'transparent',
            border: 'none',
            display: 'block',
          }}
        />
      </div>

      <style>{`
        @media (max-width: 860px) {
          .auth-left-visual {
            display: none !important;
          }
          .auth-corner-visual {
            opacity: 0.25;
            height: 35vh !important;
            right: 0.5rem !important;
            bottom: 0.5rem !important;
          }
        }
      `}</style>
    </div>
  );
}