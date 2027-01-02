---
title: "Bayes's Vault: Proje Raporu"
lang: tr
---

**İrem Aydın, 2544001003**

SSD 1214 Matematiksel Düşünme ile Dijital Modelleme, 2026–2027 Güz

Öğr. Gör. Mehmet Nuri Öğüt

Teslim: 11 Ocak 2027

## 1. Özet

Bayes's Vault, bazen yalan söyleyen bir kasanın gizli kuralını olasılıkla çözdüren bir web oyunudur. Oyuncu sınırlı enerjiyle tuş dener, her yanıttan sonra kuralların olasılıklarının nasıl değiştiğini görür, sonunda bir kural ve güven yüzdesi bildirir. Ekrandaki her olasılık, puan ve öneri aynı Bayesçi çıkarım motorundan gelir.

Beklenen bilgi kazancı en yüksek soruyu seçen strateji, kasa başına 5.000 vakalık deneyde rastgele soru seçen stratejiyi üç kasada da geçti: doğruluk farkı 8,5 ile 11,7 yüzde puanı arasındadır. Stratejinin ortalama güveni de gerçek doğruluğuyla örtüştü.

## 2. Problem ve hedef kitle

Gürültülü bilgiyle karar vermek iki ayrı beceri ister: kanıtı doğru tartmak ve ne kadar emin olunduğunu doğru ölçmek. Bayes kuralı ikisini de tanımlar. Ancak formül olarak öğretildiğinde öğrenci hesabı yapar, inancının neden değiştiğini görmez. Bayes's Vault bu değişimi görünür kılar.

| Kitle | İhtiyacı | Ürünün verdiği |
|:------------------------|:------------------------|:------------------------|
| Olasılık dersi alan lise ve üniversite öğrencileri | Koşullu olasılığı sezgiye dönüştürmek | Her adımın sayısal dökümü |
| Olasılık ve istatistik öğretmenleri | Sınıfta herkesin aynı örneği çözmesi | Vaka numarasıyla paylaşılan aynı kasa |
| Mantık oyunu sevenler | Şansla beceriyi ayıran bir oyun | Sorgu verimliliği ve güven puanı |

## 3. Literatür ve mevcut çözümler

Ürün üç bilinen fikri birleştirir.

- **Sayı kavramı oyunu.** Tenenbaum, insanların sayı örneklerinden kural çıkarmasını Bayesçi bir modelle açıkladı (Tenenbaum, 1999). Buradaki kurallar da sayı kurallarıdır.
- **Yalancıyla yirmi soru.** Rényi ve Ulam, yanıt verenin yalan söyleyebildiği soru oyunlarını inceledi (Dagan ve ark., 2018). O modelde yalan sayısı sınırlıdır; burada yalan bir olasılıkla ortaya çıkar.
- **Deneyin bilgi değeri.** Lindley, bir deneyin değerini Shannon bilgisiyle ölçmeyi önerdi (Lindley, 1956). Sorguların puanlanması bu ölçüye dayanır.

| Ürün | Ne yapıyor | Bayes's Vault'un farkı |
|:------------------|:---------------------------|:---------------------------|
| Wordle ve WordleBot | Biten oyundaki tahminleri beceri ve şans açısından puanlar | Yanıtlar gürültülüdür; analiz her adımda, hesabıyla görünür |
| Bayes Academy | Bayes ağlarını öğreten eğitsel oyun (yüksek lisans tezi) | Kurulumsuz, kısa vakalar; soru seçimi ve güven ayrı puanlanır |
| The 7th Patient | Lise öğrencilerine Bayes ağıyla olasılık ve yapay zekâ öğretir | Kaynağın güvenilirliği de çıkarımın parçasıdır |

Karşılaştırma bu ürünlerin yayımlanmış tanıtımlarına dayanır; ürünler yan yana denenmemiştir.

## 4. Matematiksel model

### 4.1 Notasyon ve varsayımlar

| Simge | Anlamı | Aralık |
|:-------|:------------------------------------------|:-----------------------------|
| $h$ | Gizli kural | Temel kasada 6, diğerlerinde 8 kural |
| $m$ | Kasanın karakteri | Aldatıcı kasada 3, diğerlerinde 1 |
| $x$ | Denenen tuş ya da kalibrasyon sorusu | 1–24, kalibrasyon |
| $e$ | Sinyal | 1 = Kabul, 0 = Ret |
| $\theta_h(x)$ | Kuralın tuşu kabul etme olasılığı | 0–1 |
| $\varepsilon_m$ | Yanıtın ters çevrilme olasılığı | 0–1 |

1. Kural ve karakter vaka boyunca değişmez, başlangıçta birbirinden bağımsızdır.
2. Kural ve karakter bilindiğinde sinyaller birbirinden bağımsızdır.
3. Oyuncu olası $\varepsilon$ değerlerini bilir. Aldatıcı kasada hangisinin geçerli olduğunu bilmez.

### 4.2 Önsel dağılım ve gürültülü sinyal

Kuralların ağırlıkları toplamlarına bölünerek önsel olasılığa çevrilir. Gürültülü kasada ağırlıklar 4, 3, 3, 3, 2, 2, 2 ve 1'dir. Toplam 20 olduğu için ilk kuralın önseli 0,20, sonuncununki 0,05'tir.

$$P(h_i)=\frac{w_i}{\sum_j w_j}$$

$$P(e=1\mid h,m,x)=\theta_h(x)\,(1-\varepsilon_m)+\bigl(1-\theta_h(x)\bigr)\,\varepsilon_m$$

ε = 0,5 olan kasa bilgi taşımaz. ε = 0,9 olan kasa, yanıtları tersinden okunduğunda ε = 0,1 olan kasa kadar bilgilendiricidir.

### 4.3 Bayes güncellemesi

$$P(h,m\mid e,x)=\frac{P(e\mid h,m,x)\,P(h,m)}{P(e\mid x)}$$

$$P(e\mid x)=\sum_{h}\sum_{m}P(e\mid h,m,x)\,P(h,m)$$

Payda bütün durumların toplamıdır ve sonsal olasılıkları 1'e tamamlar. Ekrandaki kural olasılığı, karakterler üzerinden toplanarak bulunur.

Hesap logaritma uzayında yapılır: $\ell_i=\ln P(z_i)+\ln P(e\mid z_i)$. Normalizasyonda en büyük terim $a=\max_i \ell_i$ dışarı alınır:

$$\ln\sum_i e^{\ell_i}=a+\ln\sum_i e^{\ell_i-a}$$

Toplamdaki en büyük terim 1 olduğundan sonuç sıfıra yuvarlanamaz.

### 4.4 Entropi ve beklenen bilgi kazancı

$$H(P)=-\sum_i P_i\log_2 P_i$$

$$\mathrm{EIG}(x)=H(E\mid x)-\sum_{h}\sum_{m}P(h,m)\,H(E\mid h,m,x)$$

Entropi kalan belirsizliği bit olarak ölçer. EIG, bir sorunun belirsizliği ortalama ne kadar azaltacağını verir. Tek bir şaşırtıcı yanıttan sonra entropi artabilir; EIG negatif olamaz.

EIG kural ve karakter için birlikte hesaplanır. Bu nedenle kalibrasyon sorusu, tek başına kural hakkında bilgi vermese de değer kazanır.

### 4.5 Hassas okuma

Hassas okuma 2 enerji ister. Aynı yanıt üç kez bağımsız okunur ve çoğunluk alınır. Sonucun yanlış olması için en az iki okumanın ters olması gerekir:

$$\varepsilon'=3\varepsilon^2(1-\varepsilon)+\varepsilon^3=3\varepsilon^2-2\varepsilon^3$$

Kesin kurallarda, yanıtı yarı yarıya beklenen bir soru için hassas okuma yalnızca 0,257 < ε < 0,743 aralığında enerji başına daha çok bilgi taşır. Bu yüzden Temel kasada (ε = 0,10) savurganlık, Gürültülü kasada (ε = 0,28) doğru tercihtir.

### 4.6 Verimlilik ve güven puanı

$$\eta(x)=\frac{\mathrm{EIG}(x)/k(x)}{\max_{x'}\,\mathrm{EIG}(x')/k(x')}$$

$k(x)$ sorgunun enerji maliyetidir. Karşılaştırma, sonuç görülmeden önceki inançla yapılır; oyuncu şansından ötürü ödüllendirilmez.

Bildirilen güven $c$ ve sonuç $o$ (doğru 1, yanlış 0) için güven puanı:

$$S(c,o)=2co-c^2=o-(c-o)^2$$

İkinci yazım, puanın Brier kaybından türediğini gösterir (Brier, 1950). Gerçek inancı $p$ olan oyuncunun beklenen puanı $2cp-c^2$ olur; türevi $2p-2c$ olduğundan en iyi bildirim $c=p$'dir. En yüksek değer $p^2$ olduğu için en olası kuralı seçmek de en iyisidir.

Toplam puan 60·S, 30·(ortalama $\eta$) ve doğru yanıtta 10·(kalan enerji oranı) toplamıdır.

### 4.7 Elle çözülmüş örnekler

**Örnek 1, yarı yarıya bölen soru.** Temel kasada altı kuralın önseli 1/6, ε = 0,1'dir. Tuş 6'yı çift sayılar, 3'ün katları ve 24'ün bölenleri kabul eder.

| Kural grubu | Önsel | P(Kabul \| kural) | Çarpım | Sonsal |
|:------------------------|--------:|--------:|--------:|--------:|
| Kabul eden üç kuralın her biri | 0,1667 | 0,9 | 0,1500 | 0,3000 |
| Reddeden üç kuralın her biri | 0,1667 | 0,1 | 0,0167 | 0,0333 |
| Altı kuralın toplamı | 1 | | 0,5000 | 1 |

EIG = 1 − 0,4690 = 0,5310 bittir.

**Örnek 2, çelişen sinyaller.** Aynı tuş ikinci kez denenir ve Ret gelir. Ağırlıklar 0,3 × 0,1 = 0,03 ve 0,0333 × 0,9 = 0,03 ile eşitlenir. P(Ret) = 6 × 0,03 = 0,18 olur, her kural 1/6'ya döner, entropi yeniden log₂ 6 = 2,5850 bittir.

**Örnek 3, kasanın karakteri.** Dürüst, parazitli ve ters karakterlerin önselleri 0,5, 0,25 ve 0,25; $\varepsilon$ değerleri 0,1, 0,3 ve 0,9'dur. Doğru yanıtı Kabul olan kalibrasyon sorusuna Kabul gelirse P(Kabul) = 0,45 + 0,175 + 0,025 = 0,65 olur. Sonsal olasılıklar 0,6923, 0,2692 ve 0,0385'tir.

**Örnek 4, fazla güvenin bedeli.** Gerçek inanç 0,7 iken 0,70 bildirmek ortalama 0,49, 0,95 bildirmek 0,4275 puan getirir.

## 5. Oyun ve sistem mimarisi

| Kasa | Kural | Önsel | Çevirme olasılığı | Enerji |
|:-------------|------:|:-------------|:---------------------------|------:|
| Temel | 6 | Eşit | 0,10 | 7 |
| Gürültülü | 8 | Eşit değil | 0,28 | 24 |
| Aldatıcı | 8 | Eşit | Gizli: 0,10, 0,30 ya da 0,90 | 14 |

Kurallar: çift sayılar, 3'ün katları, asal sayılar, 13 ve üzeri, 24'ün bölenleri, 8 ile 17 arası, 4'e bölünce 1 kalanlar ve Rampa. Rampa bir dağılımdır; $x$ tuşunu $x/25$ olasılıkla kabul eder.

Bir adım şöyle işler:

1. Oyuncu tuş ve okuma türü seçer.
2. Motor, enerjinin yettiği bütün sorguların EIG değerini hesaplar ve seçimi en iyisiyle karşılaştırır.
3. Kasa gizli kurala göre yanıt üretir ve $\varepsilon$ olasılıkla ters çevirir.
4. Olasılıklar güncellenir, enerji düşer.
5. Kadran, çubuklar, entropi grafiği ve hesap dökümü yenilenir.

| Modül | Görevi |
|:------------------|:----------------------------------------------|
| `mathEngine.js` | Bayes, entropi, EIG ve puan; arayüzden bağımsız saf fonksiyonlar |
| `levels.js` | Kurallar, önseller, gürültü ve enerji |
| `gameState.js` | Oyun akışı ve sinyal üretimi |
| `simulation.js` | Monte Carlo deneyleri |
| `ui/` | SVG kadran, grafikler ve sayfalar |

Uygulama vanilla JavaScript modülleri ve SVG ile yazılmıştır; çalışma anında dış kütüphane kullanmaz. Rastgelelik vaka numarasından üretilir: aynı numara ve aynı tuşlar her cihazda aynı yanıtları verir.

$n$ gizli durum ve $q$ sorgu için güncelleme $O(n)$, sorguların sıralanması $O(qn+q\log q)$ sürer. En büyük kasada $n=24$ ve $q=50$'dir.

## 6. Arayüz ve kullanıcı deneyimi

![Aldatıcı kasa, vaka 22. Yedi yanıtın yedisi de ters olduğu halde doğru kural %91,8 olasılığa ulaşmıştır.](tahta.png){width=13.5cm}

Arayüzün merkezinde, modeli doğrudan gösteren bir kasa kadranı var. Her halka bir kural, dolu dilimler o kuralın kabul ettiği tuşlardır. Halkanın parlaklığı kuralın olasılığıdır. Oyuncu formül bilmeden de parlak halkaları ikiye bölen tuşun iyi bir soru olduğunu görür.

| Karar | Gerekçe |
|:---------------------------|:------------------------------------------|
| Koyu petrol zemin, tek pirinç aksan | Aksan yalnızca olasılık ve eylem için kullanılır |
| Barlow yazı ailesi | Türkçe karakterleri destekler, pakette olduğu için internetsiz de aynı görünür |
| Önce seç, sonra sor | Enerji harcanmadan hangi kuralların tuşu kabul ettiği görülür |
| "Neden bu posterior?" dökümü | Önsel, olabilirlik, çarpım ve sonsal her kural için ayrı satırdadır |
| Kör mod | Olasılıkları gizler; öğrenci hesabı ve güveni kendi kurar |
| Duruma göre değişen hatırlatma | Yalanın sıklığını, çelişen yanıtları ve erken kapatmayı o anda bildirir |

**Erişilebilirlik.** Kadran ok tuşları ve Enter ile kullanılır, sinyaller ekran okuyucuya bildirilir, azaltılmış hareket tercihi dikkate alınır. Yerleşim 320, 390 ve 768 piksel genişlikte yatay taşma olmadan denendi. Bağımsız bir erişilebilirlik denetimi yapılmadı.

### 6.1 Kullanıcı denemesi

Oyunun ilk sürümü 2 Ocak 2027'de beş kişiyle denendi. Üç kişi bilgisayar, iki kişi telefon kullandı; üçü olasılık dersi almıştı. Kişiler adsız kaydedildi.

| Kişi | Kasa, vaka | Kasayı açma | Süre | Halka parlaklığı | Sonsal hesabı |
|:-----|:------------------|:------------------|------:|:---------------|:-----------------|
| K1 | Temel, 59 | Bıraktı | 12 dk | Doğru | Kuramadı |
| K2 | Temel, 11 | Yanlış kural | 4 dk | Soruyu anlamadı | Kurdu, sonuç yanlış |
| K3 | Temel, 11 | Açtı | 2 dk | Doğru | Doğru |
| K4 | Gürültülü, 2221 | Yanlış kural | 6 dk | Kısmen | Kurdu, sonuç yanlış |
| K5 | Aldatıcı, 9902 | Açtı | 12 dk | Kısmen | Doğru |

Beş kişinin ikisi kasayı açtı, ikisi yanlış kuralla kapattı, biri bıraktı. En sık görülen sorun, yanıtların yanlış olabileceğinin oyun sırasında akılda kalmamasıydı. K1'de tersi görüldü: vaka 59'da kasa hiç yalan söylemediği halde yanıtlara güvenemedi. Oyuncular oyun ilerledikçe aldatmacayı eğlenceli buldu; K5 Aldatıcı kasanın daha zor olmasını istedi.

Bulgular üzerine dört değişiklik yapıldı:

- Kadranın üstüne yalanın sıklığını söyleyen ve çelişen yanıtları bildiren bir hatırlatma eklendi.
- Seçilen kuralın olasılığı %70'in altındaysa ve enerji varsa kapatmadan önce uyarı gösterildi.
- "Nasıl oynanır?" metni dört adıma indirildi.
- Hesap tablosunun nasıl okunacağı tablonun üstüne yazıldı.

Sonuçlar arayüz sorunlarını bulmak için kullanıldı, genellenemez. Örneklem küçüktür ve kişiler farklı vakalar oynamıştır; vaka 2221'de en yüksek EIG stratejisi de doğru kurala ulaşamaz. Değişikliklerden sonra yeni bir deneme yapılmadığı için etkileri henüz bilinmemektedir.

## 7. Doğrulama

### 7.1 Otomatik testler

`npm test` komutundaki 30 testin tamamı geçer. Testler dört elle çözülmüş örneği, sayısal sınır durumlarını, oyun kurallarını, modüller arası bağlantıları ve belgelerdeki sayıların deney dosyasıyla uyumunu denetler. Örnekler ve değişmezler uygulamanın Doğrulama sayfasında canlı olarak da hesaplanır.

Değişmez özellikler:

- Her güncellemeden sonra olasılıkların toplamı 1'dir.
- EIG, iki olası yanıtın ortalama entropi düşüşüne eşittir.
- Aynı sinyal 5.000 kez verildiğinde dağılım geçerli kalır.
- ε = 0,5 olduğunda hiçbir tuş bilgi taşımaz.

### 7.2 Strateji karşılaştırması

Her strateji her kasada 5.000 vaka oynadı. Bir kural %95 olasılığa ulaşınca ya da enerji bitince tahmin yapıldı. Standart hata en çok 0,63 yüzde puanıdır.

| Kasa | En yüksek EIG | Ortalama güveni | Harcanan enerji | Rastgele | Harcanan enerji |
|:-------------|--------:|--------:|--------:|--------:|--------:|
| Temel | %92,5 | %92,5 | 4,84 | %80,8 | 6,67 |
| Gürültülü | %85,5 | %85,3 | 18,73 | %77,0 | 22,68 |
| Aldatıcı | %83,6 | %83,7 | 11,16 | %73,1 | 13,63 |

EIG stratejisi daha az enerjiyle daha çok kasa açar. Ortalama güvenin doğrulukla örtüşmesi, modelin belirsizliğini ortalamada doğru ölçtüğünü gösterir.

### 7.3 Enerji bütçesine duyarlılık

Gürültülü kasa farklı bütçelerle yeniden oynandı. EIG stratejisi her bütçede öndedir.

| Bütçe | En yüksek EIG | Rastgele |
|:--------|--------:|--------:|
| 6 | %51,9 | %43,9 |
| 12 | %68,4 | %58,8 |
| 18 | %77,5 | %69,0 |
| 24 | %85,5 | %77,0 |
| 30 | %89,2 | %81,2 |

### 7.4 Gürültü yanlış bilinirse

![Gürültülü kasa, her nokta 5.000 vaka. Motor çevirme olasılığını 0,28 varsayar, gerçek değer değiştirilir.](duyarlilik.png){width=14cm}

Model gürültüyü olduğundan az sandığında fazla emin olur. Gerçek değer 0,38 olduğunda doğruluk %53,6'ya düşer, ortalama güven %73,2'de kalır.

## 8. Yenilikçilik ve ticarileşme

### 8.1 Ürün hangi problemi çözüyor?

Bayesçi düşünme genellikle formül olarak öğretilir. Ürün, kanıtın inancı nasıl değiştirdiğini ve fazla güvenin bedelini deneyimle gösterir.

### 8.2 Hedef kitle kimlerden oluşuyor?

İlk kitle, olasılık dersi alan lise ve üniversite öğrencileri ile öğretmenleridir. İkinci kitle mantık oyunu oynayanlardır. Sonraki aşamada tanı ve kalite kontrol gibi belirsizlikle çalışan ekiplerin eğitimi hedeflenebilir.

### 8.3 Kullanıcılar neden bu ürünü tercih etmeli?

- Kurulum ve üyelik istemez, internetsiz çalışır.
- Her sayının hesabını gösterir; öğrenci sonucu kâğıtta doğrulayabilir.
- Öğretmen tek bir vaka numarasıyla bütün sınıfa aynı kasayı verir.

### 8.4 Mevcut ürünlerden farkları nelerdir?

Wordle gibi oyunlarda ipuçları doğrudur. Burada ipucunun güvenilirliği de çözülmesi gereken bir bilinmeyendir. Sonuç yalnızca doğru ya da yanlış değildir; soru seçimi ve güven ayrı ayrı puanlanır.

### 8.5 Yenilikçi yönleri nelerdir?

- Bütün kuralları ve olasılıklarını tek bakışta gösteren halka kadran
- Sürekli yalan söyleyen bir kaynağın da bilgi taşıdığını yaşatan Aldatıcı kasa
- Dürüst güven bildirimini en iyi strateji yapan puanlama
- Kendi matematiğini kullanıcı önünde sınayan Doğrulama sayfası

### 8.6 Geliştirilebilirlik ve ölçeklenebilirlik potansiyeli nedir?

Yeni bir kural ya da kasa eklemek için yalnızca `levels.js` değişir. Hesaplar kullanıcının cihazında yapıldığından oyuncu sayısı hesaplama sunucusu gerektirmez. Aynı motor tıbbi test, arıza bulma ve kalite kontrol senaryolarına uyarlanabilir.

### 8.7 Sürdürülebilir bir iş modeline dönüşebilir mi?

Evet, ücretsiz oyun ve ücretli sınıf aracı modeliyle dönüşebilir. Aşağıdaki paketler öneridir; Sınıf ve Kurum paketleri henüz geliştirilmedi, fiyat ve talep sınanmadı.

| Paket | İçerik | Gelir |
|:-------------|:---------------------------------------|:------------------|
| Bireysel | Üç kasa, kör mod, vaka paylaşımı | Ücretsiz |
| Sınıf | Öğretmen ekranı, grup sonuçları, güven–doğruluk raporu | Dönemlik abonelik |
| Kurum | Kuruma özel senaryolar ve eğitim | Proje bedeli |

İlk sınama, üç öğretmenle birer ders saatlik pilot ve ödeme isteğini ölçen kısa bir görüşmedir. Beklenen en büyük maliyet sunucu değil, senaryo üretmek ve okullara ulaşmaktır.

## 9. Karşılaşılan sorunlar ve çözümler

| Sorun | Çözüm |
|:------------------------------------|:------------------------------------|
| Hassas okumanın ilk formülü hatayı yarıya indiriyordu; 0,5'te süreksizdi ve fiziksel karşılığı yoktu | Üç okumanın çoğunluğu kullanıldı: ε′ = 3ε² − 2ε³ |
| Yalnız Brier kaybı, olasılığı düşük bir kuralı sıfır güvenle seçmeyi ödüllendirir | Doğru yanıta 1 puan eklenerek S = 2co − c² elde edildi |
| Simülasyon, Gürültülü kasanın Aldatıcı'dan zor olduğunu gösterdi | Gürültü ve enerji yeniden ayarlandı; doğruluk sırası %92,5, %85,5 ve %83,6 oldu |
| Ters kasa, tersi olan bir kuraldan ayırt edilemeyebilirdi | Birbirini tamamlayan kurallar listeye alınmadı, koşul teste bağlandı |
| Modüllü sürüm çift tıklamayla açılmıyordu | Bütün dosyaları içeren tek HTML üretildi |
| Tek dosya betiği, adında boşluk ya da Türkçe harf olan klasörde çöküyordu | Dosya yolu dönüşümü düzeltildi |
| Denemede iki kişi kasayı yanlış kuralla kapattı | Yalan hatırlatması ve erken kapatma uyarısı eklendi |

## 10. Sınırlılıklar

- Hipotez uzayı kapalıdır. Gerçek kural listede yoksa model yine listedekilerden birine güvenir.
- Gürültü düzeyinin bilindiği varsayılır; yanlış bilinirse güven yanıltıcı olur.
- En yüksek EIG tek adım için en iyi seçimdir; bütün oyun için en iyi plan olduğu kanıtlanmamıştır.
- Aldatıcı kasa oyuncuya göre strateji değiştirmez; karakteri baştan belirlenir.
- Kalibrasyon yalnızca ortalama düzeyde denetlendi, güven aralıklarına göre ayrıştırılmadı.
- Kullanıcı denemesi beş kişiyle sınırlıdır ve düzeltilmiş sürüm yeniden denenmemiştir.
- Öğrenmeye etkisi henüz ölçülmemiştir.

## 11. Gelecek geliştirmeler

1. Düzeltilmiş sürümün aynı vakayla yeniden denenmesi
2. Öğretmen ekranı ve sınıf düzeyinde güven–doğruluk grafiği
3. Kullanıcının kendi kural setini tanımlaması
4. Gürültü düzeyini de veriden tahmin eden model
5. Birden çok adım ileri bakan sorgu planlayıcı
6. Aldatıcı kasadan daha zor bir seviye

## 12. Yapay zekâ kullanımı

Kodun, matematiksel metnin, arayüzün ve bu raporun hazırlanmasında yapay zekâ aracından yararlanıldı. Motorun sonuçları elle çözülmüş örnekler, otomatik testler ve simülasyonla karşılaştırıldı.

**İrem Aydın'ın kontrol ettiği ve değiştirdiği bölümler.** Örnekleri kâğıtta çözdüm. Testleri kendi bilgisayarımda çalıştırdım. Bayes güncellemesini ve EIG hesabını yapan kodu okuyup rapordaki formüllerle eşleştirdim. Beş kişilik kullanıcı denemesini ben yürüttüm ve sonuçlarını kaydettim.

## 13. Erişim

- **GitHub deposu:** [https://github.com/iremaydin2909-create/bayes-vault](https://github.com/iremaydin2909-create/bayes-vault)
- **Canlı uygulama:** [https://iremaydin2909-create.github.io/bayes-vault/](https://iremaydin2909-create.github.io/bayes-vault/)
- **Örnek vaka:** [Aldatıcı kasa, vaka 22](https://iremaydin2909-create.github.io/bayes-vault/?kasa=aldatici&vaka=22)
- **İnternetsiz sürüm:** depodaki `dist/bayes-vault.html`

## Kaynakça

- Brier, G. W. (1950). Verification of forecasts expressed in terms of probability. *Monthly Weather Review*, 78(1), 1–3.
- Dagan, Y., Filmus, Y., Kane, D. ve Moran, S. (2018). [The entropy of lies: playing twenty questions with a liar](https://arxiv.org/abs/1811.02177). arXiv:1811.02177.
- Lindley, D. V. (1956). [On a measure of the information provided by an experiment](https://projecteuclid.org/journals/annals-of-mathematical-statistics/volume-27/issue-4/On-a-Measure-of-the-Information-Provided-by-an-Experiment/10.1214/aoms/1177728069.full). *The Annals of Mathematical Statistics*, 27(4), 986–1005.
- NME (2022). [New York Times launches official bot to improve your Wordle game](https://www.nme.com/news/new-york-times-launches-official-bot-to-improve-your-wordle-game-3201489).
- Pynadath, D. V. ve ark. [The 7th Patient: Designing an educational game for high school AI and probability education](https://par.nsf.gov/servlets/purl/10613274).
- Shannon, C. E. (1948). A mathematical theory of communication. *Bell System Technical Journal*, 27, 379–423 ve 623–656.
- Sotala, K. (2015). [Bayes Academy: An educational game for learning Bayesian networks](https://core.ac.uk/download/33739025.pdf). Yüksek lisans tezi, Helsinki Üniversitesi.
- Tenenbaum, J. B. (1999). [Rules and similarity in concept learning](https://proceedings.nips.cc/paper_files/paper/1999/file/86d7c8a08b4aaa1bc7c599473f5dddda-Paper.pdf). *Advances in Neural Information Processing Systems*, 59–65.
