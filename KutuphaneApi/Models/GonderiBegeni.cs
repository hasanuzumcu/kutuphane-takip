namespace KutuphaneApi.Models;

public class GonderiBegeni
{
    public int Id { get; set; }
    public int GonderiId { get; set; }
    public Gonderi Gonderi { get; set; } = null!;
    public int UyeId { get; set; }
    public Uye Uye { get; set; } = null!;
    public DateTime OlusturmaTarihi { get; set; } = DateTime.UtcNow;
}