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
public class RafController : ControllerBase
{
    private static readonly HashSet<string> GecerliDurumlar = new()
    {
        "Okuyacaklarim", "Okuyorum", "Okudum"
    };

    private readonly AppDbContext _context;

    public RafController(AppDbContext context)
    {
        _context = context;
    }

    private int MevcutUyeId() => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    private static string? DurumNormalizeEt(string? hamDurum)
    {
        if (string.IsNullOrWhiteSpace(hamDurum)) return null;
        var temiz = hamDurum.Trim();
        return temiz == "Okuyacaklarım" ? "Okuyacaklarim" : temiz;
    }

    // Bir üyenin okuma rafları + yıllık okuma hedefi özeti
    [HttpGet("uye/{uyeId:int}")]
    public async Task<IActionResult> UyeRafiGetir(int uyeId)
    {
        var uye = await _context.Uyeler.FindAsync(uyeId);
        if (uye == null) return NotFound(new { mesaj = "Kullanıcı bulunamadı." });

        var kayitlar = await _context.OkumaRaflari
            .Where(r => r.UyeId == uyeId)
            .Include(r => r.Kitap)
                .ThenInclude(k => k.Yazar)
            .OrderByDescending(r => r.GuncellemeTarihi)
            .Select(r => new
            {
                r.Id,
                r.KitapId,
                r.Durum,
                r.GuncellemeTarihi,
                Baslik = r.Kitap.Baslik,
                YazarAdSoyad = r.Kitap.Yazar != null ? r.Kitap.Yazar.AdSoyad : "",
                KapakUrl = r.Kitap.KapakUrl,
                Kategori = r.Kitap.Kategori
            })
            .ToListAsync();

        var buYil = DateTime.UtcNow.Year;
        var buYilOkunan = kayitlar.Count(r => r.Durum == "Okudum" && r.GuncellemeTarihi.Year == buYil);

        return Ok(new
        {
            okumaHedefi = uye.OkumaHedefi,
            buYilOkunan,
            kayitlar
        });
    }

    // Tek bir kitabın giriş yapan kullanıcıdaki raf durumu
    [HttpGet("kitap/{kitapId:int}")]
    public async Task<IActionResult> KitapDurumu(int kitapId)
    {
        var benimId = MevcutUyeId();
        var kayit = await _context.OkumaRaflari
            .FirstOrDefaultAsync(r => r.UyeId == benimId && r.KitapId == kitapId);

        return Ok(new { durum = kayit?.Durum });
    }

    // Kitabı rafa ekle veya durumunu güncelle
    [HttpPost]
    public async Task<IActionResult> RafGuncelle([FromBody] RafGuncelleDto dto)
    {
        var durum = DurumNormalizeEt(dto.Durum);

        if (durum == null || !GecerliDurumlar.Contains(durum))
            return BadRequest(new { mesaj = "Geçersiz raf durumu." });

        var kitapVar = await _context.Kitaplar.AnyAsync(k => k.Id == dto.KitapId);
        if (!kitapVar) return NotFound(new { mesaj = "Kitap bulunamadı." });

        var benimId = MevcutUyeId();
        var mevcut = await _context.OkumaRaflari
            .FirstOrDefaultAsync(r => r.UyeId == benimId && r.KitapId == dto.KitapId);

        if (mevcut == null)
        {
            _context.OkumaRaflari.Add(new OkumaRafi
            {
                UyeId = benimId,
                KitapId = dto.KitapId,
                Durum = durum,
                GuncellemeTarihi = DateTime.UtcNow
            });
        }
        else
        {
            mevcut.Durum = durum;
            mevcut.GuncellemeTarihi = DateTime.UtcNow;
        }

        await _context.SaveChangesAsync();
        return Ok(new { mesaj = "Okuma rafınız güncellendi.", durum });
    }

    // Kitabı raftan kaldır
    [HttpDelete("{kitapId:int}")]
    public async Task<IActionResult> RaftanKaldir(int kitapId)
    {
        var benimId = MevcutUyeId();
        var mevcut = await _context.OkumaRaflari
            .FirstOrDefaultAsync(r => r.UyeId == benimId && r.KitapId == kitapId);

        if (mevcut == null) return NotFound(new { mesaj = "Kayıt bulunamadı." });

        _context.OkumaRaflari.Remove(mevcut);
        await _context.SaveChangesAsync();
        return Ok(new { mesaj = "Kitap rafınızdan kaldırıldı." });
    }
}

public class RafGuncelleDto
{
    public int KitapId { get; set; }
    public string Durum { get; set; } = "Okuyacaklarim";
}