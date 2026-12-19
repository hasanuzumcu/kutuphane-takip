import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';

export default function KitapFormPage() {
  const { id } = useParams();
  const duzenlemeModu = Boolean(id);
  const navigate = useNavigate();
  const { toastGoster } = useToast();

  const [yazarlar, setYazarlar] = useState([]);
  const [yukleniyor, setYukleniyor] = useState(false);

  const [baslik, setBaslik] = useState('');
  const [isbn, setIsbn] = useState('');
  const [kategori, setKategori] = useState('Roman');
  const [yayinYili, setYayinYili] = useState(new Date().getFullYear());
  const [toplamAdet, setToplamAdet] = useState(1);
  const [yazarId, setYazarId] = useState('');
  const [aciklama, setAciklama] = useState('');

  // Yeni Yazar Ekleme
  const [yeniYazarAd, setYeniYazarAd] = useState('');
  const [yazarEkleniyor, setYazarEkleniyor] = useState(false);

  const yazarlariGetir = async () => {
    try {
      const res = await api.get('/yazarlar');
      const gelen = res.data;
      const liste = Array.isArray(gelen)
        ? gelen
        : Object.values(gelen || {}).find((v) => Array.isArray(v)) || [];
      setYazarlar(liste);
    } catch {
      setYazarlar([]);
    }
  };

  useEffect(() => {
    yazarlariGetir();
    if (duzenlemeModu) {
      api.get(`/kitaplar/${id}`)
        .then((res) => {
          const k = res.data;
          setBaslik(k.baslik || '');
          setIsbn(k.isbn || '');
          setKategori(k.kategori || 'Roman');
          setYayinYili(k.yayinYili || new Date().getFullYear());
          setToplamAdet(k.toplamAdet ?? k.mevcutAdet ?? 1);
          setYazarId(k.yazarId ? String(k.yazarId) : '');
          setAciklama(k.aciklama || '');
        })
        .catch(() => toastGoster('Kitap bilgileri yüklenemedi.', 'error'));
    }
  }, [id, duzenlemeModu]);

  const handleYazarEkle = async (e) => {
    e.preventDefault();
    const ad = yeniYazarAd.trim();
    if (!ad) return;
    setYazarEkleniyor(true);
    try {
      const res = await api.post('/yazarlar', { adSoyad: ad });
      toastGoster('Yazar eklendi.', 'success');
      setYeniYazarAd('');
      await yazarlariGetir();
      if (res.data?.id) setYazarId(String(res.data.id));
    } catch (err) {
      toastGoster(err.response?.data?.mesaj || 'Yazar eklenemedi.', 'error');
    } finally {
      setYazarEkleniyor(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!yazarId) {
      toastGoster('Lütfen bir yazar seçin.', 'error');
      return;
    }
    setYukleniyor(true);
    const payload = {
      baslik: baslik.trim(),
      isbn: isbn.trim(),
      kategori: kategori.trim(),
      yayinYili: Number(yayinYili),
      toplamAdet: Number(toplamAdet),
      yazarId: Number(yazarId),
      aciklama: aciklama.trim() || null,
    };

    try {
      if (duzenlemeModu) {
        await api.put(`/kitaplar/${id}`, payload);
        toastGoster('Kitap güncellendi.', 'success');
        navigate(`/kitap/${id}`);
      } else {
        await api.post('/kitaplar', payload);
        toastGoster('Kitap kataloğa eklendi.', 'success');
        navigate('/');
      }
    } catch (err) {
      toastGoster(err.response?.data?.mesaj || 'İşlem başarısız.', 'error');
    } finally {
      setYukleniyor(false);
    }
  };

  return (
    <main className="container" style={{ maxWidth: '760px', display: 'grid', gap: '1.75rem' }}>
      <div>
        <Link
          to={duzenlemeModu ? `/kitap/${id}` : '/'}
          style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--muted)', textDecoration: 'none' }}
        >
          ← {duzenlemeModu ? 'Kitap Detayına Dön' : 'Kataloğa Dön'}
        </Link>
      </div>

      <section className="card" style={{ padding: '2rem' }}>
        <header style={{ paddingBottom: '1rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-strong)' }}>
          <p style={{ fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--muted)', fontWeight: 600 }}>
            Katalog Yönetimi
          </p>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 600, marginTop: '0.2rem' }}>
            {duzenlemeModu ? 'Kitap Bilgilerini Düzenle' : 'Yeni Kitap Ekle'}
          </h1>
        </header>

        <form onSubmit={handleSubmit}>
          <label>
            Kitap Başlığı
            <input
              type="text"
              required
              value={baslik}
              onChange={(e) => setBaslik(e.target.value)}
              placeholder="Örnek: Saatleri Ayarlama Enstitüsü"
            />
          </label>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
            <label>
              Yazar
              <select required value={yazarId} onChange={(e) => setYazarId(e.target.value)}>
                <option value="">Yazar seçiniz...</option>
                {yazarlar.map((y) => (
                  <option key={y.id} value={y.id}>
                    {y.adSoyad}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Kategori
              <select value={kategori} onChange={(e) => setKategori(e.target.value)}>
                <option value="Roman">Roman</option>
                <option value="Bilim">Bilim</option>
                <option value="Tarih">Tarih</option>
                <option value="Felsefe">Felsefe</option>
                <option value="Bilim Kurgu">Bilim Kurgu</option>
                <option value="Biyografi">Biyografi</option>
                <option value="Şiir">Şiir</option>
                <option value="Deneme">Deneme</option>
              </select>
            </label>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
            <label>
              ISBN
              <input
                type="text"
                required
                value={isbn}
                onChange={(e) => setIsbn(e.target.value)}
                placeholder="978-975-..."
              />
            </label>

            <label>
              Yayın Yılı
              <input
                type="number"
                required
                min={1400}
                max={2100}
                value={yayinYili}
                onChange={(e) => setYayinYili(e.target.value)}
              />
            </label>

            <label>
              Stok Adedi
              <input
                type="number"
                required
                min={1}
                max={500}
                value={toplamAdet}
                onChange={(e) => setToplamAdet(e.target.value)}
              />
            </label>
          </div>

          <label>
            Açıklama (Opsiyonel)
            <textarea
              rows={3}
              value={aciklama}
              onChange={(e) => setAciklama(e.target.value)}
              placeholder="Kitap hakkında kısa bilgi..."
            />
          </label>

          <button type="submit" className="btn btn-primary" disabled={yukleniyor}>
            {yukleniyor ? 'Kaydediliyor...' : duzenlemeModu ? 'Değişiklikleri Kaydet' : 'Kitabı Ekle'}
          </button>
        </form>
      </section>

      {/* Hızlı Yazar Ekleme */}
      <section className="card">
        <h2 style={{ fontSize: '1.2rem', fontWeight: 600, marginBottom: '0.85rem' }}>
          Listede Olmayan Yazar Ekle
        </h2>
        <form onSubmit={handleYazarEkle} style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <input
            type="text"
            value={yeniYazarAd}
            onChange={(e) => setYeniYazarAd(e.target.value)}
            placeholder="Yazarın adı ve soyadı..."
            style={{ flex: 1, minWidth: '220px', marginTop: 0 }}
          />
          <button type="submit" className="btn btn-secondary" disabled={yazarEkleniyor}>
            {yazarEkleniyor ? 'Ekleniyor...' : 'Yazar Ekle'}
          </button>
        </form>
      </section>
    </main>
  );
}