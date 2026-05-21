const active = new Map();
module.exports = {
  name: 'trivia', category: 'fun', description: 'Answer trivia! !trivia [easy|medium|hard]',
  execute: async (sock, msg, args) => {
    const jid = msg.key.remoteJid;
    if (active.has(jid)) return sock.sendMessage(jid, { text: '\u2753 A question is already active! Answer first.' });
    const diff = ['easy','medium','hard'].includes(args[0]) ? args[0] : 'medium';
    try {
      const res  = await fetch('https://opentdb.com/api.php?amount=1&type=multiple&difficulty=' + diff, { signal: AbortSignal.timeout(10000) });
      const data = await res.json();
      if (data.response_code !== 0) return sock.sendMessage(jid, { text: '\u274c Could not fetch question.' });
      const q = data.results[0];
      const dec = s => s.replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#039;/g,"'");
      const correct = dec(q.correct_answer);
      const opts = [...q.incorrect_answers.map(dec), correct].sort(() => Math.random() - 0.5);
      const letters = ['A','B','C','D'];
      const correctLetter = letters[opts.indexOf(correct)];
      active.set(jid, { correct, correctLetter, tout: null });
      await sock.sendMessage(jid, { text: '\ud83e\udde0 *TRIVIA [' + diff.toUpperCase() + ']*\n' + q.category + '\n\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\n' + dec(q.question) + '\n\n' + opts.map((o,i) => letters[i] + ') ' + o).join('\n') + '\n\n_30 seconds! Reply A, B, C or D_' });
      const tout = setTimeout(async () => {
        active.delete(jid);
        await sock.sendMessage(jid, { text: '\u23f0 Time up! Answer: *' + correctLetter + ') ' + correct + '*' }).catch(() => {});
      }, 30000);
      active.get(jid).tout = tout;
      const listener = async ({ messages, type }) => {
        if (type !== 'notify') return;
        for (const m of messages) {
          if (m.key.remoteJid !== jid || m.key.fromMe) continue;
          const ans = (m.message?.conversation || m.message?.extendedTextMessage?.text || '').trim().toUpperCase();
          if (!['A','B','C','D'].includes(ans)) continue;
          const t = active.get(jid); if (!t) return;
          clearTimeout(t.tout); active.delete(jid); sock.ev.off('messages.upsert', listener);
          await sock.sendMessage(jid, { text: ans === t.correctLetter ? '\ud83c\udf89 Correct! *' + t.correctLetter + ') ' + t.correct + '*' : '\u274c Wrong! Answer: *' + t.correctLetter + ') ' + t.correct + '*' }).catch(() => {});
        }
      };
      sock.ev.on('messages.upsert', listener);
    } catch (e) { sock.sendMessage(jid, { text: '\u274c Trivia error: ' + e.message }); }
  }
};