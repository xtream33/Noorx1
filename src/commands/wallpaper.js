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
  name: 'wallpaper',
  aliases: ['wall', 'wp', 'bg', 'background'],
  category: 'media',
  description: 'Get HD wallpapers. Usage: .wallpaper <query>',
  execute: async (sock, msg, args) => {
    const jid   = msg.key.remoteJid;
    const query = args.join(' ') || 'nature';
    await sock.sendMessage(jid, { text: '🖼️ Searching wallpapers for *' + query + '*...' });
    try {
      // Unsplash random photo
      const url = 'https://api.unsplash.com/photos/random?query=' + encodeURIComponent(query) +
                  '&orientation=portrait&client_id=Uo_Y7AR5yUuI3-bQeOkeFLJwzCJDm3bvQ5gY5xQsKq8';
      const data = await fetchJSON(url);
      if (!data || !data.urls) throw new Error('no result');
      const imgUrl  = data.urls.full || data.urls.regular;
      const author  = data.user?.name || 'Unknown';
      const desc    = data.description || data.alt_description || query;
      const buf     = await fetchBuffer(imgUrl);
      await sock.sendMessage(jid, {
        image: buf,
        caption: '🖼️ *' + desc + '*\n📸 Photo by *' + author + '* on Unsplash\n🔍 Query: _' + query + '_',
      });
    } catch (_) {
      // fallback: picsum random
      try {
        const seed = Math.floor(Math.random() * 1000);
        const buf  = await fetchBuffer('https://picsum.photos/seed/' + seed + '/1080/1920');
        await sock.sendMessage(jid, {
          image: buf,
          caption: '🖼️ *Random Wallpaper*\n🔍 Query: _' + query + '_',
        });
      } catch (e) {
        await sock.sendMessage(jid, { text: '❌ Could not fetch wallpaper. Try a different keyword.' });
      }
    }
  },
};
