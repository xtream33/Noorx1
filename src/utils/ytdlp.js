'use strict';
const { execFile } = require('child_process');
const https = require('https');
const http  = require('http');
const fs    = require('fs');
const path  = require('path');
const os    = require('os');
const logger = require('./logger');

// ── Find yt-dlp regardless of how Termux sets PATH ────────────────────────
const YTDLP_PATHS = [
  '/data/data/com.termux/files/usr/bin/yt-dlp',
  '/usr/local/bin/yt-dlp',
  '/usr/bin/yt-dlp',
  '/bin/yt-dlp',
];
let YTDLP = YTDLP_PATHS.find(p => fs.existsSync(p)) || null;

// ── Find ffmpeg ──────────────────────────────────────────────────────────
const FFMPEG_PATHS = [
  '/data/data/com.termux/files/usr/bin/ffmpeg',
  '/usr/local/bin/ffmpeg',
  '/usr/bin/ffmpeg',
  '/bin/ffmpeg',
];
let FFMPEG = FFMPEG_PATHS.find(p => fs.existsSync(p)) || null;

// ── Check if tools are available at startup ──────────────────────────────
function checkDependencies() {
  if (!YTDLP) {
    logger.error('❌ yt-dlp not found in any PATH. Install with: pkg install yt-dlp');
    return false;
  }
  if (!FFMPEG) {
    logger.warn('⚠️ ffmpeg not found. Audio conversion may fail.');
  }
  logger.info(`✅ yt-dlp found at: ${YTDLP}`);
  if (FFMPEG) logger.info(`✅ ffmpeg found at: ${FFMPEG}`);
  return true;
}

const ENV = {
  ...process.env,
  PATH: [
    process.env.PATH || '',
    '/data/data/com.termux/files/usr/bin',
    '/usr/local/bin',
    '/usr/bin',
    '/bin',
  ].join(':'),
};

// ── Cookies file path (optional — place cookies.txt in bot root) ───────────
const COOKIES_FILE = path.join(__dirname, '../../cookies.txt');
const HAS_COOKIES  = fs.existsSync(COOKIES_FILE);

// ── Download a URL to a buffer ─────────────────────────────────────────────
function fetchBuffer(url) {
  return new Promise((resolve, reject) => {
    const lib = url.startsWith('https') ? https : http;
    lib.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, res => {
      const chunks = [];
      res.on('data', c => chunks.push(c));
      res.on('end',  () => resolve(Buffer.concat(chunks)));
      res.on('error', reject);
    }).on('error', reject);
  });
}

// ── Get song/video info ────────────────────────────────────────────────────
function getSongInfo(query) {
  return new Promise(resolve => {
    if (!YTDLP) return resolve(null);
    
    // Don't double-wrap if query already has a search prefix
    const hasPrefix = query.startsWith('http') || /^[a-z]+search\d*:/.test(query);
    const target = hasPrefix ? query : `ytsearch1:${query}`;
    
    const args = [
      '--dump-single-json',
      '--no-playlist',
      '--no-warnings',
      '--quiet',
      target,
    ];
    
    if (HAS_COOKIES) {
      args.push('--cookies');
      args.push(COOKIES_FILE);
    }
    
    execFile(YTDLP, args, { timeout: 30_000, env: ENV }, (error, stdout) => {
      if (error || !stdout.trim()) return resolve(null);
      try { resolve(JSON.parse(stdout.trim())); }
      catch (_) { resolve(null); }
    });
  });
}

// ── Format helpers ─────────────────────────────────────────────────────────
function fmtViews(n) {
  if (!n) return '—';
  if (n >= 1e9) return (n/1e9).toFixed(1) + 'B';
  if (n >= 1e6) return (n/1e6).toFixed(1) + 'M';
  if (n >= 1e3) return (n/1e3).toFixed(1) + 'K';
  return String(n);
}
function fmtDuration(secs) {
  if (!secs) return '—';
  const h = Math.floor(secs/3600), m = Math.floor((secs%3600)/60), s = secs%60;
  return h ? `${h}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}` : `${m}:${String(s).padStart(2,'0')}`;
}
function sourceLabel(url) {
  if (!url) return 'Online';
  if (url.includes('tiktok'))    return 'TikTok';
  if (url.includes('instagram')) return 'Instagram';
  if (url.includes('facebook') || url.includes('fb.watch')) return 'Facebook';
  if (url.includes('twitter') || url.includes('x.com'))    return 'Twitter/X';
  if (url.includes('youtu'))     return 'YouTube';
  if (url.includes('soundcloud'))return 'SoundCloud';
  if (url.includes('spotify'))   return 'Spotify';
  return 'Web';
}

// ── Send info card (thumbnail + details) ───────────────────────────────────
async function sendInfoCard(sock, jid, info, type = 'audio') {
  try {
    const emoji = type === 'audio' ? '🎵' : '🎬';
    const caption =
      emoji + ' *' + (info.title || 'Unknown') + '*\n' +
      '┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄\n' +
      '👤 *Artist/Channel:* ' + (info.uploader || info.channel || '—') + '\n' +
      '⏱️ *Duration:* ' + fmtDuration(info.duration) + '\n' +
      '👁️ *Views:* ' + fmtViews(info.view_count) + '\n' +
      '❤️ *Likes:* ' + fmtViews(info.like_count) + '\n' +
      '📅 *Uploaded:* ' + (info.upload_date ? info.upload_date.replace(/(\d{4})(\d{2})(\d{2})/, '$1-$2-$3') : '—') + '\n' +
      '🌐 *Source:* ' + sourceLabel(info.webpage_url || '') + '\n' +
      '┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄\n' +
      '_⏳ Please wait, downloading now..._';

    const thumb = info.thumbnail;
    if (thumb) {
      const imgBuf = await fetchBuffer(thumb).catch(() => null);
      if (imgBuf) {
        await sock.sendMessage(jid, { image: imgBuf, caption }).catch(() => {});
        return;
      }
    }
    await sock.sendMessage(jid, { text: caption }).catch(() => {});
  } catch (_) {}
}

// ── Build bypass flags for YouTube ────────────────────────────────────────
function getYouTubeFlags(url = '') {
  const isYouTube = url.includes('youtu') || url.includes('youtube');
  const flags = [
    '--no-check-certificate',
    '--geo-bypass',
    '--force-ipv4',
    '--socket-timeout 30',
    '--age-limit 99',
    '--ignore-no-formats-error',
  ];

  if (HAS_COOKIES) {
    flags.push('--cookies');
    flags.push(COOKIES_FILE);
  }

  if (isYouTube) {
    flags.push('--extractor-retries');
    flags.push('3');
    flags.push('--fragment-retries');
    flags.push('5');
    // iOS client bypasses age-restriction
    flags.push('--extractor-args');
    flags.push('youtube:player_client=ios,web,android_embedded');
    flags.push('--add-header');
    flags.push('User-Agent:com.google.ios.youtube/19.29.1 CFNetwork/1408.0.4 Darwin/22.5.0');
    flags.push('--add-header');
    flags.push('Accept-Language:en-US,en;q=0.9');
    flags.push('--no-check-formats');
  }

  return flags;
}

// ── Friendly error message ───────────────────────────────────────────────
function friendlyError(stderr, audioOnly, maxSizeMB) {
  const msg = (stderr || '').toLowerCase();
  
  if (msg.includes('command not found') || msg.includes('no such file')) {
    return '❌ *yt-dlp not installed.*\n\nRun in Termux:\n```pkg install yt-dlp ffmpeg```';
  }
  if (msg.includes('too large') || msg.includes('max-filesize')) {
    return `❌ *File too large* (limit: ${maxSizeMB}MB)\n\n_Try: !song <name>_`;
  }
  if (msg.includes('private') || msg.includes('403 forbidden')) {
    return '🔒 *Private content.*\n\n_Uploader restricted access._';
  }
  if (msg.includes('unavailable') || msg.includes('removed') || msg.includes('deleted')) {
    return '⚠️ *Content unavailable.*\n\n_May be removed or region-blocked._';
  }
  if (msg.includes('rate limit') || msg.includes('429')) {
    return '⏳ *Rate limited.*\n\n_Wait 1-2 minutes and try again._';
  }
  if (msg.includes('sign in') || msg.includes('age-restricted')) {
    return null; // Trigger retry with alternate client
  }
  if (msg.includes('nsig') || msg.includes('blocked')) {
    return null; // Trigger retry
  }
  return null;
}

// ── Extract file path from yt-dlp output ────────────────────────────────
function extractFilePath(stdout, stderr) {
  if (!stdout && !stderr) return null;
  
  const combined = (stdout + '\n' + stderr).split('\n').map(l => l.trim()).filter(Boolean);
  
  // Look for [info] Downloaded ... or actual file path
  for (let i = combined.length - 1; i >= 0; i--) {
    const line = combined[i];
    if ((line.startsWith('/') || line.match(/^[A-Za-z]:\\/)) && fs.existsSync(line)) {
      return line;
    }
  }
  
  // Fallback: find recently created noorx_ file
  try {
    const tmp = os.tmpdir();
    const now = Date.now();
    const files = fs.readdirSync(tmp)
      .filter(f => f.startsWith('noorx_'))
      .map(f => {
        const fullPath = path.join(tmp, f);
        try {
          const stat = fs.statSync(fullPath);
          return { fullPath, t: stat.mtimeMs };
        } catch (_) { return null; }
      })
      .filter(Boolean)
      .filter(x => now - x.t < 5 * 60 * 1000) // 5 min window
      .sort((a, b) => b.t - a.t);
    
    if (files.length) return files[0].fullPath;
  } catch (_) {}
  
  return null;
}

// ── Send downloaded file ────────────────────────────────────────────────
async function sendFile(sock, jid, filePath) {
  if (!filePath || !fs.existsSync(filePath)) return false;
  
  const ext = path.extname(filePath).toLowerCase().replace('.', '');
  let buffer;
  
  try {
    buffer = fs.readFileSync(filePath);
  } catch (e) {
    await sock.sendMessage(jid, { text: '❌ *Could not read file.*\n_Error: ' + e.message + '_' });
    return false;
  }

  try {
    if (['mp3','m4a','ogg','wav','opus','aac','flac'].includes(ext)) {
      await sock.sendMessage(jid, { audio: buffer, mimetype: 'audio/mpeg', ptt: false });
    } else if (['jpg','jpeg','png','webp','gif'].includes(ext)) {
      await sock.sendMessage(jid, { image: buffer, caption: '✅ *Download Complete!*' });
    } else if (['mp4','mkv','webm','mov','avi','flv','3gp'].includes(ext)) {
      try {
        await sock.sendMessage(jid, { video: buffer, caption: '✅ *Download Complete!*', mimetype: 'video/mp4' });
      } catch (_) {
        // Fallback: send as document if video fails
        await sock.sendMessage(jid, { 
          document: buffer, 
          mimetype: 'video/mp4', 
          fileName: 'video.mp4', 
          caption: '✅ *Download Complete!*' 
        });
      }
    } else {
      await sock.sendMessage(jid, { 
        document: buffer, 
        mimetype: 'application/octet-stream', 
        fileName: path.basename(filePath) 
      });
    }
    return true;
  } catch (e) {
    await sock.sendMessage(jid, { text: '❌ *Could not send file.*\n_Error: ' + e.message + '_' });
    return false;
  } finally {
    try { fs.unlinkSync(filePath); } catch (_) {}
  }
}

// ── Run yt-dlp command ──────────────────────────────────────────────────
function runYtdlp(args, timeout = 180000) {
  return new Promise(resolve => {
    if (!YTDLP) {
      return resolve({ ok: false, stdout: '', stderr: 'yt-dlp not found' });
    }

    const child = execFile(YTDLP, args, { timeout, env: ENV }, (error, stdout, stderr) => {
      resolve({
        ok: !error,
        stdout: stdout || '',
        stderr: stderr || '',
        error
      });
    });
  });
}

// ── Main download function ──────────────────────────────────────────────
async function ytdlpDownload(sock, jid, url, opts = {}) {
  const { audioOnly = false, maxSizeMB = 40, query = null, showInfo = false } = opts;

  if (!YTDLP) {
    await sock.sendMessage(jid, {
      text: '❌ *yt-dlp not installed.*\n\nRun in Termux:\n```pkg install yt-dlp ffmpeg```'
    });
    return false;
  }

  // Show info card if requested
  if (showInfo) {
    const info = await getSongInfo(query || url);
    if (info) {
      await sendInfoCard(sock, jid, info, audioOnly ? 'audio' : 'video');
    } else {
      await sock.sendMessage(jid, { text: '⏳ Found it! Downloading now, please wait...' });
    }
  }

  // Determine target (URL or search query)
  const target = url || (query ? `ytsearch1:${query}` : null);
  if (!target) {
    await sock.sendMessage(jid, { text: '❌ No URL or query provided.' });
    return false;
  }

  const stamp = Date.now() + '_' + Math.random().toString(36).slice(2, 6);
  const outTemplate = path.join(os.tmpdir(), `noorx_${stamp}.%(ext)s`);

  // Build arguments array (SAFE - no shell injection)
  const buildArgs = (extraClientArg = null) => {
    const args = [];
    
    // Format selection
    if (audioOnly) {
      args.push('-f', 'bestaudio/best');
      args.push('-x');
      args.push('--audio-format', 'mp3');
      args.push('--audio-quality', '0');
    } else {
      args.push('-f', 'bestvideo[ext=mp4][height<=720]+bestaudio[ext=m4a]/best[ext=mp4][height<=720]/best[height<=480]/best[ext=mp4]/best');
    }

    // Common args
    args.push('--no-playlist');
    args.push('--no-part');
    args.push('--no-warnings');
    args.push('--max-filesize', `${maxSizeMB}m`);
    args.push('--output', outTemplate);
    args.push('--print', 'after_move:filepath');

    // YouTube-specific flags
    const ytFlags = getYouTubeFlags(url || '');
    args.push(...ytFlags);

    // Override client if specified
    if (extraClientArg) {
      args.push('--extractor-args', `youtube:player_client=${extraClientArg}`);
    }

    // Add ffmpeg location if found
    if (FFMPEG) {
      args.push('--ffmpeg-location', FFMPEG);
    }

    // Target (URL or search)
    args.push(target);

    return args;
  };

  // Attempt 1: Standard download
  logger.info(`📥 Downloading: ${target}`);
  let result = await runYtdlp(buildArgs(), 180000);
  
  if (result.ok) {
    const fp = extractFilePath(result.stdout, result.stderr);
    if (fp) {
      logger.info(`✅ Download complete: ${fp}`);
      return await sendFile(sock, jid, fp);
    }
  }

  // Check for friendly error
  const friendly = friendlyError(result.stderr, audioOnly, maxSizeMB);
  if (friendly) {
    await sock.sendMessage(jid, { text: friendly });
    return false;
  }

  // Attempt 2: iOS client
  logger.info(`🔄 Retrying with iOS client...`);
  await sock.sendMessage(jid, { text: '🔄 _Retrying with alternate method..._' });
  result = await runYtdlp(buildArgs('ios'), 150000);
  
  if (result.ok) {
    const fp = extractFilePath(result.stdout, result.stderr);
    if (fp) {
      logger.info(`✅ Download complete (iOS): ${fp}`);
      return await sendFile(sock, jid, fp);
    }
  }

  // Attempt 3: Android embedded client
  logger.info(`🔄 Retrying with Android client...`);
  result = await runYtdlp(buildArgs('android_embedded,android'), 150000);
  
  if (result.ok) {
    const fp = extractFilePath(result.stdout, result.stderr);
    if (fp) {
      logger.info(`✅ Download complete (Android): ${fp}`);
      return await sendFile(sock, jid, fp);
    }
  }

  // Attempt 4: Simplest fallback
  logger.info(`🔄 Retrying with best format...`);
  const args = ['-f', 'best'];
  args.push('--no-playlist', '--no-part', '--no-warnings');
  args.push('--max-filesize', `${maxSizeMB}m`);
  args.push('--output', path.join(os.tmpdir(), `noorx_fallback_${Date.now()}.%(ext)s`));
  args.push('--print', 'after_move:filepath');
  args.push(...getYouTubeFlags(url || ''));
  if (FFMPEG) args.push('--ffmpeg-location', FFMPEG);
  args.push(target);
  
  result = await runYtdlp(args, 120000);
  
  if (result.ok) {
    const fp = extractFilePath(result.stdout, result.stderr);
    if (fp) {
      logger.info(`✅ Download complete (fallback): ${fp}`);
      return await sendFile(sock, jid, fp);
    }
  }

  // All attempts failed
  const errLine = (result.stderr || result.stdout || '').split('\n')
    .find(l => l.trim() && !l.startsWith('[')) || 'Unknown error';

  logger.error(`❌ Download failed: ${errLine}`);

  await sock.sendMessage(jid, {
    text:
      '❌ *Download failed.*\n\n' +
      '_' + errLine.slice(0, 150) + '_\n\n' +
      '*Tips:*\n' +
      '• Update yt-dlp: `pip install -U yt-dlp`\n' +
      '• Check internet connection\n' +
      '• Try: `!song <name>` (alternate source)\n' +
      '• Age-restricted: need cookies.txt',
  });
  return false;
}

// Check dependencies on load
checkDependencies();

module.exports = { 
  ytdlpDownload, 
  sendFile, 
  fetchBuffer, 
  getSongInfo, 
  sendInfoCard,
  checkDependencies
};

