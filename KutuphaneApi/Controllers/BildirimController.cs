using System.Security.Claims;
using KutuphaneApi.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace KutuphaneApi.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class BildirimController : ControllerBase
{
    private readonly AppDbContext _context;

    public BildirimController(AppDbContext context)
    {
        _context = context;
    }

    private int MevcutUyeId() => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpGet]
    public async Task<IActionResult> Listele()
    {
        var benimId = MevcutUyeId();
        var liste = await _context.Bildirimler
            .Where(b => b.UyeId == benimId)
            .OrderByDescending(b => b.OlusturmaTarihi)
            .Take(25)
            .Select(b => new
            {
                b.Id,
                b.Mesaj,
                b.Tur,
                b.Link,
                b.OkunduMu,
                b.OlusturmaTarihi
            })
            .ToListAsync();

        var okunmamisSayisi = liste.Count(b => !b.OkunduMu);
        return Ok(new { okunmamisSayisi, bildirimler = liste });
    }

    [HttpPatch("tumunu-oku")]
    public async Task<IActionResult> TumunuOku()
    {
        var benimId = MevcutUyeId();
        var okunmamislar = await _context.Bildirimler
            .Where(b => b.UyeId == benimId && !b.OkunduMu)
            .ToListAsync();

        foreach (var b in okunmamislar)
            b.OkunduMu = true;

        await _context.SaveChangesAsync();
        return Ok(new { mesaj = "Tüm bildirimler okundu." });
    }
}