using System.ComponentModel.DataAnnotations;

namespace KutuphaneApi.DTOs;

public class KitapOlusturDto
{
    public string? KapakUrl { get; set; }
    
    public string? Aciklama { get; set; }

    [Required(ErrorMessage = "Kitap başlığı zorunludur."), MaxLength(200)]
    public string Baslik { get; set; } = string.Empty;

    [Required(ErrorMessage = "ISBN numarası girmeniz zorunludur."), MaxLength(20)]
    public string Isbn { get; set; } = string.Empty;

    [Range(1450, 2100, ErrorMessage = "Geçerli bir yayın yılı giriniz.")]
    public int YayinYili { get; set; }

    [Required, MaxLength(50)]
    public string Kategori { get; set; } = "Genel";

    [Range(1, 1000, ErrorMessage = "Toplam adet en az 1 olmalıdır.")]
    public int ToplamAdet { get; set; } = 1;

    [Required]
    public int YazarId { get; set; }
}
