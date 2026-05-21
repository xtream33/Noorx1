const { ytdlpDownload } = require('../utils/ytdlp');
module.exports = {
  name: 'instagram',
  aliases: ['ig','insta','reel','igvid','igdown','igdl'],
  category: 'media',
  description: 'Download Instagram reel/post. !instagram <url>',
  execute: async (sock, msg, args) => {
    const jid = msg.key.remoteJid;
    if (!args[0]) return sock.sendMessage(jid, { text: '📸 *Usage:* !instagram <Instagram URL>' });
    if (!args[0].startsWith('http')) return sock.sendMessage(jid, { text: '❌ Provide an Instagram URL' });
    await sock.sendMessage(jid, { text: '📸 Downloading from Instagram...' });
    await ytdlpDownload(sock, jid, args[0], { audioOnly: false, showMeta: false });
  },
};
