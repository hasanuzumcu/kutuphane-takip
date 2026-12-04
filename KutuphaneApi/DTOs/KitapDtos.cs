using System.ComponentModel.DataAnnotations;

namespace KutuphaneApi.DTOs;

public class KitapOlusturDto
{
    [Required(ErrorMessage = "Kitap basligi zorunludur."), MaxLength(200)]
    public string Baslik { get; set; } = string.Empty;

    [Required(ErrorMessage = "ISBN zorunludur."), MaxLength(20)]
    public string Isbn { get; set; } = string.Empty;

    [Range(1450, 2100, ErrorMessage = "Gecerli bir yayin yili giriniz.")]
    public int YayinYili { get; set; }

    [Required, MaxLength(50)]
    public string Kategori { get; set; } = "Genel";

    [Range(1, 1000, ErrorMessage = "Toplam adet en az 1 olmalidir.")]
    public int ToplamAdet { get; set; } = 1;

    [Required]
    public int YazarId { get; set; }
}
