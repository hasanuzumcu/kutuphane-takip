# Kütüphane Ödünç Takip Sistemi

Web Programlama BMB315 dersi kapsamında geliştirilen, tam yığın (full-stack) **Kütüphane Ödünç Takip ve Sosyal Okuma Platformu**.

- **Öğrenci:** Hasan Üzümcü
- **Öğrenci No:** 1240606058
- **Ders:** BMB315

---
## Özellikler

### Temel Özellikler
- **Katalog Yönetimi:** Kitap ve yazar ekleme, düzenleme, arama, kategoriye ve stok durumuna göre filtreleme, sayfalama (pagination).
- **Ödünç ve İade Takibi:** 14 günlük ödünç alma, iade etme, otomatik stok güncelleme, geciken ve son 2 güne giren kitaplar için renkli durum rozetleri ile **Gecikenler** filtresi.
- **Kimlik Doğrulama ve Yetkilendirme:** BCrypt ile hash'lenmiş şifreler, JWT tabanlı oturum yönetimi ve `Admin` / `Uye` rol bazlı erişim kontrolü.
- **Atanan Ek Özellik — Redis Önbellek (Cache-Aside):** En çok okunan kitaplar listesi `IDistributedCache` üzerinden Redis'te önbelleğe alınır. İlk istekte veritabanından çekilip Redis'e yazılır (*Cache Miss*), sonraki isteklerde doğrudan Redis'ten döner (*Cache Hit*). Yeni bir kitap ödünç alındığında ilgili önbellek anahtarı temizlenerek (*Cache Invalidation*) verinin güncel kalması sağlanır.

### Ek Geliştirmeler
- **Sosyal Akış:** Üyelerin kitaplarla ilgili gönderi paylaşabildiği, tek seferlik beğeni ve yorum yapabildiği akış ekranı.
- **Okuma Rafları ve Yıllık Hedef:** *Okuyacaklarım*, *Şu An Okuyorum* ve *Okudum* rafları ile profil sayfasında yıllık okuma hedefi ilerleme çubuğu.
- **Kitap Puanlama ve İnceleme:** 1–5 yıldız değerlendirme, dinamik ortalama puan hesaplama ve okur yorumları.
- **Admin İstatistik Paneli (`/admin`):** Toplam kitap, üye ve inceleme özet kartları, kategori dağılımı, en yüksek puanlı ve en çok okunan kitap listeleri.
- **Koyu Mod Desteği:** Tüm sayfalarda tutarlı açık/koyu tema geçişi.

---

## Kullanılan Teknolojiler

| Katman | Teknoloji |
| :--- | :--- |
| **Ön Yüz (Frontend)** | React (Vite), React Router, Axios, CSS3 (Responsive & Koyu Mod) |
| **Arka Yüz (Backend)** | ASP.NET Core 9 Web API, Entity Framework Core |
| **Veritabanı** | PostgreSQL 16 (Docker `pgdata` volume ile kalıcı) |
| **Önbellek (Cache)** | Redis 7 (Docker, Cache-Aside deseni) |
| **Güvenlik** | JWT (JSON Web Token), BCrypt.Net, EF Core Parametreli Sorgular |
| **Test** | xUnit, EF Core InMemory (6 otomatik birim testi) |

---

## Kurulum ve Çalıştırma

### Gereksinimler
- [.NET 9 SDK](https://dotnet.microsoft.com/)
- [Node.js (v18+)](https://nodejs.org/)
- [Docker Desktop](https://www.docker.com/) (PostgreSQL ve Redis için)

### 1. Veritabanı ve Redis Konteynerlerini Başlatma
Proje ana klasöründe Docker servislerini ayağa kaldırın:

```bash
docker compose up -d
```

*(PostgreSQL `5432`, Redis `6379` portunda çalışır.)*

### 2. Backend (ASP.NET Core Web API) Kurulumu

```bash
cd KutuphaneApi
dotnet ef database update
dotnet run --urls http://localhost:5000
```

API varsayılan olarak `http://localhost:5000` adresinde çalışacaktır.

### 3. Frontend (React + Vite) Kurulumu
Yeni bir terminal sekmesinde:

```bash
cd kutuphane-client
npm install
npm run dev
```

Uygulama tarayıcıda `http://localhost:5173` adresinde açılacaktır.

---

## Otomatik Testlerin Çalıştırılması

Projede kimlik doğrulama, arama/sayfalama, ödünç stok kontrolü ve Redis Cache-Aside davranışını doğrulayan **6 adet xUnit testi** bulunmaktadır. Çalıştırmak için proje ana klasöründe:

```bash
dotnet test KutuphaneApi.Tests/KutuphaneApi.Tests.csproj
```

---

## Örnek Kullanıcı Bilgileri

Sisteme ilk kayıt olan kullanıcı otomatik olarak **Admin** rolü alır. Test için kullanabileceğiniz örnek hesaplar:

| Rol | E-posta | Şifre |
| :--- | :--- | :--- |
| **Admin** | `admin@kutuphane.com` | `123456` |
| **Üye** | `uye@kutuphane.com` | `123456` |

*(Not: Giriş ekranından yeni kullanıcı kaydı oluşturarak da sistemi test edebilirsiniz.)*

---

## Ekran Görüntüleri

1. **Giriş ve Katalog Ekranı**
   ![Katalog Ekranı](docs/screenshots/katalog.png)

2. **Kitap Detay, Okuma Rafları ve Puanlama**
   ![Kitap Detay](docs/screenshots/kitap-detay.png)

3. **Ödünç Takibi ve Geciken İade Rozetleri**
   ![Ödünç Takibi](docs/screenshots/odunc-takibi.png)

4. **Sosyal Akış ve Profil**
   ![Sosyal Akış](docs/screenshots/sosyal-akis.png)

5. **Admin İstatistik Paneli**
   ![Admin Paneli](docs/screenshots/admin-panel.png)

---

## Yapay Zeka Aracı Kullanım Açıklaması

Bu projenin geliştirme sürecinde **Gemini** yapay zekâ asistanından aşağıdaki konularda destek alınmıştır:
- ASP.NET Core Web API, Entity Framework Core ve Redis Cache-Aside mimarisinin yapılandırılması,
- Hata ayıklama (PostgreSQL/EF Core sorgu çeviri hataları, rota ve HTTP durum kodu düzenlemeleri),
- Arayüz bileşenlerinin (Sosyal Akış, Admin İstatistik Paneli, Okuma Rafları) responsive ve koyu mod uyumlu olarak tasarlanması,
- xUnit test senaryolarının ve `README.md` dokümantasyonunun hazırlanması.

Üretilen tüm kodlar yerel ortamda çalıştırılarak test edilmiş, veritabanı ve API davranışları manuel olarak ve otomatik testlerle doğrulanmıştır.