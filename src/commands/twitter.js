const { ytdlpDownload } = require('../utils/ytdlp');
module.exports = {
  name: 'twitter',
  aliases: ['tw','xvideo','tweet','xdown','twitterdl'],
  category: 'media',
  description: 'Download Twitter/X video. !twitter <url>',
  execute: async (sock, msg, args) => {
    const jid = msg.key.remoteJid;
    if (!args[0]) return sock.sendMessage(jid, { text: '🐦 *Usage:* !twitter <Twitter/X URL>' });
    if (!args[0].startsWith('http')) return sock.sendMessage(jid, { text: '❌ Provide a Twitter/X URL' });
    await sock.sendMessage(jid, { text: '🐦 Downloading from Twitter/X...' });
    await ytdlpDownload(sock, jid, args[0], { audioOnly: false });
  },
};
