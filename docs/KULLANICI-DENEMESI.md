# Kullanıcı denemesi

**Durum:** 2 Ocak 2027'de beş kişiyle yapıldı. Hepsi ilk sürümü denedi. Düzeltmeler denemeden sonra yayınlandı ve henüz yeniden denenmedi.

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
| G2. Halka parlaklığı | G1 ekranı | "Şu halka neden ötekilerden daha parlak?" (parlak halkayı göster) | "Daha olası" ya da eşdeğerini söylemesi |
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

| Kişi | Sürüm | Vaka | Cihaz | G1: kasayı aça bastı | G1 süre | Kural doğru | G2 | G3 |
|---|---|---|---|---|---|---|---|---|
| K1 | İlk | Temel, 59 | Bilgisayar | Hayır, bıraktı | 12 dk | Seçmedi | Doğru | Kuramadı |
| K2 | İlk | Temel, 11 | Bilgisayar | Evet | 4 dk | Hayır, yanlış kural | Soruyu anlamadı | İşlemi kurdu, sonuç yanlış |
| K3 | İlk | Temel, 11 | Telefon | Evet, yardımsız | 2 dk | Evet | Doğru | Doğru buldu |
| K4 | İlk | Gürültülü, 2221 | Telefon | Evet, yardımsız | 6 dk | Hayır, yanlış kural | Kısmen | İşlemi kurdu, sonuç yanlış |
| K5 | İlk | Aldatıcı, 9902 | Bilgisayar | Evet, yardımsız | 12 dk | Evet | Kısmen | Doğru buldu |

Olasılık dersi: K1, K2 ve K3 aldı; K4 ve K5 almadı.

Plandan sapmalar ve notlar:

- Plan herkesin Temel, vaka 11'i oynamasıydı; yalnızca K2 ve K3 oynadı. Süreler bu yüzden karşılaştırılmaz.
- K5 kasayı açtı ama 7 dakikalık hedefi aştı.
- Vaka 59'da normal okumaların hiçbiri yalan değildir; vaka 11'de üçüncü normal okuma yalandır.
- K4'ün vakasında 5 sinyalin 2'si tersti. Bu vakada en yüksek EIG stratejisi de bütün enerjiyle doğru kurala ulaşamaz.
- K5'in vakasında kasa parazitliydi, 13 sinyalin 2'si tersti.

| Kişi | Yorumu |
|---|---|
| K1 | Çok zorlandı, açıklamayı yetersiz buldu, bıraktı |
| K2 | Eğlenceli buldu, yeniden denemek istiyor |
| K3 | Keyif aldı, Temel'i kolay buldu, Aldatıcı'yı denemek istiyor |
| K4 | "Sevdim ama aldatıldım" |
| K5 | "Daha zor olabilirdi"; Aldatıcı kasanın zorlaşmasını istedi |

## Bulgudan değişikliğe

| Bulgu | Kaç kişide | Yapılan değişiklik | Dosya |
|---|---|---|---|
| Kasanın hiç yalan söylemediği vakada yanıtlara güvenemedi, bıraktı | 1 (K1) | Hatırlatma, yalanın ne sıklıkta olduğunu da söylüyor | `src/ui/guidance.js` |
| Yalan olasılığını unuttu, yanlış kuralla kasayı açmayı denedi | 1 (K2) | Kadranın üstünde duruma göre değişen hatırlatma | `src/ui/guidance.js` |
| Oyunun açıklamasını yetersiz buldu | 1 (K1) | "Nasıl oynanır?" dört adıma indirildi | `src/ui/gameView.js` |
| Kasayı yanlış kuralla kapattı | 2 (K2, K4) | Seçilen kuralın olasılığı %70'in altındaysa ve enerji varsa uyarı | `src/ui/guidance.js` |
| Hesap tablosundan sonsal olasılığı bulamadı | 3 (K1, K2, K4) | Tablonun nasıl okunacağını anlatan cümle | `src/ui/gameView.js` |
| Parlaklık sorusunu anlamadı | 1 (K2) | Kural listesinin üstüne açıklama; soru yeniden ifade edildi | `src/ui/gameView.js` |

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
