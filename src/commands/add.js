module.exports = {
  name: 'add',
  aliases: ['addmember', 'adduser', 'invite'],
  category: 'group',
  description: 'Add someone to the group. !add 256747304196',
  execute: async (sock, msg, args) => {
    const jid = msg.key.remoteJid;
    if (!jid.endsWith('@g.us')) return sock.sendMessage(jid, { text: '❌ Groups only.' });
    if (!args.length) return sock.sendMessage(jid, { text: '❌ Usage: !add <number> (e.g. !add 256747304196)' });
    const num    = args[0].replace(/\D/g, '');
    const target = num + '@s.whatsapp.net';
    try {
      const result = await sock.groupParticipantsUpdate(jid, [target], 'add');
      const status = result?.[0]?.status;
      if (status === '200' || status === 200) {
        await sock.sendMessage(jid, { text: '✅ @' + num + ' added to the group!', mentions: [target] });
      } else {
        await sock.sendMessage(jid, { text: '⚠️ Could not add @' + num + '. They may have privacy settings on.', mentions: [target] });
      }
    } catch (e) { await sock.sendMessage(jid, { text: '❌ Failed: ' + e.message }); }
  },
};
