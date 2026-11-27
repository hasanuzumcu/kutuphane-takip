using KutuphaneApi.Models;
using Microsoft.EntityFrameworkCore;

namespace KutuphaneApi.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<Uye> Uyeler => Set<Uye>();
    public DbSet<Yazar> Yazarlar => Set<Yazar>();
    public DbSet<Kitap> Kitaplar => Set<Kitap>();
    public DbSet<OduncKaydi> OduncKayitlari => Set<OduncKaydi>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<Uye>()
            .HasIndex(u => u.Email)
            .IsUnique();

        modelBuilder.Entity<Kitap>()
            .HasIndex(k => k.Isbn)
            .IsUnique();

        modelBuilder.Entity<Kitap>()
            .HasOne(k => k.Yazar)
            .WithMany(y => y.Kitaplar)
            .HasForeignKey(k => k.YazarId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<OduncKaydi>()
            .HasOne(o => o.Uye)
            .WithMany(u => u.OduncKayitlari)
            .HasForeignKey(o => o.UyeId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<OduncKaydi>()
            .HasOne(o => o.Kitap)
            .WithMany(k => k.OduncKayitlari)
            .HasForeignKey(o => o.KitapId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
