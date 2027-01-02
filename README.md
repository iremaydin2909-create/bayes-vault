# Bayes's Vault

Bazen yalan söyleyen bir kasaya karşı oynanan olasılıksal çıkarım oyunu. Kasa 1–24 arası tuşları gizli bir kurala göre kabul eder ya da reddeder. Oyuncu sınırlı enerjiyle tuş dener, sinyallerden kuralı çıkarır, sonunda bir kural ve ne kadar emin olduğunu bildirir.

![Oyun ekranı](docs/ekran.png)

**İrem Aydın, 2544001003**
SSD 1214 Matematiksel Düşünme ile Dijital Modelleme, 2026–2027 Güz, Öğr. Gör. Mehmet Nuri Öğüt

| Bağlantı | Adres |
|---|---|
| Canlı uygulama | [https://iremaydin2909-create.github.io/bayes-vault/](https://iremaydin2909-create.github.io/bayes-vault/) |
| Kaynak kod | [https://github.com/iremaydin2909-create/bayes-vault](https://github.com/iremaydin2909-create/bayes-vault) |
| Örnek vakalar | [Temel, vaka 5](https://iremaydin2909-create.github.io/bayes-vault/?kasa=temel&vaka=5) ve [Aldatıcı, vaka 22](https://iremaydin2909-create.github.io/bayes-vault/?kasa=aldatici&vaka=22) |

**Problem:** İnsanlar gürültülü bilgiyle karar verirken hem kanıtı yanlış tartar hem ne kadar emin olduklarını yanlış ölçer. Bayes kuralı bunu düzeltir, ama formül olarak öğretildiğinde sezgiye dönüşmesi zordur.
**Hedef kitle:** Olasılık dersi alan lise ve üniversite öğrencileri, öğretmenleri ve mantık oyunu sevenler.

## Çalıştırma

**Kurulumsuz:** `dist/bayes-vault.html` dosyasına çift tıkla. İnternet gerekmez.

**Kaynak koddan:** Node.js 20 ya da üstü gerekir. Oyunun çalışma anında dış bağımlılığı yoktur.

```bash
node --version   # v20 ya da üstü olmalı
npm start        # http://localhost:8080, durdurmak için Ctrl+C
npm test         # matematik ve oyun testleri
npm run experiment   # rapordaki deneyleri yeniden üretir
```

`src/` ya da `index.html` değiştiyse tek dosyalık sürümü yenile:

```bash
npm install
npm run build    # dist/bayes-vault.html
```

`npm test`, `dist` dosyası eski kaldıysa bunu bildirir. 8080 portu doluysa `PORT` ortam değişkeniyle başka bir port seç.

`index.html` dosyasını doğrudan açmak çalışmaz; tarayıcılar ES modüllerini `file://` üzerinden yüklemez.

## Rapor ve sunum dosyaları

Hazır dosyalar `teslim/` klasöründedir. Metni değiştirmek için `docs/PROJE-RAPORU.md` ya da `docs/SUNUM-SLAYTLARI.md` dosyasını düzenle, sonra çalıştır (Python 3.10 ya da üstü):

```bash
python -m pip install -r requirements-belgeler.txt
python scripts/build-report.py   # DOCX, Chrome ya da Edge varsa PDF
python scripts/build-slides.py   # PPTX, düzenlenebilir grafiklerle
```

Betikler `teslim/` içindeki dosyaların üzerine yazar. Word ya da PowerPoint'te elle yaptığın değişiklikler kaybolmasın diye metni Markdown'da değiştir.

## Nasıl oynanır

1. Kasa seç: Temel, Gürültülü ya da Aldatıcı.
2. Kadrandan bir tuş seç. Her halka bir kuraldır; parlaklığı o kuralın olasılığıdır. Parlak halkaları ikiye bölen tuş en çok bilgiyi verir.
3. "Sor" 1 enerji harcar. "Hassas sor" 2 enerji harcar ve üç okumanın çoğunluğunu verir.
4. Aldatıcı kasada "Kalibrasyon", doğru yanıtı bilinen bir soruyla kasanın karakterini sınar.
5. Bir kural ve güven seç, kasayı aç.

**Kör mod** olasılıkları gizler; hesabı kendin yaparsın. **Vaka no** aynı kasayı başkasıyla paylaşmanı sağlar: `?kasa=aldatici&vaka=22`

Klavye: kadranda ok tuşlarıyla gez, Enter ile seç, seçili tuşta Enter ile sor.

## Matematiksel özet

| Nicelik | Bağıntı |
|---|---|
| Sinyal | P(Kabul \| h, m, x) = θ_h(x)(1 − ε_m) + (1 − θ_h(x))ε_m |
| Bayes güncellemesi | P(h, m \| e) = P(e \| h, m, x)·P(h, m) / P(e \| x) |
| Entropi | H(P) = −Σ P log₂ P |
| Beklenen bilgi kazancı | EIG(x) = H(E \| x) − Σ P(h, m)·H(E \| h, m, x) |
| Verimlilik | η = (EIG/maliyet) / max(EIG/maliyet) |
| Güven puanı | S = 2co − c² |

Türetimler, varsayımlar ve elle çözülmüş örnekler: [docs/MATEMATIK.md](docs/MATEMATIK.md)

## Doğrulama

`npm test` 30 test çalıştırır: dört elle çözülmüş örnek, dört değişmez özellik, sayısal sınır durumları, oyun kuralları, strateji karşılaştırması ve paket bütünlüğü (import/export eşleşmesi, `dist` güncelliği, belgelerdeki sayılar). Aynı örnekler uygulamanın Doğrulama sayfasında da canlı hesaplanır.

5.000 vakalık Monte Carlo sonuçları (`docs/deney-sonuclari.json`):

| Kasa | En yüksek EIG | Rastgele | EIG stratejisinin ortalama güveni |
|---|---|---|---|
| Temel | %92,5 | %80,8 | %92,5 |
| Gürültülü | %85,5 | %77,0 | %85,3 |
| Aldatıcı | %83,6 | %73,1 | %83,7 |

## Dosya ağacı

`A` alfa kapsamı, `N` nihai sürümde eklenen.

```
bayes-vault/
├── index.html                     A
├── package.json                   A
├── package-lock.json              N
├── LICENSE
├── README.md                      A
├── src/
│   ├── mathEngine.js              A  Bayes, entropi, EIG, puan (saf fonksiyonlar)
│   ├── levels.js                  A  kurallar ve kasalar
│   ├── gameState.js               A  enerji, sorgu, sinyal, kasa açma
│   ├── rng.js                     A  tohumlu rastgele sayı
│   ├── examples.js                A  elle çözülmüş örnekler
│   ├── simulation.js              N  Monte Carlo
│   ├── main.js                    A
│   ├── styles.css                 A
│   ├── fonts/                     A  Barlow (OFL lisansı)
│   └── ui/
│       ├── dom.js                 A
│       ├── dial.js                A  SVG kadran
│       ├── gameView.js            A
│       ├── guidance.js            N  oyun içi hatırlatma ve uyarılar
│       ├── charts.js              N  entropi ve kapasite grafikleri
│       ├── proofView.js           N  Doğrulama sayfası
│       └── modelView.js           N  Model sayfası
├── tests/
│   ├── mathEngine.test.mjs        A
│   ├── gameState.test.mjs         A
│   └── paket.test.mjs             N  import/export, dist ve belge denetimi
├── scripts/
│   ├── serve.mjs                  A  yerel sunucu
│   ├── build-single.mjs           N  tek dosyalık sürüm
│   ├── source-hash.mjs            N  dist güncellik özeti
│   ├── repo-kontrol.mjs           N  yükleme öncesi gizli bilgi ve dist denetimi
│   ├── experiment.mjs             N  rapor deneyleri
│   ├── build-report.py            N  DOCX ve PDF rapor
│   └── build-slides.py            N  PPTX sunum
├── requirements-belgeler.txt      N  yalnızca rapor ve sunum için
├── dist/bayes-vault.html          N
├── teslim/                        N  rapor (PDF, DOCX) ve sunum (PPTX)
├── docs/
│   ├── MATEMATIK.md               A
│   ├── ALFA-VE-YOL-HARITASI.md    A
│   ├── PROJE-RAPORU.md            N  raporun kaynağı
│   ├── SUNUM-SLAYTLARI.md         N  sunumun kaynağı
│   ├── SUNUM-SAVUNMA.md           N  gösterim, yedek vakalar ve soru kartları
│   ├── KONUSMA-METNI.md           N  slayt sırasına göre kısa konuşma
│   ├── KULLANICI-DENEMESI.md      N  deneme kaydı ve rapora işleme
│   ├── RAPOR-TASLAKLARI.md        N  raporun 12 ve 13. bölümü için taslak
│   ├── TESLIM-REHBERI.md          N  doğrulama ve yayın komutları
│   ├── deney-sonuclari.json       N
│   └── ekran.png, tahta.png,      N
│       kadran.png, duyarlilik.png
└── .github/workflows/pages.yml    N  test + yayın
```

## GitHub'a yükleme ve yayınlama

Git kurulu olmalı. İş akışı testleri çalıştırır; test kalırsa site yayınlanmaz.

1. GitHub'da `bayes-vault` adlı boş ve herkese açık bir depo oluştur.
2. Bu klasörde çalıştır:

   ```bash
   node scripts/repo-kontrol.mjs
   git init -b main
   git add .
   git status
   git commit -m "Bayes's Vault ilk sürüm"
   git remote add origin https://github.com/iremaydin2909-create/bayes-vault.git
   git push -u origin main
   ```

   `git status` listesinde tanımadığın bir dosya varsa commit etme. GitHub kurtarma kodlarını ve parolaları bu klasörde tutma.

3. Depoda **Settings → Pages → Build and deployment → Source** alanını **GitHub Actions** yap.
4. İlk çalıştırma, Pages henüz açık olmadığı için kırmızı görünebilir. **Actions** sekmesinde o çalıştırmayı açıp **Re-run all jobs** de. Yeşil olunca site `https://iremaydin2909-create.github.io/bayes-vault/` adresinde yayınlanır.

Sonraki değişikliklerde `node scripts/repo-kontrol.mjs`, `git add .`, `git commit -m "Açıklama"` ve `git push` yeterlidir; site kendiliğinden yenilenir.

Ayrıntılı doğrulama ve bağlantı testleri: [docs/TESLIM-REHBERI.md](docs/TESLIM-REHBERI.md)

## Lisans

Kod MIT, Barlow yazı tipi SIL Open Font License 1.1 ile lisanslıdır.
