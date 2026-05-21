'use strict';
const { ask } = require('../utils/gemini');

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
  name: 'stock',
  aliases: ['stocks', 'share', 'shares', 'market', 'nasdaq'],
  category: 'finance',
  description: 'Get stock price. Usage: .stock <symbol>\nExample: .stock AAPL',
  execute: async (sock, msg, args) => {
    const jid    = msg.key.remoteJid;
    const symbol = (args[0] || '').toUpperCase().trim();
    if (!symbol) return sock.sendMessage(jid, { text: '📊 Usage: *.stock <symbol>*\n\nExamples:\n• .stock AAPL (Apple)\n• .stock GOOGL (Google)\n• .stock TSLA (Tesla)\n• .stock AMZN (Amazon)' });
    await sock.sendMessage(jid, { text: '📊 _Fetching *' + symbol + '* stock price..._' });
    try {
      // Yahoo Finance unofficial API
      const data = await fetchJSON(
        'https://query1.finance.yahoo.com/v8/finance/chart/' + symbol + '?interval=1d&range=1d'
      );
      const meta   = data?.chart?.result?.[0]?.meta;
      if (!meta) throw new Error('Symbol not found');
      const price  = meta.regularMarketPrice;
      const prev   = meta.previousClose || meta.chartPreviousClose;
      const change = price && prev ? (price - prev).toFixed(2) : 'N/A';
      const pct    = price && prev ? ((price - prev) / prev * 100).toFixed(2) : 'N/A';
      const sign   = change >= 0 ? '📈 +' : '📉 ';
      const clr    = change >= 0 ? '🟢' : '🔴';
      const curr   = meta.currency || 'USD';

      await sock.sendMessage(jid, {
        text:
          '📊 *' + (meta.longName || meta.shortName || symbol) + ' (' + symbol + ')*\n' +
          '━━━━━━━━━━━━━━\n' +
          '💵 *Price:*       ' + curr + ' ' + Number(price).toFixed(2) + '\n' +
          '📊 *Change:*      ' + clr + ' ' + sign + change + ' (' + pct + '%)\n' +
          '📈 *Day High:*    ' + curr + ' ' + (meta.regularMarketDayHigh?.toFixed(2) || 'N/A') + '\n' +
          '📉 *Day Low:*     ' + curr + ' ' + (meta.regularMarketDayLow?.toFixed(2)  || 'N/A') + '\n' +
          '📦 *Volume:*      ' + (meta.regularMarketVolume?.toLocaleString() || 'N/A') + '\n' +
          '🏢 *Exchange:*    ' + (meta.exchangeName || 'N/A') + '\n' +
          '━━━━━━━━━━━━━━\n' +
          '_Powered by NOOR-X_',
      });
    } catch (_) {
      // Fallback: Gemini summary
      try {
        const reply = await ask('Give me the latest available stock price and brief info for: ' + symbol + '. Note that this is based on training data so may not be current.');
        await sock.sendMessage(jid, {
          text: '📊 *Stock: ' + symbol + '*\n━━━━━━━━━━━━━━\n\n' + reply + '\n\n⚠️ _Note: data may not be real-time_\n_Powered by NOOR-X_',
        });
      } catch(e) {
        await sock.sendMessage(jid, { text: '❌ Stock not found: *' + symbol + '*\n\nMake sure it\'s a valid ticker symbol like AAPL, GOOGL, TSLA' });
      }
    }
  },
};
