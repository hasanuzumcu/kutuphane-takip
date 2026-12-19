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
public class ArkadasController : ControllerBase
{
    private readonly AppDbContext _context;

    public ArkadasController(AppDbContext context)
    {
        _context = context;
    }

    private int MevcutUyeId() => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpGet("ara")]
    public async Task<IActionResult> UyeAra([FromQuery] string q = "")
    {
        var benimId = MevcutUyeId();
        var aranan = q.Trim().TrimStart('@').ToLower();
        if (string.IsNullOrWhiteSpace(aranan))
            return Ok(Array.Empty<object>());

        var uyeler = await _context.Uyeler
            .Where(u => u.Id != benimId &&
                ((u.KullaniciAdi != null && u.KullaniciAdi.ToLower().Contains(aranan)) ||
                 u.AdSoyad.ToLower().Contains(aranan)))
            .Take(15)
            .Select(u => new { u.Id, u.AdSoyad, u.KullaniciAdi, u.Rol })
            .ToListAsync();

        var iliskiler = await _context.Arkadasliklar
            .Where(a => a.GonderenUyeId == benimId || a.AlanUyeId == benimId)
            .ToListAsync();

        var sonuc = uyeler.Select(u =>
        {
            var iliski = iliskiler.FirstOrDefault(a =>
                (a.GonderenUyeId == benimId && a.AlanUyeId == u.Id) ||
                (a.GonderenUyeId == u.Id && a.AlanUyeId == benimId));

            string durum = "Yok";
            if (iliski != null)
            {
                if (iliski.Durum == "KabulEdildi") durum = "Arkadas";
                else if (iliski.Durum == "Beklemede")
                    durum = iliski.GonderenUyeId == benimId ? "IstekGonderildi" : "IstekGeldi";
            }

            return new
            {
                u.Id,
                u.AdSoyad,
                u.KullaniciAdi,
                u.Rol,
                IliskiDurumu = durum,
                ArkadaslikId = iliski?.Id
            };
        });

        return Ok(sonuc);
    }

    [HttpGet]
    public async Task<IActionResult> Listele()
    {
        var benimId = MevcutUyeId();

        var kayitlar = await _context.Arkadasliklar
            .Include(a => a.GonderenUye)
            .Include(a => a.AlanUye)
            .Where(a => (a.GonderenUyeId == benimId || a.AlanUyeId == benimId) && a.Durum != "Reddedildi")
            .OrderByDescending(a => a.OlusturmaTarihi)
            .ToListAsync();

        var arkadaslar = kayitlar
            .Where(a => a.Durum == "KabulEdildi")
            .Select(a =>
            {
                var diger = a.GonderenUyeId == benimId ? a.AlanUye : a.GonderenUye;
                return new
                {
                    ArkadaslikId = a.Id,
                    UyeId = diger.Id,
                    diger.AdSoyad,
                    diger.KullaniciAdi,
                    diger.Rol,
                    a.OlusturmaTarihi
                };
            });

        var gelenIstekler = kayitlar
            .Where(a => a.Durum == "Beklemede" && a.AlanUyeId == benimId)
            .Select(a => new
            {
                ArkadaslikId = a.Id,
                UyeId = a.GonderenUye.Id,
                a.GonderenUye.AdSoyad,
                a.GonderenUye.KullaniciAdi,
                a.OlusturmaTarihi
            });

        var gonderilenIstekler = kayitlar
            .Where(a => a.Durum == "Beklemede" && a.GonderenUyeId == benimId)
            .Select(a => new
            {
                ArkadaslikId = a.Id,
                UyeId = a.AlanUye.Id,
                a.AlanUye.AdSoyad,
                a.AlanUye.KullaniciAdi,
                a.OlusturmaTarihi
            });

        return Ok(new { arkadaslar, gelenIstekler, gonderilenIstekler });
    }

    [HttpPost("istek/{hedefUyeId:int}")]
    public async Task<IActionResult> IstekGonder(int hedefUyeId)
    {
        var benimId = MevcutUyeId();
        if (benimId == hedefUyeId)
            return BadRequest(new { mesaj = "Kendinize arkadaşlık isteği gönderemezsiniz." });

        if (!await _context.Uyeler.AnyAsync(u => u.Id == hedefUyeId))
            return NotFound(new { mesaj = "Kullanıcı bulunamadı." });

        var gonderen = await _context.Uyeler.FindAsync(benimId);
        var mevcut = await _context.Arkadasliklar.FirstOrDefaultAsync(a =>
            (a.GonderenUyeId == benimId && a.AlanUyeId == hedefUyeId) ||
            (a.GonderenUyeId == hedefUyeId && a.AlanUyeId == benimId));

        if (mevcut != null)
        {
            if (mevcut.Durum == "KabulEdildi")
                return BadRequest(new { mesaj = "Bu kullanıcı zaten arkadaşınız." });
            if (mevcut.Durum == "Beklemede")
                return BadRequest(new { mesaj = "Zaten bekleyen bir arkadaşlık isteği var." });

            mevcut.GonderenUyeId = benimId;
            mevcut.AlanUyeId = hedefUyeId;
            mevcut.Durum = "Beklemede";
            mevcut.OlusturmaTarihi = DateTime.UtcNow;
        }
        else
        {
            _context.Arkadasliklar.Add(new Arkadaslik
            {
                GonderenUyeId = benimId,
                AlanUyeId = hedefUyeId,
                Durum = "Beklemede"
            });
        }

        _context.Bildirimler.Add(new Bildirim
        {
            UyeId = hedefUyeId,
            Mesaj = $"{gonderen?.AdSoyad ?? "Bir üye"} sana arkadaşlık isteği gönderdi.",
            Tur = "ArkadasIstegi",
            Link = "/arkadaslar"
        });

        await _context.SaveChangesAsync();
        return Created("", new { mesaj = "Arkadaşlık isteği gönderildi." });
    }

    [HttpPatch("istek/{id:int}/kabul")]
    public async Task<IActionResult> IstekKabulEt(int id)
    {
        var benimId = MevcutUyeId();
        var kayit = await _context.Arkadasliklar.FindAsync(id);
        if (kayit == null || kayit.AlanUyeId != benimId || kayit.Durum != "Beklemede")
            return NotFound(new { mesaj = "Bekleyen istek bulunamadı." });

        kayit.Durum = "KabulEdildi";

        var kabulEden = await _context.Uyeler.FindAsync(benimId);
        _context.Bildirimler.Add(new Bildirim
        {
            UyeId = kayit.GonderenUyeId,
            Mesaj = $"{kabulEden?.AdSoyad ?? "Bir üye"} arkadaşlık isteğini kabul etti.",
            Tur = "ArkadasKabul",
            Link = $"/uye/{benimId}"
        });

        await _context.SaveChangesAsync();
        return Ok(new { mesaj = "Arkadaşlık isteği kabul edildi." });
    }

    [HttpPatch("istek/{id:int}/reddet")]
    public async Task<IActionResult> IstekReddet(int id)
    {
        var benimId = MevcutUyeId();
        var kayit = await _context.Arkadasliklar.FindAsync(id);
        if (kayit == null || kayit.AlanUyeId != benimId || kayit.Durum != "Beklemede")
            return NotFound(new { mesaj = "Bekleyen istek bulunamadı." });

        kayit.Durum = "Reddedildi";
        await _context.SaveChangesAsync();
        return Ok(new { mesaj = "Arkadaşlık isteği reddedildi." });
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Sil(int id)
    {
        var benimId = MevcutUyeId();
        var kayit = await _context.Arkadasliklar.FindAsync(id);
        if (kayit == null || (kayit.GonderenUyeId != benimId && kayit.AlanUyeId != benimId))
            return NotFound(new { mesaj = "Kayıt bulunamadı." });

        _context.Arkadasliklar.Remove(kayit);
        await _context.SaveChangesAsync();
        return Ok(new { mesaj = "İşlem tamamlandı." });
    }
}