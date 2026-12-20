using KutuphaneApi.Models;
using Microsoft.EntityFrameworkCore;

namespace KutuphaneApi.Data;

public class AppDbContext : DbContext
{
    public DbSet<KitapInceleme> KitapIncelemeleri => Set<KitapInceleme>();
    public DbSet<OkumaRafi> OkumaRaflari => Set<OkumaRafi>();
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }
    public DbSet<Uye> Uyeler => Set<Uye>();
    public DbSet<Yazar> Yazarlar => Set<Yazar>();
    public DbSet<Kitap> Kitaplar => Set<Kitap>();
    public DbSet<OduncKaydi> OduncKayitlari => Set<OduncKaydi>();
    public DbSet<Arkadaslik> Arkadasliklar => Set<Arkadaslik>();
    public DbSet<Gonderi> Gonderiler => Set<Gonderi>();
    public DbSet<Yorum> Yorumlar => Set<Yorum>();
    public DbSet<Bildirim> Bildirimler => Set<Bildirim>();
    public DbSet<GonderiBegeni> GonderiBegenileri => Set<GonderiBegeni>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<KitapInceleme>()
    .HasIndex(i => new { i.UyeId, i.KitapId })
    .IsUnique();

        modelBuilder.Entity<GonderiBegeni>()
    .HasIndex(b => new { b.GonderiId, b.UyeId })
    .IsUnique();
    
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<OkumaRafi>()
    .       HasIndex(r => new { r.UyeId, r.KitapId })
            .IsUnique();

        modelBuilder.Entity<Uye>()
            .HasIndex(u => u.Email)
            .IsUnique();

        modelBuilder.Entity<Uye>()
            .HasIndex(u => u.KullaniciAdi)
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

        modelBuilder.Entity<Arkadaslik>()
            .HasIndex(a => new { a.GonderenUyeId, a.AlanUyeId })
            .IsUnique();

        modelBuilder.Entity<Arkadaslik>()
            .HasOne(a => a.GonderenUye)
            .WithMany()
            .HasForeignKey(a => a.GonderenUyeId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Arkadaslik>()
            .HasOne(a => a.AlanUye)
            .WithMany()
            .HasForeignKey(a => a.AlanUyeId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Gonderi>()
            .HasOne(g => g.Uye)
            .WithMany()
            .HasForeignKey(g => g.UyeId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<Yorum>()
            .HasOne(y => y.Gonderi)
            .WithMany(g => g.Yorumlar)
            .HasForeignKey(y => y.GonderiId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<Yorum>()
            .HasOne(y => y.Uye)
            .WithMany()
            .HasForeignKey(y => y.UyeId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Bildirim>()
            .HasOne(b => b.Uye)
            .WithMany()
            .HasForeignKey(b => b.UyeId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}