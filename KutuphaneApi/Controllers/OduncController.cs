using System.Security.Claims;
using KutuphaneApi.Data;
using KutuphaneApi.DTOs;
using KutuphaneApi.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Distributed;

namespace KutuphaneApi.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class OduncController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IDistributedCache _cache;

    public OduncController(AppDbContext context, IDistributedCache cache)
    {
        _context = context;
        _cache = cache;
    }

    [HttpGet]
    public async Task<IActionResult> Listele()
    {
        var uyeId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var rol = User.FindFirstValue(ClaimTypes.Role);

        var sorgu = _context.OduncKayitlari
            .Include(o => o.Kitap)
            .Include(o => o.Uye)
            .AsQueryable();

        if (rol != "Admin")
            sorgu = sorgu.Where(o => o.UyeId == uyeId);

        var hamKayitlar = await sorgu
            .OrderByDescending(o => o.OduncTarihi)
            .Select(o => new
            {
                o.Id,
                o.KitapId,
                KitapBaslik = o.Kitap != null ? o.Kitap.Baslik : "",
                o.UyeId,
                UyeAdSoyad = o.Uye != null ? o.Uye.AdSoyad : "",
                o.OduncTarihi,
                o.SonTeslimTarihi,
                o.IadeTarihi
            })
            .ToListAsync();

        var simdi = DateTime.UtcNow.Date;

        var kayitlar = hamKayitlar.Select(o =>
        {
            var iadeEdildi = o.IadeTarihi != null;
            var kalanGun = (o.SonTeslimTarihi.Date - simdi).Days;
            var geciktiMi = !iadeEdildi && kalanGun < 0;
            var yaklastiMi = !iadeEdildi && kalanGun >= 0 && kalanGun <= 2;

            var durum = iadeEdildi
                ? "Iade Edildi"
                : geciktiMi
                    ? "Gecikti"
                    : yaklastiMi
                        ? "Yaklasti"
                        : "Oduncte";

            return new
            {
                o.Id,
                o.KitapId,
                o.KitapBaslik,
                o.UyeId,
                o.UyeAdSoyad,
                o.OduncTarihi,
                o.SonTeslimTarihi,
                o.IadeTarihi,
                Durum = durum,
                KalanGun = kalanGun,
                GeciktiMi = geciktiMi,
                YaklastiMi = yaklastiMi
            };
        }).ToList();

        return Ok(kayitlar);
    }

    [HttpPost]
    public async Task<IActionResult> OduncAl([FromBody] OduncAlDto dto)
    {
        var uyeId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

        var kitap = await _context.Kitaplar.FindAsync(dto.KitapId);
        if (kitap == null)
            return NotFound(new { mesaj = "Kitap bulunamadi." });

        if (kitap.MevcutAdet <= 0)
            return BadRequest(new { mesaj = "Bu kitabin su an mevcut kopyasi yok." });

        var aktifOduncVarMi = await _context.OduncKayitlari
            .AnyAsync(o => o.UyeId == uyeId && o.KitapId == dto.KitapId && o.IadeTarihi == null);

        if (aktifOduncVarMi)
            return BadRequest(new { mesaj = "Bu kitap zaten uzerinizde odunc gorunuyor." });

        kitap.MevcutAdet -= 1;

        var kayit = new OduncKaydi
        {
            UyeId = uyeId,
            KitapId = dto.KitapId,
            OduncTarihi = DateTime.UtcNow,
            SonTeslimTarihi = DateTime.UtcNow.AddDays(14)
        };

        _context.OduncKayitlari.Add(kayit);
        await _context.SaveChangesAsync();

        await _cache.RemoveAsync(KitaplarController.EnCokOkunanlarCacheKey);

        return Created("", new
        {
            kayit.Id,
            kayit.KitapId,
            kayit.OduncTarihi,
            kayit.SonTeslimTarihi,
            mesaj = "Kitap basariyla odunc alindi."
        });
    }

    [HttpPatch("{id}/iade")]
    public async Task<IActionResult> IadeEt(int id)
    {
        var uyeId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var rol = User.FindFirstValue(ClaimTypes.Role);

        var kayit = await _context.OduncKayitlari
            .Include(o => o.Kitap)
            .FirstOrDefaultAsync(o => o.Id == id);

        if (kayit == null)
            return NotFound(new { mesaj = "Odunc kaydi bulunamadi." });

        if (rol != "Admin" && kayit.UyeId != uyeId)
            return Forbid();

        if (kayit.IadeTarihi != null)
            return BadRequest(new { mesaj = "Bu kitap zaten iade edilmis." });

        kayit.IadeTarihi = DateTime.UtcNow;
        if (kayit.Kitap != null)
            kayit.Kitap.MevcutAdet += 1;

        await _context.SaveChangesAsync();

        return Ok(new { kayit.Id, kayit.IadeTarihi, mesaj = "Kitap iade edildi." });
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Sil(int id)
    {
        var benimId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var adminMi = User.IsInRole("Admin");

        var kayit = await _context.OduncKayitlari
            .Include(o => o.Kitap)
            .FirstOrDefaultAsync(o => o.Id == id);

        if (kayit == null)
            return NotFound(new { mesaj = "Ödünç kaydı bulunamadı." });

        if (!adminMi && kayit.UyeId != benimId)
            return Forbid();

        if (kayit.IadeTarihi == null && kayit.Kitap != null)
        {
            kayit.Kitap.MevcutAdet += 1;
        }

        _context.OduncKayitlari.Remove(kayit);
        await _context.SaveChangesAsync();

        return Ok(new { mesaj = "Ödünç kaydı silindi." });
    }
}