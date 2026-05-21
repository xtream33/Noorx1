module.exports = {
  name: 'announce', aliases: ['pin'], category: 'group', description: 'Post a group announcement',
  execute: async (sock, msg, args) => {
    const jid = msg.key.remoteJid;
    if (!jid.endsWith('@g.us')) return sock.sendMessage(jid, { text: '\u274c Groups only.' });
    if (!args.length) return sock.sendMessage(jid, { text: '\u274c Usage: !announce Your message here' });
    await sock.sendMessage(jid, { text: '\ud83d\udce2 *ANNOUNCEMENT*\n\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\n\n' + args.join(' ') + '\n\n\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\n_\u2014 Group Admin_' });
  }
};