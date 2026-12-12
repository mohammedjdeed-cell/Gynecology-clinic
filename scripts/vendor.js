// Copies the third-party scripts the page needs into vendor/, so the app is served entirely
// from its own site (no CDN at runtime, works offline from the first cached visit).
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const out = path.join(root, 'vendor');
fs.mkdirSync(out, { recursive: true });
const files = {
  'lucide.min.js': 'node_modules/lucide/dist/umd/lucide.min.js',
  'firebase-app-compat.js': 'node_modules/firebase/firebase-app-compat.js',
  'firebase-auth-compat.js': 'node_modules/firebase/firebase-auth-compat.js',
  'firebase-firestore-compat.js': 'node_modules/firebase/firebase-firestore-compat.js'
};
for (const [name, src] of Object.entries(files)) {
  let text = fs.readFileSync(path.join(root, src), 'utf8');
  // Source maps are not shipped; drop the reference so browsers don't request them.
  text = text.replace(/\n\/\/# sourceMappingURL=.*\s*$/, '\n');
  fs.writeFileSync(path.join(out, name), text);
  console.log('vendor/' + name);
}
