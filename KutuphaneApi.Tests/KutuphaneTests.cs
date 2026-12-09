using System.Security.Claims;
using KutuphaneApi.Controllers;
using KutuphaneApi.Data;
using KutuphaneApi.DTOs;
using KutuphaneApi.Models;
using KutuphaneApi.Services;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Distributed;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Options;

namespace KutuphaneApi.Tests;

public class KutuphaneTests
{
    private static AppDbContext CreateDbContext()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
            .Options;
        return new AppDbContext(options);
    }

    private static IDistributedCache CreateCache()
    {
        return new MemoryDistributedCache(Options.Create(new MemoryDistributedCacheOptions()));
    }

    private static JwtService CreateJwtService()
    {
        var config = new ConfigurationBuilder()
            .AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["Jwt:Key"] = "TestIcinYeterinceUzunGizliAnahtar2026!",
                ["Jwt:Issuer"] = "KutuphaneApi",
                ["Jwt:Audience"] = "KutuphaneClient"
            })
            .Build();
        return new JwtService(config);
    }

    [Fact]
    public async Task Register_IlkKullaniciAdminOlmali_VeSifreHashlenmeli()
    {
        using var context = CreateDbContext();
        var controller = new AuthController(context, CreateJwtService());

        var result = await controller.Register(new RegisterDto
        {
            AdSoyad = "Admin Kullanici",
            Email = "admin@test.com",
            Sifre = "123456"
        });

        Assert.IsType<CreatedResult>(result);
        var uye = await context.Uyeler.FirstAsync();
        Assert.Equal("Admin", uye.Rol);
        Assert.NotEqual("123456", uye.SifreHash);
        Assert.True(BCrypt.Net.BCrypt.Verify("123456", uye.SifreHash));
    }

    [Fact]
    public async Task Login_HataliSifreIleUnauthorizedDonmeli()
    {
        using var context = CreateDbContext();
        context.Uyeler.Add(new Uye
        {
            AdSoyad = "Test Uye",
            Email = "uye@test.com",
            SifreHash = BCrypt.Net.BCrypt.HashPassword("dogruSifre"),
            Rol = "Uye"
        });
        await context.SaveChangesAsync();

        var controller = new AuthController(context, CreateJwtService());
        var result = await controller.Login(new LoginDto
        {
            Email = "uye@test.com",
            Sifre = "yanlisSifre"
        });

        Assert.IsType<UnauthorizedObjectResult>(result);
    }

    [Fact]
    public async Task Kitaplar_AramaVeSayfalamaDogruCalismali()
    {
        using var context = CreateDbContext();
        var yazar = new Yazar { AdSoyad = "Sabahattin Ali" };
        context.Yazarlar.Add(yazar);
        await context.SaveChangesAsync();

        context.Kitaplar.AddRange(
            new Kitap { Baslik = "Kurk Mantolu Madonna", Isbn = "111", YayinYili = 1943, Kategori = "Roman", ToplamAdet = 3, MevcutAdet = 3, YazarId = yazar.Id },
            new Kitap { Baslik = "Kuyucakli Yusuf", Isbn = "222", YayinYili = 1937, Kategori = "Roman", ToplamAdet = 2, MevcutAdet = 2, YazarId = yazar.Id }
        );
        await context.SaveChangesAsync();

        var controller = new KitaplarController(context, CreateCache());
        var result = await controller.TumunuGetir(arama: "Madonna", kategori: null, yazarId: null, sadeceMevcut: null, sayfa: 1, sayfaBoyutu: 10);

        var okResult = Assert.IsType<OkObjectResult>(result);
        var json = System.Text.Json.JsonSerializer.Serialize(okResult.Value);
        Assert.Contains("Kurk Mantolu Madonna", json);
        Assert.DoesNotContain("Kuyucakli Yusuf", json);
    }

    [Fact]
    public async Task OduncAl_MevcutAdetDusmeli_VeKayitOlusmali()
    {
        using var context = CreateDbContext();
        var yazar = new Yazar { AdSoyad = "Orhan Pamuk" };
        context.Yazarlar.Add(yazar);
        await context.SaveChangesAsync();

        var kitap = new Kitap { Baslik = "Masumiyet Muzesi", Isbn = "333", YayinYili = 2008, Kategori = "Roman", ToplamAdet = 2, MevcutAdet = 2, YazarId = yazar.Id };
        context.Kitaplar.Add(kitap);
        await context.SaveChangesAsync();

        var controller = new OduncController(context, CreateCache());
        controller.ControllerContext = new ControllerContext
        {
            HttpContext = new DefaultHttpContext
            {
                User = new ClaimsPrincipal(new ClaimsIdentity(new[]
                {
                    new Claim(ClaimTypes.NameIdentifier, "1"),
                    new Claim(ClaimTypes.Role, "Uye")
                }))
            }
        };

        var result = await controller.OduncAl(new OduncAlDto { KitapId = kitap.Id });

        Assert.IsType<CreatedResult>(result);
        var guncelKitap = await context.Kitaplar.FindAsync(kitap.Id);
        Assert.Equal(1, guncelKitap!.MevcutAdet);
    }

    [Fact]
    public async Task OduncAl_StokSifirIseBadRequestDonmeli()
    {
        using var context = CreateDbContext();
        var yazar = new Yazar { AdSoyad = "Yasar Kemal" };
        context.Yazarlar.Add(yazar);
        await context.SaveChangesAsync();

        var kitap = new Kitap { Baslik = "Ince Memed", Isbn = "444", YayinYili = 1955, Kategori = "Roman", ToplamAdet = 1, MevcutAdet = 0, YazarId = yazar.Id };
        context.Kitaplar.Add(kitap);
        await context.SaveChangesAsync();

        var controller = new OduncController(context, CreateCache());
        controller.ControllerContext = new ControllerContext
        {
            HttpContext = new DefaultHttpContext
            {
                User = new ClaimsPrincipal(new ClaimsIdentity(new[]
                {
                    new Claim(ClaimTypes.NameIdentifier, "1"),
                    new Claim(ClaimTypes.Role, "Uye")
                }))
            }
        };

        var result = await controller.OduncAl(new OduncAlDto { KitapId = kitap.Id });

        Assert.IsType<BadRequestObjectResult>(result);
    }

    [Fact]
    public async Task EnCokOkunanlar_IkinciCagridaOnbellektenDonmeli()
    {
        using var context = CreateDbContext();
        var cache = CreateCache();
        var controller = new KitaplarController(context, cache);

        var ilkCagri = Assert.IsType<OkObjectResult>(await controller.EnCokOkunanlar());
        var ilkJson = System.Text.Json.JsonSerializer.Serialize(ilkCagri.Value);
        Assert.Contains("Veritabani", ilkJson);

        var ikinciCagri = Assert.IsType<OkObjectResult>(await controller.EnCokOkunanlar());
        var ikinciJson = System.Text.Json.JsonSerializer.Serialize(ikinciCagri.Value);
        Assert.Contains("Redis", ikinciJson);
    }
}
