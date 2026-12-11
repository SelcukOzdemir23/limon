import type { Catalog } from './en';

export const tr: Catalog = {
  'tabs.overview': 'Genel bakış',
  'tabs.goals': 'Hedefler',
  'tabs.settings': 'Ayarlar',

  'asset.USD': 'ABD doları',
  'asset.EUR': 'Euro',
  'asset.GBP': 'İngiliz sterlini',
  'asset.GOLD_GRAM': 'Gram altın',
  'asset.GOLD_QUARTER': 'Çeyrek altın',
  'asset.GOLD_HALF': 'Yarım altın',
  'asset.GOLD_FULL': 'Tam altın',
  'asset.GOLD_REPUBLIC': 'Cumhuriyet altını',

  'prices.label': 'Türk lirası olarak',
  'prices.bid': 'Alış',
  'prices.ask': 'Satış',
  'prices.legend': 'Kuyumcunun senden alış ve sana satış fiyatı.',
  'prices.missing': 'Henüz fiyat yok',
  'prices.rowA11y': '{name}: alış {bid}, satış {ask}. Kaynak: {source}.',
  'prices.rowMissingA11y': '{name}: henüz fiyat yok.',
  'prices.empty':
    'Fiyatlar için bir kez internete bağlanman gerek. Sonra son fiyatlar çevrimdışıyken de burada kalır.',
  'prices.retry': 'Tekrar dene',
  'prices.refreshing': 'Fiyatlar güncelleniyor',

  'nav.back': 'Geri',

  'overview.label': 'Birikimin, Türk lirası olarak',
  'overview.a11y': 'Birikimin: {value}.',
  'overview.noPrices': 'Henüz fiyat yok',
  'overview.leavesOut': '{assets} dahil değil: henüz fiyatı yok.',
  'overview.empty': 'Henüz bir işlem yok. İlk alımını ekle; değerini her gün burada görürsün.',
  'overview.addFirst': 'İlk alımını ekle',
  'overview.add': 'İşlem ekle',
  'overview.allTransactions': 'Tüm işlemler',
  'overview.prices': 'Bugünün fiyatları',

  'gain.up': 'kazanç',
  'gain.down': 'kayıp',
  'gain.flat': 'değişim yok',
  'gain.a11y': '{direction} {amount}, {percent}',

  'unit.gram': '{n} gr',
  'unit.coin': '{n} adet',
  'unit.currency': '{n} {code}',

  'holding.a11y': '{name}, {quantity}: değeri {value}, {gain}. {age}',
  'holding.a11yNoPrice': '{name}, {quantity}: henüz fiyat yok.',

  'detail.quantity': 'Miktar',
  'detail.cost': 'Maliyeti',
  'detail.average': 'Ortalama maliyet',
  'detail.value': 'Bugünkü alış fiyatından değeri',
  'detail.gain': 'Kâr veya zarar',
  'detail.realised': 'Satışlarda gerçekleşen',
  'detail.transactions': 'İşlemler',
  'detail.none': 'Şu an elinde yok.',
  'detail.edit': 'Düzenle',

  'side.buy': 'Alış',
  'side.sell': 'Satış',
  'tx.line': '{quantity} × {price}',
  'tx.a11y': '{date}, {side}, {quantity} {name}, tanesi {price}, toplam {total}.',

  'sheet.addTitle': 'İşlem ekle',
  'sheet.editTitle': 'İşlemi düzenle',
  'sheet.side': 'Alış veya satış',
  'sheet.asset': 'Varlık',
  'sheet.date': 'Tarih',
  'sheet.dateA11y': 'Tarih: {date}. Takvimi açar.',
  'sheet.quantity': 'Miktar',
  'sheet.price': 'Birim fiyat, TL',
  'sheet.priceBuy': 'Bugünkü satış fiyatı, {source}. Ödediğin fiyatla değiştirebilirsin.',
  'sheet.priceSell': 'Bugünkü alış fiyatı, {source}. Aldığın fiyatla değiştirebilirsin.',
  'sheet.priceNone': 'Henüz fiyat yok. Birim fiyatı yaz.',
  'sheet.note': 'Not (isteğe bağlı)',
  'sheet.total': 'Toplam: {total}',
  'sheet.held': 'Bu tarihte elinde {quantity} var.',
  'sheet.save': 'Kaydet',
  'sheet.delete': 'Sil',
  'sheet.close': 'Vazgeç',

  'input.empty': 'Bunu doldur.',
  'input.notNumber': 'Bir sayı yaz.',
  'input.tooManyDecimals': 'En fazla {n} ondalık basamak.',
  'input.wholeOnly': 'Yalnızca tam sayı.',
  'input.notPositive': 'Sıfırdan büyük olmalı.',
  'input.future': 'Tarih bugünden sonra olamaz.',

  'refusal.sell': '{date} tarihinde elinde {held} vardı; {selling} satamazsın.',
  'refusal.change':
    'Bu değişiklikle {date} tarihli satış karşılıksız kalır: elinde {held} olur, satış {selling}.',

  'undo.deleted': 'İşlem silindi.',
  'undo.action': 'Geri al',

  'transactions.title': 'Tüm işlemler',
  'transactions.empty': 'Henüz işlem yok.',

  'stamp.offline': 'Çevrimdışısın',
  'stamp.a11y': 'Fiyat kaynakları: {sources}, {time}. Kaynak ayrıntılarını açar.',

  'age.now': 'az önce',
  'age.minutes': '{n} dk önce',
  'age.hours': '{n} saat önce',
  'age.days': '{n} gün önce',

  'sources.title': 'Fiyat kaynakları',
  'sources.covers': 'Sağladıkları: {assets}',
  'sources.supplied': 'Şu an kullanılan: {assets}',
  'sources.suppliedNone': 'Şu an kullanılmıyor',
  'sources.lastSuccess': 'Son çekilen: {time}',
  'sources.sourceTime': 'Kaynağın saati: {time}',
  'sources.never': 'Henüz ulaşılmadı',
  'sources.lastError': 'Son hata: {error}, {time}',
  'sources.close': 'Kapat',
  'sources.disabledDev': 'Test için kapalı (geliştirme sürümü)',

  'error.network': 'bağlantı yok',
  'error.timeout': 'zamanında yanıt gelmedi',
  'error.http': 'kaynak isteği reddetti',
  'error.parse': 'yanıt okunamadı',
  'error.invalid': 'fiyat makul değil',

  'app.crashed':
    'Bir şeyler ters gitti. Uygulamayı kapatıp yeniden aç; verilerin bu telefonda güvende.',

  'goals.title': 'Hedefler',
  'goals.later':
    'Hedefler sonraki bir sürümde geliyor. "Düğün için 20 çeyrek" gibi bir hedef lirayla değil, çeyrekle sayılacak.',

  'settings.title': 'Ayarlar',
  'settings.privacyTitle': 'Gizlilik',
  'settings.privacy':
    'Hiçbir verin bu telefondan çıkmaz. İnternet yalnızca fiyatlar için: uygulama herkese açık fiyatları indirir, senin hakkında hiçbir şey göndermez. Hesap yok, analitik yok, reklam yok.',
  'settings.sourcesTitle': 'Fiyat kaynakları',
  'settings.about': '{name} {version} · GPL-3.0 lisanslı özgür yazılım',
};
