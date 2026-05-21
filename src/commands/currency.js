'use strict';
const { box } = require('../utils/format');

function fetchJSON(url) {
  const https = require('https');
  return new Promise((resolve, reject) => {
    https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, res => {
      let d = '';
      res.on('data', c => d += c);
      res.on('end', () => { try { resolve(JSON.parse(d)); } catch(e) { reject(e); } });
      res.on('error', reject);
    }).on('error', reject);
  });
}

module.exports = {
  name: 'currency',
  aliases: ['convert', 'exchange', 'fx', 'rate'],
  category: 'utility',
  description: 'Convert currency. Usage: .currency <amount> <FROM> <TO>\nExample: .currency 100 USD UGX',
  execute: async (sock, msg, args) => {
    const jid = msg.key.remoteJid;
    if (args.length < 3) {
      return sock.sendMessage(jid, {
        text:
          '💱 *Currency Converter*\n━━━━━━━━━━━━━━\n' +
          'Usage: *.currency <amount> <FROM> <TO>*\n\n' +
          'Examples:\n' +
          '  • .currency 100 USD UGX\n' +
          '  • .currency 50 EUR GBP\n' +
          '  • .currency 1000 KES USD\n\n' +
          '_Supports 160+ currencies_',
      });
    }

    const amount = parseFloat(args[0]);
    const from   = args[1].toUpperCase();
    const to     = args[2].toUpperCase();

    if (isNaN(amount)) return sock.sendMessage(jid, { text: '❌ Invalid amount. Use a number.' });

    await sock.sendMessage(jid, { text: '💱 Converting *' + amount + ' ' + from + '* to *' + to + '*...' });

    try {
      const data = await fetchJSON(
        'https://api.exchangerate-api.com/v4/latest/' + from
      );
      const rate   = data.rates?.[to];
      if (!rate) throw new Error('Currency not found: ' + to);
      const result = (amount * rate).toLocaleString('en-US', { maximumFractionDigits: 4 });

      await sock.sendMessage(jid, {
        text:
          box('💱 *CURRENCY CONVERTER*',
          '💰 *' + amount.toLocaleString() + ' ' + from + '*\n' +
          '    = *' + result + ' ' + to + '*\n\n' +
          '📊 *Rate:* 1 ' + from + ' = ' + rate.toFixed(6) + ' ' + to + '\n' +
          '🕐 *Updated:* ' + (data.date || 'Today')
        ),
      });
    } catch (e) {
      await sock.sendMessage(jid, {
        text: '❌ Conversion failed.\n\nMake sure currencies are valid codes like: USD, EUR, UGX, KES, GBP, JPY\n\nError: ' + e.message,
      });
    }
  },
};
