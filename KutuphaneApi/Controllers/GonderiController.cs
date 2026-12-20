using System.Security.Claims;
using KutuphaneApi.Data;
using KutuphaneApi.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace KutuphaneApi.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class GonderiController : ControllerBase
{
    private readonly AppDbContext _context;

    public GonderiController(AppDbContext context)
    {
        _context = context;
    }

    private int MevcutUyeId() => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    // Herhangi bir üyenin profil özeti + görselleri + gönderileri ve yorumları
    [HttpGet("profil/{uyeId:int}")]
    public async Task<IActionResult> ProfilGetir(int uyeId)
    {
        var benimId = MevcutUyeId();
        var uye = await _context.Uyeler.FindAsync(uyeId);
        if (uye == null)
            return NotFound(new { mesaj = "Kullanıcı bulunamadı." });

        var oduncSayisi = await _context.OduncKayitlari.CountAsync(o => o.UyeId == uyeId);
        var arkadasSayisi = await _context.Arkadasliklar.CountAsync(a =>
            a.Durum == "KabulEdildi" && (a.GonderenUyeId == uyeId || a.AlanUyeId == uyeId));

        string iliskiDurumu = uyeId == benimId ? "KendiProfilim" : "Yok";
        int? arkadaslikId = null;

        if (uyeId != benimId)
        {
            var iliski = await _context.Arkadasliklar.FirstOrDefaultAsync(a =>
                (a.GonderenUyeId == benimId && a.AlanUyeId == uyeId) ||
                (a.GonderenUyeId == uyeId && a.AlanUyeId == benimId));

            if (iliski != null)
            {
                arkadaslikId = iliski.Id;
                if (iliski.Durum == "KabulEdildi") iliskiDurumu = "Arkadas";
                else if (iliski.Durum == "Beklemede")
                    iliskiDurumu = iliski.GonderenUyeId == benimId ? "IstekGonderildi" : "IstekGeldi";
            }
        }

        var gonderiler = await _context.Gonderiler
            .Where(g => g.UyeId == uyeId)
            .Include(g => g.Uye)
            .Include(g => g.Yorumlar)
                .ThenInclude(y => y.Uye)
            .OrderByDescending(g => g.OlusturmaTarihi)
            .Select(g => new
            {
                g.Id,
                g.UyeId,
                YazarAdSoyad = g.Uye.AdSoyad,
                YazarKullaniciAdi = g.Uye.KullaniciAdi,
                g.Metin,
                g.Flair,
                g.IlgiliKitap,
                g.BegeniSayisi,
                BegendiMi = _context.GonderiBegenileri.Any(b => b.GonderiId == g.Id && b.UyeId == benimId),
                g.OlusturmaTarihi,
                Yorumlar = g.Yorumlar
                    .OrderBy(y => y.OlusturmaTarihi)
                    .Select(y => new
                    {
                        y.Id,
                        y.UyeId,
                        YazarAdSoyad = y.Uye.AdSoyad,
                        YazarKullaniciAdi = y.Uye.KullaniciAdi,
                        y.Metin,
                        y.OlusturmaTarihi
                    })
            })
            .ToListAsync();

        return Ok(new
        {
            profil = new
            {
                uye.Id,
                uye.AdSoyad,
                uye.KullaniciAdi,
                uye.Email,
                uye.Rol,
                uye.KayitTarihi,
                uye.AvatarRenk,
                uye.AvatarIkon,
                uye.AvatarFoto,
                uye.HeaderFoto,
                uye.Biyografi,
                uye.FavoriTur,
                uye.OkumaHedefi,
                OduncSayisi = oduncSayisi,
                ArkadasSayisi = arkadasSayisi,
                IliskiDurumu = iliskiDurumu,
                ArkadaslikId = arkadaslikId
            },
            gonderiler
        });
    }

    // Profil fotoğrafı, kapak görseli ve biyografi ayarlarını veritabanına kaydet
    [HttpPut("profil-ayarlari")]
    public async Task<IActionResult> ProfilAyarlariniGuncelle([FromBody] ProfilAyarDto dto)
    {
        var benimId = MevcutUyeId();
        var uye = await _context.Uyeler.FindAsync(benimId);
        if (uye == null)
            return NotFound(new { mesaj = "Kullanıcı bulunamadı." });

        uye.AvatarRenk = string.IsNullOrWhiteSpace(dto.AvatarRenk) ? "#8c1d4f" : dto.AvatarRenk.Trim();
        uye.AvatarIkon = dto.AvatarIkon ?? "";
        uye.AvatarFoto = string.IsNullOrWhiteSpace(dto.AvatarFoto) ? null : dto.AvatarFoto;
        uye.HeaderFoto = string.IsNullOrWhiteSpace(dto.HeaderFoto) ? null : dto.HeaderFoto;
        uye.Biyografi = string.IsNullOrWhiteSpace(dto.Biyografi) ? null : dto.Biyografi.Trim();
        uye.FavoriTur = string.IsNullOrWhiteSpace(dto.FavoriTur) ? "Roman" : dto.FavoriTur.Trim();
        uye.OkumaHedefi = Math.Clamp(dto.OkumaHedefi, 1, 200);

        await _context.SaveChangesAsync();
        return Ok(new { mesaj = "Profil ayarlarınız kaydedildi." });
    }

    // Yeni gönderi paylaş
    [HttpPost]
    public async Task<IActionResult> Ekle([FromBody] GonderiOlusturDto dto)
    {
        var temizMetin = (dto.Metin ?? "").Trim();
        if (string.IsNullOrWhiteSpace(temizMetin))
            return BadRequest(new { mesaj = "Gönderi metni boş olamaz." });

        var gonderi = new Gonderi
        {
            UyeId = MevcutUyeId(),
            Metin = temizMetin,
            Flair = string.IsNullOrWhiteSpace(dto.Flair) ? "Tavsiye" : dto.Flair.Trim(),
            IlgiliKitap = string.IsNullOrWhiteSpace(dto.IlgiliKitap) ? null : dto.IlgiliKitap.Trim()
        };

        _context.Gonderiler.Add(gonderi);
        await _context.SaveChangesAsync();

        return Created("", new { mesaj = "Düşünceniz paylaşıldı.", id = gonderi.Id });
    }

    // Gönderi beğen / beğeniyi geri al + gönderi sahibine bildirim gönder
    [HttpPost("{id:int}/begen")]
    public async Task<IActionResult> Begen(int id)
    {
        var benimId = MevcutUyeId();
        var gonderi = await _context.Gonderiler.FindAsync(id);
        if (gonderi == null) return NotFound(new { mesaj = "Gönderi bulunamadı." });

        var mevcutBegeni = await _context.GonderiBegenileri
            .FirstOrDefaultAsync(b => b.GonderiId == id && b.UyeId == benimId);

        bool begendiMi;
        if (mevcutBegeni != null)
        {
            _context.GonderiBegenileri.Remove(mevcutBegeni);
            gonderi.BegeniSayisi = Math.Max(0, gonderi.BegeniSayisi - 1);
            begendiMi = false;
        }
        else
        {
            _context.GonderiBegenileri.Add(new GonderiBegeni
            {
                GonderiId = id,
                UyeId = benimId
            });
            gonderi.BegeniSayisi += 1;
            begendiMi = true;

            if (gonderi.UyeId != benimId)
            {
                var begenen = await _context.Uyeler.FindAsync(benimId);
                _context.Bildirimler.Add(new Bildirim
                {
                    UyeId = gonderi.UyeId,
                    Mesaj = $"{begenen?.AdSoyad ?? "Bir üye"} paylaşımını beğendi.",
                    Tur = "Begeni",
                    Link = "/profil"
                });
            }
        }

        await _context.SaveChangesAsync();
        return Ok(new { begeniSayisi = gonderi.BegeniSayisi, begendiMi });
    }

    // Gönderi sil (sadece sahibi)
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Sil(int id)
    {
        var benimId = MevcutUyeId();
        var gonderi = await _context.Gonderiler.FindAsync(id);
        if (gonderi == null) return NotFound(new { mesaj = "Gönderi bulunamadı." });
        if (gonderi.UyeId != benimId) return Forbid();

        _context.Gonderiler.Remove(gonderi);
        await _context.SaveChangesAsync();
        return Ok(new { mesaj = "Gönderi silindi." });
    }

    // Gönderiye yorum yap + gönderi sahibine bildirim gönder
    [HttpPost("{id:int}/yorum")]
    public async Task<IActionResult> YorumEkle(int id, [FromBody] YorumOlusturDto dto)
    {
        var benimId = MevcutUyeId();
        var temizMetin = (dto.Metin ?? "").Trim();
        if (string.IsNullOrWhiteSpace(temizMetin))
            return BadRequest(new { mesaj = "Yorum boş olamaz." });

        var gonderi = await _context.Gonderiler.FindAsync(id);
        if (gonderi == null) return NotFound(new { mesaj = "Gönderi bulunamadı." });

        var yorum = new Yorum
        {
            GonderiId = id,
            UyeId = benimId,
            Metin = temizMetin
        };

        _context.Yorumlar.Add(yorum);

        if (gonderi.UyeId != benimId)
        {
            var yorumYapan = await _context.Uyeler.FindAsync(benimId);
            _context.Bildirimler.Add(new Bildirim
            {
                UyeId = gonderi.UyeId,
                Mesaj = $"{yorumYapan?.AdSoyad ?? "Bir üye"} paylaşımına yorum yaptı.",
                Tur = "Yorum",
                Link = "/profil"
            });
        }

        await _context.SaveChangesAsync();
        return Created("", new { mesaj = "Yorumunuz eklendi.", id = yorum.Id });
    }
    // Sosyal akış: tüm üyeler (keşfet) veya sadece arkadaşlar + kendi paylaşımlarım
    [HttpGet("akis")]
    public async Task<IActionResult> AkisGetir([FromQuery] string kapsam = "tumu", [FromQuery] string? flair = null)
    {
        var benimId = MevcutUyeId();

        IQueryable<Gonderi> sorgu = _context.Gonderiler
            .Include(g => g.Uye)
            .Include(g => g.Yorumlar)
                .ThenInclude(y => y.Uye);

        if (string.Equals(kapsam, "arkadaslar", StringComparison.OrdinalIgnoreCase))
        {
            var arkadasIdleri = await _context.Arkadasliklar
                .Where(a => a.Durum == "KabulEdildi" && (a.GonderenUyeId == benimId || a.AlanUyeId == benimId))
                .Select(a => a.GonderenUyeId == benimId ? a.AlanUyeId : a.GonderenUyeId)
                .ToListAsync();

            arkadasIdleri.Add(benimId);
            sorgu = sorgu.Where(g => arkadasIdleri.Contains(g.UyeId));
        }

        if (!string.IsNullOrWhiteSpace(flair) && !string.Equals(flair, "Tümü", StringComparison.OrdinalIgnoreCase))
        {
            var temizFlair = flair.Trim();
            sorgu = sorgu.Where(g => g.Flair == temizFlair);
        }

        var gonderiler = await sorgu
            .OrderByDescending(g => g.OlusturmaTarihi)
            .Take(50)
            .Select(g => new
            {
                g.Id,
                g.UyeId,
                YazarAdSoyad = g.Uye.AdSoyad,
                YazarKullaniciAdi = g.Uye.KullaniciAdi,
                YazarAvatarRenk = g.Uye.AvatarRenk,
                YazarAvatarIkon = g.Uye.AvatarIkon,
                YazarAvatarFoto = g.Uye.AvatarFoto,
                g.Metin,
                g.Flair,
                g.IlgiliKitap,
                g.BegeniSayisi,
                BegendiMi = _context.GonderiBegenileri.Any(b => b.GonderiId == g.Id && b.UyeId == benimId),
                g.OlusturmaTarihi,
                Yorumlar = g.Yorumlar
                    .OrderBy(y => y.OlusturmaTarihi)
                    .Select(y => new
                    {
                        y.Id,
                        y.UyeId,
                        YazarAdSoyad = y.Uye.AdSoyad,
                        YazarKullaniciAdi = y.Uye.KullaniciAdi,
                        y.Metin,
                        y.OlusturmaTarihi
                    })
            })
            .ToListAsync();

        return Ok(gonderiler);
    }
}

public class ProfilAyarDto
{
    public string? AvatarRenk { get; set; }
    public string? AvatarIkon { get; set; }
    public string? AvatarFoto { get; set; }
    public string? HeaderFoto { get; set; }
    public string? Biyografi { get; set; }
    public string? FavoriTur { get; set; }
    public int OkumaHedefi { get; set; } = 12;
}

public class GonderiOlusturDto
{
    public string Metin { get; set; } = string.Empty;
    public string? Flair { get; set; }
    public string? IlgiliKitap { get; set; }
}

public class YorumOlusturDto
{
    public string Metin { get; set; } = string.Empty;
}