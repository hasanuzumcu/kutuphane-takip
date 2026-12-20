using KutuphaneApi.Models;
using Microsoft.EntityFrameworkCore;

namespace KutuphaneApi.Data;

public static class DbSeeder
{
    public static async Task SeedAsync(AppDbContext context)
    {
        var yazarAdlari = new[]
        {
            "Sabahattin Ali",
            "Ahmet Hamdi Tanpınar",
            "Jack London",
            "David Eagleman",
            "Fyodor Dostoyevski",
            "John Fante",
            "Giovanni Papini",
            "Donna Rosenberg",
            "Leo Tolstoy"
        };

        var yazarHaritasi = new Dictionary<string, int>();

        foreach (var ad in yazarAdlari)
        {
            var mevcutYazar = await context.Yazarlar.FirstOrDefaultAsync(y => y.AdSoyad == ad);
            if (mevcutYazar == null)
            {
                mevcutYazar = new Yazar { AdSoyad = ad };
                context.Yazarlar.Add(mevcutYazar);
                await context.SaveChangesAsync();
            }
            yazarHaritasi[ad] = mevcutYazar.Id;
        }

        var kitaplar = new List<Kitap>
        {
            new()
            {
                Baslik = "Kürk Mantolu Madonna",
                Isbn = "978-975-363-802-9",
                Kategori = "Roman",
                YayinYili = 1943,
                ToplamAdet = 8,
                MevcutAdet = 8,
                YazarId = yazarHaritasi["Sabahattin Ali"],
                KapakUrl = "/kapaklar/kurk-mantolu-madonna.jpg",
                Aciklama = "Kürk Mantolu Madonna, Sabahattin Ali'nin 1943 yılında yayımlanan ve içine kapanık memur Raif Efendi ile Berlin'de tanıştığı ressam Maria Puder arasındaki derin aşkı anlatan klasik Türk romanıdır."
            },
            new()
            {
                Baslik = "Saatleri Ayarlama Enstitüsü",
                Isbn = "978-975-995-576-2",
                Kategori = "Roman",
                YayinYili = 1961,
                ToplamAdet = 6,
                MevcutAdet = 6,
                YazarId = yazarHaritasi["Ahmet Hamdi Tanpınar"],
                KapakUrl = "/kapaklar/saatleri-ayarlama-enstitusu.jpg",
                Aciklama = "Saatleri Ayarlama Enstitüsü, Ahmet Hamdi Tanpınar’ın ilk kez 1961 yılında yayımlanan, Türkiye’nin modernleşme sürecini ve bürokrasiyi mizah ve hiciv yoluyla eleştiren en ünlü romanıdır."
            },
            new()
            {
                Baslik = "Demir Ökçe",
                Isbn = "978-605-360-794-6",
                Kategori = "Roman",
                YayinYili = 1907,
                ToplamAdet = 10,
                MevcutAdet = 10,
                YazarId = yazarHaritasi["Jack London"],
                KapakUrl = "/kapaklar/demir-okce.webp",
                Aciklama = "Demir Ökçe, Jack London'ın 1907/1908 yıllarında yayımlanan ve modern distopya edebiyatının ilk örneklerinden sayılan politik romanıdır. Kitap, ABD'de büyük tröstlerin ve oligarşinin iktidarı ele geçirip baskıcı bir düzen kurmasını ve buna karşı gelişen işçi mücadelesini işler."
            },
            new()
            {
                Baslik = "Beyin",
                Isbn = "978-975-17-3133-3",
                Kategori = "Bilim",
                YayinYili = 2015,
                ToplamAdet = 5,
                MevcutAdet = 5,
                YazarId = yazarHaritasi["David Eagleman"],
                KapakUrl = "/kapaklar/beyin.jpeg",
                Aciklama = "Büyük ilgi gören kitabı Incognito ile nörobilimi geniş kitlelerle buluşturan David Eagleman, bizi içimizdeki kozmosa doğru hızlı ve nefes kesici bir yolculuğa çıkarıyor: Gerçek nedir? Sen kimsin? Nasıl karar veriyorsun? Beynin neden başkalarına ihtiyaç duyuyor? Teknoloji insan olmanın anlamını değiştirebilir mi?"
            },
            new()
            {
                Baslik = "Suç ve Ceza",
                Isbn = "978-975-458-902-3",
                Kategori = "Roman",
                YayinYili = 1866,
                ToplamAdet = 7,
                MevcutAdet = 7,
                YazarId = yazarHaritasi["Fyodor Dostoyevski"],
                KapakUrl = "/kapaklar/suc-ve-ceza.jpeg",
                Aciklama = "Suç ve Ceza, Fyodor Dostoyevski'nin 1866 yılında yayımlanan ve yoksul eski öğrenci Raskolnikov'un işlediği cinayet sonrası yaşadığı psikolojik çöküşü, vicdan azabını ve ahlaki sorgulamaları anlatan psikolojik-felsefi romanıdır."
            },
            new()
            {
                Baslik = "Martin Eden",
                Isbn = "978-605-332-212-2",
                Kategori = "Roman",
                YayinYili = 1909,
                ToplamAdet = 15,
                MevcutAdet = 15,
                YazarId = yazarHaritasi["Jack London"],
                KapakUrl = "/kapaklar/martin-eden.jpeg",
                Aciklama = "Martin Eden, Amerikalı yazar Jack London'ın 1909 yılında yayımladığı yarı otobiyografik romanıdır ve genç denizci Martin Eden'in sevdiği kadının dünyasına ulaşmak için kendini eğitip yazar olma mücadelesini anlatır."
            },
            new()
            {
                Baslik = "Toza Sor",
                Isbn = "978-975-844-106-8",
                Kategori = "Roman",
                YayinYili = 1939,
                ToplamAdet = 25,
                MevcutAdet = 25,
                YazarId = yazarHaritasi["John Fante"],
                KapakUrl = "/kapaklar/toza-sor.jpg",
                Aciklama = "John Fante’nin Toza Sor (Ask the Dust) romanı, 1930’ların Büyük Buhran döneminde Los Angeles’ta yoksulluk ve yalnızlık içinde büyük bir yazar olmaya çalışan Arturo Bandini’nin mücadelesini ve garson Camilla Lopez ile yaşadığı çalkantılı aşkı anlatır."
            },
            new()
            {
                Baslik = "Gog",
                Isbn = "978-975-458-152-2",
                Kategori = "Roman",
                YayinYili = 1931,
                ToplamAdet = 30,
                MevcutAdet = 30,
                YazarId = yazarHaritasi["Giovanni Papini"],
                KapakUrl = "/kapaklar/gog.jpeg",
                Aciklama = "Gog adlı eseri, Birinci Dünya Savaşı sırasında büyük servet kazanmış Amerikalı milyarder Goggins’in (kısaca Gog) dünyayı gezerek döneminin ünlü isimleriyle karşılaşmasını ve modern uygarlığı hicvetmesini anlatır."
            },
            new()
            {
                Baslik = "Dünya Mitolojisi",
                Isbn = "978-975-533-096-9",
                Kategori = "Bilim",
                YayinYili = 2017,
                ToplamAdet = 10,
                MevcutAdet = 10,
                YazarId = yazarHaritasi["Donna Rosenberg"],
                KapakUrl = "/kapaklar/dunya-mitolojisi.avif",
                Aciklama = "Donna Rosenberg'in Dünya Mitolojisi, farklı kültürlerden 59 büyük söylence ve destanı bir araya getiren kapsamlı bir antolojidir."
            },
            new()
            {
                Baslik = "Ivan Ilyiç'in Ölümü",
                Isbn = "978-605-332-117-0",
                Kategori = "Roman",
                YayinYili = 1886,
                ToplamAdet = 12,
                MevcutAdet = 12,
                YazarId = yazarHaritasi["Leo Tolstoy"],
                KapakUrl = "/kapaklar/ivan-ilyicin-olumu.jpeg",
                Aciklama = "Lev Tolstoy’un 1886 tarihli İvan İlyiç’in Ölümü, statü, servet ve toplumsal saygınlık peşinde koşan bir yargıcın ölümcül hastalığıyla yüzleşirken yaşadığı iç hesaplaşmayı ve yaşamın anlamını sorgulamasını konu alır."
            }
        };

        foreach (var kitap in kitaplar)
        {
            var mevcut = await context.Kitaplar.FirstOrDefaultAsync(k => k.Isbn == kitap.Isbn);
            if (mevcut == null)
            {
                context.Kitaplar.Add(kitap);
            }
            else
            {
                if (string.IsNullOrWhiteSpace(mevcut.KapakUrl))
                    mevcut.KapakUrl = kitap.KapakUrl;
                if (string.IsNullOrWhiteSpace(mevcut.Aciklama))
                    mevcut.Aciklama = kitap.Aciklama;
            }
        }

        await context.SaveChangesAsync();
    }
}