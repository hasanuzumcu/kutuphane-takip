import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';

export default function KitapFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { toastGoster } = useToast();

  const [yazarlar, setYazarlar] = useState([]);
  const [yeniYazarAd, setYeniYazarAd] = useState('');
  const [yeniYazarBiyo, setYeniYazarBiyo] = useState('');

  const [baslik, setBaslik] = useState('');
  const [isbn, setIsbn] = useState('');
  const [yayinYili, setYayinYili] = useState(2024);
  const [kategori, setKategori] = useState('Roman');
  const [toplamAdet, setToplamAdet] = useState(1);
  const [yazarId, setYazarId] = useState('');

  const yazarlariGetir = async () => {
    try {
      const res = await api.get('/yazarlar');
      setYazarlar(res.data || []);
      if (!isEdit && res.data?.length > 0 && !yazarId) {
        setYazarId(String(res.data[0].id));
      }
    } catch {
      toastGoster('Yazarlar yüklenemedi.', 'error');
    }
  };

  useEffect(() => {
    yazarlariGetir();
  }, []);

  useEffect(() => {
    if (!isEdit) return;
    api.get(`/kitaplar/${id}`)
      .then((res) => {
        const k = res.data;
        setBaslik(k.baslik);
        setIsbn(k.isbn);
        setYayinYili(k.yayinYili);
        setKategori(k.kategori);
        setToplamAdet(k.toplamAdet);
        setYazarId(String(k.yazarId));
      })
      .catch(() => toastGoster('Kitap bilgileri yüklenemedi.', 'error'));
  }, [id, isEdit]);

  const handleYazarEkle = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/yazarlar', {
        adSoyad: yeniYazarAd,
        biyografi: yeniYazarBiyo || null,
      });
      setYeniYazarAd('');
      setYeniYazarBiyo('');
      toastGoster('Yazar başarıyla eklendi.', 'success');
      await yazarlariGetir();
      setYazarId(String(res.data.id));
    } catch (err) {
      toastGoster(err.response?.data?.mesaj || 'Yazar eklenemedi.', 'error');
    }
  };

  const handleKitapKaydet = async (e) => {
    e.preventDefault();
    const payload = {
      baslik,
      isbn,
      yayinYili: Number(yayinYili),
      kategori,
      toplamAdet: Number(toplamAdet),
      yazarId: Number(yazarId),
    };

    try {
      if (isEdit) {
        await api.put(`/kitaplar/${id}`, payload);
        toastGoster('Kitap başarıyla güncellendi.', 'success');
        navigate(`/kitap/${id}`);
      } else {
        await api.post('/kitaplar', payload);
        toastGoster('Yeni kitap başarıyla eklendi.', 'success');
        navigate('/');
      }
    } catch (err) {
      toastGoster(err.response?.data?.mesaj || 'Kitap kaydedilemedi.', 'error');
    }
  };

  return (
    <main className="container" style={{ maxWidth: '720px', display: 'grid', gap: '2rem' }}>
      <section className="card" style={{ borderTop: '4px solid var(--accent)' }}>
        <h1 style={{ fontSize: '1.65rem', fontWeight: 700, marginBottom: '1.25rem' }}>
          {isEdit ? 'Kitap Düzenle' : 'Yeni Kitap Ekle'}
        </h1>

        <form onSubmit={handleKitapKaydet}>
          <label>
            Kitap Başlığı
            <input type="text" required value={baslik} onChange={(e) => setBaslik(e.target.value)} placeholder="Örnek: Kürk Mantolu Madonna" />
          </label>

          <label>
            ISBN
            <input type="text" required value={isbn} onChange={(e) => setIsbn(e.target.value)} placeholder="978-..." />
          </label>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <label>
              Yayın Yılı
              <input type="number" required min={1450} max={2100} value={yayinYili} onChange={(e) => setYayinYili(e.target.value)} />
            </label>

            <label>
              Toplam Adet
              <input type="number" required min={1} max={1000} value={toplamAdet} onChange={(e) => setToplamAdet(e.target.value)} />
            </label>
          </div>

          <label>
            Kategori
            <input type="text" required value={kategori} onChange={(e) => setKategori(e.target.value)} placeholder="Örnek: Roman, Bilim, Tarih" />
          </label>

          <label>
            Yazar
            <select required value={yazarId} onChange={(e) => setYazarId(e.target.value)}>
              <option value="">Yazar seçiniz...</option>
              {yazarlar.map((y) => (
                <option key={y.id} value={y.id}>{y.adSoyad}</option>
              ))}
            </select>
          </label>

          <button type="submit" className="btn btn-accent" style={{ width: '100%', marginTop: '0.5rem' }}>
            {isEdit ? 'Değişiklikleri Kaydet' : 'Kitabı Ekle'}
          </button>
        </form>
      </section>

      {!isEdit && (
        <section className="card">
          <h2 style={{ fontSize: '1.35rem', fontWeight: 700, marginBottom: '1rem' }}>Hızlı Yazar Ekle</h2>
          <form onSubmit={handleYazarEkle}>
            <label>
              Yazar Ad Soyad
              <input type="text" required value={yeniYazarAd} onChange={(e) => setYeniYazarAd(e.target.value)} placeholder="Örnek: Sabahattin Ali" />
            </label>
            <label>
              Biyografi (Opsiyonel)
              <textarea rows={3} value={yeniYazarBiyo} onChange={(e) => setYeniYazarBiyo(e.target.value)} placeholder="Yazar hakkında kısa bilgi..." />
            </label>
            <button type="submit" className="btn btn-primary">Yazar Ekle</button>
          </form>
        </section>
      )}
    </main>
  );
}