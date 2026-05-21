const settings = require('../utils/settings');
module.exports = {
  name: 'rules', category: 'group', description: 'Show group rules',
  execute: async (sock, msg) => {
    const jid = msg.key.remoteJid;
    if (!jid.endsWith('@g.us')) return sock.sendMessage(jid, { text: '\u274c Groups only.' });
    const r = settings.get('rules:' + jid);
    await sock.sendMessage(jid, { text: r ? '\ud83d\udccb *GROUP RULES*\n\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\n' + r : '\u274c No rules set. Admin: use !setrules' });
  }
};