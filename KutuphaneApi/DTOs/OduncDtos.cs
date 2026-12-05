using System.ComponentModel.DataAnnotations;

namespace KutuphaneApi.DTOs;

public class OduncAlDto
{
    [Required]
    public int KitapId { get; set; }
}
