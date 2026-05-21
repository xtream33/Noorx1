'use strict';

function fetchJSON(url) {
  const https = require('https');
  return new Promise((resolve, reject) => {
    https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0', 'Accept': 'application/json' } }, res => {
      let d = '';
      res.on('data', c => d += c);
      res.on('end', () => { try { resolve(JSON.parse(d)); } catch(e) { reject(e); } });
      res.on('error', reject);
    }).on('error', reject);
  });
}

function fmt(n) {
  if (!n && n !== 0) return 'N/A';
  if (Math.abs(n) >= 1e9) return '$' + (n/1e9).toFixed(2) + 'B';
  if (Math.abs(n) >= 1e6) return '$' + (n/1e6).toFixed(2) + 'M';
  if (Math.abs(n) >= 1000) return '$' + Number(n).toLocaleString('en-US', { maximumFractionDigits:2 });
  return '$' + Number(n).toFixed(4);
}

module.exports = {
  name: 'crypto',
  aliases: ['bitcoin', 'btc', 'eth', 'coin', 'coinprice', 'cryptoprice'],
  category: 'finance',
  description: 'Live crypto prices. Usage: .crypto <coin>\nExample: .crypto BTC',
  execute: async (sock, msg, args) => {
    const jid  = msg.key.remoteJid;
    const coin = (args[0] || 'bitcoin').toLowerCase().trim();
    await sock.sendMessage(jid, { text: '💰 _Fetching *' + coin.toUpperCase() + '* price..._' });
    try {
      // Try by ID first, then by symbol
      let data = await fetchJSON(
        'https://api.coingecko.com/api/v3/coins/' + coin + '?localization=false&tickers=false&community_data=false&developer_data=false'
      ).catch(() => null);

      if (!data?.name) {
        // Search by symbol
        const list = await fetchJSON(
          'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=&category=&order=market_cap_desc&per_page=250&page=1&sparkline=false'
        );
        data = list.find(c =>
          c.symbol?.toLowerCase() === coin.toLowerCase() ||
          c.name?.toLowerCase()   === coin.toLowerCase()
        );
        if (!data) throw new Error('Coin not found: ' + coin);
        data = await fetchJSON('https://api.coingecko.com/api/v3/coins/' + data.id + '?localization=false&tickers=false&community_data=false&developer_data=false');
      }

      const p    = data.market_data;
      const chg  = p.price_change_percentage_24h?.toFixed(2);
      const sign = chg >= 0 ? '📈 +' : '📉 ';
      const clr  = chg >= 0 ? '🟢' : '🔴';

      await sock.sendMessage(jid, {
        text:
          '💰 *' + data.name + ' (' + data.symbol?.toUpperCase() + ')*\n' +
          '━━━━━━━━━━━━━━\n' +
          '💵 *Price:*      ' + fmt(p.current_price?.usd) + '\n' +
          '📊 *24h Change:* ' + clr + ' ' + sign + chg + '%\n' +
          '📈 *24h High:*   ' + fmt(p.high_24h?.usd) + '\n' +
          '📉 *24h Low:*    ' + fmt(p.low_24h?.usd) + '\n' +
          '🏆 *Market Cap:* ' + fmt(p.market_cap?.usd) + '\n' +
          '📦 *Volume 24h:* ' + fmt(p.total_volume?.usd) + '\n' +
          '🚀 *All Time High:* ' + fmt(p.ath?.usd) + '\n' +
          '━━━━━━━━━━━━━━\n' +
          '_Powered by NOOR-X_',
      });
    } catch (e) {
      await sock.sendMessage(jid, {
        text: '❌ Coin not found: *' + coin + '*\n\nTry:\n• .crypto bitcoin\n• .crypto ethereum\n• .crypto BTC\n• .crypto solana',
      });
    }
  },
};
