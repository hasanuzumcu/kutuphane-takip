namespace KutuphaneApi.Models;

public class Arkadaslik
{
    public int Id { get; set; }

    public int GonderenUyeId { get; set; }
    public Uye GonderenUye { get; set; } = null!;

    public int AlanUyeId { get; set; }
    public Uye AlanUye { get; set; } = null!;

    // "Beklemede", "KabulEdildi", "Reddedildi"
    public string Durum { get; set; } = "Beklemede";

    public DateTime OlusturmaTarihi { get; set; } = DateTime.UtcNow;
}