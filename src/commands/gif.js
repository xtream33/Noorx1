'use strict';
const { fetchBuffer } = require('../utils/ytdlp');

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
  name: 'gif',
  aliases: ['giphy', 'gifs', 'anime'],
  category: 'media',
  description: 'Search and send GIFs. Usage: .gif <query>',
  execute: async (sock, msg, args) => {
    const jid   = msg.key.remoteJid;
    const query = args.join(' ') || 'funny';
    await sock.sendMessage(jid, { text: '🎬 Searching GIF for *' + query + '*...' });
    try {
      const offset = Math.floor(Math.random() * 20);
      const url = 'https://tenor.googleapis.com/v2/search?q=' + encodeURIComponent(query) +
                  '&key=AIzaSyAyimkuYQYF_FXVALexPuGQctUWRURdCYQ&limit=20&pos=' + offset;
      const data = await fetchJSON(url);
      if (!data?.results?.length) throw new Error('no results');
      const pick   = data.results[Math.floor(Math.random() * data.results.length)];
      const gifUrl = pick.media_formats?.gif?.url || pick.media_formats?.tinygif?.url;
      if (!gifUrl) throw new Error('no gif url');
      const buf = await fetchBuffer(gifUrl);
      await sock.sendMessage(jid, {
        video: buf,
        gifPlayback: true,
        caption: '🎬 *' + (pick.title || query) + '*',
      });
    } catch (_) {
      // fallback: giphy public beta
      try {
        const data = await fetchJSON(
          'https://api.giphy.com/v1/gifs/search?q=' + encodeURIComponent(query) +
          '&api_key=dc6zaTOxFJmzC&limit=20&offset=' + Math.floor(Math.random()*20)
        );
        if (!data?.data?.length) throw new Error('none');
        const pick   = data.data[Math.floor(Math.random() * data.data.length)];
        const gifUrl = pick.images?.original?.url;
        const buf    = await fetchBuffer(gifUrl);
        await sock.sendMessage(jid, { video: buf, gifPlayback: true, caption: '🎬 *' + query + '*' });
      } catch(e) {
        await sock.sendMessage(jid, { text: '❌ No GIF found for: *' + query + '*' });
      }
    }
  },
};
