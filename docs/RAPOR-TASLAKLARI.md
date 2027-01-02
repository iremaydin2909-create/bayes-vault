# Raporun 12 ve 13. bölümü için taslak

`docs/PROJE-RAPORU.md` içindeki `[DOLDURULACAK]` alanlarına yazılacak metinler. Yazdıktan sonra `python scripts/build-report.py` çalıştır.

## 12. Yapay zekâ kullanımı

Rapordaki ilk paragraf yapay zekânın ne yaptığını zaten söylüyor. Boş alan senin yaptığın işi anlatır. Aşağıdaki cümlelerden **yalnızca gerçekten yaptıklarını** bırak. Her satırın yanında, cümleyi doğru kılan iş ve yaklaşık süresi var.

| Cümle | Bunu yazabilmek için |
|---|---|
| Tuş 6 örneğini ve çelişen sinyal örneğini kâğıtta çözdüm, sonuçları Doğrulama sayfasıyla karşılaştırdım. | 15 dk: `docs/MATEMATIK.md`, örnek 1 ve 2 |
| Oyundaki bir adımın sonsal olasılığını hesap makinesiyle doğruladım (Temel kasa, vaka 5, 2. adım: 0,3 × 0,9 ÷ 0,42 = 0,6429). | 5 dk |
| `updateBelief` ve `expectedInformationGain` fonksiyonlarını satır satır okudum ve formüllerle eşleştirdim. | 30 dk |
| Testleri, derlemeyi ve deneyleri kendi bilgisayarımda çalıştırdım; 30 testin tamamı geçti. | 10 dk: `npm test`, `npm run build`, `npm run experiment` |
| Temel kasada ε değerini 0,5 yaparak oyunun bilgi vermediğini gözledim, sonra değeri geri aldım. | 10 dk |
| [SAYI] kişiyle kullanıcı denemesi yaptım ve bulgulara göre [DEĞİŞİKLİK] değişikliğini yaptım. | `docs/KULLANICI-DENEMESI.md` |
| Rapor ve sunum metnini okuyup [BÖLÜM] bölümlerini kendi ifademle yeniden yazdım. | 60 dk |

Örnek biçim:

> Tuş 6 ve çelişen sinyal örneklerini kâğıtta çözüp motorun çıktısıyla karşılaştırdım. Testleri ve derlemeyi kendi bilgisayarımda çalıştırdım. `updateBelief` ve `expectedInformationGain` fonksiyonlarını formüllerle eşleştirerek okudum. [Diğer işlerin.]

Bu bölümdeki her cümle sunumda soru olabilir. Kanıt olarak kâğıttaki çözümün fotoğrafını ve test çıktısının ekran görüntüsünü sakla.

## 13. Erişim

Rapordaki iki satırı şu biçimle değiştir:

```markdown
- **GitHub deposu:** [github.com/KULLANICI/bayes-vault](https://github.com/KULLANICI/bayes-vault)
- **Canlı uygulama:** [KULLANICI.github.io/bayes-vault](https://KULLANICI.github.io/bayes-vault/)
- **Örnek vaka:** [Aldatıcı kasa, vaka 22](https://KULLANICI.github.io/bayes-vault/?kasa=aldatici&vaka=22)
- **İnternetsiz sürüm:** depodaki `dist/bayes-vault.html`
```

Site 11 Ocak'a kadar yayınlanmazsa canlı uygulama satırını sil ve "Site yayınlanmamıştır; çalışan sürüm depodaki `dist/bayes-vault.html` dosyasıdır." yaz. Yönerge erişim bağlantısını ürün yayımlandıysa istiyor.
