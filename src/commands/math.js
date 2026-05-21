'use strict';
const { ask } = require('../utils/gemini');

function getQuotedText(msg) {
  return msg.message?.extendedTextMessage?.contextInfo?.quotedMessage?.conversation
      || msg.message?.extendedTextMessage?.contextInfo?.quotedMessage?.extendedTextMessage?.text
      || null;
}

module.exports = {
  name: 'math',
  aliases: ['solve', 'calculate', 'equation', 'maths'],
  category: 'education',
  description: 'Solve any math problem. Usage: .math <problem>',
  execute: async (sock, msg, args) => {
    const jid  = msg.key.remoteJid;
    const prob = args.join(' ').trim() || getQuotedText(msg);
    if (!prob) return sock.sendMessage(jid, { text: '🧮 Usage: *.math <problem>*\n\nExamples:\n• .math 2x + 5 = 15\n• .math area of circle radius 7\n• .math derivative of x^3 + 2x\n• .math 15% of 4500' });
    await sock.sendMessage(jid, { text: '🧮 _Solving..._' });
    try {
      const reply = await ask(
        'Solve this math problem step by step: ' + prob +
        '\n\nShow all working steps clearly. Give the final answer at the end. Use simple formatting.'
      );
      await sock.sendMessage(jid, {
        text: '🧮 *Math Solution*\n━━━━━━━━━━━━━━\n📋 Problem: _' + prob + '_\n━━━━━━━━━━━━━━\n\n' + reply + '\n\n_Powered by NOOR-X_',
      }, { quoted: msg });
    } catch (e) {
      await sock.sendMessage(jid, { text: '❌ Error: ' + e.message });
    }
  },
};
