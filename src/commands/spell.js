'use strict';
const { ask } = require('../utils/gemini');

module.exports = {
  name: 'spell',
  aliases: ['spelling', 'spellcheck', 'correct'],
  category: 'education',
  description: 'Check and correct spelling. Usage: .spell <word or sentence>',
  execute: async (sock, msg, args) => {
    const jid  = msg.key.remoteJid;
    const text = args.join(' ').trim();
    if (!text) return sock.sendMessage(jid, { text: '✏️ Usage: *.spell <word or sentence>*\n\nExamples:\n• .spell recieve\n• .spell I dont no wat to do' });
    await sock.sendMessage(jid, { text: '✏️ _Checking spelling..._' });
    try {
      const reply = await ask(
        'Check the spelling of this text: "' + text + '"\n\n' +
        'If there are errors, list each wrong word and its correct spelling, then give the fully corrected text.\n' +
        'If everything is correct, say so. Be brief and clear.'
      );
      await sock.sendMessage(jid, {
        text: '✏️ *Spell Check*\n━━━━━━━━━━━━━━\n📋 Input: _' + text + '_\n━━━━━━━━━━━━━━\n\n' + reply + '\n\n_Powered by NOOR-X_',
      }, { quoted: msg });
    } catch (e) {
      await sock.sendMessage(jid, { text: '❌ Error: ' + e.message });
    }
  },
};
