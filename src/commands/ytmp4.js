'use strict';
const { getSongInfo, sendInfoCard, ytdlpDownload } = require('../utils/ytdlp');

module.exports = {
  name: 'ytmp4',
  aliases: ['ytv', 'youtubemp4', 'ytvid', 'ytdown'],
  category: 'media',
  description: 'Download YouTube video (MP4). Usage: !ytmp4 <url or name>',
  execute: async (sock, msg, args) => {
    const jid = msg.key.remoteJid;

    if (!args.length) {
      return sock.sendMessage(jid, {
        text:
          '🎬 *YouTube Video Downloader*\n━━━━━━━━━━━━━━\n' +
          'Please provide a YouTube URL or video name.\n\n' +
          '*Usage:* !ytmp4 <YouTube URL or video name>\n\n' +
          '*Examples:*\n' +
          '  • !ytmp4 https://youtu.be/60ItHLz5WEA\n' +
          '  • !ytmp4 Faded Alan Walker official video',
      });
    }

    const input = args.join(' ');
    const isUrl = input.startsWith('http');

    await sock.sendMessage(jid, { text: isUrl ? '🔍 Fetching video info...' : '🔍 Searching YouTube for *' + input + '*...' });

    const info = await getSongInfo(isUrl ? input : input);
    if (info) {
      await sendInfoCard(sock, jid, info, 'video');
    } else {
      await sock.sendMessage(jid, { text: '⏳ Found it! Downloading video now, please wait...' });
    }

    await ytdlpDownload(sock, jid, isUrl ? input : null, {
      audioOnly: false,
      query: isUrl ? null : input,
      showInfo: false,
    });
  },
};
