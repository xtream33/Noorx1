module.exports = {
  name: 'toss', aliases: ['cointoss', 'headstails', 'flipcoin', 'coinflip2'],
  category: 'fun', description: 'Toss a coin — heads or tails?',
  execute: async (sock, msg, args) => {
    const jid = msg.key.remoteJid;
    const n   = Math.min(parseInt(args[0]) || 1, 10);
    const results = Array.from({ length: n }, () => Math.random() < 0.5 ? '🪙 Heads' : '🪙 Tails');
    const heads   = results.filter(r => r.includes('Heads')).length;
    const tails   = n - heads;
    const text    = n === 1 ? results[0] + '!' : '*Results:*\n' + results.join('\n') + '\n\n📊 Heads: ' + heads + ' | Tails: ' + tails;
    await sock.sendMessage(jid, { text: '🪙 ' + text });
  },
};
