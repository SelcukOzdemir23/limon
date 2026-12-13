// Page copy in both languages. Voice per DESIGN.md: direct (sen / you), short, no hype.

export const REPO = 'https://github.com/SelcukOzdemir23/mihenk';
export const RELEASES = `${REPO}/releases/latest`;

export type Lang = 'tr' | 'en';

export const copy = {
  tr: {
    lang: 'tr',
    title: 'Mihenk: birikimin, kendi ölçünde',
    description:
      'Döviz ve altın birikimini takip eden, hesap istemeyen, veri toplamayan açık kaynak Android uygulaması.',
    nav: { features: 'Özellikler', privacy: 'Gizlilik', source: 'Kaynak kod', other: 'English' },
    hero: {
      title: 'Birikimin, kendi ölçünde.',
      lead: 'Aldığın dövizi ve altını kaydet; bugünkü değerini canlı fiyatlarla gör. Lirada mı, dolarda mı, altında mı kazandın, enflasyonu geçebildin mi, açıkça söyler.',
      download: 'APK indir',
      fdroid: "F-Droid'de yakında",
      note: 'Android 10 ve sonrası · Ücretsiz · GPL-3.0',
    },
    tiles: {
      label: 'Neler yapar',
      measure: {
        title: 'Kendi ölçün',
        body: 'Birikimini Türk lirası, dolar, euro ya da gram altın olarak gör. Her alım kendi tarihindeki fiyatla çevrilir; TL’de kazanç gibi görünen bir şey altında kayıpsa bunu açıkça görürsün.',
      },
      inflation: {
        title: 'Enflasyona göre',
        body: 'Her alım, ayından bugüne fiyatlar ne kadar arttıysa o kadar büyütülür. Gerçekten mi kazandın, yoksa yalnızca fiyatlara mı yetiştin, gör.',
      },
      past: {
        title: 'Yıllar önceki alımlar',
        body: '“İki yıl önce 10 gram almıştım” diyebilirsin; ödediğin fiyatla eklenir.',
      },
      goals: {
        title: 'Hedefler kendi biriminde',
        body: '“Ev için 20 çeyrek”, “Tatil için 2.000 euro”. Elindekinden sayılır, liraya çevrilmez.',
      },
      data: {
        title: 'Verin senin',
        body: 'Her şeyi seçtiğin klasöre düz bir JSON dosyası olarak aktar; yeni telefonda geri yükle.',
      },
    },
    real: {
      label: 'Enflasyona göre',
      title: 'Kazancın gerçek mi?',
      body: 'Yüksek enflasyonda lirada kazanç gibi görünen şey, gerçekte kayıp olabilir. Mihenk her alımı, alındığı aydan bugüne Türkiye tüketici fiyatları endeksiyle büyütür ve bugünkü değerle karşılaştırır. Hangi endeksin, hangi dönemin kullanıldığını her zaman yazar.',
      points: [
        'Endeks uygulamayla gelir, internet gerekmez',
        'Kaynak: Eurostat HICP, TÜİK verisi',
        'Yaklaşık değerler “≈” ile işaretlenir',
      ],
    },
    privacy: {
      label: 'Gizlilik',
      title: 'Hesap yok. Analitik yok. Reklam yok.',
      body: 'Hiçbir verin bu telefondan çıkmaz. İnternet yalnızca herkese açık fiyatları indirmek için kullanılır; senin hakkında hiçbir şey gönderilmez.',
      facts: [
        ['Tek izin', 'İnternet, yalnızca fiyatlar için'],
        ['Tek dosya', 'Kodda ağa çıkabilen tek bir dosya var'],
        ['Google yok', 'Play Services, Firebase, izleme yok'],
        ['Açık kaynak', 'GPL-3.0, her satırı okunabilir'],
      ],
    },
    screens: { label: 'Ekranlar' },
    stone: {
      label: 'Adı nereden geliyor',
      title: 'Mihenk taşı',
      body: 'Kuyumcunun altını sürtüp ayarını sınadığı koyu taş. Bir şeyin gerçek değerini ölçmek, “mihenk taşına vurmak” demektir. Mihenk de birikimini aynı şekilde sınar: senin seçtiğin ölçüyle ve enflasyona karşı.',
    },
    footer: {
      license: 'GPL-3.0 lisanslı özgür yazılım',
      sources: 'Fiyatlar: Truncgil, Altınkaynak, TCMB. Geçmiş: ECB (Frankfurter), Dünya Bankası. Enflasyon: Eurostat.',
    },
    alt: {
      overview: 'Genel bakış: birikimin toplamı ve pay haritası',
      inflation: 'Enflasyona göre gerçek getirinin açıklaması',
      goals: 'Kendi biriminde hedefler, koyu tema',
      add: 'Tek ekranda işlem ekleme',
      dark: 'Genel bakış, koyu tema',
      euro: 'Aynı birikim euro olarak',
      asset: 'Varlık sayfası: maliyet, kazanç, gerçek getiri ve işlemler',
    },
  },
  en: {
    lang: 'en',
    title: 'Mihenk: your savings, in your own measure',
    description:
      'An open-source Android app for tracking gold and foreign currency savings, with no account and no data collection.',
    nav: { features: 'Features', privacy: 'Privacy', source: 'Source code', other: 'Türkçe' },
    hero: {
      title: 'Your savings, in your own measure.',
      lead: 'Record the currency and gold you buy and see what it is worth today at live prices. It tells you plainly whether you gained in lira, in dollars or in gold, and whether you beat inflation.',
      download: 'Download APK',
      fdroid: 'Coming to F-Droid',
      note: 'Android 10 and later · Free · GPL-3.0',
    },
    tiles: {
      label: 'What it does',
      measure: {
        title: 'Your yardstick',
        body: 'See your savings in Turkish lira, US dollars, euros or grams of gold. Each purchase is converted at the price of its own date, so a gain in lira that is a loss in gold says so.',
      },
      inflation: {
        title: 'Against inflation',
        body: 'Each purchase is raised by how much prices rose since its month. See whether you really gained, or only kept up.',
      },
      past: {
        title: 'Purchases from years ago',
        body: '“I bought 10 grams two years ago” goes in at the price you paid.',
      },
      goals: {
        title: 'Goals in their own unit',
        body: '“20 quarters for a house”, “2,000 euros for a trip”. Counted from what you hold, never converted to lira.',
      },
      data: {
        title: 'Your data is yours',
        body: 'Export everything as a plain JSON file to a folder you pick, and import it on a new phone.',
      },
    },
    real: {
      label: 'Against inflation',
      title: 'Is your gain real?',
      body: 'In high inflation, a gain in lira can be a loss in real terms. Mihenk raises each purchase by Turkey’s consumer price index from its month to today and compares it with today’s value. It always names the index and the period used.',
      points: [
        'The index ships with the app, no internet needed',
        'Source: Eurostat HICP, TurkStat data',
        'Approximate figures are marked “≈”',
      ],
    },
    privacy: {
      label: 'Privacy',
      title: 'No account. No analytics. No ads.',
      body: 'None of your data leaves the phone. The internet is used only to download public prices; nothing about you is sent.',
      facts: [
        ['One permission', 'Internet, for prices only'],
        ['One file', 'A single file in the code may use the network'],
        ['No Google', 'No Play Services, no Firebase, no tracking'],
        ['Open source', 'GPL-3.0, every line readable'],
      ],
    },
    screens: { label: 'Screens' },
    stone: {
      label: 'The name',
      title: 'A touchstone',
      body: 'Mihenk taşı is the dark stone a jeweller streaks gold on to test what it is really worth. Mihenk tests your savings the same way: in the measure you choose, and against inflation.',
    },
    footer: {
      license: 'Free software under GPL-3.0',
      sources: 'Prices: Truncgil, Altınkaynak, TCMB. History: ECB (Frankfurter), World Bank. Inflation: Eurostat.',
    },
    alt: {
      overview: 'Overview: the total and a map of the savings',
      inflation: 'How the real return against inflation is worked out',
      goals: 'Goals in their own unit, dark theme',
      add: 'Adding a purchase on one screen',
      dark: 'Overview, dark theme',
      euro: 'The same savings in euros',
      asset: 'An asset page: cost, gain, real return and transactions',
    },
  },
} as const;
