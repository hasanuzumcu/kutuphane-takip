using System.Security.Claims;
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
        if (await _context.Uyeler.AnyAsync(u => u.Email == dto.Email.ToLower()))
            return BadRequest(new { mesaj = "Bu e-posta adresi zaten kayitli." });

        // Sistemdeki ilk kullanici Admin, sonrakiler Uye olarak atanir
        var rol = await _context.Uyeler.AnyAsync() ? "Uye" : "Admin";

        var uye = new Uye
        {
            AdSoyad = dto.AdSoyad.Trim(),
            Email = dto.Email.Trim().ToLower(),
            SifreHash = BCrypt.Net.BCrypt.HashPassword(dto.Sifre),
            Rol = rol
        };

        _context.Uyeler.Add(uye);
        await _context.SaveChangesAsync();

        var token = _jwtService.TokenUret(uye);
        return Created("", new
        {
            token,
            uye = new { uye.Id, uye.AdSoyad, uye.Email, uye.Rol }
        });
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginDto dto)
    {
        var uye = await _context.Uyeler.FirstOrDefaultAsync(u => u.Email == dto.Email.ToLower());
        if (uye == null || !BCrypt.Net.BCrypt.Verify(dto.Sifre, uye.SifreHash))
            return Unauthorized(new { mesaj = "E-posta veya sifre hatali." });

        var token = _jwtService.TokenUret(uye);
        return Ok(new
        {
            token,
            uye = new { uye.Id, uye.AdSoyad, uye.Email, uye.Rol }
        });
    }

    [Authorize]
    [HttpGet("me")]
    public IActionResult Me()
    {
        return Ok(new
        {
            Id = User.FindFirstValue(ClaimTypes.NameIdentifier),
            AdSoyad = User.FindFirstValue(ClaimTypes.Name),
            Email = User.FindFirstValue(ClaimTypes.Email),
            Rol = User.FindFirstValue(ClaimTypes.Role)
        });
    }
}
