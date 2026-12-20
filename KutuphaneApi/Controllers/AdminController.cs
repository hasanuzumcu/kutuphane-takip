using KutuphaneApi.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace KutuphaneApi.Controllers;

[ApiController]
[Route("api/admin")]
[Authorize(Roles = "Admin")]
public class AdminController : ControllerBase
{
    private readonly AppDbContext _context;

    public AdminController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet("istatistikler")]
    public async Task<IActionResult> IstatistikleriGetir()
    {
        var toplamKitap = await _context.Kitaplar.CountAsync();
        var toplamUye = await _context.Uyeler.CountAsync();
        var toplamInceleme = await _context.KitapIncelemeleri.CountAsync();
        var toplamRafKaydi = await _context.OkumaRaflari.CountAsync();
        var stoktaOlmayanKitap = await _context.Kitaplar.CountAsync(k => k.MevcutAdet <= 0);

        var ortalamaPuan = toplamInceleme > 0
            ? Math.Round(await _context.KitapIncelemeleri.AverageAsync(i => (double)i.Puan), 1)
            : 0;

        // Kategorileri çekip bellekte grupla
        var kategorilerHam = await _context.Kitaplar
            .Select(k => k.Kategori)
            .ToListAsync();

        var kategoriDagilimi = kategorilerHam
            .GroupBy(k => string.IsNullOrWhiteSpace(k) ? "Genel" : k.Trim())
            .Select(g => new
            {
                kategori = g.Key,
                adet = g.Count()
            })
            .OrderByDescending(x => x.adet)
            .ToList();

        // İncelemeleri çekip bellekte grupla
        var incelemelerHam = await _context.KitapIncelemeleri
            .Select(i => new
            {
                i.KitapId,
                Baslik = i.Kitap.Baslik,
                YazarAdSoyad = i.Kitap.Yazar != null ? i.Kitap.Yazar.AdSoyad : "",
                i.Puan
            })
            .ToListAsync();

        var enYuksekPuanliKitaplar = incelemelerHam
            .GroupBy(i => new { i.KitapId, i.Baslik, i.YazarAdSoyad })
            .Select(g => new
            {
                kitapId = g.Key.KitapId,
                baslik = g.Key.Baslik,
                yazarAdSoyad = g.Key.YazarAdSoyad,
                ortalamaPuan = Math.Round(g.Average(x => (double)x.Puan), 1),
                incelemeSayisi = g.Count()
            })
            .OrderByDescending(x => x.ortalamaPuan)
            .ThenByDescending(x => x.incelemeSayisi)
            .Take(5)
            .ToList();

        // Okudum rafını çekip bellekte grupla
        var okunanlarHam = await _context.OkumaRaflari
            .Where(r => r.Durum == "Okudum")
            .Select(r => new
            {
                r.KitapId,
                Baslik = r.Kitap.Baslik,
                YazarAdSoyad = r.Kitap.Yazar != null ? r.Kitap.Yazar.AdSoyad : ""
            })
            .ToListAsync();

        var enCokOkunanKitaplar = okunanlarHam
            .GroupBy(r => new { r.KitapId, r.Baslik, r.YazarAdSoyad })
            .Select(g => new
            {
                kitapId = g.Key.KitapId,
                baslik = g.Key.Baslik,
                yazarAdSoyad = g.Key.YazarAdSoyad,
                okunmaSayisi = g.Count()
            })
            .OrderByDescending(x => x.okunmaSayisi)
            .Take(5)
            .ToList();

        return Ok(new
        {
            ozet = new
            {
                toplamKitap,
                toplamUye,
                toplamInceleme,
                ortalamaPuan,
                toplamRafKaydi,
                stoktaOlmayanKitap
            },
            kategoriDagilimi,
            enYuksekPuanliKitaplar,
            enCokOkunanKitaplar
        });
    }
}