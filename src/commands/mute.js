module.exports = {
  name: 'mute', category: 'group', description: 'Mute group — only admins can send messages',
  execute: async (sock, msg) => {
    const jid = msg.key.remoteJid;
    if (!jid.endsWith('@g.us')) return sock.sendMessage(jid, { text: '\u274c Groups only.' });
    try { await sock.groupSettingUpdate(jid, 'announcement'); await sock.sendMessage(jid, { text: '\ud83d\udd07 *Group muted.* Only admins can send messages.' }); }
    catch (e) { sock.sendMessage(jid, { text: '\u274c Failed. Bot must be admin.' }); }
  }
};