import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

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
          adSoyad,
          kullaniciAdi,
          email,
          sifre,
        });
        login(res.data.token, res.data.uye);
        toastGoster('Hesabınız oluşturuldu.', 'success');
      } else {
        const res = await api.post('/auth/login', { email, sifre });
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
    <main className="container" style={{ maxWidth: '440px', marginTop: '3.5rem' }}>
      <section className="card" style={{ padding: '2rem' }}>
        <div style={{ marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border)' }}>
          <p style={{ fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--muted)', fontWeight: 600 }}>
            Üyelik İşlemleri
          </p>
          <h1 style={{ fontSize: '1.65rem', fontWeight: 600, marginTop: '0.2rem' }}>
            {kayitModu ? 'Yeni Hesap Oluştur' : 'Giriş Yap'}
          </h1>
        </div>

        <form onSubmit={handleSubmit}>
          {kayitModu && (
            <>
              <label>
                Ad Soyad
                <input
                  type="text"
                  required
                  value={adSoyad}
                  onChange={(e) => setAdSoyad(e.target.value)}
                  placeholder="Adınız ve soyadınız"
                />
              </label>

              <label>
                Kullanıcı Adı
                <input
                  type="text"
                  required
                  value={kullaniciAdi}
                  onChange={(e) => setKullaniciAdi(e.target.value)}
                  placeholder="kullaniciadi"
                />
              </label>
            </>
          )}

          <label>
            {kayitModu ? 'E-posta Adresi' : 'E-posta veya Kullanıcı Adı'}
            <input
              type={kayitModu ? 'email' : 'text'}
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={kayitModu ? 'ornek@mail.com' : 'ornek@mail.com veya @kullaniciadi'}
            />
          </label>

          <label>
            Şifre
            <input
              type="password"
              required
              minLength={6}
              value={sifre}
              onChange={(e) => setSifre(e.target.value)}
              placeholder="En az 6 karakter"
            />
          </label>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.25rem' }} disabled={yukleniyor}>
            {yukleniyor ? 'İşleniyor...' : kayitModu ? 'Üye Ol' : 'Giriş Yap'}
          </button>
        </form>

        <div style={{ marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid var(--border)', textAlign: 'center' }}>
          <button
            type="button"
            onClick={() => setKayitModu((prev) => !prev)}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--accent)',
              fontWeight: 600,
              cursor: 'pointer',
              fontSize: '0.9rem',
            }}
          >
            {kayitModu ? 'Zaten hesabınız var mı? Giriş yapın' : 'Hesabınız yok mu? Üye olun'}
          </button>
        </div>
      </section>
    </main>
  );
}