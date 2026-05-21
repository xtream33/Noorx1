const https = require('https');
module.exports = {
  name: 'ip', aliases: ['ipinfo', 'iplookup', 'ipcheck', 'geoip', 'iplocate'],
  category: 'utility', description: 'Get info about an IP address. !ip 8.8.8.8',
  execute: async (sock, msg, args) => {
    const jid = msg.key.remoteJid;
    const ip  = args[0] || '';
    const url = 'https://ipapi.co/' + (ip || 'json') + '/json/';
    https.get(url, { headers: { 'User-Agent': 'NOOR-X' } }, res => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', async () => {
        try {
          const j = JSON.parse(data);
          if (j.error) throw new Error();
          await sock.sendMessage(jid, {
            text:
              '🌐 *IP Info*\n\n' +
              '📍 IP: `' + j.ip + '`\n' +
              '🏙️ City: ' + (j.city || '—') + '\n' +
              '🌍 Country: ' + (j.country_name || '—') + ' ' + (j.country_code || '') + '\n' +
              '🏢 ISP: ' + (j.org || '—') + '\n' +
              '🕐 Timezone: ' + (j.timezone || '—') + '\n' +
              '📡 Latitude: ' + (j.latitude || '—') + '\n' +
              '📡 Longitude: ' + (j.longitude || '—'),
          });
        } catch (_) { await sock.sendMessage(jid, { text: '❌ Could not get info for that IP.' }); }
      });
    }).on('error', async () => await sock.sendMessage(jid, { text: '❌ IP lookup failed. Try again.' }));
  },
};
