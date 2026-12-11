export const en = {
  'tabs.overview': 'Overview',
  'tabs.goals': 'Goals',
  'tabs.settings': 'Settings',

  'asset.USD': 'US dollar',
  'asset.EUR': 'Euro',
  'asset.GBP': 'British pound',
  'asset.GOLD_GRAM': 'Gram gold',
  'asset.GOLD_QUARTER': 'Quarter gold',
  'asset.GOLD_HALF': 'Half gold',
  'asset.GOLD_FULL': 'Full gold',
  'asset.GOLD_REPUBLIC': 'Republic gold coin',

  'overview.label': "Today's prices, in Turkish lira",
  'overview.bid': 'Buy',
  'overview.ask': 'Sell',
  'overview.legend': 'What a dealer pays you, and what you pay a dealer.',
  'overview.missing': 'No price yet',
  'overview.rowA11y': '{name}: a dealer pays {bid}, you pay {ask}. From {source}.',
  'overview.rowMissingA11y': '{name}: no price yet.',
  'overview.empty':
    'Prices need one connection to the internet. After that, the last prices stay here even offline.',
  'overview.retry': 'Try again',
  'overview.refreshing': 'Updating prices',

  'stamp.offline': "You're offline",
  'stamp.a11y': 'Price sources: {sources}, {time}. Opens the source details.',

  'age.now': 'just now',
  'age.minutes': '{n} min ago',
  'age.hours': '{n} h ago',
  'age.days': '{n} d ago',

  'sources.title': 'Price sources',
  'sources.covers': 'Supplies: {assets}',
  'sources.supplied': 'In use for: {assets}',
  'sources.suppliedNone': 'Not in use right now',
  'sources.lastSuccess': 'Last fetched: {time}',
  'sources.sourceTime': 'Source time: {time}',
  'sources.never': 'Not reached yet',
  'sources.lastError': 'Last error: {error}, {time}',
  'sources.close': 'Close',
  'sources.disabledDev': 'Switched off for testing (development build)',

  'error.network': 'no connection',
  'error.timeout': 'no answer in time',
  'error.http': 'the source refused',
  'error.parse': 'unreadable answer',
  'error.invalid': 'implausible price',

  'app.crashed':
    'Something went wrong. Close the app and open it again; your data is safe on this phone.',

  'goals.title': 'Goals',
  'goals.later':
    'Goals arrive in a later version. A goal like "20 quarters for a wedding" will be counted in quarters, not in lira.',

  'settings.title': 'Settings',
  'settings.privacyTitle': 'Privacy',
  'settings.privacy':
    'None of your data leaves this phone. The internet is only for prices: the app downloads public prices and sends nothing about you. No accounts, no analytics, no ads.',
  'settings.sourcesTitle': 'Price sources',
  'settings.about': '{name} {version} · free software under GPL-3.0',
} as const;

export type MessageKey = keyof typeof en;
export type Catalog = Record<MessageKey, string>;
