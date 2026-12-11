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

  'overview.label': 'Bugünün fiyatları, Türk lirası olarak',
  'overview.bid': 'Alış',
  'overview.ask': 'Satış',
  'overview.legend': 'Kuyumcunun senden alış ve sana satış fiyatı.',
  'overview.missing': 'Henüz fiyat yok',
  'overview.rowA11y': '{name}: alış {bid}, satış {ask}. Kaynak: {source}.',
  'overview.rowMissingA11y': '{name}: henüz fiyat yok.',
  'overview.empty':
    'Fiyatlar için bir kez internete bağlanman gerek. Sonra son fiyatlar çevrimdışıyken de burada kalır.',
  'overview.retry': 'Tekrar dene',
  'overview.refreshing': 'Fiyatlar güncelleniyor',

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
