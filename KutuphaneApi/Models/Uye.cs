using System.ComponentModel.DataAnnotations;

namespace KutuphaneApi.Models;

public class Uye
{
    [MaxLength(20)]
    public string AvatarRenk { get; set; } = "#8c1d4f";

    [MaxLength(16)]
    public string? AvatarIkon { get; set; }

    public string? AvatarFoto { get; set; }

    public string? HeaderFoto { get; set; }

    [MaxLength(200)]
    public string? Biyografi { get; set; }

    [MaxLength(50)]
    public string FavoriTur { get; set; } = "Roman";

    public int OkumaHedefi { get; set; } = 12;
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