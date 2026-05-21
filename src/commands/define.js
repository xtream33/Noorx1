const https = require('https');
module.exports = {
  name: 'define', aliases: ['dict', 'dictionary', 'meaning', 'definition', 'whatis'],
  category: 'utility', description: 'Get the dictionary definition of a word. !define serendipity',
  execute: async (sock, msg, args) => {
    const jid = msg.key.remoteJid;
    if (!args.length) return sock.sendMessage(jid, { text: '📖 *Usage:* !define <word>' });
    const word = args[0].toLowerCase().replace(/[^a-z]/g, '');
    await sock.sendMessage(jid, { text: '📖 Looking up *' + word + '*...' });
    https.get('https://api.dictionaryapi.dev/api/v2/entries/en/' + word, res => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', async () => {
        try {
          const json  = JSON.parse(data);
          if (!Array.isArray(json) || !json[0]) throw new Error();
          const entry  = json[0];
          const meanings = entry.meanings?.slice(0, 3) || [];
          let text = '📖 *' + entry.word + '*\n';
          if (entry.phonetic) text += '🔤 ' + entry.phonetic + '\n';
          text += '\n';
          meanings.forEach(m => {
            text += '*' + m.partOfSpeech + '*\n';
            m.definitions?.slice(0, 2).forEach((d, i) => {
              text += (i + 1) + '. ' + d.definition + '\n';
              if (d.example) text += '   _"' + d.example + '"_\n';
            });
            text += '\n';
          });
          await sock.sendMessage(jid, { text: text.trim() });
        } catch (_) {
          await sock.sendMessage(jid, { text: '❌ No definition found for *' + word + '*' });
        }
      });
    }).on('error', async () => await sock.sendMessage(jid, { text: '❌ Could not reach dictionary. Try again.' }));
  },
};
