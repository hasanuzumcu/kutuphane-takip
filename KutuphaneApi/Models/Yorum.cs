using System.ComponentModel.DataAnnotations;

namespace KutuphaneApi.Models;

public class Yorum
{
    public int Id { get; set; }

    public int GonderiId { get; set; }
    public Gonderi Gonderi { get; set; } = null!;

    public int UyeId { get; set; }
    public Uye Uye { get; set; } = null!;

    [Required, MaxLength(280)]
    public string Metin { get; set; } = string.Empty;

    public DateTime OlusturmaTarihi { get; set; } = DateTime.UtcNow;
}