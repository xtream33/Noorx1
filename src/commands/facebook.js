const { ytdlpDownload } = require('../utils/ytdlp');
module.exports = {
  name: 'facebook',
  aliases: ['fb','fbvid','fbdown','fbreels','facebookdl'],
  category: 'media',
  description: 'Download Facebook video. !facebook <url>',
  execute: async (sock, msg, args) => {
    const jid = msg.key.remoteJid;
    if (!args[0]) return sock.sendMessage(jid, { text: '📘 *Usage:* !facebook <Facebook URL>' });
    if (!args[0].startsWith('http')) return sock.sendMessage(jid, { text: '❌ Provide a Facebook URL' });
    await sock.sendMessage(jid, { text: '📘 Downloading from Facebook...' });
    await ytdlpDownload(sock, jid, args[0], { audioOnly: false });
  },
};
