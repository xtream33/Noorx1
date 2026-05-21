'use strict';
const https   = require('https');
const fs      = require('fs');
const path    = require('path');
const { execSync } = require('child_process');

const TEMP = path.join(__dirname, '../../sessions/.shazam_tmp');
if (!fs.existsSync(TEMP)) fs.mkdirSync(TEMP, { recursive: true });

function postJSON(options, body) {
  return new Promise((resolve, reject) => {
    const req = https.request(options, res => {
      let d = '';
      res.on('data', c => d += c);
      res.on('end', () => { try { resolve(JSON.parse(d)); } catch(e) { reject(e); } });
    });
    req.on('error', reject);
    if (body) req.write(body);
    req.end();
  });
}

module.exports = {
  name: 'shazam',
  aliases: ['identify', 'whatsong', 'detectsong', 'recognize'],
  category: 'media',
  description: 'Identify a song from audio. Reply to audio/video with .shazam',
  execute: async (sock, msg, args) => {
    const jid = msg.key.remoteJid;
    const quoted = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
    const audioMsg = msg.message?.audioMessage || quoted?.audioMessage
                  || msg.message?.videoMessage || quoted?.videoMessage;

    if (!audioMsg) {
      return sock.sendMessage(jid, {
        text: '🎵 Reply to an *audio or voice note* with *.shazam* to identify the song.',
      });
    }

    await sock.sendMessage(jid, { text: '🎵 Identifying song... please wait...' });

    try {
      const buf  = await sock.downloadMediaMessage(audioMsg.url ? msg : { message: quoted });
      const tmpF = path.join(TEMP, Date.now() + '.mp3');
      fs.writeFileSync(tmpF, buf);

      // Use ACRCloud-like approach via audd.io (free tier)
      const b64  = fs.readFileSync(tmpF).toString('base64');
      fs.unlinkSync(tmpF);

      const boundary = '----NoorXBoundary' + Date.now();
      const body =
        '--' + boundary + '\r\n' +
        'Content-Disposition: form-data; name="audio"; filename="audio.mp3"\r\n' +
        'Content-Type: audio/mpeg\r\n\r\n' +
        buf.toString('binary') + '\r\n' +
        '--' + boundary + '\r\n' +
        'Content-Disposition: form-data; name="api_token"\r\n\r\n' +
        'test\r\n' +
        '--' + boundary + '--\r\n';

      const result = await postJSON({
        hostname: 'api.audd.io',
        path:     '/',
        method:   'POST',
        headers:  {
          'Content-Type':   'multipart/form-data; boundary=' + boundary,
          'Content-Length': Buffer.byteLength(body, 'binary'),
        },
      }, Buffer.from(body, 'binary'));

      const song = result?.result;
      if (!song) {
        return sock.sendMessage(jid, { text: '❓ Could not identify the song. Try a clearer audio clip.' });
      }

      await sock.sendMessage(jid, {
        text:
          '🎵 *Song Identified!*\n' +
          '━━━━━━━━━━━━━━\n' +
          '🎶 *Title:* ' + song.title + '\n' +
          '🎤 *Artist:* ' + song.artist + '\n' +
          '💿 *Album:* ' + (song.album || 'Unknown') + '\n' +
          '📅 *Year:* ' + (song.release_date?.split('-')[0] || 'Unknown') + '\n' +
          (song.song_link ? '🔗 ' + song.song_link + '\n' : '') +
          '━━━━━━━━━━━━━━\n' +
          '_🎵 NOOR-X Shazam_',
      });
    } catch (e) {
      await sock.sendMessage(jid, { text: '❌ Failed to identify song: ' + e.message });
    }
  },
};
