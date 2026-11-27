namespace KutuphaneApi.Models;

public class OduncKaydi
{
    public int Id { get; set; }

    // Foreign Key -> Uye
    public int UyeId { get; set; }
    public Uye? Uye { get; set; }

    // Foreign Key -> Kitap
    public int KitapId { get; set; }
    public Kitap? Kitap { get; set; }

    public DateTime OduncTarihi { get; set; } = DateTime.UtcNow;
    public DateTime SonTeslimTarihi { get; set; } = DateTime.UtcNow.AddDays(14);
    public DateTime? IadeTarihi { get; set; }
}
