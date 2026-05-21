module.exports = {
  name: 'age', aliases: ['birthday', 'howold', 'calcage', 'bday', 'dob'],
  category: 'utility', description: 'Calculate age from a birthdate. !age 2000-05-15',
  execute: async (sock, msg, args) => {
    const jid = msg.key.remoteJid;
    if (!args[0]) return sock.sendMessage(jid, { text: '🎂 *Usage:* !age <date>\n\nFormats: YYYY-MM-DD or DD/MM/YYYY\nExample: *!age 2000-05-15*' });
    const input = args[0];
    const date  = new Date(input);
    if (isNaN(date)) return sock.sendMessage(jid, { text: '❌ Invalid date. Use: YYYY-MM-DD' });
    const now   = new Date();
    let years   = now.getFullYear() - date.getFullYear();
    let months  = now.getMonth()    - date.getMonth();
    let days    = now.getDate()     - date.getDate();
    if (days   < 0) { months--; days   += new Date(now.getFullYear(), now.getMonth(), 0).getDate(); }
    if (months < 0) { years--;  months += 12; }
    await sock.sendMessage(jid, {
      text: '🎂 *Age Calculator*\n\n📅 Born: ' + date.toDateString() + '\n\n🎉 Age: *' + years + ' years, ' + months + ' months, ' + days + ' days*\n\n🌍 You have been alive for approximately:\n• ' + (years * 365 + months * 30 + days) + ' days\n• ' + Math.floor((years * 365 + months * 30 + days) * 24) + ' hours',
    });
  },
};
