using System.ComponentModel.DataAnnotations;

namespace KutuphaneApi.Models;

public class Bildirim
{
    public int Id { get; set; }

    public int UyeId { get; set; }
    public Uye Uye { get; set; } = null!;

    [Required, MaxLength(250)]
    public string Mesaj { get; set; } = string.Empty;

    // "ArkadasIstegi", "ArkadasKabul", "Yorum"
    [Required, MaxLength(30)]
    public string Tur { get; set; } = "Genel";

    [MaxLength(150)]
    public string? Link { get; set; }

    public bool OkunduMu { get; set; } = false;

    public DateTime OlusturmaTarihi { get; set; } = DateTime.UtcNow;
}