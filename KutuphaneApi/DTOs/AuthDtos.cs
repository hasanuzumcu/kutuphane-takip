using System.ComponentModel.DataAnnotations;

namespace KutuphaneApi.DTOs;

public class RegisterDto
{
    [Required, MaxLength(100)]
    public string AdSoyad { get; set; } = string.Empty;

    [MaxLength(50)]
    public string? KullaniciAdi { get; set; }

    [Required, EmailAddress, MaxLength(150)]
    public string Email { get; set; } = string.Empty;

    [Required, MinLength(6)]
    public string Sifre { get; set; } = string.Empty;
}

public class LoginDto
{
    [Required, MaxLength(150)]
    public string Email { get; set; } = string.Empty;

    [Required]
    public string Sifre { get; set; } = string.Empty;
}