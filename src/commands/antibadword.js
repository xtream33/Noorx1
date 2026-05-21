'use strict';
const { smartToggle, toggleMsg, parseOnOff } = require('../utils/toggle');

module.exports = {
  name: 'antibadword',
  aliases: ['nobadword','wordfilter'],
  category: 'anti',
  description: 'Toggle Anti Bad Word. Responds with already-on/off if no change needed.',
  execute: async (sock, msg, args, userId) => {
    const jid = msg.key.remoteJid;
    if (!jid.endsWith('@g.us')) {
      return sock.sendMessage(jid, { text: '❌ This command only works inside groups. Please use it in a group chat. 🙏' });
    }
    const scopeKey = 'antibadword:' + jid;
    const forceOn = parseOnOff(args[0]);
    const result  = smartToggle(scopeKey, forceOn);
    await sock.sendMessage(jid, {
      text: toggleMsg('Anti Bad Word', '🤬', result, 'Bad words auto-deleted & warned', 'Bad word filter disabled'),
    });
  },
};
