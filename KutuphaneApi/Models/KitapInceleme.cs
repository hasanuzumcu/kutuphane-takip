namespace KutuphaneApi.Models;

public class KitapInceleme
{
    public int Id { get; set; }
    public int UyeId { get; set; }
    public Uye Uye { get; set; } = null!;

    public int KitapId { get; set; }
    public Kitap Kitap { get; set; } = null!;

    // 1 ile 5 arası yıldız puanı
    public int Puan { get; set; }
    public string? Yorum { get; set; }
    public DateTime OlusturmaTarihi { get; set; } = DateTime.UtcNow;
    public DateTime GuncellemeTarihi { get; set; } = DateTime.UtcNow;
}