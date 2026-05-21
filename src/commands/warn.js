const settings = require('../utils/settings');
module.exports = {
  name: 'warn', category: 'group', description: 'Warn a user. !warn @user [reason]',
  execute: async (sock, msg, args) => {
    const jid = msg.key.remoteJid;
    if (!jid.endsWith('@g.us')) return sock.sendMessage(jid, { text: '\u274c Groups only.' });
    const target = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0]
                || msg.message?.extendedTextMessage?.contextInfo?.participant;
    if (!target) return sock.sendMessage(jid, { text: '\u274c Tag a user: !warn @user [reason]' });
    const reason = args.slice(1).join(' ') || 'No reason given';
    const key = 'warns:' + jid + ':' + target;
    const count = (settings.get(key) || 0) + 1;
    settings.set(key, count);
    const num = target.split('@')[0];
    if (count >= 3) {
      await sock.sendMessage(jid, { text: '\u26d4 @' + num + ' has been removed! (3/3 warns)\n_Reason: ' + reason + '_', mentions: [target] });
      await sock.groupParticipantsUpdate(jid, [target], 'remove').catch(() => {});
      settings.del(key);
    } else {
      await sock.sendMessage(jid, { text: '\u26a0\ufe0f *Warning ' + count + '/3* for @' + num + '\n_Reason: ' + reason + '_', mentions: [target] });
    }
  }
};