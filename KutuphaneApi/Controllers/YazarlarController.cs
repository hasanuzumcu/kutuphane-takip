using KutuphaneApi.Data;
using KutuphaneApi.DTOs;
using KutuphaneApi.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace KutuphaneApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class YazarlarController : ControllerBase
{
    private readonly AppDbContext _context;

    public YazarlarController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<IActionResult> TumunuGetir()
    {
        var yazarlar = await _context.Yazarlar
            .OrderBy(y => y.AdSoyad)
            .Select(y => new
            {
                y.Id,
                y.AdSoyad,
                y.Biyografi,
                KitapSayisi = y.Kitaplar.Count
            })
            .ToListAsync();

        return Ok(yazarlar);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> DetayGetir(int id)
    {
        var yazar = await _context.Yazarlar
            .Include(y => y.Kitaplar)
            .FirstOrDefaultAsync(y => y.Id == id);

        if (yazar == null)
            return NotFound(new { mesaj = "Yazar bulunamadi." });

        return Ok(new
        {
            yazar.Id,
            yazar.AdSoyad,
            yazar.Biyografi,
            Kitaplar = yazar.Kitaplar.Select(k => new { k.Id, k.Baslik, k.YayinYili, k.Kategori })
        });
    }

    [Authorize(Roles = "Admin")]
    [HttpPost]
    public async Task<IActionResult> Olustur([FromBody] YazarOlusturDto dto)
    {
        var yazar = new Yazar
        {
            AdSoyad = dto.AdSoyad.Trim(),
            Biyografi = dto.Biyografi?.Trim()
        };

        _context.Yazarlar.Add(yazar);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(DetayGetir), new { id = yazar.Id }, yazar);
    }

    [Authorize(Roles = "Admin")]
    [HttpPut("{id}")]
    public async Task<IActionResult> Guncelle(int id, [FromBody] YazarOlusturDto dto)
    {
        var yazar = await _context.Yazarlar.FindAsync(id);
        if (yazar == null)
            return NotFound(new { mesaj = "Yazar bulunamadi." });

        yazar.AdSoyad = dto.AdSoyad.Trim();
        yazar.Biyografi = dto.Biyografi?.Trim();

        await _context.SaveChangesAsync();
        return Ok(yazar);
    }

    [Authorize(Roles = "Admin")]
    [HttpDelete("{id}")]
    public async Task<IActionResult> Sil(int id)
    {
        var yazar = await _context.Yazarlar
            .Include(y => y.Kitaplar)
            .FirstOrDefaultAsync(y => y.Id == id);

        if (yazar == null)
            return NotFound(new { mesaj = "Yazar bulunamadi." });

        if (yazar.Kitaplar.Any())
            return BadRequest(new { mesaj = "Bu yazara ait kitaplar oldugu icin silinemez." });

        _context.Yazarlar.Remove(yazar);
        await _context.SaveChangesAsync();
        return NoContent();
    }
}
