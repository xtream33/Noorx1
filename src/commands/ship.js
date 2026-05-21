module.exports = {
  name: 'ship', category: 'fun', description: 'Ship two people. !ship @user1 @user2 or !ship Name1 Name2',
  execute: async (sock, msg, args) => {
    const jid = msg.key.remoteJid;
    const m = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid || [];
    const n1 = m[0] ? '@' + m[0].split('@')[0] : args[0];
    const n2 = m[1] ? '@' + m[1].split('@')[0] : args[1];
    if (!n1 || !n2) return sock.sendMessage(jid, { text: '\u274c Usage: !ship @person1 @person2' });
    const pct = Math.floor(Math.random() * 101);
    const bar = '\u2764\ufe0f'.repeat(Math.round(pct/10)) + '\ud83d\udda4'.repeat(10 - Math.round(pct/10));
    const label = pct >= 80 ? '\ud83d\udc91 Perfect match!' : pct >= 60 ? '\ud83d\udc95 Great couple!' : pct >= 40 ? '\ud83d\udc9b Could work!' : pct >= 20 ? '\ud83d\udc94 Needs work...' : '\ud83d\ude2c Not a match!';
    await sock.sendMessage(jid, { text: '\ud83d\udc98 *SHIP RESULT*\n\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\n' + n1 + ' \u2764\ufe0f ' + n2 + '\n\n' + bar + '\n\n\ud83d\udcaf *' + pct + '%* \u2014 ' + label, mentions: m });
  }
};