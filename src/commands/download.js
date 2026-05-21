'use strict';
const { getSongInfo, sendInfoCard, ytdlpDownload } = require('../utils/ytdlp');

module.exports = {
  name: 'download',
  aliases: ['dl','down','get','fetch','grab'],
  category: 'media',
  description: 'Download from any site (1000+). Usage: !dl <url> [audio]',
  execute: async (sock, msg, args) => {
    const jid = msg.key.remoteJid;

    if (!args.length) {
      return sock.sendMessage(jid, {
        text:
          '⬇️ *NOOR-X Download Hub*\n━━━━━━━━━━━━━━━━━━\n' +
          '🎵 *!song <name>*      → Music (SoundCloud)\n' +
          '🎬 *!play <name>*      → Video search\n' +
          '📺 *!ytmp4 <url/name>* → YouTube video\n' +
          '🎵 *!ytmp3 <url/name>* → YouTube audio\n' +
          '🎵 *!tiktok <url>*     → TikTok video\n' +
          '📸 *!instagram <url>*  → Instagram reel\n' +
          '📘 *!facebook <url>*   → Facebook video\n' +
          '🐦 *!twitter <url>*    → Twitter/X video\n' +
          '📦 *!apk <app name>*   → Download APK\n' +
          '⬇️ *!dl <url>*         → Any site (1000+)\n' +
          '⬇️ *!dl <url> audio*   → Audio only\n' +
          '━━━━━━━━━━━━━━━━━━\n' +
          '_Supports 1000+ sites including YouTube, TikTok, Instagram, Twitter and more!_ 🌍',
      });
    }

    const url       = args[0];
    const audioOnly = (args[1] || '').toLowerCase() === 'audio';

    if (!url.startsWith('http')) {
      return sock.sendMessage(jid, {
        text: '❌ Please provide a valid URL starting with *https://*\n\n_To search by name, use:_ *!song <name>* or *!play <name>*',
      });
    }

    await sock.sendMessage(jid, { text: '🔍 Fetching media info...' });

    const info = await getSongInfo(url);
    if (info) {
      await sendInfoCard(sock, jid, info, audioOnly ? 'audio' : 'video');
    } else {
      await sock.sendMessage(jid, { text: audioOnly ? '🎵 Downloading audio, please wait...' : '⬇️ Downloading, please wait...' });
    }

    await ytdlpDownload(sock, jid, url, { audioOnly, showInfo: false });
  },
};
