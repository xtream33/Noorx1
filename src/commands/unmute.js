module.exports = {
  name: 'unmute', category: 'group', description: 'Unmute group — everyone can send messages',
  execute: async (sock, msg) => {
    const jid = msg.key.remoteJid;
    if (!jid.endsWith('@g.us')) return sock.sendMessage(jid, { text: '\u274c Groups only.' });
    try { await sock.groupSettingUpdate(jid, 'not_announcement'); await sock.sendMessage(jid, { text: '\ud83d\udd0a *Group unmuted.* Everyone can send messages.' }); }
    catch (e) { sock.sendMessage(jid, { text: '\u274c Failed. Bot must be admin.' }); }
  }
};