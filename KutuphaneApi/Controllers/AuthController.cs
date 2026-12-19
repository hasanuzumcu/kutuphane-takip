using System.Security.Claims;
using System.Text.RegularExpressions;
using KutuphaneApi.Data;
using KutuphaneApi.DTOs;
using KutuphaneApi.Models;
using KutuphaneApi.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace KutuphaneApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly JwtService _jwtService;

    public AuthController(AppDbContext context, JwtService jwtService)
    {
        _context = context;
        _jwtService = jwtService;
    }

    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] RegisterDto dto)
    {
        var email = dto.Email.Trim().ToLower();
        if (await _context.Uyeler.AnyAsync(u => u.Email == email))
            return BadRequest(new { mesaj = "Bu e-posta adresi zaten kayıtlı." });

        string kullaniciAdi;
        if (!string.IsNullOrWhiteSpace(dto.KullaniciAdi))
        {
            kullaniciAdi = dto.KullaniciAdi.Trim().TrimStart('@').ToLower();
            if (!Regex.IsMatch(kullaniciAdi, "^[a-z0-9._]{3,30}$"))
                return BadRequest(new { mesaj = "Kullanıcı adı 3-30 karakter olmalı; yalnızca küçük harf, rakam, nokta ve alt çizgi içerebilir." });

            if (await _context.Uyeler.AnyAsync(u => u.KullaniciAdi == kullaniciAdi))
                return BadRequest(new { mesaj = "Bu kullanıcı adı zaten alınmış." });
        }
        else
        {
            kullaniciAdi = $"uye_{Guid.NewGuid().ToString("N")[..8]}";
        }

        // Sistemdeki ilk kullanici Admin, sonrakiler Uye olarak atanir
        var rol = await _context.Uyeler.AnyAsync() ? "Uye" : "Admin";

        var uye = new Uye
        {
            AdSoyad = dto.AdSoyad.Trim(),
            KullaniciAdi = kullaniciAdi,
            Email = email,
            SifreHash = BCrypt.Net.BCrypt.HashPassword(dto.Sifre),
            Rol = rol
        };

        _context.Uyeler.Add(uye);
        await _context.SaveChangesAsync();

        var token = _jwtService.TokenUret(uye);
        return Created("", new
        {
            token,
            uye = new { uye.Id, uye.AdSoyad, uye.KullaniciAdi, uye.Email, uye.Rol }
        });
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginDto dto)
    {
        var giris = dto.Email.Trim().ToLower().TrimStart('@');
        var uye = await _context.Uyeler.FirstOrDefaultAsync(
            u => u.Email == giris || u.KullaniciAdi == giris);

        if (uye == null || !BCrypt.Net.BCrypt.Verify(dto.Sifre, uye.SifreHash))
            return Unauthorized(new { mesaj = "E-posta/kullanıcı adı veya şifre hatalı." });

        var token = _jwtService.TokenUret(uye);
        return Ok(new
        {
            token,
            uye = new { uye.Id, uye.AdSoyad, uye.KullaniciAdi, uye.Email, uye.Rol }
        });
    }

    [Authorize]
    [HttpGet("me")]
    public async Task<IActionResult> Me()
    {
        var idStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (!int.TryParse(idStr, out var uyeId)) return Unauthorized();

        var uye = await _context.Uyeler.FindAsync(uyeId);
        if (uye == null) return NotFound();

        return Ok(new
        {
            uye.Id,
            uye.AdSoyad,
            uye.KullaniciAdi,
            uye.Email,
            uye.Rol
        });
    }

    [Authorize]
    [HttpPut("kullanici-adi")]
    public async Task<IActionResult> KullaniciAdiGuncelle([FromBody] KullaniciAdiGuncelleDto dto)
    {
        var idStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (!int.TryParse(idStr, out var uyeId)) return Unauthorized();

        var yeniAd = (dto.KullaniciAdi ?? "").Trim().TrimStart('@').ToLower();
        if (!Regex.IsMatch(yeniAd, "^[a-z0-9._]{3,30}$"))
            return BadRequest(new { mesaj = "Kullanıcı adı 3-30 karakter olmalı; yalnızca küçük harf, rakam, nokta ve alt çizgi içerebilir." });

        if (await _context.Uyeler.AnyAsync(u => u.KullaniciAdi == yeniAd && u.Id != uyeId))
            return BadRequest(new { mesaj = "Bu kullanıcı adı zaten alınmış." });

        var uye = await _context.Uyeler.FindAsync(uyeId);
        if (uye == null) return NotFound();

        uye.KullaniciAdi = yeniAd;
        await _context.SaveChangesAsync();

        return Ok(new
        {
            mesaj = "Kullanıcı adınız güncellendi.",
            uye = new { uye.Id, uye.AdSoyad, uye.KullaniciAdi, uye.Email, uye.Rol }
        });
    }
}

public class KullaniciAdiGuncelleDto
{
    public string KullaniciAdi { get; set; } = string.Empty;
}