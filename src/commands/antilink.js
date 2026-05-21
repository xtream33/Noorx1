'use strict';
const settings = require('../utils/settings');
const { smartToggle, toggleMsg, parseOnOff } = require('../utils/toggle');

module.exports = {
  name: 'antilink',
  category: 'anti',
  description: 'Toggle anti-link in groups. Usage: .antilink on / .antilink off / .antilink reset',
  execute: async (sock, msg, args) => {
    const jid = msg.key.remoteJid;
    if (!jid.endsWith('@g.us')) {
      return sock.sendMessage(jid, { text: '❌ This command only works inside groups. 🙏' });
    }

    if (args[0]?.toLowerCase() === 'reset') {
      const mentioned = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0];
      if (mentioned) {
        settings.del(`warns:${jid}:${mentioned}`);
        return sock.sendMessage(jid, {
          text: '✅ Warnings cleared for @' + mentioned.split('@')[0] + '. Fresh start! 😊',
          mentions: [mentioned],
        });
      }
      const keys = Object.keys(settings.all()).filter(k => k.startsWith('warns:' + jid + ':'));
      keys.forEach(k => settings.del(k));
      return sock.sendMessage(jid, { text: '✅ All anti-link warnings cleared for this group. 🎉' });
    }

    const forceOn = parseOnOff(args[0]);
    const result  = smartToggle('antilink:' + jid, forceOn);

    await sock.sendMessage(jid, {
      text:
        toggleMsg('Anti Link', '🔗', result,
          '• Admins can post links freely\n┃ • Non-admins get warned (max 3)\n┃ • At 3 warns → auto removed',
          '• Members can now share links freely'
        ) +
        '\n\n_Reset warns: *.antilink reset*_\n_Reset member: *.antilink reset @user*_',
    });
  },
};
