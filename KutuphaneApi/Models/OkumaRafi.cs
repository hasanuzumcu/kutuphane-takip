namespace KutuphaneApi.Models;

public class OkumaRafi
{
    public int Id { get; set; }
    public int UyeId { get; set; }
    public Uye Uye { get; set; } = null!;

    public int KitapId { get; set; }
    public Kitap Kitap { get; set; } = null!;

    // "Okuyacaklarım" | "Okuyorum" | "Okudum"
    public string Durum { get; set; } = "Okuyacaklarım";
    public DateTime GuncellemeTarihi { get; set; } = DateTime.UtcNow;
}