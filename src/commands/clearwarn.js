const settings = require('../utils/settings');
module.exports = {
  name: 'clearwarn', aliases: ['resetwarn'], category: 'group', description: 'Clear warns. !clearwarn @user (or all)',
  execute: async (sock, msg) => {
    const jid = msg.key.remoteJid;
    if (!jid.endsWith('@g.us')) return sock.sendMessage(jid, { text: '\u274c Groups only.' });
    const target = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0];
    if (!target) {
      Object.keys(settings.all()).filter(k => k.startsWith('warns:' + jid + ':')).forEach(k => settings.del(k));
      return sock.sendMessage(jid, { text: '\u2705 All warns cleared.' });
    }
    settings.del('warns:' + jid + ':' + target);
    await sock.sendMessage(jid, { text: '\u2705 Warns cleared for @' + target.split('@')[0], mentions: [target] });
  }
};