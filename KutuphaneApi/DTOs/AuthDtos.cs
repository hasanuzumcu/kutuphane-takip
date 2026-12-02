using System.ComponentModel.DataAnnotations;

namespace KutuphaneApi.DTOs;

public class RegisterDto
{
    [Required(ErrorMessage = "Ad soyad zorunludur."), MaxLength(100)]
    public string AdSoyad { get; set; } = string.Empty;

    [Required(ErrorMessage = "E-posta zorunludur."), EmailAddress(ErrorMessage = "Gecerli bir e-posta giriniz.")]
    public string Email { get; set; } = string.Empty;

    [Required(ErrorMessage = "Sifre zorunludur."), MinLength(6, ErrorMessage = "Sifre en az 6 karakter olmalidir.")]
    public string Sifre { get; set; } = string.Empty;
}

public class LoginDto
{
    [Required, EmailAddress]
    public string Email { get; set; } = string.Empty;

    [Required]
    public string Sifre { get; set; } = string.Empty;
}
