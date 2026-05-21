module.exports = {
  name: 'howsmart', aliases: ['iq', 'smart', 'genius', 'brain'],
  category: 'fun', description: 'Check your IQ score 🧠',
  execute: async (sock, msg, args) => {
    const jid  = msg.key.remoteJid;
    const name = args.join(' ') || msg.pushName || 'You';
    const seed = name.split('').reduce((a,c) => a + c.charCodeAt(0), 0);
    const iq   = ((seed * 9371) % 80) + 70; // 70-150 range
    const lvl  = iq >= 145 ? '🧬 Genius' : iq >= 130 ? '🎓 Gifted' : iq >= 115 ? '📚 Above Average' : iq >= 100 ? '✅ Average' : '😴 Below Average';
    const bar  = '█'.repeat(Math.round((iq-70)/8)) + '░'.repeat(10 - Math.round((iq-70)/8));
    await sock.sendMessage(jid, {
      text: '🧠 *IQ Test Result for ' + name + '*\n\n' + bar + '\n\n📊 IQ: *' + iq + '*\n🏷️ Level: ' + lvl + '\n\n_NOOR-X IQ Institute™_',
    });
  },
};
