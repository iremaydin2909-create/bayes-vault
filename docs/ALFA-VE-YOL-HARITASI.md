# Alfa ve nihai teslim

| Yönergede istenen | Alfa, 8 Ocak 2027 Cuma | Nihai, 11 Ocak 2027 Pazartesi 23.59 |
|---|---|---|
| Fikir, problem, hedef kitle | README'nin ilk bölümü | `teslim/Bayes-Vault-Proje-Raporu` |
| Matematiksel model | `docs/MATEMATIK.md`, `src/mathEngine.js` | Aynı + duyarlılık deneyleri |
| Arayüz | Kadran, kural çubukları, sorgu, kasa açma | + entropi grafiği, adım dökümü, Doğrulama, Model, kör mod |
| Kasalar | Temel ve Gürültülü | + Aldatıcı |
| Test | Elle çözülmüş ilk iki örnek | Bütün testler + Monte Carlo |
| Yayın | GitHub deposu | GitHub Pages + tek dosyalık sürüm |
| Sunum | | `teslim/Bayes-Vault-Sunum.pptx` |

Depodaki kod nihai kapsamı içerir. Alfa tesliminde aynı sürüm gösterilebilir.

## Alfa kontrol listesi: 8 Ocak 2027

- [x] `node scripts/repo-kontrol.mjs` sorun bulmadı, kurtarma kodları proje klasöründe değil
- [x] Depo GitHub'a yüklendi, bağlantı gizli pencerede açılıyor
- [x] Actions sekmesindeki iş akışı yeşil, Pages adresi açılıyor
- [ ] `npm test` kendi bilgisayarında sıfır hata veriyor
- [ ] Temel kasada bir vaka baştan sona oynandı
- [ ] Bir güncelleme kâğıt üzerinde hesaplanıp ekrandakiyle karşılaştırıldı
- [ ] Bu dosyadaki yol haritası gösterildi
- [ ] Teslim sayfasına depo bağlantısı ve `dist/bayes-vault.html` yüklendi, onay ekranı kaydedildi
- [ ] Öğretim görevlisinin geri bildirimi not edildi

## 8–11 Ocak arası

- [ ] Alfa geri bildirimi işlendi
- [x] `docs/KULLANICI-DENEMESI.md` ile en az 5 kişilik deneme yapıldı, sonuçlar `docs/PROJE-RAPORU.md` 6. bölüme yazıldı
- [x] Rapordaki üç `[DOLDURULACAK]` alanı `docs/RAPOR-TASLAKLARI.md` yardımıyla dolduruldu, README'deki `[EKLE]` alanları yazıldı
- [ ] `src/` değiştiyse `npm run build` çalıştırıldı
- [ ] `python scripts/build-report.py` ve `python scripts/build-slides.py` yeniden çalıştırıldı
- [ ] `npm test` sıfır hata veriyor, son hali GitHub'a yüklendi

## Nihai teslim kontrol listesi: 11 Ocak 2027, 23.59

| Yönergedeki teslim | Dosya ya da bağlantı | Tamam |
|---|---|---|
| Dijital ürün, çalışır durumda | `dist/bayes-vault.html` ve Pages adresi | [ ] |
| Detaylı proje raporu | `teslim/Bayes-Vault-Proje-Raporu.pdf` ve `.docx` | [ ] |
| Proje sunum dosyası | `teslim/Bayes-Vault-Sunum.pptx` | [ ] |
| GitHub kaynak kodları | Depo bağlantısı | [ ] |
| README dosyası | `README.md` | [ ] |
| Erişim bağlantısı | GitHub Pages adresi | [ ] |

Yeniden yükleme sırası:

- [ ] Bütün nihai dosyalar tek klasörde hazır ve açılıp kontrol edildi
- [ ] Alfa teslimi ancak bundan sonra geri alındı; arada hiçbir teslim kayıtlı görünmez
- [ ] Nihai dosyalar hemen yüklendi ve teslim gönderildi
- [ ] Yüklenen dosyalar teslim sayfasından indirilip açıldı, onay ekranı kaydedildi
- [ ] Bu işlem son saate bırakılmadı; hedef 11 Ocak 18.00

Son kontroller:

- [ ] PDF açıldı, formüller ve ekran görüntüsü görünüyor
- [ ] Sunum, gösterimin yapılacağı bilgisayarda açıldı

## Sunum günü

- [ ] `dist/bayes-vault.html` masaüstünde ve USB bellekte
- [ ] Gösterim süre tutularak en az iki kez prova edildi
- [ ] `docs/SUNUM-SAVUNMA.md` sonundaki beş soru ekrana bakmadan yanıtlandı

## Dersten sonra

1. Öğretmen için sınıf ekranı: aynı vakayı oynayan grubun güven–doğruluk grafiği
2. Kendi kural setini tanımlama (tıbbi test, kalite kontrol, arıza bulma)
3. Gürültü düzeyini de veriden tahmin eden model
4. Birden çok adım ileri bakan sorgu planlayıcı
5. İngilizce arayüz
