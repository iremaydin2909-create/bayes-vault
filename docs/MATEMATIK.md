# Matematiksel model ve doğrulama

## Notasyon

| Simge | Anlamı | Birim / aralık |
|---|---|---|
| h ∈ H | Kasanın gizli kuralı | Temel'de 6, diğer kasalarda 8 kural |
| m ∈ M | Kasanın karakteri | Aldatıcı kasada 3, diğerlerinde 1 |
| x | Denenen tuş ya da kalibrasyon sorusu | 1…24, `cal` |
| e | Sinyal | 1 = Kabul, 0 = Ret |
| θ_h(x) | h kuralının x tuşunu kabul etme olasılığı | [0, 1]; kesin kurallarda 0 ya da 1 |
| ε_m | m karakterindeki kasanın yanıtı ters çevirme olasılığı | [0, 1] |
| H | Shannon entropisi | bit |

## Varsayımlar

1. Kural ve karakter vaka boyunca sabittir, başlangıçta birbirinden bağımsızdır: P(h, m) = P(h)·P(m).
2. Kural ve karakter bilindiğinde sinyaller birbirinden bağımsızdır.
3. Oyuncu ε değerlerini bilir; Aldatıcı kasada hangisinin geçerli olduğunu bilmez.

## Bağıntılar

**Önselin normalizasyonu.** w_i ≥ 0 ağırlıkları için P(h_i) = w_i / Σ_j w_j. Gürültülü kasanın ağırlıkları 4, 3, 3, 3, 2, 2, 2, 1'dir; toplam 20 olduğundan P(A) = 0,20 ve P(R) = 0,05.

**Gürültülü sinyal.**

    P(e = 1 | h, m, x) = θ_h(x)·(1 − ε_m) + (1 − θ_h(x))·ε_m
    P(e = 0 | h, m, x) = 1 − P(e = 1 | h, m, x)

ε = 0,5 olan kasa bilgi taşımaz. ε = 0,9 olan kasa, tersine çevrildiğinde ε = 0,1 olan kasa kadar bilgi taşır.

**Bayes güncellemesi.**

    P(h, m | e, x) = P(e | h, m, x)·P(h, m) / P(e | x)
    P(e | x) = Σ_h Σ_m P(e | h, m, x)·P(h, m)
    P(h | e, x) = Σ_m P(h, m | e, x)

**Sayısal kararlılık.** Çarpımlar log-uzayında toplanır: ℓ_i = ln P(z_i) + ln P(e | z_i). Normalizasyon, a = max ℓ_i olmak üzere a + ln Σ exp(ℓ_i − a) ile yapılır. En büyük terim exp(0) = 1 olduğundan toplam sıfıra yuvarlanamaz.

**Entropi ve beklenen bilgi kazancı.**

    H(P) = −Σ_i P_i log₂ P_i
    EIG(x) = H(E | x) − Σ_{h,m} P(h, m)·H(E | h, m, x)

EIG, önselin entropisi ile sonsal entropinin beklenen değeri arasındaki farka eşittir. Bu eşitlik testlerde her kasa ve her sorgu için sayısal olarak denetlenir. Gerçekleşen ΔH negatif olabilir; ortalaması olan EIG olamaz.

**Hassas okuma.** Aynı yanıt üç kez bağımsız okunur, çoğunluk alınır: ε' = 3ε² − 2ε³. Maliyeti 2 enerjidir. Kesin kurallarda, yanıtı 50/50 olan bir soru için enerji başına bilgi normal okumada 1 − H₂(ε), hassas okumada (1 − H₂(ε'))/2'dir. İkisi ε ≈ 0,257 ve ε ≈ 0,743 değerlerinde eşitlenir; arada hassas okuma daha verimlidir.

**Verimlilik.**

    η(x) = [EIG(x)/c(x)] / max_{x'} [EIG(x')/c(x')]

Karşılaştırma, sonuç görülmeden önceki inançla ve o anda enerjinin yettiği sorgular arasında yapılır. Bütün oranlar 10⁻⁹'dan küçükse öğrenilecek bir şey kalmamıştır ve η = 1 alınır.

**Güven puanı.** S(c, o) = 2co − c² (o = 1 doğru, 0 yanlış). Oyuncunun gerçek inancı p ise E[S] = 2cp − c²; türev 2p − 2c = 0, ikinci türev −2 < 0. En iyi bildirim c = p'dir ve değeri p² olduğundan en olası kuralı seçmek de en iyisidir.

*Brier puanıyla ilişkisi.* Brier kaybı (c − o)²'dir. o yalnızca 0 ya da 1 olduğundan o² = o ve S = o − (c − o)² olur: doğru yanıta 1 puan verilir, Brier kaybı düşülür. Yalnızca Brier kaybı kullanılsaydı olasılığı 0 olan bir kuralı 0 güvenle seçmek kayıpsız, yani en iyi hamle olurdu. Eklenen o terimi bu açığı kapatır.

**Toplam puan** = 60·S + 30·(ortalama η) + 10·(kalan enerji / bütçe, yalnızca doğruysa). En yüksek 100; yanlış ve fazla emin bir yanıt toplamı sıfırın altına indirebilir.

## Karmaşıklık

n = |H|·|M| durum ve q sorgu için bir güncelleme O(n), bir EIG hesabı O(n), bütün sorguların sıralanması O(q·n + q log q). En büyük kasada n = 24, q = 50.

## Elle kontrol edilmiş örnekler

### 1. Yarı yarıya bölen soru

Temel kasa: P(h) = 1/6, ε = 0,1. Tuş 6 denenir, kasa Kabul der. A, B, E bu tuşu kabul eder; C, D, F reddeder.

    P(Kabul)     = 3·(1/6)·0,9 + 3·(1/6)·0,1 = 0,45 + 0,05 = 0,5
    P(A | Kabul) = (1/6 · 0,9)/0,5 = 0,3
    P(C | Kabul) = (1/6 · 0,1)/0,5 = 0,0333
    Kontrol:       3·0,3 + 3·0,0333 = 1
    EIG          = H₂(0,5) − H₂(0,1) = 1 − 0,4690 = 0,5310 bit

### 2. Çelişen iki sinyal birbirini siler

Aynı tuş ikinci denemede Ret verir.

    A, B, E için: 0,3 · 0,1    = 0,03
    C, D, F için: 0,0333 · 0,9 = 0,03
    P(Ret) = 6 · 0,03 = 0,18 ve her kural 0,03/0,18 = 1/6
    Entropi log₂ 6 = 2,5850 bite döner

### 3. Kasanın karakterini sınamak

Aldatıcı kasa: dürüst (0,5; ε = 0,1), parazitli (0,25; ε = 0,3), ters (0,25; ε = 0,9). Kalibrasyonun doğru yanıtı Kabul'dür ve kasa Kabul der.

    P(Kabul) = 0,5·0,9 + 0,25·0,7 + 0,25·0,1 = 0,65
    P(dürüst | Kabul)    = 0,450/0,65 = 0,6923
    P(parazitli | Kabul) = 0,175/0,65 = 0,2692
    P(ters | Kabul)      = 0,025/0,65 = 0,0385

### 4. Fazla güvenin bedeli

p = 0,7 iken c = 0,70 için E[S] = 0,49; c = 0,95 için E[S] = 0,4275.

Dört örnek de `src/examples.js` içindedir; hem `npm test` hem uygulamanın Doğrulama sayfası bunları motorla karşılaştırır.
