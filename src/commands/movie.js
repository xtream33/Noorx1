'use strict';
const { box } = require('../utils/format');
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

function stars(r) {
  const n = Math.round(parseFloat(r) / 2);
  return '⭐'.repeat(Math.min(n, 5)) + '☆'.repeat(Math.max(0, 5 - n));
}

module.exports = {
  name: 'movie',
  aliases: ['film', 'series', 'imdb', 'show'],
  category: 'utility',
  description: 'Get movie/series info. Usage: .movie <name>',
  execute: async (sock, msg, args) => {
    const jid = msg.key.remoteJid;
    if (!args.length) return sock.sendMessage(jid, { text: '🎬 Usage: .movie <name>\nExample: .movie Avengers' });

    const query = args.join(' ');
    await sock.sendMessage(jid, { text: '🎬 Searching for *' + query + '*...' });

    try {
      const data = await fetchJSON(
        'https://www.omdbapi.com/?t=' + encodeURIComponent(query) + '&apikey=trilogy&plot=short'
      );
      if (data.Response === 'False') throw new Error(data.Error || 'Not found');

      const bodyLines =
        '📁 *Type:*     ' + data.Type + '\n' +
        '🎭 *Genre:*    ' + data.Genre + '\n' +
        '🌍 *Language:* ' + data.Language + '\n' +
        '⏱️ *Runtime:*  ' + data.Runtime + '\n' +
        '⭐ *Rating:*   ' + data.imdbRating + '/10 ' + stars(data.imdbRating) + '\n' +
        '🗳️ *Votes:*    ' + data.imdbVotes + '\n' +
        '🎬 *Director:* ' + data.Director + '\n' +
        '🎭 *Actors:*   ' + data.Actors + '\n\n' +
        '📖 *Plot:*\n' + data.Plot;
      const caption = box('🎬 *' + data.Title.toUpperCase() + '* (' + data.Year + ')', bodyLines);

      if (data.Poster && data.Poster !== 'N/A') {
        try {
          const img = await fetchBuffer(data.Poster);
          await sock.sendMessage(jid, { image: img, caption });
          return;
        } catch (_) {}
      }
      await sock.sendMessage(jid, { text: caption });
    } catch (e) {
      await sock.sendMessage(jid, { text: '❌ Movie not found: *' + query + '*\n\nTry the exact title.' });
    }
  },
};
