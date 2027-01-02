# Doğrulama ve yayın rehberi

Komutlar `bayes-vault` klasörünün içinde, sırayla çalıştırılır. Windows PowerShell, macOS ve Linux'ta aynıdır; fark olan yerler belirtilmiştir.

## 1. Diff kontrolü

`kod-degisiklikleri.diff` dosyasını `bayes-vault` klasörünün yanına koy, içine değil.

```bash
git apply --check -R -p2 ../kod-degisiklikleri.diff
```

| Çıktı | Anlamı |
|---|---|
| Hiçbir şey yazmaz | Bütün değişiklikler pakette var |
| `patch does not apply` | Adı yazan dosya eksik ya da sonradan değişmiş |

Komut dosyaları değiştirmez, yalnızca denetler. Diff'i zip ile birlikte gönderilen çiftle kullan; eski diff yeni zip ile, yeni diff eski zip ile eşleşmez. `src/` ya da `scripts/` içinde kendin değişiklik yaptıktan sonra bu kontrol doğal olarak hata verir.

Diff yalnızca kodu kapsar. Belgeler, README, `dist` ve `teslim` diff'te yoktur; onların kaynağı zip dosyasıdır.

## 2. Test ve derleme

```bash
node --version
npm test
npm install
npm run build
npm test
node scripts/repo-kontrol.mjs
```

Beklenenler:

- `node --version` v20 ya da üstü
- `npm test` sonunda `pass 30` ve `fail 0`
- `npm run build` sonunda `dist/bayes-vault.html yazıldı`
- `repo-kontrol` sonunda `Depo yüklemeye hazır.`

İki farklı SHA-256 değeri vardır:

- **Kaynak özeti:** `dist` dosyasının başındaki `kaynak-ozeti` satırı. `src/` ve `index.html` içeriğinden hesaplanır. `npm test` bunu güncel kaynakla karşılaştırır.
- **Dosyanın kendi özeti:** `dist` dosyasının kopyalanırken bozulmadığını gösterir. `repo-kontrol` ekrana yazar. Elle hesaplamak için Windows'ta `Get-FileHash dist/bayes-vault.html`, macOS'ta `shasum -a 256 dist/bayes-vault.html` kullanılır.

## 3. Rapor ve sunum

```bash
python -m pip install -r requirements-belgeler.txt
python scripts/build-report.py
python scripts/build-slides.py
```

macOS'ta `python` yerine `python3` yazman gerekebilir. Çalıştırmadan önce Word ve PowerPoint'te açık olan dosyaları kapat.

- [ ] Çıktıda `UYARI: raporda [DOLDURULACAK]` satırı yok
- [ ] PDF'te 4. bölümün formülleri görünüyor
- [ ] Word dosyasında formüller görünüyor
- [ ] PowerPoint 16 slayt, grafikler ve konuşmacı notları yerinde

## 4. Gizli bilgi kontrolü

`.gitignore` kurtarma kodu, `.env` ve anahtar dosyalarını dışarıda bırakır. Yine de bu dosyaları proje klasöründe hiç tutma.

`github-recovery-codes.txt` proje klasöründeyse şimdi klasörün dışına taşı; en iyisi bir parola yöneticisine kaydetmektir.

Dosya daha önce GitHub'a yüklendiyse silmek yetmez, çünkü geçmişte kalır:

1. GitHub'da **Settings → Password and authentication → Recovery codes** bölümünden yeni kod üret. Eski kodlar geçersiz olur.
2. Depoyu sil, temiz klasörden yeniden oluştur. Teslim edilmiş bir bağlantın varsa adresin aynı kalması için depo adını değiştirme.
3. `node scripts/repo-kontrol.mjs` komutunda geçmiş kontrolü `TAMAM` olmalı.

## 5. GitHub ve Pages

**Durum, 2 Ocak 2027:** Depo ve site yayında; aşağıdaki ilk kurulum adımları yapılmıştır. Bundan sonra yalnızca 5. adımdaki güncelleme komutları gerekir.

Dosyaları GitHub'ın web sayfasına sürükleyerek yükleme. Nokta ile başlayan `.github` ve `.gitignore` bu yolla atlanabiliyor; `.github` olmadan site yayınlanmaz.

1. GitHub'da `bayes-vault` adlı, boş ve herkese açık bir depo oluştur. README ya da lisans ekleme seçeneklerini işaretleme.
2. Depoyu bağla ve yükle:

   ```bash
   git init -b main
   git add .
   git status
   git commit -m "Bayes's Vault ilk sürüm"
   git remote add origin https://github.com/iremaydin2909-create/bayes-vault.git
   git push -u origin main
   ```

3. Depoda **Settings → Pages → Source** alanını **GitHub Actions** yap.
4. **Actions** sekmesinde ilk çalıştırma kırmızıysa aç ve **Re-run all jobs** de.
5. Yeşil olunca adresi README'deki ve rapordaki yer tutuculara yaz, raporu yeniden üret, yeniden yükle:

   ```bash
   python scripts/build-report.py
   npm test
   node scripts/repo-kontrol.mjs
   git add .
   git commit -m "Yayın bağlantıları eklendi"
   git push
   ```

## 6. Yayın sonrası bağlantı testi

Kök adres: https://iremaydin2909-create.github.io/bayes-vault/

Bağlantıları gizli pencerede aç. Beşi de 2 Ocak 2027'de canlı sitede denendi ve beklenen sonucu verdi.

| Adresin sonu | Beklenen |
|---|---|
| `/` | Oyun açılır, adrese `kasa` ve `vaka` eklenir |
| `/?kasa=temel&vaka=5` | Temel kasa, vaka no 5; tuş 2 Kabul, tuş 4 Ret verir |
| `/?kasa=aldatici&vaka=22` | Aldatıcı kasa, vaka no 22; tuş 24 Ret verir |
| `/?kasa=aldatici&vaka=22&kor=1` | Aynı kasa, Kör mod işaretli, olasılıklar gizli |
| `/?kasa=yanlis&vaka=abc` | Hata vermez; Temel kasa ve rastgele vaka açılır |

- [ ] Telefonda yatay kaydırma yok
- [ ] Doğrulama sayfasındaki bütün satırlar "Geçti"
- [ ] Depo bağlantısı da gizli pencerede açılıyor
