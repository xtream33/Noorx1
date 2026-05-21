'use strict';
const settings = require('../utils/settings');
const { smartToggle, toggleMsg, parseOnOff } = require('../utils/toggle');

module.exports = {
  name: 'antiflood',
  category: 'anti',
  description: 'Limit message speed in groups. !antiflood [limit]',
  execute: async (sock, msg, args) => {
    const jid = msg.key.remoteJid;
    if (!jid.endsWith('@g.us')) {
      return sock.sendMessage(jid, { text: '❌ This command only works inside groups. 🙏' });
    }

    if (args.length && !isNaN(parseInt(args[0]))) {
      const limit = parseInt(args[0]);
      if (limit < 1) return sock.sendMessage(jid, { text: '❌ Please provide a number of 1 or more.' });
      settings.set('antiflood:' + jid, true);
      settings.set('floodlimit:' + jid, limit);
      return sock.sendMessage(jid, {
        text:
          '〔 ✧ ɴᴏᴏʀ-x ✧ 〕\n' +
          '┏━━━━━━━━━━━━━━━━━▣\n' +
          '┃ 🌊 *ANTI FLOOD*\n' +
          '┠───────────────────\n' +
          '┃ Status: *🟢 ON*\n' +
          '┃ Limit: *' + limit + ' messages / 5 seconds*\n' +
          '┗━━━━━━━━━━━━━━━━━▣\n' +
          '_Members sending more than ' + limit + ' messages in 5 seconds will be warned._ 😊',
      });
    }

    const key    = 'antiflood:' + jid;
    const forceOn = parseOnOff(args[0]);
    const result = smartToggle(key, forceOn);
    const lim    = settings.get('floodlimit:' + jid) || 5;
    await sock.sendMessage(jid, {
      text:
        toggleMsg('Anti Flood', '🌊', result,
          'Limit: ' + lim + ' msgs/5sec\n┃ • Members exceeding limit get warned',
          'Members can now send freely'
        ) + '\n\n_Set limit: *!antiflood <number>*_',
    });
  },
};
