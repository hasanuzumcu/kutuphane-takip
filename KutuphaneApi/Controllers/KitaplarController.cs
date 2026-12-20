using System.Text.Json;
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
public class KitaplarController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IDistributedCache _cache;
    public const string EnCokOkunanlarCacheKey = "en_cok_okunan_kitaplar";

    public KitaplarController(AppDbContext context, IDistributedCache cache)
    {
        _context = context;
        _cache = cache;
    }

    // Ek Ozellik: Redis Cache-Aside ile en cok okunan kitaplar
    [HttpGet("en-cok-okunanlar")]
    public async Task<IActionResult> EnCokOkunanlar()
    {
        var cachedData = await _cache.GetStringAsync(EnCokOkunanlarCacheKey);
        if (!string.IsNullOrEmpty(cachedData))
        {
            var onbellekten = JsonSerializer.Deserialize<object>(cachedData);
            return Ok(new { kaynak = "Redis", veriler = onbellekten });
        }

        var enCokOkunanlar = await _context.Kitaplar
            .Include(k => k.Yazar)
            .Select(k => new
            {
                k.Id,
                k.Baslik,
                k.Kategori,
                k.KapakUrl,
                YazarAdi = k.Yazar != null ? k.Yazar.AdSoyad : "",
                OduncSayisi = k.OduncKayitlari.Count
            })
            .OrderByDescending(k => k.OduncSayisi)
            .Take(5)
            .ToListAsync();

        var json = JsonSerializer.Serialize(enCokOkunanlar);
        await _cache.SetStringAsync(EnCokOkunanlarCacheKey, json, new DistributedCacheEntryOptions
        {
            AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(5)
        });

        return Ok(new { kaynak = "Veritabani", veriler = enCokOkunanlar });
    }

    // Arama, filtreleme ve sayfalama destekli ana liste
    [HttpGet]
    public async Task<IActionResult> TumunuGetir(
        [FromQuery] string? arama,
        [FromQuery] string? kategori,
        [FromQuery] int? yazarId,
        [FromQuery] bool? sadeceMevcut,
        [FromQuery] int sayfa = 1,
        [FromQuery] int sayfaBoyutu = 10)
    {
        if (sayfa < 1) sayfa = 1;
        if (sayfaBoyutu < 1 || sayfaBoyutu > 50) sayfaBoyutu = 10;

        var sorgu = _context.Kitaplar
            .Include(k => k.Yazar)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(arama))
        {
            var terim = arama.Trim().ToLower();
            sorgu = sorgu.Where(k =>
                k.Baslik.ToLower().Contains(terim) ||
                k.Isbn.ToLower().Contains(terim) ||
                (k.Yazar != null && k.Yazar.AdSoyad.ToLower().Contains(terim)));
        }

        if (!string.IsNullOrWhiteSpace(kategori))
            sorgu = sorgu.Where(k => k.Kategori.ToLower() == kategori.Trim().ToLower());

        if (yazarId.HasValue)
            sorgu = sorgu.Where(k => k.YazarId == yazarId.Value);

        if (sadeceMevcut == true)
            sorgu = sorgu.Where(k => k.MevcutAdet > 0);

        var toplamKayit = await sorgu.CountAsync();
        var toplamSayfa = (int)Math.Ceiling(toplamKayit / (double)sayfaBoyutu);

        var veriler = await sorgu
            .OrderByDescending(k => k.Id)
            .Skip((sayfa - 1) * sayfaBoyutu)
            .Take(sayfaBoyutu)
            .Select(k => new
            {
                k.Id,
                k.Baslik,
                k.Isbn,
                k.YayinYili,
                k.Kategori,
                k.ToplamAdet,
                k.MevcutAdet,
                k.YazarId,
                k.Aciklama,
                k.KapakUrl,
                YazarAdi = k.Yazar != null ? k.Yazar.AdSoyad : ""
            })
            .ToListAsync();

        return Ok(new
        {
            sayfa,
            sayfaBoyutu,
            toplamKayit,
            toplamSayfa,
            veriler
        });
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> DetayGetir(int id)
    {
        var kitap = await _context.Kitaplar
            .Include(k => k.Yazar)
            .FirstOrDefaultAsync(k => k.Id == id);

        if (kitap == null)
            return NotFound(new { mesaj = "Kitap bulunamadı." });

        return Ok(new
        {
            kitap.Id,
            kitap.Baslik,
            kitap.Isbn,
            kitap.YayinYili,
            kitap.Kategori,
            kitap.ToplamAdet,
            kitap.MevcutAdet,
            kitap.YazarId,
            kitap.Aciklama,
            kitap.KapakUrl,
            YazarAdi = kitap.Yazar?.AdSoyad
        });
    }

    [Authorize(Roles = "Admin")]
    [HttpPost]
    public async Task<IActionResult> Olustur([FromBody] KitapOlusturDto dto)
    {
        if (!await _context.Yazarlar.AnyAsync(y => y.Id == dto.YazarId))
            return BadRequest(new { mesaj = "Belirtilen yazar bulunamadı." });

        if (await _context.Kitaplar.AnyAsync(k => k.Isbn == dto.Isbn.Trim()))
            return BadRequest(new { mesaj = "Bu ISBN numarasına sahip kitap zaten kayıtlı." });

        var kitap = new Kitap
        {
            Baslik = dto.Baslik.Trim(),
            Isbn = dto.Isbn.Trim(),
            YayinYili = dto.YayinYili,
            Kategori = dto.Kategori.Trim(),
            ToplamAdet = dto.ToplamAdet,
            MevcutAdet = dto.ToplamAdet,
            YazarId = dto.YazarId,
            Aciklama = string.IsNullOrWhiteSpace(dto.Aciklama) ? null : dto.Aciklama.Trim(),
            KapakUrl = string.IsNullOrWhiteSpace(dto.KapakUrl) ? null : dto.KapakUrl.Trim()
        };

        _context.Kitaplar.Add(kitap);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(DetayGetir), new { id = kitap.Id }, kitap);
    }

    [Authorize(Roles = "Admin")]
    [HttpPut("{id}")]
    public async Task<IActionResult> Guncelle(int id, [FromBody] KitapOlusturDto dto)
    {
        var kitap = await _context.Kitaplar.FindAsync(id);
        if (kitap == null)
            return NotFound(new { mesaj = "Kitap bulunamadı." });

        if (!await _context.Yazarlar.AnyAsync(y => y.Id == dto.YazarId))
            return BadRequest(new { mesaj = "Belirtilen yazar bulunamadı." });

        var fark = dto.ToplamAdet - kitap.ToplamAdet;
        var yeniMevcut = kitap.MevcutAdet + fark;
        if (yeniMevcut < 0)
            return BadRequest(new { mesaj = "Toplam adet, şu an ödünçte olan kitap sayısından az olamaz." });

        kitap.Baslik = dto.Baslik.Trim();
        kitap.Isbn = dto.Isbn.Trim();
        kitap.YayinYili = dto.YayinYili;
        kitap.Kategori = dto.Kategori.Trim();
        kitap.ToplamAdet = dto.ToplamAdet;
        kitap.MevcutAdet = yeniMevcut;
        kitap.YazarId = dto.YazarId;
        kitap.Aciklama = string.IsNullOrWhiteSpace(dto.Aciklama) ? null : dto.Aciklama.Trim();
        kitap.KapakUrl = string.IsNullOrWhiteSpace(dto.KapakUrl) ? null : dto.KapakUrl.Trim();

        await _context.SaveChangesAsync();
        return Ok(kitap);
    }

    [Authorize(Roles = "Admin")]
    [HttpDelete("{id}")]
    public async Task<IActionResult> Sil(int id)
    {
        var kitap = await _context.Kitaplar
            .Include(k => k.OduncKayitlari)
            .FirstOrDefaultAsync(k => k.Id == id);

        if (kitap == null)
            return NotFound(new { mesaj = "Kitap bulunamadı." });

        if (kitap.OduncKayitlari.Any(o => o.IadeTarihi == null))
            return BadRequest(new { mesaj = "Ödünçte olan bir kitap silinemez." });

        _context.Kitaplar.Remove(kitap);
        await _context.SaveChangesAsync();
        await _cache.RemoveAsync(EnCokOkunanlarCacheKey);
        return NoContent();
    }
}