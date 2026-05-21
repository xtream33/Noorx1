module.exports = {
  name: 'weather', aliases: ['w'], category: 'utility', description: 'Current weather. !weather <city>',
  execute: async (sock, msg, args) => {
    const jid = msg.key.remoteJid;
    if (!args.length) return sock.sendMessage(jid, { text: '\u274c Usage: !weather Kampala' });
    try {
      const res  = await fetch('https://wttr.in/' + encodeURIComponent(args.join(' ')) + '?format=j1', { signal: AbortSignal.timeout(10000) });
      if (!res.ok) return sock.sendMessage(jid, { text: '\u274c City not found.' });
      const d = await res.json();
      const c = d.current_condition[0], a = d.nearest_area[0];
      const name = a.areaName[0].value + ', ' + a.country[0].value;
      await sock.sendMessage(jid, { text: '\ud83c\udf24\ufe0f *WEATHER \u2014 ' + name.toUpperCase() + '*\n\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\n\ud83c\udf21\ufe0f Temp: *' + c.temp_C + '\u00b0C / ' + c.temp_F + '\u00b0F*\n\ud83e\udd14 Feels: *' + c.FeelsLikeC + '\u00b0C*\n\ud83d\udca7 Humidity: *' + c.humidity + '%*\n\ud83d\udca8 Wind: *' + c.windspeedKmph + ' km/h*\n\u2601\ufe0f ' + c.weatherDesc[0].value });
    } catch (e) { sock.sendMessage(jid, { text: '\u274c Weather error: ' + e.message }); }
  }
};