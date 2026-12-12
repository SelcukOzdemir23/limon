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

  'prices.label': 'In Turkish lira',
  'prices.bid': 'Buy',
  'prices.ask': 'Sell',
  'prices.legend': 'What a dealer pays you, and what you pay a dealer.',
  'prices.missing': 'No price yet',
  'prices.rowA11y': '{name}: a dealer pays {bid}, you pay {ask}. From {source}.',
  'prices.rowMissingA11y': '{name}: no price yet.',
  'prices.empty':
    'Prices need one connection to the internet. After that, the last prices stay here even offline.',
  'prices.retry': 'Try again',
  'prices.refreshing': 'Updating prices',

  'nav.back': 'Back',

  'overview.label': 'Your savings, in {unit}',
  'overview.a11y': 'Your savings: {value}.',
  'overview.noPrices': 'No prices yet',
  'overview.leavesOut': 'Leaves out {assets}: no price yet.',
  'overview.empty':
    "No transactions yet. Add your first purchase and you'll see what it is worth every day.",
  'overview.addFirst': 'Add your first purchase',
  'overview.add': 'Add transaction',
  'overview.allTransactions': 'All transactions',
  'overview.prices': "Today's prices",

  'yard.switch': 'Measure in',
  'yard.TRY': '₺',
  'yard.USD': '$',
  'yard.EUR': '€',
  'yard.GOLD_GRAM': 'g',
  'yard.TRY.name': 'Turkish lira',
  'yard.USD.name': 'US dollar',
  'yard.EUR.name': 'Euro',
  'yard.GOLD_GRAM.name': 'Gram gold',
  'yard.TRY.in': 'Turkish lira',
  'yard.USD.in': 'US dollars',
  'yard.EUR.in': 'euros',
  'yard.GOLD_GRAM.in': 'grams of gold',
  'yard.TRY.at': 'in lira',
  'yard.USD.at': 'in dollars',
  'yard.EUR.at': 'in euros',
  'yard.GOLD_GRAM.at': 'in gold grams',
  'yard.notYet': 'Not available yet',
  'yard.beforeData': 'Not available: prices start in 2005',
  'yard.approx': 'approximately',
  'yard.loading': 'Loading price history…',
  'yard.noUnitPrice': 'No {unit} price yet',
  'yard.leavesOutCost': 'Gain leaves out {assets}: not available yet.',
  'yard.leavesOutBefore': 'Gain leaves out {assets}: bought before 2005.',
  'yard.approxNote': '≈ Approximate: some gold prices are monthly. How?',
  'yard.txTotal': '{amount} on that day',

  'contrast.up': 'up',
  'contrast.down': 'down',
  'contrast.part': '{at} {dir} {pct}',
  'contrast.a11y': 'In lira and in your unit the change points different ways: {text}',

  'approx.title': 'How this is calculated',
  'approx.intro':
    "Each purchase and sale is converted at the price of its own date. Where no daily gold price exists, the month's world gold price is used: dollars per ounce × that month's average dollar rate ÷ 31.1035 grams. It has no dealer margin, so it is approximate.",
  'approx.used': 'Prices used',
  'approx.month': '{month}: World Bank gold price × ECB dollar rate',
  'approx.published': '{day}: ECB reference rate ({unit})',
  'approx.record': '{day}: {source}, recorded by the app ({unit})',
  'approx.close': 'Close',

  'sources.historyTitle': 'Price history',
  'sources.historyUse': 'Used to convert past purchases into dollars, euros and gold grams.',
  'sources.range': 'Covers {first} – {last}',
  'sources.historyNone': 'Not downloaded yet',

  'gain.up': 'gain',
  'gain.down': 'loss',
  'gain.flat': 'no change',
  'gain.a11y': '{direction} {amount}, {percent}',

  'unit.gram': '{n} g',
  'unit.coin': '{n} pcs',
  'unit.currency': '{n} {code}',

  'holding.a11y': '{name}, {quantity}: worth {value}, {gain}. {age}',
  'holding.a11yNoPrice': '{name}, {quantity}: no price yet.',

  'detail.quantity': 'Quantity',
  'detail.cost': 'What it cost',
  'detail.average': 'Average cost',
  'detail.value': "Worth at today's buying price",
  'detail.gain': 'Gain or loss',
  'detail.realised': 'Realised from sales',
  'detail.transactions': 'Transactions',
  'detail.none': "You don't hold any now.",
  'detail.edit': 'Edit',

  'side.buy': 'Buy',
  'side.sell': 'Sell',
  'tx.line': '{quantity} × {price}',
  'tx.a11y': '{date}, {side}, {quantity} {name} at {price} each, total {total}.',

  'sheet.addTitle': 'Add transaction',
  'sheet.editTitle': 'Edit transaction',
  'sheet.side': 'Buy or sell',
  'sheet.asset': 'Asset',
  'sheet.date': 'Date',
  'sheet.dateA11y': 'Date: {date}. Opens the calendar.',
  'sheet.quantity': 'Quantity',
  'sheet.price': 'Price for one, in lira',
  'sheet.priceBuy': "Today's dealer selling price from {source}. Change it to what you paid.",
  'sheet.priceSell': "Today's dealer buying price from {source}. Change it to what you received.",
  'sheet.priceNone': 'No price yet. Type the price for one.',
  'sheet.note': 'Note (optional)',
  'sheet.total': 'Total: {total}',
  'sheet.held': 'On this date you hold {quantity}.',
  'sheet.save': 'Save',
  'sheet.delete': 'Delete',
  'sheet.close': 'Cancel',

  'input.empty': 'Fill this in.',
  'input.notNumber': 'Type a number.',
  'input.tooManyDecimals': 'At most {n} decimal places.',
  'input.wholeOnly': 'Whole numbers only.',
  'input.notPositive': 'It must be more than zero.',
  'input.future': "The date can't be after today.",

  'refusal.sell': "On {date} you held {held}, so you can't sell {selling}.",
  'refusal.change':
    'This would leave the sale on {date} short: you would hold {held} and it sells {selling}.',

  'undo.deleted': 'Transaction deleted.',
  'undo.action': 'Undo',

  'transactions.title': 'All transactions',
  'transactions.empty': 'No transactions yet.',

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
