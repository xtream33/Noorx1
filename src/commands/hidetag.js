module.exports = {
  name: 'hidetag',
  aliases: ['ht', 'hiddentag', 'silentping'],
  category: 'group',
  description: 'Tag all members silently (hidden). !hidetag or !hidetag your message',
  execute: async (sock, msg, args) => {
    const jid = msg.key.remoteJid;
    if (!jid.endsWith('@g.us')) return sock.sendMessage(jid, { text: '❌ Groups only.' });
    try {
      const meta    = await sock.groupMetadata(jid);
      const members = meta.participants.map(p => p.id);
      const text    = args.join(' ') || '‎'; // invisible character if no message
      await sock.sendMessage(jid, { text, mentions: members });
    } catch (e) { await sock.sendMessage(jid, { text: '❌ Failed: ' + e.message }); }
  },
};
