import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function AuthPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [adSoyad, setAdSoyad] = useState('');
  const [email, setEmail] = useState('');
  const [sifre, setSifre] = useState('');
  const [hata, setHata] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setHata('');
    try {
      const endpoint = isRegister ? '/auth/register' : '/auth/login';
      const payload = isRegister ? { adSoyad, email, sifre } : { email, sifre };
      const res = await api.post(endpoint, payload);
      login(res.data.token, res.data.uye);
      navigate('/');
    } catch (err) {
      setHata(err.response?.data?.mesaj || 'Islem sirasinda bir hata olustu.');
    }
  };

  return (
    <main className="container" style={{ maxWidth: '460px' }}>
      <section className="card">
        <h1 style={{ marginBottom: '1rem', fontSize: '1.5rem' }}>
          {isRegister ? 'Yeni Uye Kaydi' : 'Sisteme Giris'}
        </h1>

        {hata && <div className="error-box" role="alert">{hata}</div>}

        <form onSubmit={handleSubmit}>
          {isRegister && (
            <label>
              Ad Soyad
              <input
                type="text"
                required
                value={adSoyad}
                onChange={(e) => setAdSoyad(e.target.value)}
                placeholder="Ornek: Hasan Uzumcu"
              />
            </label>
          )}

          <label>
            E-posta
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ornek@mail.com"
            />
          </label>

          <label>
            Sifre
            <input
              type="password"
              required
              minLength={6}
              value={sifre}
              onChange={(e) => setSifre(e.target.value)}
              placeholder="En az 6 karakter"
            />
          </label>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
            {isRegister ? 'Kayit Ol' : 'Giris Yap'}
          </button>
        </form>

        <p style={{ marginTop: '1rem', textAlign: 'center', color: 'var(--muted)' }}>
          {isRegister ? 'Zaten hesabin var mi?' : 'Hesabin yok mu?'}{' '}
          <button
            type="button"
            onClick={() => { setIsRegister(!isRegister); setHata(''); }}
            style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontWeight: 600 }}
          >
            {isRegister ? 'Giris Yap' : 'Kayit Ol'}
          </button>
        </p>
      </section>
    </main>
  );
}
