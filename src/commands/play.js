'use strict';
const { getSongInfo, sendInfoCard, ytdlpDownload } = require('../utils/ytdlp');

module.exports = {
  name: 'play',
  aliases: ['video', 'watch', 'ytsearch', 'videosearch', 'stream'],
  category: 'media',
  description: 'Search & download a video. Usage: !play <name>',
  execute: async (sock, msg, args) => {
    const jid = msg.key.remoteJid;

    if (!args.length) {
      return sock.sendMessage(jid, {
        text:
          '🎬 *Video Search & Download*\n━━━━━━━━━━━━━━\n' +
          'Please provide a video name or keyword!\n\n' +
          '*Usage:* !play <video name>\n\n' +
          '*Examples:*\n' +
          '  • !play Faded Alan Walker official\n' +
          '  • !play Minecraft tutorial 2024\n' +
          '  • !play funny cats compilation',
      });
    }

    const query = args.join(' ');
    await sock.sendMessage(jid, { text: '🔍 Searching for *' + query + '*... please wait! 😊' });

    const info = await getSongInfo(query);
    if (info) {
      await sendInfoCard(sock, jid, info, 'video');
    } else {
      await sock.sendMessage(jid, { text: '⏳ Found it! Downloading now, please wait...' });
    }

    await ytdlpDownload(sock, jid, null, { audioOnly: false, query, showInfo: false });
  },
};
