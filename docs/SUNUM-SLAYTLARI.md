# Sunum slaytları

Bu dosya sunumun tek kaynağıdır. `python scripts/build-slides.py` komutu buradan `teslim/Bayes-Vault-Sunum.pptx` dosyasını üretir. Metni burada değiştir, komutu yeniden çalıştır. Grafiklerdeki sayılar `docs/deney-sonuclari.json` dosyasından okunur.

**Kısa rota (yaklaşık 18 dakika; gösterimi 5 dakikada tutarsan 17):** 5, 7 ve 10. slaytları atla. 5 ve 7'nin içeriği canlı gösterimde zaten görülüyor. 11, 12 ve 13. slaytları atlama: yönerge arayüzün, teknik altyapının ve karşılaşılan sorunların sunumda açıklanmasını istiyor.

## 1. Bayes’s Vault

- Düzen: kapak
- Süre: 0,5 dk
- Yerleşim: Solda başlık ve künye, sağda oyunun kadranı.

### Slaytta

Bazen yalan söyleyen bir kasayı olasılıkla açmak

İrem Aydın, 2544001003

SSD 1214 Matematiksel Düşünme ile Dijital Modelleme
2026–2027 Güz, Öğr. Gör. Mehmet Nuri Öğüt

## 2. Kanıtı tartmak ve ne kadar emin olduğunu bilmek zordur

- Düzen: kolon
- Süre: 1 dk
- Yerleşim: Üstte problem cümlesi, altta üç hedef kitle yan yana.

### Slaytta

Bayes kuralı ikisini de çözer. Ancak formül olarak öğretildiğinde öğrenci hesabı yapar, inancının neden değiştiğini görmez.

#### Öğrenciler
Koşullu olasılığı sezgiye dönüştürmek isteyen lise ve üniversite öğrencileri

#### Öğretmenler
Bütün sınıfa aynı örneği çözdürmek isteyen olasılık ve istatistik öğretmenleri

#### Oyuncular
Şansla beceriyi ayıran mantık oyunlarını sevenler

## 3. Tuş dene, kuralı bul, güvenini söyle

- Düzen: gorsel
- Süre: 1 dk
- Yerleşim: Solda dört adım, sağda büyük oyun ekranı.

### Slaytta

1. Kasa, 24 tuşu gizli bir kurala göre kabul eder ya da reddeder.
2. Her yanıt belirli bir olasılıkla terstir.
3. Her soru enerji harcar.
4. Sonunda bir kural ve güven yüzdesi bildirirsin.

## 4. Her yanıt bütün olasılıkları Bayes kuralıyla değiştirir

- Düzen: formul
- Süre: 1,5 dk
- Yerleşim: İki formül yan yana, altında simgelerin anlamı.

### Slaytta

#### Gürültülü sinyal
= P(Kabul | h, x) = θ(x)·(1 − ε) + (1 − θ(x))·ε
θ: kuralın tuşu kabul etme olasılığı. ε: yanıtın ters çevrilme olasılığı.

#### Güncelleme
= P(h | e) = P(e | h)·P(h) ÷ P(e)
P(e) bütün kuralların toplamıdır ve olasılıkları 1’e tamamlar.

Çarpımlar logaritma uzayında yapılır; aynı sinyal 5.000 kez gelse de dağılım bozulmaz.

## 5. Elle çözüm: tuş 6, kasa Kabul diyor

- Düzen: tablo
- Süre: 1,5 dk
- Yerleşim: Hesap tablosu üstte, tek satırlık sonuç altta.

### Slaytta

| Kural | Önsel | P(Kabul \| kural) | Çarpım | Sonsal |
|---|---|---|---|---|
| Çift, 3’ün katı, 24’ün böleni | 1/6 | 0,9 | 0,1500 | 0,3000 |
| Asal, 13 ve üzeri, 8–17 arası | 1/6 | 0,1 | 0,0167 | 0,0333 |
| Altı kuralın toplamı | 1 | | 0,5000 | 1 |

Aynı tuş ikinci kez denenip Ret gelirse bütün ağırlıklar 0,03 olur ve her kural yeniden 1/6’ya döner.

## 6. İyi soru, belirsizliği en çok azaltması beklenen sorudur

- Düzen: formul
- Süre: 1,5 dk
- Yerleşim: EIG ve verimlilik yan yana, güven puanı altta.

### Slaytta

#### Beklenen bilgi kazancı
= EIG(x) = H(E | x) − Σ P(h)·H(E | h, x)
Yanıtın toplam belirsizliğinden gürültünün payı çıkarılır. Birim: bit.

#### Verimlilik puanı
= η = (EIG ÷ enerji) ÷ en iyi sorgununki
Karşılaştırma, sonuç görülmeden önce yapılır.

Güven puanı 2co − c² olduğu için en kazançlı strateji, gerçek inancını söylemektir.

## 7. Yedi yanıtın yedisi de yalandı, kasa yine açıldı

- Düzen: sayilar
- Süre: 1 dk
- Yerleşim: Yedi yanıt tek satırda, altında iki büyük olasılık ve sonuç cümlesi.

### Slaytta

| 24 | 1 | 23 | 2 | Kalibrasyon | 10 | Kalibrasyon |
|---|---|---|---|---|---|---|
| Ret | Ret | Kabul | Ret | Ret | Kabul | Ret |

#### %95,7
olasılıkla kasa ters konuşuyor

#### %91,8
olasılıkla kural “24’ün bölenleri”

Hep yalan söyleyen kaynak, yazı tura atandan daha bilgilendiricidir.

## 8. Canlı gösterim

- Düzen: kolon
- Süre: 6 dk
- Yerleşim: Koyu zemin, dört adım yan yana. Gösterim sırasında oyun penceresine geç.

### Slaytta

#### Temel kasa
Vaka 5: bir yalana rağmen kasa açılıyor.

#### Adım dökümü
0,3 × 0,9 ÷ 0,42 = 0,6429 hesabı ekranda.

#### Aldatıcı kasa
Vaka 22: yedi yalandan doğru sonuç çıkıyor.

#### Doğrulama
1.000 vakalık simülasyon canlı çalışıyor.

## 9. Bilgiye göre soru seçmek üç kasada da rastgeleyi geçti

- Düzen: cubuk
- Süre: 1 dk
- Yerleşim: Üç kasa için ikişer çubuk, sayılar çubukların ucunda.

### Slaytta

Doğru açılan kasa oranı, strateji ve kasa başına 5.000 vaka. Standart hata en çok 0,63 puan. EIG stratejisinin ortalama güveni %92,5, %85,3 ve %83,7.

## 10. Gürültüyü az sanan model fazla emin olur

- Düzen: cizgi
- Süre: 1 dk
- Yerleşim: Solda geniş çizgi grafik, sağda üç sınırlılık.

### Slaytta

- Gerçek ε 0,38 ise doğruluk %53,6, güven %73,2
- Gerçek kural listede yoksa model bunu fark etmez
- Seçim yalnızca bir adım ileriye bakar

## 11. Arayüzde parlak olan her şey bir olasılıktır

- Düzen: tablo
- Süre: 1 dk
- Yerleşim: Karar ve gerekçe tablosu, altında kullanıcı denemesi.

### Slaytta

| Tasarım kararı | Neden |
|---|---|
| Kural halkalarından oluşan kadran | Hangi tuşun iyi soru olduğunu formülsüz gösterir |
| Tek pirinç aksan, koyu petrol zemin | Aksan yalnızca olasılık ve eylem için kullanılır |
| Önce seç, sonra sor | Enerji harcanmadan kuralların tahmini görünür |
| Kör mod | Olasılıkları gizler, hesabı öğrenciye bırakır |
| Duruma göre değişen hatırlatma | Yalanın sıklığını ve erken kapatmayı o anda bildirir |

Beş kişilik denemede ikisi kasayı açtı, ikisi yanlış kuralla kapattı, biri bıraktı. Hatırlatma ve erken kapatma uyarısı bunun üzerine eklendi.

## 12. Matematik arayüzden bağımsız çalışır

- Düzen: tablo
- Süre: 0,75 dk
- Yerleşim: Modül tablosu, altında teknoloji cümlesi.

### Slaytta

| Modül | Görevi |
|---|---|
| mathEngine.js | Bayes, entropi, EIG ve puan; saf fonksiyonlar |
| levels.js | Kurallar, önseller, gürültü ve enerji |
| gameState.js | Oyun akışı ve sinyal üretimi |
| simulation.js | Monte Carlo deneyleri |
| ui klasörü | SVG kadran, grafikler ve sayfalar |

Vanilla JavaScript ve SVG, çalışma anında dış kütüphane yok. Her yüklemede testler çalışır, geçerse site yayınlanır.

## 13. Geliştirme sırasında dört sorun çözüldü

- Düzen: kolon
- Süre: 1 dk
- Yerleşim: Dört sorun ve çözüm yan yana.

### Slaytta

#### Hassas okuma
İlk formül ε = 0,5’te süreksizdi. Yerine üç okumanın çoğunluğu geldi: 3ε² − 2ε³

#### Güven puanı
Brier kaybı, zayıf kuralı sıfır güvenle seçmeyi ödüllendirir. 2co − c² bunu önler.

#### Zorluk sırası
Simülasyon, Gürültülü kasanın Aldatıcı’dan zor olduğunu gösterdi. Ayarlar değişti.

#### Tek dosya
Klasör adında boşluk ya da Türkçe harf olunca derleme çöküyordu. Yol dönüşümü düzeltildi.

## 14. Burada ipucunun güvenilirliği de bir bilinmeyendir

- Düzen: tablo
- Süre: 1 dk
- Yerleşim: Üç ürünle karşılaştırma, altta kaynak satırı.

### Slaytta

| Ürün | Ne yapıyor | Bayes’s Vault’un farkı |
|---|---|---|
| Wordle ve WordleBot | Biten oyunu beceri ve şans açısından puanlar | Yanıtlar gürültülü, analiz her adımda açık |
| Bayes Academy | Bayes ağlarını öğreten eğitsel oyun | Kısa vakalar; soru seçimi ve güven ayrı puanlanır |
| The 7th Patient | Lise için Bayes ağı ve yapay zekâ oyunu | Kaynağın güvenilirliği çıkarımın parçası |

Kaynaklar: NME (2022); Sotala, Helsinki Üniversitesi yüksek lisans tezi (2015); Pynadath ve ark., The 7th Patient

## 15. Oyun ücretsiz, sınıf aracı ücretli

- Düzen: tablo
- Süre: 1 dk
- Yerleşim: Üç paketlik gelir tablosu, altında ilk sınama.

### Slaytta

| Paket | İçerik | Gelir |
|---|---|---|
| Bireysel | Üç kasa, kör mod, vaka paylaşımı | Ücretsiz |
| Sınıf (planlanan) | Öğretmen ekranı, grup sonuçları, güven–doğruluk raporu | Dönemlik abonelik |
| Kurum (planlanan) | Tanı, kalite kontrol ve arıza bulma senaryoları | Proje bedeli |

İlk sınama: üç öğretmenle birer ders saatlik pilot ve ödeme isteği görüşmesi.

## 16. Kanıt inancını ne kadar değiştirmeli?

- Düzen: kapanis
- Süre: 0,5 dk
- Yerleşim: Koyu zemin, büyük soru, altta sıradaki adımlar.

### Slaytta

Bayes’s Vault bu soruya her hamlede sayıyla yanıt verir, hesabını da gösterir.

Sıradaki adımlar: düzeltilmiş sürümün yeni denemesi, öğretmen ekranı, kendi kural setini tanımlama

## 17. Olası sorular: epsilon ve EIG

- Düzen: soru
- Süre: 0 dk
- Yerleşim: Yedek slayt. Dört soru, ikişerli iki satır.

### Slaytta

#### ε tam olarak neyi ölçer?
Kasanın doğru yanıtı ters çevirme olasılığını. 0,5 bilgisizdir; 0,9 ise tersinden okununca 0,1 kadar bilgilidir.

#### ε yanlış bilinirse ne olur?
Gerçekte 0,38 iken 0,28 varsayılırsa doğruluk %53,6, güven %73,2 olur.

#### En yüksek EIG en iyi seçim mi?
Tek adım için evet. Bütün oyun için kanıt yok; tam plan dinamik programlama ister.

#### Entropi nasıl artabiliyor?
EIG iki yanıtın ortalamasıdır. Şaşırtıcı tek bir yanıt, güçlü görünen kuralı zayıflatabilir.

## 18. Olası sorular: güven puanı ve kod

- Düzen: soru
- Süre: 0 dk
- Yerleşim: Yedek slayt. Dört soru, ikişerli iki satır.

### Slaytta

#### Brier puanıyla ilişkisi ne?
S = o − (c − o)². Brier kaybına doğru yanıt için 1 puan eklenir; en iyi güven yine c = p’dir.

#### Model kalibre mi?
Ortalamada evet: %92,5 güven, %92,5 doğruluk. Güven dilimlerine göre ayrıca ölçülmedi.

#### Güncelleme kodda nerede?
mathEngine.js, updateBelief: log önsel ile log olabilirlik toplanır, normalizeLog toplamı 1 yapar.

#### Yeni kural nasıl eklenir?
levels.js dosyasına θ fonksiyonu yazılır. Testler başka bir kuralın aynısı ya da tersi olmadığını denetler.
