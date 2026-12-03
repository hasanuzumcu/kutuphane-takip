using System.ComponentModel.DataAnnotations;

namespace KutuphaneApi.DTOs;

public class YazarOlusturDto
{
    [Required(ErrorMessage = "Yazar adi zorunludur."), MaxLength(100)]
    public string AdSoyad { get; set; } = string.Empty;

    [MaxLength(500)]
    public string? Biyografi { get; set; }
}
