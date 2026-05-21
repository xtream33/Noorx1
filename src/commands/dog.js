const https = require('https');
const { fetchBuffer } = require('../utils/ytdlp');
module.exports = {
  name: 'dog', aliases: ['puppy', 'woof', 'dogpic', 'dogphoto', 'canine'],
  category: 'fun', description: 'Get a random cute dog photo 🐶',
  execute: async (sock, msg) => {
    const jid = msg.key.remoteJid;
    https.get('https://dog.ceo/api/breeds/image/random', res => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', async () => {
        try {
          const { message: url } = JSON.parse(data);
          const buf = await fetchBuffer(url);
          await sock.sendMessage(jid, { image: buf, caption: '🐶 *Random Doggo!* Woof woof! 🐾' });
        } catch (_) { await sock.sendMessage(jid, { text: '🐶 Doggo is shy today. Try again!' }); }
      });
    }).on('error', async () => await sock.sendMessage(jid, { text: '🐶 Could not fetch doggo. Try again!' }));
  },
};
