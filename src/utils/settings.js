const fs   = require('fs');
const path = require('path');
const FILE = path.join(__dirname, '../../data/settings.json');

function load() {
  try { return fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE,'utf8')) : {}; }
  catch(_){ return {}; }
}
function save(d) {
  try { fs.writeFileSync(FILE, JSON.stringify(d, null, 2)); } catch(_){}
}
const get    = (k, def=false) => { const v = load()[k]; return v !== undefined ? v : def; };
const set    = (k, v) => { const d=load(); d[k]=v; save(d); return v; };
const del    = (k)    => { const d=load(); delete d[k]; save(d); };
const toggle = (k)    => set(k, !get(k));
const all    = ()     => load();

module.exports = { get, set, del, toggle, all };
