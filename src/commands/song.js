'use strict';
const { getSongInfo, sendInfoCard, ytdlpDownload } = require('../utils/ytdlp');

module.exports = {
  name: 'song',
  aliases: ['music', 'sing', 'track', 'banger', 'beat', 'mp3search', 'audiosearch', 'sc'],
  category: 'media',
  description: 'Search & download a song from SoundCloud. Usage: !song <name>',
  execute: async (sock, msg, args) => {
    const jid = msg.key.remoteJid;

    if (!args.length) {
      return sock.sendMessage(jid, {
        text:
          '🎵 *Song Downloader*\n━━━━━━━━━━━━━━\n' +
          'Please tell me the song name! 😊\n\n' +
          '*Usage:* !song <song name or artist + title>\n\n' +
          '*Examples:*\n' +
          '  • !song Faded Alan Walker\n' +
          '  • !song Shape of You Ed Sheeran\n' +
          '  • !song Blinding Lights The Weeknd\n\n' +
          '_Music is sourced from SoundCloud & other platforms_ 🎶',
      });
    }

    const query = args.join(' ');
    await sock.sendMessage(jid, { text: '🔍 Searching for *' + query + '*... please wait!' });

    // Fetch metadata using the clean query (no prefix) — getSongInfo will add ytsearch1: for us
    // Use scsearch for actual download but clean query for metadata display
    const info = await getSongInfo('scsearch1:' + query).catch(() => null)
               || await getSongInfo(query).catch(() => null);

    if (info) {
      await sendInfoCard(sock, jid, info, 'audio');
    }

    // Download: try SoundCloud first, fall back to general search
    const downloaded = await ytdlpDownload(sock, jid, null, {
      audioOnly: true,
      query: 'scsearch1:' + query,
      showInfo: !info,
    });

    if (!downloaded) {
      // Fallback: try YouTube (non-restricted)
      await ytdlpDownload(sock, jid, null, {
        audioOnly: true,
        query,
        showInfo: false,
      });
    }
  },
};
