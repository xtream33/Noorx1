'use strict';
const { getSongInfo, sendInfoCard, ytdlpDownload } = require('../utils/ytdlp');

module.exports = {
  name: 'ytmp3',
  aliases: ['yta', 'youtubemp3', 'ytaudio', 'ytsong'],
  category: 'media',
  description: 'Download YouTube audio (MP3). Usage: !ytmp3 <url or name>',
  execute: async (sock, msg, args) => {
    const jid = msg.key.remoteJid;

    if (!args.length) {
      return sock.sendMessage(jid, {
        text:
          '🎵 *YouTube Audio Downloader*\n━━━━━━━━━━━━━━\n' +
          'Please provide a YouTube URL or song name.\n\n' +
          '*Usage:* !ytmp3 <YouTube URL or song name>\n\n' +
          '*Examples:*\n' +
          '  • !ytmp3 https://youtu.be/60ItHLz5WEA\n' +
          '  • !ytmp3 Faded Alan Walker\n\n' +
          '_Tip: For best music quality without YouTube restrictions, try *!song <name>* instead_ 🎶',
      });
    }

    const input = args.join(' ');
    const isUrl = input.startsWith('http');

    await sock.sendMessage(jid, { text: isUrl ? '🔍 Fetching video info...' : '🔍 Searching YouTube for *' + input + '*...' });

    // Always show info card first
    const info = await getSongInfo(isUrl ? input : input);
    if (info) {
      await sendInfoCard(sock, jid, info, 'audio');
    } else {
      await sock.sendMessage(jid, { text: '⏳ Found it! Downloading audio now, please wait...' });
    }

    await ytdlpDownload(sock, jid, isUrl ? input : null, {
      audioOnly: true,
      query: isUrl ? null : input,
      showInfo: false,
    });
  },
};
