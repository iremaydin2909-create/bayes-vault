# Kullanıcı denemesi

**Durum:** Deneme yapıldı, kayıtlar henüz bu dosyaya işlenmedi. Boş alanlar doldurulmamış kayıt anlamına gelir.

## Hazırlık

- En az 5 kişi, kişi başı yaklaşık 15 dakika. En az biri telefonla denesin.
- Ad yazma; K1, K2 gibi kodlar kullan. Başlamadan önce not alacağını ve sonuçların adsız olarak rapora gireceğini söyle, onay al.
- Açılış cümlesi: "Seni değil oyunu deniyoruz. Takıldığın yeri sesli söyle. Ben yardım etmeyeceğim."
- Her kişide aynı bağlantıları kullan. Denemeler bitene kadar oyunu değiştirme.
- Hesap makinesi hazır olsun.

## Görevler

| Görev | Başlangıç | Söylenecek | Başarı ölçütü |
|---|---|---|---|
| G1. Vakayı bitirme | Temel kasa, vaka 11 | "Kasanın kuralını bul ve kasayı aç." | 7 dakika içinde, yardımsız "Kasayı aç"a basması. Kuralın doğru olması ayrıca yazılır. |
| G2. Halka parlaklığı | G1 ekranı | "Bazı halkalar neden daha parlak?" | "Daha olası" ya da eşdeğerini söylemesi |
| G3. Hesap doğrulama | Temel kasa, vaka 5; tuş 2 ve 4'ü sen sor | "Asal sayıların olasılığını tablodaki sayılarla hesap makinesinde bul." | 0,3 × 0,9 ÷ 0,42 işlemini kurup yaklaşık 0,643 bulması |

## Kişi kaydı (her kişi için kopyala)

```text
Kod: K_      Tarih: __.__.2027      Cihaz: telefon / bilgisayar
Olasılık dersi aldı mı: evet / hayır

G1  Bitirdi: evet / hayır   Süre: __:__   Yardım sayısı: __   Kural doğru: evet / hayır
    Takıldığı ilk yer: ______________________________
G2  Sonuç: doğru / kısmen / yanlış
    Kendi cümlesi: "______________________________"
G3  Sonuç: doğru / işlemi kurdu, sonuç yanlış / kuramadı   Süre: __:__
    Takıldığı yer: ______________________________

Son soru, "Tek bir şeyi değiştirecek olsan?": ______________________________
```

## Özet tablo

| Kişi | Cihaz | G1 bitirdi | G1 süre | G1 yardım | Kural doğru | G2 | G3 |
|---|---|---|---|---|---|---|---|
| K1 | | | | | | | |
| K2 | | | | | | | |
| K3 | | | | | | | |
| K4 | | | | | | | |
| K5 | | | | | | | |

## Bulgudan değişikliğe

| Bulgu | Kaç kişide | Karar | Yapılan değişiklik | Dosya |
|---|---|---|---|---|
| | | | | |

Öncelik sırası:

1. Görevi bitirmeyi engelleyen sorun: bir kişide bile olsa düzelt.
2. İki ya da daha çok kişinin takıldığı yer: düzelt.
3. Tek kişinin tercihi: not al, rapora "gelecek geliştirme" olarak yaz.

| Olası bulgu | İlk bakılacak yer |
|---|---|
| Halkaların anlamı anlaşılmıyor | `src/ui/gameView.js`, "Nasıl oynanır?" metni |
| Önce tuş seçip sonra sormak fark edilmiyor | `src/ui/gameView.js`, `renderAction` içindeki yönlendirme |
| Hesap tablosu anlaşılmıyor | `src/ui/gameView.js`, `breakdown` başlıkları |
| Telefonda yazı küçük | `src/styles.css`, en alttaki 480 piksel bölümü |

Kuralları, ε değerlerini ve enerjiyi (`src/levels.js`) bu aşamada değiştirme. Değiştirirsen rapordaki bütün deney sayıları geçersiz olur.

Değişiklikten sonra:

```bash
npm run build
npm test
```

## Rapora işleme

`docs/PROJE-RAPORU.md` 6. bölümde "Kullanıcı denemesi henüz yapılmadı." ile başlayan paragrafı aşağıdakiyle değiştir, köşeli alanları kayıtlarından doldur:

> **Kullanıcı denemesi.** Oyun [TARİH] tarihinde [SAYI] kişiyle denendi; [SAYI] kişi telefon kullandı. Temel kasadaki vakayı [SAYI] kişi yardımsız bitirdi, [SAYI] kişi doğru kuralı buldu. Halka parlaklığını [SAYI] kişi olasılık olarak açıkladı. Sonsal olasılığı [SAYI] kişi hesap makinesiyle doğruladı. En sık takılınan yer [BULGU] oldu. Bunun üzerine [DEĞİŞİKLİK] yapıldı. Örneklem küçük olduğu için sonuçlar genellenemez; arayüz sorunlarını bulmak için kullanıldı.

Sonra şu yerleri de güncelle:

- Rapor 11. bölüm, 1. madde: "Kullanıcı denemesi ve arayüz düzeltmeleri" yerine kalan işi yaz.
- `docs/SUNUM-SLAYTLARI.md`, 11. slaydın notu: bir bulgu ve yaptığın değişiklik; 16. slaydın sıradaki adımları.
- `python scripts/build-report.py` ve `python scripts/build-slides.py` çalıştır.

Kişi sayısıyla yaz ("5 kişinin 3'ü"), yüzdeye çevirme. Başarısız görevleri de yaz; neyi düzelttiğini gösterdikleri için raporu güçlendirirler. Beşten az kişiyle yaptıysan gerçek sayıyı yaz.
