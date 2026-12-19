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
        toastGoster('Hesabınız başarıyla oluşturuldu!', 'success');
      } else {
        const res = await api.post('/auth/login', { email, sifre });
        login(res.data.token, res.data.uye);
        toastGoster('Tekrar hoş geldiniz!', 'success');
      }
      navigate('/');
    } catch (err) {
      toastGoster(err.response?.data?.mesaj || 'İşlem sırasında bir hata oluştu.', 'error');
    } finally {
      setYukleniyor(false);
    }
  };

  return (
    <main className="container" style={{ maxWidth: '480px' }}>
      <section className="card" style={{ borderTop: '4px solid var(--accent)' }}>
        <h1 style={{ fontSize: '1.7rem', fontWeight: 700, marginBottom: '1.25rem', textAlign: 'center' }}>
          {kayitModu ? 'Yeni Üyelik Oluştur' : 'Giriş Yap'}
        </h1>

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
                  placeholder="Örnek: Hasan Üzümcü"
                />
              </label>

              <label>
                Kullanıcı Adı
                <input
                  type="text"
                  required
                  value={kullaniciAdi}
                  onChange={(e) => setKullaniciAdi(e.target.value)}
                  placeholder="Örnek: hasanuzumcu"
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

          <button type="submit" className="btn btn-accent" style={{ width: '100%' }} disabled={yukleniyor}>
            {yukleniyor ? 'Lütfen bekleyin...' : kayitModu ? 'Üye Ol' : 'Giriş Yap'}
          </button>
        </form>

        <div style={{ marginTop: '1.25rem', textAlign: 'center' }}>
          <button
            type="button"
            onClick={() => setKayitModu((prev) => !prev)}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--accent)',
              fontWeight: 600,
              cursor: 'pointer',
              fontSize: '0.95rem',
            }}
          >
            {kayitModu ? 'Zaten hesabınız var mı? Giriş Yapın' : 'Hesabınız yok mu? Üye Olun'}
          </button>
        </div>
      </section>
    </main>
  );
}