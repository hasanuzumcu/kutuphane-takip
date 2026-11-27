using System.ComponentModel.DataAnnotations;

namespace KutuphaneApi.Models;

public class Yazar
{
    public int Id { get; set; }

    [Required, MaxLength(100)]
    public string AdSoyad { get; set; } = string.Empty;

    [MaxLength(500)]
    public string? Biyografi { get; set; }

    public ICollection<Kitap> Kitaplar { get; set; } = new List<Kitap>();
}
