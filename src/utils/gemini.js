'use strict';
const https = require('https');

const API_KEY = process.env.GEMINI_API_KEY || 'AIzaSyDbGqKkNt_UXGsxuNYjb2FV67mXGfCHAlQ';
const MODEL   = process.env.GEMINI_MODEL   || 'gemini-1.5-flash-latest';
const BASE    = 'generativelanguage.googleapis.com';

/**
 * Send a text prompt to Gemini
 * @param {string} prompt
 * @param {string} [systemInstruction]
 * @returns {Promise<string>}
 */
function ask(prompt, systemInstruction) {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify({
      ...(systemInstruction ? { system_instruction: { parts: [{ text: systemInstruction }] } } : {}),
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.7, maxOutputTokens: 1500 },
      safetySettings: [
        { category: 'HARM_CATEGORY_HARASSMENT',        threshold: 'BLOCK_ONLY_HIGH' },
        { category: 'HARM_CATEGORY_HATE_SPEECH',       threshold: 'BLOCK_ONLY_HIGH' },
        { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_ONLY_HIGH' },
        { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_ONLY_HIGH' },
      ],
    });

    const req = https.request({
      hostname: BASE,
      path:     `/v1beta/models/${MODEL}:generateContent?key=${API_KEY}`,
      method:   'POST',
      headers:  { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body) },
    }, res => {
      let d = '';
      res.on('data', c => d += c);
      res.on('end', () => {
        try {
          const json = JSON.parse(d);
          const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (text) return resolve(text.trim());
          const err = json?.error?.message || JSON.stringify(json);
          reject(new Error(err));
        } catch(e) { reject(e); }
      });
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

/**
 * Send an image + text prompt to Gemini Vision
 * @param {Buffer} imageBuffer
 * @param {string} mimeType  e.g. 'image/jpeg'
 * @param {string} prompt
 * @returns {Promise<string>}
 */
function askWithImage(imageBuffer, mimeType, prompt) {
  return new Promise((resolve, reject) => {
    const b64  = imageBuffer.toString('base64');
    const body = JSON.stringify({
      contents: [{
        role: 'user',
        parts: [
          { inline_data: { mime_type: mimeType, data: b64 } },
          { text: prompt },
        ],
      }],
      generationConfig: { temperature: 0.4, maxOutputTokens: 1500 },
      safetySettings: [
        { category: 'HARM_CATEGORY_HARASSMENT',        threshold: 'BLOCK_ONLY_HIGH' },
        { category: 'HARM_CATEGORY_HATE_SPEECH',       threshold: 'BLOCK_ONLY_HIGH' },
        { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_ONLY_HIGH' },
        { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_ONLY_HIGH' },
      ],
    });

    const req = https.request({
      hostname: BASE,
      path:     `/v1beta/models/${MODEL}:generateContent?key=${API_KEY}`,
      method:   'POST',
      headers:  { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body) },
    }, res => {
      let d = '';
      res.on('data', c => d += c);
      res.on('end', () => {
        try {
          const json = JSON.parse(d);
          const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (text) return resolve(text.trim());
          reject(new Error(json?.error?.message || 'No response'));
        } catch(e) { reject(e); }
      });
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

/**
 * Download image from msg for vision
 */
async function getImageFromMsg(sock, msg) {
  const m      = msg.message;
  const quoted = m?.extendedTextMessage?.contextInfo?.quotedMessage;
  const imgMsg = m?.imageMessage || quoted?.imageMessage;
  if (!imgMsg) return null;
  const isQuoted = !!quoted?.imageMessage;
  const target   = isQuoted ? { message: quoted } : msg;
  const buf      = await sock.downloadMediaMessage(target);
  return { buf: Buffer.isBuffer(buf) ? buf : Buffer.from(buf), mime: imgMsg.mimetype || 'image/jpeg' };
}

module.exports = { ask, askWithImage, getImageFromMsg };
