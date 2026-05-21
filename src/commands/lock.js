module.exports = {
  name: 'lock', category: 'group', description: 'Lock group info — only admins can edit',
  execute: async (sock, msg) => {
    const jid = msg.key.remoteJid;
    if (!jid.endsWith('@g.us')) return sock.sendMessage(jid, { text: '\u274c Groups only.' });
    try { await sock.groupSettingUpdate(jid, 'locked'); await sock.sendMessage(jid, { text: '\ud83d\udd12 *Group locked.* Only admins can edit info.' }); }
    catch (e) { sock.sendMessage(jid, { text: '\u274c Failed. Bot must be admin.' }); }
  }
};