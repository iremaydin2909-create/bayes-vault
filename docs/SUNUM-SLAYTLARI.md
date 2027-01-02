# Sunum slaytları

Bu dosya sunumun tek kaynağıdır. `python scripts/build-slides.py` komutu buradan `teslim/Bayes-Vault-Sunum.pptx` dosyasını üretir. Metni burada değiştir, komutu yeniden çalıştır. Grafiklerdeki sayılar `docs/deney-sonuclari.json` dosyasından okunur.

Slaytta yalnızca konuşmayı hatırlatan kısa ifadeler vardır. Söylenecek tam metin her slaytın notundadır. Sunum 1–13 arası sırayla ilerler, hiçbir slayt atlanmaz. 14, 15 ve 16 yedektir; yalnızca soru gelirse ya da gösterim çalışmazsa açılır.

## 1. Bayes’s Vault

- Düzen: kapak
- Süre: 0,5 dk
- Yerleşim: Solda başlık ve künye, sağda oyunun kadranı.

### Slaytta

Bazen yalan söyleyen bir kasayı açmak

İrem Aydın, 2544001003

SSD 1214 Matematiksel Düşünme ile Dijital Modelleme
2026–2027 Güz, Öğr. Gör. Mehmet Nuri Öğüt

## 2. Bir bilgi geldi, iki soru var

- Düzen: ikili
- Süre: 1 dk
- Yerleşim: İki büyük soru yan yana, altında üç hatırlatıcı.

### Slaytta

#### Fikrimi ne kadar değiştirmeliyim?

#### Şimdi ne kadar eminim?

- Kusurlu bilgi: test, haber, tanık
- Formül var, nedeni görünmüyor
- Öğrenciler, öğretmenler, oyuncular

## 3. Kasanın gizli bir kuralı var

- Düzen: gorsel
- Süre: 1 dk
- Yerleşim: Solda dört kısa hatırlatıcı, sağda büyük oyun ekranı.

### Slaytta

- 24 tuş: Kabul ya da Ret
- Yanıt bazen ters
- Her soru enerji harcar
- Parlak halka, olası kural

## 4. Her yanıt bütün olasılıkları değiştirir

- Düzen: formul
- Süre: 1,5 dk
- Yerleşim: İki formül alt alta, altta iki hatırlatıcı.

### Slaytta

#### Kasanın yanıtı
= P(Kabul | h, x) = θ(x)·(1 − ε) + (1 − θ(x))·ε
θ: kuralın kabul olasılığı, ε: yanıtın ters çevrilme olasılığı

#### Bayes kuralı
= P(h | e) = P(e | h)·P(h) ÷ P(e)
eski olasılık × yanıtın beklenmesi ÷ toplam

- Temel kasa: %90 doğru, %10 ters
- Logaritma: küçük sayılar kaybolmaz

## 5. İyi soru, bana en çok şey öğreten sorudur

- Düzen: denklem
- Süre: 1,5 dk
- Yerleşim: Sözle yazılmış denklem üç kutuda, altında formül ve iki hatırlatıcı.

### Slaytta

#### Toplam belirsizlik
H(E | x)

#### Gürültünün payı
Σ P(h)·H(E | h, x)

#### Öğreneceğim
EIG(x), bit

- Şansı değil, kararı puanlar
- %70 eminsem %70 derim

## 6. Canlı gösterim

- Düzen: gosterim
- Süre: 6 dk
- Yerleşim: Koyu zemin, üç adım; iki kasanın tuş sırası. Gösterim sırasında oyun penceresine geç.

### Slaytta

| Temel kasa, vaka 5 | 2 | 4 | 5 | 2 | 4 | 3 | 1 |
|---|---|---|---|---|---|---|---|
| Aldatıcı kasa, vaka 22 | 24 | 1 | 23 | 2 | Kalibrasyon | 10 | Kalibrasyon |

Doğrulama: 1.000 vaka

## 7. Temel kasada model %92,5 emin, %92,5 haklı

- Düzen: cubuk
- Süre: 1 dk
- Yerleşim: Üç kasa için ikişer çubuk, sayılar çubukların ucunda.

### Slaytta

Üç kasada da 8,5–11,7 puan önde (strateji ve kasa başına 5.000 vaka)

## 8. Ekranda parlak olan her şey bir olasılık

- Düzen: deneme
- Süre: 1 dk
- Yerleşim: Solda kadran, sağda beş kişilik denemenin sonucu ve yapılan değişiklik.

### Slaytta

#### 2
kasayı açtı

#### 2
yanlış kural

#### 1
bıraktı

- Kör mod: hesap öğrencide
- Sorun: yalan unutuluyor
- Eklendi: hatırlatma ve erken kapatma uyarısı

## 9. Matematik motoru arayüzden bağımsız

- Düzen: motor
- Süre: 0,75 dk
- Yerleşim: Bir motor kutusu üç kullanım yerine bağlanır, altında üç hatırlatıcı.

### Slaytta

#### Matematik motoru
Bayes, entropi, EIG, puan

#### Oyun

#### Testler

#### Simülasyon

- JavaScript ve SVG, dış kütüphane yok
- 30 test geçmezse site yayınlanmaz
- Yapay zekâ desteği; kontrol bende: kâğıt, test, kod

## 10. En öğretici sorun: hassas okuma

- Düzen: ikili
- Süre: 1 dk
- Yerleşim: İlk ve yeni formül yan yana, altında iki hatırlatıcı.

### Slaytta

#### İlk: hatayı yarıya indir
Yazı turadan bilgi çıkarıyordu

#### Yeni: üç oku, çoğunluğu al
3ε² − 2ε³; yazı tura yine yazı tura

- ε = 0,5: kasa yazı tura atıyor
- Zorluk sırası: Gürültülü, Aldatıcı’dan zor çıktı

## 11. İpucuna güvenebilir miyim?

- Düzen: ikili
- Süre: 1 dk
- Yerleşim: İki oyun yan yana, altında üç fark, en altta kaynaklar.

### Slaytta

#### Wordle
İpucu hep doğru

#### Bayes’s Vault
İpucu yalan olabilir

- Yalandan bilgi çıkarır
- Soru seçimini puanlar
- Dürüst güveni ödüllendirir

Benzer oyunlar: Bayes Academy (Sotala, 2015); The 7th Patient (Pynadath ve ark.)

## 12. Oyun ücretsiz, sınıf ekranı ücretli

- Düzen: tablo
- Süre: 1 dk
- Yerleşim: Üç satırlık paket tablosu, altında ilk adım.

### Slaytta

| Paket | Ne sunar | Gelir |
|---|---|---|
| Bireysel | Oyun | Ücretsiz |
| Sınıf (planlanan) | Güven ve doğruluk birlikte | Dönemlik abonelik |
| Kurum (planlanan) | Arıza bulma, kalite kontrol | Proje bedeli |

İlk adım: üç öğretmenle birer ders saati deneme

## 13. Kanıt inancımı ne kadar değiştirmeli?

- Düzen: kapanis
- Süre: 0,5 dk
- Yerleşim: Koyu zemin, büyük soru, altında tek cümle ve teşekkür.

### Slaytta

Her hamlede bir sayı, hesabıyla birlikte

Teşekkür ederim

## 14. Yedek: tuş 6 için elle çözüm

- Düzen: tablo
- Süre: 0 dk
- Yerleşim: Hesap tablosu, altında tek satırlık sonuç.

### Slaytta

| Kural | Önsel | P(Kabul \| kural) | Çarpım | Sonsal |
|---|---|---|---|---|
| Çift, 3’ün katı, 24’ün böleni | 1/6 | 0,9 | 0,1500 | 0,3000 |
| Asal, 13 ve üzeri, 8–17 arası | 1/6 | 0,1 | 0,0167 | 0,0333 |
| Altı kuralın toplamı | 1 | | 0,5000 | 1 |

Ardından Ret gelirse her kural 1/6’ya döner

## 15. Yedek: yedi yalandan doğru kural

- Düzen: sayilar
- Süre: 0 dk
- Yerleşim: Yedi yanıt tek satırda, altında iki büyük olasılık.

### Slaytta

| 24 | 1 | 23 | 2 | Kalibrasyon | 10 | Kalibrasyon |
|---|---|---|---|---|---|---|
| Ret | Ret | Kabul | Ret | Ret | Kabul | Ret |

#### %95,7
kasa ters konuşuyor

#### %91,8
kural: 24’ün bölenleri

## 16. Yedek: gürültüyü az sanan model

- Düzen: cizgi
- Süre: 0 dk
- Yerleşim: Solda geniş çizgi grafik, sağda iki sayı.

### Slaytta

- Gerçek ε 0,38 iken %53,6 haklı
- Ama %73,2 emin
