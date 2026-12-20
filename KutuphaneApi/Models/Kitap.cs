using System.ComponentModel.DataAnnotations;

namespace KutuphaneApi.Models;

public class Kitap
{
    public string? KapakUrl { get; set; }
    public string? Aciklama { get; set; }
    public int Id { get; set; }

    [Required, MaxLength(200)]
    public string Baslik { get; set; } = string.Empty;

    [Required, MaxLength(20)]
    public string Isbn { get; set; } = string.Empty;

    public int YayinYili { get; set; }

    [MaxLength(50)]
    public string Kategori { get; set; } = "Genel";

    public int ToplamAdet { get; set; } = 1;
    public int MevcutAdet { get; set; } = 1;

    // Foreign Key -> Yazar
    public int YazarId { get; set; }
    public Yazar? Yazar { get; set; }

    public ICollection<OduncKaydi> OduncKayitlari { get; set; } = new List<OduncKaydi>();
}
