# Kütüphane Ödünç Takip Sistemi

ASP.NET Core 9 Web API, PostgreSQL, Redis, xUnit ve React (Vite) kullanılarak geliştirilmiş tam yığın (full-stack) kütüphane yönetim ve ödünç takip uygulaması.

## Kullanılan Teknolojiler
- **Backend:** ASP.NET Core 9 Web API, Entity Framework Core, BCrypt.Net, JWT Authentication
- **Veritabanı & Önbellek:** PostgreSQL 16 (Docker), Redis 7 (Docker — Cache-Aside)
- **Test:** xUnit, EF Core InMemory (6 otomatik test)
- **Frontend:** React 19, Vite, React Router, Axios

## Kurulum ve Çalıştırma

### 1. Veritabanı ve Redis (Docker)
```bash
docker compose up -d
```

### 2. Backend API ve Migration
```bash
dotnet ef database update --project KutuphaneApi
dotnet run --project KutuphaneApi --urls "http://localhost:5000"
```

### 3. Frontend (React)
```bash
cd kutuphane-client
npm install
npm run dev
```
Uygulama `http://localhost:5173` adresinde açılır. Sisteme kayıt olan ilk kullanıcı otomatik olarak `Admin`, sonraki kullanıcılar `Uye` rolünü alır.

## Otomatik Testler
```bash
dotnet test KutuphaneApi.Tests
```
Auth (BCrypt/JWT), kitap arama/sayfalama, ödünç stok kontrolü ve Redis cache-aside senaryolarını kapsayan 6 xUnit testi içerir.

## Temel API Uç Noktaları
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `GET/POST/PUT/DELETE /api/yazarlar`
- `GET/POST/PUT/DELETE /api/kitaplar` (arama, kategori, stok filtresi ve sayfalama destekli)
- `GET /api/kitaplar/en-cok-okunanlar` (Redis Cache-Aside + 5 dk TTL + Cache Invalidation)
- `GET/POST /api/odunc`, `PATCH /api/odunc/{id}/iade`