using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using KutuphaneApi.Models;
using Microsoft.IdentityModel.Tokens;

namespace KutuphaneApi.Services;

public class JwtService
{
    private readonly IConfiguration _config;

    public JwtService(IConfiguration config)
    {
        _config = config;
    }

    public string TokenUret(Uye uye)
    {
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_config["Jwt:Key"]!));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, uye.Id.ToString()),
            new Claim(ClaimTypes.Name, uye.AdSoyad),
            new Claim(ClaimTypes.Email, uye.Email),
            new Claim(ClaimTypes.Role, uye.Rol)
        };

        var token = new JwtSecurityToken(
            issuer: _config["Jwt:Issuer"],
            audience: _config["Jwt:Audience"],
            claims: claims,
            expires: DateTime.UtcNow.AddHours(6),
            signingCredentials: creds
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}
