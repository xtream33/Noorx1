module.exports = {
  name: 'unlock', category: 'group', description: 'Unlock group info — everyone can edit',
  execute: async (sock, msg) => {
    const jid = msg.key.remoteJid;
    if (!jid.endsWith('@g.us')) return sock.sendMessage(jid, { text: '\u274c Groups only.' });
    try { await sock.groupSettingUpdate(jid, 'unlocked'); await sock.sendMessage(jid, { text: '\ud83d\udd13 *Group unlocked.* Everyone can edit group info.' }); }
    catch (e) { sock.sendMessage(jid, { text: '\u274c Failed. Bot must be admin.' }); }
  }
};