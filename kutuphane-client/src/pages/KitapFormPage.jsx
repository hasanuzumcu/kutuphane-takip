import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios';

export default function KitapFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [yazarlar, setYazarlar] = useState([]);
  const [yeniYazarAd, setYeniYazarAd] = useState('');
  const [yeniYazarBiyo, setYeniYazarBiyo] = useState('');

  const [baslik, setBaslik] = useState('');
  const [isbn, setIsbn] = useState('');
  const [yayinYili, setYayinYili] = useState(2024);
  const [kategori, setKategori] = useState('Roman');
  const [toplamAdet, setToplamAdet] = useState(1);
  const [yazarId, setYazarId] = useState('');

  const [hata, setHata] = useState('');
  const [mesaj, setMesaj] = useState('');

  const yazarlariGetir = async () => {
    try {
      const res = await api.get('/yazarlar');
      setYazarlar(res.data || []);
      if (!isEdit && res.data?.length > 0 && !yazarId) {
        setYazarId(String(res.data[0].id));
      }
    } catch {
      setHata('Yazarlar yuklenemedi.');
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
      .catch(() => setHata('Kitap bilgileri yuklenemedi.'));
  }, [id, isEdit]);

  const handleYazarEkle = async (e) => {
    e.preventDefault();
    setHata('');
    setMesaj('');
    try {
      const res = await api.post('/yazarlar', {
        adSoyad: yeniYazarAd,
        biyografi: yeniYazarBiyo || null,
      });
      setYeniYazarAd('');
      setYeniYazarBiyo('');
      setMesaj('Yazar basariyla eklendi.');
      await yazarlariGetir();
      setYazarId(String(res.data.id));
    } catch (err) {
      setHata(err.response?.data?.mesaj || 'Yazar eklenemedi.');
    }
  };

  const handleKitapKaydet = async (e) => {
    e.preventDefault();
    setHata('');
    setMesaj('');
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
        navigate(`/kitap/${id}`);
      } else {
        await api.post('/kitaplar', payload);
        navigate('/');
      }
    } catch (err) {
      setHata(err.response?.data?.mesaj || 'Kitap kaydedilemedi.');
    }
  };

  return (
    <main className="container" style={{ maxWidth: '680px', display: 'grid', gap: '1.5rem' }}>
      {hata && <div className="error-box" role="alert">{hata}</div>}
      {mesaj && <div className="success-box" role="status">{mesaj}</div>}

      <section className="card">
        <h1 style={{ fontSize: '1.4rem', marginBottom: '1rem' }}>
          {isEdit ? 'Kitap Duzenle' : 'Yeni Kitap Ekle'}
        </h1>

        <form onSubmit={handleKitapKaydet}>
          <label>
            Kitap Basligi
            <input type="text" required value={baslik} onChange={(e) => setBaslik(e.target.value)} />
          </label>

          <label>
            ISBN
            <input type="text" required value={isbn} onChange={(e) => setIsbn(e.target.value)} placeholder="978-..." />
          </label>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <label>
              Yayin Yili
              <input type="number" required min={1450} max={2100} value={yayinYili} onChange={(e) => setYayinYili(e.target.value)} />
            </label>

            <label>
              Toplam Adet
              <input type="number" required min={1} max={1000} value={toplamAdet} onChange={(e) => setToplamAdet(e.target.value)} />
            </label>
          </div>

          <label>
            Kategori
            <input type="text" required value={kategori} onChange={(e) => setKategori(e.target.value)} />
          </label>

          <label>
            Yazar
            <select required value={yazarId} onChange={(e) => setYazarId(e.target.value)}>
              <option value="">Yazar seciniz...</option>
              {yazarlar.map((y) => (
                <option key={y.id} value={y.id}>{y.adSoyad}</option>
              ))}
            </select>
          </label>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
            {isEdit ? 'Degisiklikleri Kaydet' : 'Kitabi Ekle'}
          </button>
        </form>
      </section>

      {!isEdit && (
        <section className="card">
          <h2 style={{ fontSize: '1.2rem', marginBottom: '0.75rem' }}>Hizli Yazar Ekle</h2>
          <form onSubmit={handleYazarEkle}>
            <label>
              Yazar Ad Soyad
              <input type="text" required value={yeniYazarAd} onChange={(e) => setYeniYazarAd(e.target.value)} placeholder="Ornek: Sabahattin Ali" />
            </label>
            <label>
              Biyografi (Opsiyonel)
              <textarea rows={2} value={yeniYazarBiyo} onChange={(e) => setYeniYazarBiyo(e.target.value)} />
            </label>
            <button type="submit" className="btn btn-secondary">Yazar Ekle</button>
          </form>
        </section>
      )}
    </main>
  );
}
