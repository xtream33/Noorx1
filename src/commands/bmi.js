'use strict';

module.exports = {
  name: 'bmi',
  aliases: ['bodymassindex', 'bodyweight', 'weightcheck'],
  category: 'health',
  description: 'Calculate BMI. Usage: .bmi <weight kg> <height cm>',
  execute: async (sock, msg, args) => {
    const jid = msg.key.remoteJid;
    const w   = parseFloat(args[0]);
    const h   = parseFloat(args[1]);
    if (!w || !h || isNaN(w) || isNaN(h)) {
      return sock.sendMessage(jid, {
        text:
          '⚖️ *BMI Calculator*\n━━━━━━━━━━━━━━\n\n' +
          'Usage: *.bmi <weight in kg> <height in cm>*\n\n' +
          'Example: .bmi 70 175\n' +
          '_(70kg, 175cm tall)_',
      });
    }
    const hm   = h / 100;
    const bmi  = (w / (hm * hm)).toFixed(1);
    const n    = parseFloat(bmi);

    let category, emoji, advice;
    if      (n < 18.5) { category = 'Underweight';      emoji = '⚠️';  advice = 'Consider eating more nutritious foods and consult a doctor.'; }
    else if (n < 25)   { category = 'Normal Weight ✅';  emoji = '💚';  advice = 'Great! Maintain your healthy lifestyle.'; }
    else if (n < 30)   { category = 'Overweight';        emoji = '🟡';  advice = 'Consider more exercise and a balanced diet.'; }
    else if (n < 35)   { category = 'Obese (Class I)';   emoji = '🔴';  advice = 'Consult a healthcare provider for a weight loss plan.'; }
    else               { category = 'Obese (Class II+)'; emoji = '🔴';  advice = 'Please consult a doctor immediately for guidance.'; }

    const idealLow  = (18.5 * hm * hm).toFixed(1);
    const idealHigh = (24.9 * hm * hm).toFixed(1);

    await sock.sendMessage(jid, {
      text:
        '⚖️ *BMI Result*\n━━━━━━━━━━━━━━\n' +
        '👤 Weight:    *' + w + ' kg*\n' +
        '📏 Height:    *' + h + ' cm*\n' +
        '━━━━━━━━━━━━━━\n' +
        '📊 BMI:       *' + bmi + '*\n' +
        emoji + ' Category: *' + category + '*\n' +
        '🎯 Ideal weight for your height: *' + idealLow + ' - ' + idealHigh + ' kg*\n' +
        '━━━━━━━━━━━━━━\n' +
        '💡 ' + advice + '\n\n' +
        '_Powered by NOOR-X_',
    });
  },
};
