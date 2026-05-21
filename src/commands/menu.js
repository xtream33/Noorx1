'use strict';
const fs       = require('fs');
const path     = require('path');
const settings = require('../utils/settings');

const LOGO_PATHS = [
  path.join(__dirname, '../../public/Noorlogo.png'),
  path.join(__dirname, '../../public/logo.png'),
  path.join(__dirname, '../../logo.png'),
];
const LOGO = LOGO_PATHS.find(p => fs.existsSync(p)) || null;

module.exports = {
  name: 'menu',
  aliases: ['help', 'commands', 'start', 'cmds'],
  category: 'info',
  description: 'Show the NOOR-X bot menu',
  execute: async (sock, msg, args, userId, ctx = {}) => {
    const jid = msg.key.remoteJid;

    // ── Instant loading message ──────────────────────────────────────
    await sock.sendMessage(jid, {
      text:
        '〔 ✧ ɴᴏᴏʀ-x ᴛᴇᴄʜ ✧ 〕\n' +
        '┏━━━━━━━━━━━━━━━━━━━▣\n' +
        '┃ 📋 *ɴᴏᴏʀ-x ᴀɪ ᴍᴇɴᴜ*\n' +
        '┠─────────────────────\n' +
        '┃ ⏳ _Loading menu..._\n' +
        '┗━━━━━━━━━━━━━━━━━━━▣',
    });

    // ── Build menu ───────────────────────────────────────────────────
    const p    = ctx.prefix || process.env.BOT_PREFIX || '!';
    const up   = process.uptime();
    const h    = Math.floor(up / 3600);
    const m    = Math.floor((up % 3600) / 60);
    const s    = Math.floor(up % 60);
    const mem  = (process.memoryUsage().heapUsed / 1024 / 1024).toFixed(1);
    const ram  = Math.round((process.memoryUsage().heapUsed / process.memoryUsage().heapTotal) * 100);
    const bar  = '▣'.repeat(Math.round(ram / 20)) + '□'.repeat(5 - Math.round(ram / 20));
    const who  = msg.pushName || 'Friend';
    const date = new Date().toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });
    const mode = settings.get('owneronly:' + userId) ? '🔴 PRIVATE' : '🟢 PUBLIC';

    const caption =
      '〔 ✧ ɴᴏᴏʀ-x ᴛᴇᴄʜ v4.0 ✧ 〕\n' +
      '━━━━━━━━━━━━━━━━━━━━━\n' +
      '  Welcome, *' + who + '!* 👋\n' +
      '━━━━━━━━━━━━━━━━━━━━━\n' +
      '  ➤ *Prefix:* [ ' + p + ' ]\n' +
      '  ➤ *Uptime:* ' + h + 'h ' + m + 'm ' + s + 's\n' +
      '  ➤ *RAM:* ' + bar + ' ' + ram + '% (' + mem + 'MB)\n' +
      '  ➤ *Date:* ' + date + '\n' +
      '  ➤ *Mode:* ' + mode + '\n' +
      '━━━━━━━━━━━━━━━━━━━━━\n\n' +

      '┏━━━━━━━━━━━━━━━━━━━▣\n' +
      '┃ 🛡️ *MODE SETTINGS*\n' +
      '┃ ' + p + 'mode public\n' +
      '┃ ' + p + 'mode private\n' +
      '┃ ' + p + 'owneronly\n' +
      '┗━━━━━━━━━━━━━━━━━━━▣\n\n' +

      '┏━━━━━━━━━━━━━━━━━━━▣\n' +
      '┃ ℹ️ *INFO & UTILITY*\n' +
      '┃ ' + p + 'alive\n' +
      '┃ ' + p + 'ping\n' +
      '┃ ' + p + 'stats\n' +
      '┃ ' + p + 'owner\n' +
      '┃ ' + p + 'time\n' +
      '┃ ' + p + 'weather\n' +
      '┃ ' + p + 'calc\n' +
      '┃ ' + p + 'ip\n' +
      '┃ ' + p + 'id\n' +
      '┃ ' + p + 'wiki\n' +
      '┃ ' + p + 'define\n' +
      '┃ ' + p + 'qr\n' +
      '┃ ' + p + 'base64\n' +
      '┃ ' + p + 'shorten\n' +
      '┗━━━━━━━━━━━━━━━━━━━▣\n\n' +

      '┏━━━━━━━━━━━━━━━━━━━▣\n' +
      '┃ 🎵 *MEDIA & DOWNLOADS*\n' +
      '┃ ' + p + 'dl\n' +
      '┃ ' + p + 'song\n' +
      '┃ ' + p + 'music\n' +
      '┃ ' + p + 'play\n' +
      '┃ ' + p + 'ytmp3\n' +
      '┃ ' + p + 'ytmp4\n' +
      '┃ ' + p + 'tiktok\n' +
      '┃ ' + p + 'instagram\n' +
      '┃ ' + p + 'facebook\n' +
      '┃ ' + p + 'twitter\n' +
      '┃ ' + p + 'sticker\n' +
      '┃ ' + p + 'tomp3\n' +
      '┃ ' + p + 'lyrics\n' +
      '┃ ' + p + 'shazam\n' +
      '┃ ' + p + 'gif\n' +
      '┃ ' + p + 'wallpaper\n' +
      '┃ ' + p + 'tts\n' +
      '┃ ' + p + 'ocr\n' +
      '┗━━━━━━━━━━━━━━━━━━━▣\n\n' +

      '┏━━━━━━━━━━━━━━━━━━━▣\n' +
      '┃ 🔒 *PRIVACY*\n' +
      '┃ ' + p + 'privacy\n' +
      '┃ ' + p + 'ghost\n' +
      '┃ ' + p + 'incognito\n' +
      '┃ ' + p + 'paranoid\n' +
      '┃ ' + p + 'silentmode\n' +
      '┃ ' + p + 'lastseen\n' +
      '┃ ' + p + 'online\n' +
      '┃ ' + p + 'readreceipts\n' +
      '┃ ' + p + 'profileprivacy\n' +
      '┃ ' + p + 'statusview\n' +
      '┃ ' + p + 'groupsprivacy\n' +
      '┃ ' + p + 'pp\n' +
      '┃ ' + p + 'noforward\n' +
      '┃ ' + p + 'nosave\n' +
      '┃ ' + p + 'antitrace\n' +
      '┃ ' + p + 'covertrack\n' +
      '┃ ' + p + 'hideonline\n' +
      '┃ ' + p + 'blockuser\n' +
      '┃ ' + p + 'myblacklist\n' +
      '┃ ' + p + 'disappear\n' +
      '┗━━━━━━━━━━━━━━━━━━━▣\n\n' +

      '┏━━━━━━━━━━━━━━━━━━━▣\n' +
      '┃ 🛡️ *ANTI & PROTECTION*\n' +
      '┃ ' + p + 'antilink\n' +
      '┃ ' + p + 'antibadword\n' +
      '┃ ' + p + 'antispam\n' +
      '┃ ' + p + 'antiflood\n' +
      '┃ ' + p + 'antifake\n' +
      '┃ ' + p + 'antibot\n' +
      '┃ ' + p + 'antidelete\n' +
      '┃ ' + p + 'blacklist\n' +
      '┗━━━━━━━━━━━━━━━━━━━▣\n\n' +

      '┏━━━━━━━━━━━━━━━━━━━▣\n' +
      '┃ 👥 *GROUP MANAGEMENT*\n' +
      '┃ ' + p + 'welcome\n' +
      '┃ ' + p + 'goodbye\n' +
      '┃ ' + p + 'mute\n' +
      '┃ ' + p + 'unmute\n' +
      '┃ ' + p + 'lock\n' +
      '┃ ' + p + 'unlock\n' +
      '┃ ' + p + 'everyone\n' +
      '┃ ' + p + 'promote\n' +
      '┃ ' + p + 'demote\n' +
      '┃ ' + p + 'kick\n' +
      '┃ ' + p + 'warn\n' +
      '┃ ' + p + 'warnings\n' +
      '┃ ' + p + 'clearwarn\n' +
      '┃ ' + p + 'poll\n' +
      '┃ ' + p + 'rules\n' +
      '┃ ' + p + 'announce\n' +
      '┃ ' + p + 'listmembers\n' +
      '┃ ' + p + 'listadmins\n' +
      '┗━━━━━━━━━━━━━━━━━━━▣\n\n' +

      '┏━━━━━━━━━━━━━━━━━━━▣\n' +
      '┃ ⚙️ *BOT SETTINGS*\n' +
      '┃ ' + p + 'setprefix\n' +
      '┃ ' + p + 'maintenance\n' +
      '┃ ' + p + 'autoread\n' +
      '┃ ' + p + 'autoreact\n' +
      '┃ ' + p + 'autotyping\n' +
      '┃ ' + p + 'autorecording\n' +
      '┃ ' + p + 'autoviewstatus\n' +
      '┃ ' + p + 'autolikestatus\n' +
      '┃ ' + p + 'afk\n' +
      '┗━━━━━━━━━━━━━━━━━━━▣\n\n' +

      '┏━━━━━━━━━━━━━━━━━━━▣\n' +
      '┃ 🤖 *GEMINI AI*\n' +
      '┃ ' + p + 'ai\n' +
      '┃ ' + p + 'describe\n' +
      '┃ ' + p + 'improve\n' +
      '┃ ' + p + 'summarize\n' +
      '┃ ' + p + 'grammar\n' +
      '┃ ' + p + 'formal\n' +
      '┃ ' + p + 'casual\n' +
      '┃ ' + p + 'translate\n' +
      '┃ ' + p + 'write\n' +
      '┃ ' + p + 'poem\n' +
      '┃ ' + p + 'story\n' +
      '┃ ' + p + 'code\n' +
      '┃ ' + p + 'recipe\n' +
      '┃ ' + p + 'advice\n' +
      '┃ ' + p + 'roastai\n' +
      '┃ ' + p + 'factcheck\n' +
      '┃ ' + p + 'compare\n' +
      '┃ ' + p + 'email\n' +
      '┃ ' + p + 'diet\n' +
      '┗━━━━━━━━━━━━━━━━━━━▣\n\n' +

      '┏━━━━━━━━━━━━━━━━━━━▣\n' +
      '┃ 🛠️ *UTILITY*\n' +
      '┃ ' + p + 'movie\n' +
      '┃ ' + p + 'currency\n' +
      '┃ ' + p + 'news\n' +
      '┃ ' + p + 'bible\n' +
      '┃ ' + p + 'quran\n' +
      '┗━━━━━━━━━━━━━━━━━━━▣\n\n' +

      '┏━━━━━━━━━━━━━━━━━━━▣\n' +
      '┃ 🎲 *FUN & GAMES*\n' +
      '┃ ' + p + 'dice\n' +
      '┃ ' + p + 'flip\n' +
      '┃ ' + p + '8ball\n' +
      '┃ ' + p + 'joke\n' +
      '┃ ' + p + 'roast\n' +
      '┃ ' + p + 'compliment\n' +
      '┃ ' + p + 'rizz\n' +
      '┃ ' + p + 'truth\n' +
      '┃ ' + p + 'dare\n' +
      '┃ ' + p + 'trivia\n' +
      '┃ ' + p + 'fight\n' +
      '┃ ' + p + 'ship\n' +
      '┃ ' + p + 'hack\n' +
      '┃ ' + p + 'fortune\n' +
      '┃ ' + p + 'riddle\n' +
      '┃ ' + p + 'wordgame\n' +
      '┃ ' + p + 'meme\n' +
      '┃ ' + p + 'fact\n' +
      '┃ ' + p + 'quote\n' +
      '┗━━━━━━━━━━━━━━━━━━━▣\n\n' +

      '🌐 *Channel:* https://whatsapp.com/channel/0029Vb8BaxaBFLgMYofBAC3I\n\n' +
      '〔 ✧ *ɴᴏᴏʀ-x ᴛᴇᴄʜ v4.0* ✧ 〕\n' +
      '_© 2026 NOOR-X • Always Online 🌍_\n' +
      '_Developed by Xtream Noor ❤️ for you!_';

    try {
      if (LOGO && fs.existsSync(LOGO)) {
        await sock.sendMessage(jid, { image: fs.readFileSync(LOGO), caption });
      } else {
        await sock.sendMessage(jid, { text: caption });
      }
    } catch (_) {
      await sock.sendMessage(jid, { text: caption });
    }
  },
};
