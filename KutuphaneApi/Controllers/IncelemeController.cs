using System.Security.Claims;
using KutuphaneApi.Data;
using KutuphaneApi.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace KutuphaneApi.Controllers;

[ApiController]
[Route("api/inceleme")]
public class IncelemeController : ControllerBase
{
    private readonly AppDbContext _context;

    public IncelemeController(AppDbContext context)
    {
        _context = context;
    }

    private int? MevcutUyeIdOpsiyonel()
    {
        var claim = User.FindFirstValue(ClaimTypes.NameIdentifier);
        return int.TryParse(claim, out var id) ? id : null;
    }

    [HttpGet("kitap/{kitapId:int}")]
    public async Task<IActionResult> KitapIncelemeleri(int kitapId)
    {
        var benimId = MevcutUyeIdOpsiyonel();

        var incelemeler = await _context.KitapIncelemeleri
            .Where(i => i.KitapId == kitapId)
            .Include(i => i.Uye)
            .OrderByDescending(i => i.GuncellemeTarihi)
            .Select(i => new
            {
                i.Id,
                i.UyeId,
                YazarAdSoyad = i.Uye.AdSoyad,
                YazarKullaniciAdi = i.Uye.KullaniciAdi,
                YazarAvatarRenk = i.Uye.AvatarRenk,
                YazarAvatarFoto = i.Uye.AvatarFoto,
                i.Puan,
                i.Yorum,
                i.OlusturmaTarihi,
                i.GuncellemeTarihi
            })
            .ToListAsync();

        var toplamSayi = incelemeler.Count;
        var ortalamaPuan = toplamSayi > 0
            ? Math.Round(incelemeler.Average(i => i.Puan), 1)
            : 0;

        var benimIncelemem = benimId.HasValue
            ? incelemeler.FirstOrDefault(i => i.UyeId == benimId.Value)
            : null;

        return Ok(new
        {
            ortalamaPuan,
            toplamSayi,
            benimIncelemem,
            incelemeler
        });
    }

    [Authorize]
    [HttpPost]
    public async Task<IActionResult> IncelemeKaydet([FromBody] IncelemeDto dto)
    {
        if (dto.Puan < 1 || dto.Puan > 5)
            return BadRequest(new { mesaj = "Puan 1 ile 5 arasında olmalıdır." });

        var kitapVar = await _context.Kitaplar.AnyAsync(k => k.Id == dto.KitapId);
        if (!kitapVar) return NotFound(new { mesaj = "Kitap bulunamadı." });

        var benimId = MevcutUyeIdOpsiyonel()!.Value;
        var temizYorum = string.IsNullOrWhiteSpace(dto.Yorum) ? null : dto.Yorum.Trim();

        var mevcut = await _context.KitapIncelemeleri
            .FirstOrDefaultAsync(i => i.UyeId == benimId && i.KitapId == dto.KitapId);

        if (mevcut == null)
        {
            _context.KitapIncelemeleri.Add(new KitapInceleme
            {
                UyeId = benimId,
                KitapId = dto.KitapId,
                Puan = dto.Puan,
                Yorum = temizYorum,
                OlusturmaTarihi = DateTime.UtcNow,
                GuncellemeTarihi = DateTime.UtcNow
            });
        }
        else
        {
            mevcut.Puan = dto.Puan;
            mevcut.Yorum = temizYorum;
            mevcut.GuncellemeTarihi = DateTime.UtcNow;
        }

        await _context.SaveChangesAsync();
        return Ok(new { mesaj = "İncelemeniz kaydedildi." });
    }

    [Authorize]
    [HttpDelete("{kitapId:int}")]
    public async Task<IActionResult> IncelemeSil(int kitapId)
    {
        var benimId = MevcutUyeIdOpsiyonel()!.Value;
        var mevcut = await _context.KitapIncelemeleri
            .FirstOrDefaultAsync(i => i.UyeId == benimId && i.KitapId == kitapId);

        if (mevcut == null) return NotFound(new { mesaj = "İnceleme bulunamadı." });

        _context.KitapIncelemeleri.Remove(mevcut);
        await _context.SaveChangesAsync();
        return Ok(new { mesaj = "İncelemeniz silindi." });
    }
}

public class IncelemeDto
{
    public int KitapId { get; set; }
    public int Puan { get; set; }
    public string? Yorum { get; set; }
}