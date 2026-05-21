module.exports = {
  name: 'shorten', aliases: ['short', 'tiny'], category: 'utility', description: 'Shorten a URL. !shorten <url>',
  execute: async (sock, msg, args) => {
    const jid = msg.key.remoteJid;
    if (!args.length || !args[0].startsWith('http')) return sock.sendMessage(jid, { text: '\u274c Usage: !shorten https://example.com' });
    try {
      const res = await fetch('https://tinyurl.com/api-create.php?url=' + encodeURIComponent(args[0]), { signal: AbortSignal.timeout(8000) });
      const short = await res.text();
      if (!short.startsWith('http')) return sock.sendMessage(jid, { text: '\u274c Could not shorten URL.' });
      await sock.sendMessage(jid, { text: '\ud83d\udd17 *Shortened URL*\n\n*Original:* ' + args[0] + '\n*Short:* ' + short });
    } catch (e) { sock.sendMessage(jid, { text: '\u274c Error: ' + e.message }); }
  }
};