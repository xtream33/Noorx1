'use strict';
const { fetchBuffer } = require('../utils/ytdlp');

module.exports = {
  name: 'tts',
  aliases: ['speak', 'voice', 'say', 'texttospeech'],
  category: 'media',
  description: 'Convert text to speech audio. Usage: .tts <text>',
  execute: async (sock, msg, args) => {
    const jid  = msg.key.remoteJid;
    const text = args.join(' ');
    if (!text) return sock.sendMessage(jid, { text: '🔊 Usage: .tts <text>\nExample: .tts Hello, how are you?' });
    await sock.sendMessage(jid, { text: '🔊 Converting to speech...' });
    try {
      // Google TTS (free, no key needed)
      const url = 'https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=en&q=' +
                  encodeURIComponent(text.slice(0, 200));
      const buf = await fetchBuffer(url);
      await sock.sendMessage(jid, {
        audio: buf,
        mimetype: 'audio/mpeg',
        ptt: false,
      }, { quoted: msg });
    } catch (e) {
      await sock.sendMessage(jid, { text: '❌ TTS failed: ' + e.message });
    }
  },
};
