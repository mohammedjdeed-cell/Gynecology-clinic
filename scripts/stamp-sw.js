// Sets CACHE_NAME in sw.js from a hash of the app's files, so every release that changes
// anything makes installed copies update, without bumping a version by hand.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const root = path.join(__dirname, '..');
const sw = path.join(root, 'sw.js');
const src = fs.readFileSync(sw, 'utf8');
const shell = JSON.parse(src.match(/const APP_SHELL = (\[[\s\S]*?\]);/)[1].replace(/'/g, '"'));
const hash = crypto.createHash('sha256');
for (const f of shell) {
  if (f === './') continue;
  hash.update(f);
  hash.update(fs.readFileSync(path.join(root, f)));
}
const name = 'obgyn-' + hash.digest('hex').slice(0, 12);
fs.writeFileSync(sw, src.replace(/const CACHE_NAME = '[^']*';/, `const CACHE_NAME = '${name}';`));
console.log('CACHE_NAME =', name);
