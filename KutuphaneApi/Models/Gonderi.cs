using System.ComponentModel.DataAnnotations;

namespace KutuphaneApi.Models;

public class Gonderi
{
    public int Id { get; set; }

    public int UyeId { get; set; }
    public Uye Uye { get; set; } = null!;

    [Required, MaxLength(280)]
    public string Metin { get; set; } = string.Empty;

    [Required, MaxLength(30)]
    public string Flair { get; set; } = "Tavsiye";

    [MaxLength(100)]
    public string? IlgiliKitap { get; set; }

    public int BegeniSayisi { get; set; } = 0;

    public DateTime OlusturmaTarihi { get; set; } = DateTime.UtcNow;

    public ICollection<Yorum> Yorumlar { get; set; } = new List<Yorum>();
}