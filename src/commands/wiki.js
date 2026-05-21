const https = require('https');
module.exports = {
  name: 'wiki', aliases: ['wikipedia', 'wp', 'search', 'lookup', 'explain'],
  category: 'utility', description: 'Get a Wikipedia summary. !wiki Albert Einstein',
  execute: async (sock, msg, args) => {
    const jid = msg.key.remoteJid;
    if (!args.length) return sock.sendMessage(jid, { text: '📚 *Usage:* !wiki <topic>' });
    const query = args.join(' ');
    await sock.sendMessage(jid, { text: '🔍 Searching Wikipedia for *' + query + '*...' });
    const url = 'https://en.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(query);
    https.get(url, { headers: { 'User-Agent': 'NOOR-X Bot' } }, res => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', async () => {
        try {
          const j = JSON.parse(data);
          if (j.type === 'disambiguation' || !j.extract) throw new Error();
          const text = '📚 *' + j.title + '*\n\n' + j.extract.slice(0, 800) + (j.extract.length > 800 ? '...' : '') + '\n\n🔗 ' + (j.content_urls?.desktop?.page || '');
          await sock.sendMessage(jid, { text });
        } catch (_) {
          await sock.sendMessage(jid, { text: '❌ No Wikipedia article found for *' + query + '*\n\nTry a more specific search term.' });
        }
      });
    }).on('error', async () => await sock.sendMessage(jid, { text: '❌ Wikipedia is unreachable. Try again.' }));
  },
};
