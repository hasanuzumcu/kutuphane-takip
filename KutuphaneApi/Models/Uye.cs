using System.ComponentModel.DataAnnotations;

namespace KutuphaneApi.Models;

public class Uye
{
    public int Id { get; set; }

    [Required, MaxLength(100)]
    public string AdSoyad { get; set; } = string.Empty;

    [MaxLength(50)]
    public string? KullaniciAdi { get; set; }

    [Required, EmailAddress, MaxLength(150)]
    public string Email { get; set; } = string.Empty;

    [Required]
    public string SifreHash { get; set; } = string.Empty;

    // Rol bazli yetkilendirme: "Admin" veya "Uye"
    [Required, MaxLength(20)]
    public string Rol { get; set; } = "Uye";

    public DateTime KayitTarihi { get; set; } = DateTime.UtcNow;

    public ICollection<OduncKaydi> OduncKayitlari { get; set; } = new List<OduncKaydi>();
}