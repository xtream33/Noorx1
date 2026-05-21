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
  name: 'bible',
  aliases: ['verse', 'bibleverse', 'scripture', 'kjv'],
  category: 'utility',
  description: 'Get Bible verse. Usage: .bible John 3:16',
  execute: async (sock, msg, args) => {
    const jid = msg.key.remoteJid;
    if (!args.length) {
      // Random verse
      const randoms = ['John 3:16','Psalm 23:1','Proverbs 3:5','Romans 8:28','Philippians 4:13','Isaiah 40:31','Jeremiah 29:11'];
      args = randoms[Math.floor(Math.random() * randoms.length)].split(' ');
    }

    const ref = args.join(' ');
    await sock.sendMessage(jid, { text: '📖 Fetching *' + ref + '*...' });

    try {
      const encoded = encodeURIComponent(ref);
      const data    = await fetchJSON('https://bible-api.com/' + encoded + '?translation=kjv');
      if (!data.text) throw new Error('Verse not found');

      await sock.sendMessage(jid, {
        text:
          box('✝️ *' + data.reference + '*', '"' + data.text.trim() + '"'),
      });
    } catch (e) {
      await sock.sendMessage(jid, {
        text: '❌ Verse not found: *' + ref + '*\n\nExample formats:\n  • .bible John 3:16\n  • .bible Psalm 23:1\n  • .bible Genesis 1:1',
      });
    }
  },
};
