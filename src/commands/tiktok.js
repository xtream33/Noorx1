'use strict';
const { getSongInfo, sendInfoCard, ytdlpDownload } = require('../utils/ytdlp');

module.exports = {
  name: 'tiktok',
  aliases: ['tt','tok','tkvideo','tikdown','tiktokdl'],
  category: 'media',
  description: 'Download a TikTok video. Usage: !tiktok <url>',
  execute: async (sock, msg, args) => {
    const jid = msg.key.remoteJid;

    if (!args[0]) {
      return sock.sendMessage(jid, {
        text:
          '🎵 *TikTok Downloader*\n━━━━━━━━━━━━━━\n' +
          'Please provide a TikTok URL.\n\n' +
          '*Usage:* !tiktok <TikTok URL>\n' +
          '*Example:* !tiktok https://vm.tiktok.com/xxxx',
      });
    }

    if (!args[0].startsWith('http')) {
      return sock.sendMessage(jid, { text: '❌ Please provide a valid TikTok URL starting with *https://*' });
    }

    const url = args[0];
    if (!url.includes('tiktok.com') && !url.includes('vm.tiktok') && !url.includes('vt.tiktok')) {
      return sock.sendMessage(jid, { text: '❌ That does not look like a TikTok link. Please send a valid TikTok URL. 🙏' });
    }

    // Show info card first
    await sock.sendMessage(jid, { text: '🔍 Fetching TikTok video info...' });
    const info = await getSongInfo(url);
    if (info) {
      await sendInfoCard(sock, jid, info, 'video');
    } else {
      await sock.sendMessage(jid, { text: '📥 Downloading your TikTok video, please hold on...' });
    }

    await ytdlpDownload(sock, jid, url, { audioOnly: false, showInfo: false });
  },
};
