# Canlı gösterim ve jüri soruları

## Canlı gösterim (6 dakika; 5 ile 7 arasında esner)

İnternet olmasa da çalışması için `dist/bayes-vault.html` dosyasını masaüstünde hazır tut. Vaka numaraları aynı tuş sırasıyla her zaman aynı yanıtları verir.

| Süre | Adım |
|---|---|
| 0:00–2:00 | Temel kasa, vaka 5: tuş 2 ve 4 |
| 2:00–3:00 | "Neden bu posterior?" tablosu, C satırı sesli hesap |
| 3:00–4:00 | Kalan tuşlar 5, 2, 4, 3, 1 ve kasayı açma |
| 4:00–5:15 | Aldatıcı kasa, vaka 22 |
| 5:15–6:00 | Doğrulama sayfası, 1.000 vaka |

İlk 15 saniyede ne yapacağını söyle: "Kasanın kuralını sizinle birlikte bulacağız; ama bana yalan söyleyebilir." 5 dakika varsa son adımı atla. 7 dakika varsa bir izleyiciden Kör modda bir tuş seçmesini iste.

### 1. Temel kasa, vaka 5

Temel'i seç, vaka no alanına 5 yaz, "Vakayı aç"a bas. Bütün sorular normal okumadır.

| Sıra | Tuş | Kasanın yanıtı | Söylenecek |
|---|---|---|---|
| 1 | 2 | Kabul | Parlak halkaları ikiye böldüğü için bu tuşu seçtim. |
| 2 | 4 | Ret | Asal sayılar %64'e fırladı. Bu yanıt aslında yalan; oyunun sonunda göreceğiz. |
| 3 | 5 | Ret | Asal olsaydı 5 kabul edilirdi. Belirsizlik geçici olarak arttı. |
| 4 | 2 | Kabul | Aynı tuşu yeniden sormak gürültüyü bastırır. |
| 5 | 4 | Kabul | Aynı tuş bu kez Kabul dedi; ilk yanıtın etkisi silindi. |
| 6 | 3 | Kabul | Çift sayılar kuralı zayıfladı. |
| 7 | 1 | Kabul | E kuralı yaklaşık %97. |

2\. adımdan sonra dur ve "Neden bu posterior?" tablosunda C satırını yüksek sesle hesapla: 0,3 × 0,9 ÷ 0,42 = 0,6429. Kalan tuşlardan sonra E kuralını seç, güveni %97 yap ve kasayı aç.

### 2. Aldatıcı kasa, vaka 22

Tuşlar sırayla: 24, 1, 23, 2, Kalibrasyon, 10, Kalibrasyon (hepsi normal okuma). Bu vakada yedi yanıtın yedisi de terstir. Yine de E kuralı yaklaşık %92'ye çıkar, çünkü motor kasanın ters konuştuğunu da öğrenir.

Söylenecek cümle: "Sürekli yalan söyleyen bir kaynak, yazı tura atan bir kaynaktan daha bilgilendiricidir."

### 3. Yedek vakalar

Ana vaka takılırsa ya da bir izleyici "başka bir örnek göster" derse bunları kullan. Yanıtlar oyunun kendisinden alındı; tuşları bu sırayla ve bu okuma türüyle sor.

| Kasa, vaka | Okuma | Tuşlar ve yanıtlar | Sonuç | Ne için |
|---|---|---|---|---|
| Temel, 1 | Normal | 2 Ret, 21 Kabul, 9 Ret, 12 Ret | D, 13 ve üzeri: %97,2; 3 enerji kalır | En kısa gösterim, yalan yok |
| Temel, 4 | Normal | 2 Ret, 21 Ret, 9 Ret, 2 Ret, 18 Ret, 9 Kabul | F, 8 ile 17 arası: %95,2; 1 enerji kalır | Tuş 9'un ilk yanıtı yalan, ikinci soruş düzeltiyor |
| Aldatıcı, 7 | Normal | 24 Kabul, 2 Kabul, 1 Ret, 23 Ret, 3 Ret, 2 Kabul | A, çift sayılar: %91,5; 8 enerji kalır | Dürüst kasa; vaka 22 ile karşıtlık |
| Gürültülü, 2 | Hassas | 2 Kabul, 3 Kabul, 24 Kabul, 1 Kabul, 1 Kabul | E, 24'ün bölenleri: %91,9; 14 enerji kalır | Hassas okumanın değdiği kasa |

**Bir şey ters giderse**

| Durum | Yapılacak |
|---|---|
| Canlı site açılmıyor | Masaüstündeki `dist/bayes-vault.html` dosyasını aç |
| Yanlış tuşa bastın | Vaka numarasını yeniden yazıp "Vakayı aç"a bas; vaka baştan aynı başlar |
| Yanıt tablodakinden farklı | Tuş sırası ya da okuma türü farklıdır; vakayı yeniden aç |
| Kör mod açık kalmış | Onay kutusunu kaldır; vaka aynı numarayla baştan açılır |
| Bilgisayar çalışmıyor | 3 ve 15. slaytlardaki ekranlarla anlat |

### 4. Doğrulama sayfası

Elle çözülmüş ilk örneği göster, ardından "1.000 vaka oynat"a bas. Doğruluk ile ortalama güvenin yakınlığını vurgula.

## Olası sorular

### Epsilon ve EIG

**ε tam olarak neyi ölçer?**
Kasanın doğru yanıtı ters çevirme olasılığını. ε = 0 kusursuz, ε = 0,5 bilgisizdir. ε = 0,9 olan kasa tersinden okununca ε = 0,1 kadar bilgi verir.

**EIG formülünü sözle açıklar mısın?**
Yanıtın toplam belirsizliğinden, kuralı bilsem bile gürültü yüzünden kalacak belirsizliği çıkarıyorum. Kalan, sorunun bana kural hakkında öğreteceği miktardır. Tuş 6 için: 1 − 0,4690 = 0,5310 bit.

**EIG neden kural ve karakter için birlikte hesaplanıyor?**
Yalnız kurala bakılsaydı kalibrasyonun ilk adımdaki değeri sıfır görünürdü, çünkü tek başına kural hakkında bir şey söylemez. 5.000 vakada iki hedef Aldatıcı kasada yakın sonuç verdi: %83,6 ve %82,4.

**Hassas okuma ne zaman değer?**
ε yaklaşık 0,257 ile 0,743 arasındayken. Üç okumanın çoğunluğu alınır: ε′ = 3ε² − 2ε³.

### Brier ve güven kalibrasyonu

**Puanın Brier puanıyla ilişkisi ne?**
Brier kaybı (c − o)². o yalnızca 0 ya da 1 olduğu için S = 2co − c² = o − (c − o)². Yani doğru yanıta 1 puan verip Brier kaybını düşüyorum. Yalnız Brier kullansaydım, olasılığı 0 olan bir kuralı 0 güvenle seçmek kayıpsız olurdu.

**Model kalibre mi?**
Ortalamada evet: Temel kasada güven %92,5, doğruluk %92,5; Gürültülü'de %85,3 ve %85,5; Aldatıcı'da %83,7 ve %83,6. Güven dilimlerine göre ayrı bir kalibrasyon eğrisi çıkarmadım.

### Kod hâkimiyeti

| Soru | Göstereceğin yer |
|---|---|
| Bayes kuralı nerede? | `src/mathEngine.js`, `updateBelief` |
| Olasılıklar nerede 1'e tamamlanıyor? | `src/mathEngine.js`, `normalizeLog` |
| EIG nerede? | `src/mathEngine.js`, `expectedInformationGain` |
| Yalan nerede üretiliyor? | `src/gameState.js`, `ask` içindeki `flipped` |
| Yeni kural nasıl eklenir? | `src/levels.js`, `HYPOTHESES` |
| Elle çözülen örnekler nerede? | `src/examples.js` |

Canlı değişiklik istenirse: `levels.js` içinde Temel kasanın `epsilon` değerini 0,1'den 0,5'e çek, `npm start` ile aç. Hangi tuşu sorarsan sor beklenen bit 0 çıkar ve olasılıklar değişmez. Sonra değişikliği geri al; geri almazsan elle çözülmüş örnek testleri hata verir.

### Kullanıcı denemesi

**Kullanıcılarla denediniz mi?**
Evet, 2 Ocak 2027'de beş kişiyle. İkisi kasayı açtı, ikisi yanlış kuralla kapattı, biri bıraktı. Hesabı iki kişi doğru buldu.

**Ne değiştirdiniz?**
Yalanın sıklığını söyleyen bir hatırlatma ve zayıf kuralla kapatmadan önce bir uyarı ekledim. "Nasıl oynanır?" metnini dört adıma indirdim, hesap tablosuna okuma açıklaması koydum.

**Düzeltmeler işe yaradı mı?**
Henüz bilmiyorum. Beş kişi de ilk sürümü denedi; yeni sürümü aynı vakayla yeniden denemek sıradaki adım.

**Beş kişi yeterli mi?**
Arayüz sorunlarını bulmaya yetti, oran bildirmeye yetmez. Kişiler farklı vakalar da oynadı, bu yüzden süreleri karşılaştırmıyorum.

### Diğer sorular

**Matematiksel model neden göstermelik değil?**
Model çıkarılırsa oyun kalmaz: kasanın yanıtını, çubukları, kadranın parlaklığını, danışmanı ve puanı aynı motor üretir.

**Olasılıkları neden log-uzayında çarpıyorsunuz?**
Art arda küçük sayılar çarpılınca bilgisayar sonucu sıfıra yuvarlayabilir. Logaritmada çarpma toplamaya döner. Testte aynı sinyal 5.000 kez verilir ve dağılım geçerli kalır.

**Beklenen bilgi kazancı pozitifken entropi nasıl artabiliyor?**
EIG iki olası yanıtın ortalamasıdır. Tek bir şaşırtıcı yanıt, güçlü sandığımız kuralı zayıflatıp belirsizliği artırabilir. Ortalama hiçbir zaman negatif olmaz.

**En yüksek EIG'li soruyu seçmek gerçekten optimal mi?**
Bir adım için evet, bütün oyun için garanti değil. Bu açgözlü bir stratejidir. 5.000 vakalık deneyde rastgele stratejiyi üç kasada da 8,5 ile 11,7 puan arasında geçti; tam optimal plan için dinamik programlama gerekir.

**Güven puanı neden 2co − c²?**
Beklenen değeri 2cp − c² ve bu ifade c = p'de en büyüktür. Oyuncu gerçek inancını söyleyerek kazanır, abartarak kaybeder.

**Gerçek gürültü varsaydığınızdan farklıysa?**
Duyarlılık deneyi yaptık. ε = 0,28 varsayılıp gerçekte 0,38 olduğunda doğruluk %85,5'ten %53,6'ya düşer, model ise ortalama %73 emin kalır. Modelin en önemli sınırlılığı budur.

**Ters kasa ile "tersi olan kural" karışmaz mı?**
Karışırdı. Bu yüzden kural listesinde birbirinin tamamlayanı olan iki kural yoktur ve bunu bir test denetler. Kalibrasyon sorusu da yalnızca karakteri ölçer.

**Neden yapay sinir ağı kullanmadınız?**
Hipotez uzayı küçük ve olasılıklar bilindiği için kesin çözüm hesaplanabiliyor. Her sayı elle izlenebilir.

**Yapay zekâ kullandınız mı?**
Yönerge izin veriyor. Hangi aşamada kullandığını, neyi kendin kontrol ettiğini ve neyi değiştirdiğini kendi sözlerinle anlat.

## Sunumdan önce kendine sor

Bunları ekrana bakmadan yanıtlayabiliyorsan hazırsın:

1. Tuş 6 için P(A | Kabul) neden 0,3?
2. ε = 0,5 olunca EIG neden 0?
3. `updateBelief` fonksiyonu satır satır ne yapıyor?
4. η hesaplanırken neden enerjiye bölünüyor?
5. Yeni bir kural eklemek için hangi dosya değişir?
