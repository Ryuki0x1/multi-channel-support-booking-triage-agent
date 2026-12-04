// Usage: node tools/sanitize-blueprint.cjs PRIVATE_EXPORT.json PUBLIC_SNAPSHOT.json
// The output is an illustrative snapshot, not a verified importable template.
const fs = require('node:fs');

const [source, target] = process.argv.slice(2);
if (!source || !target) throw new Error('Supply private export and output paths.');
const blueprint = JSON.parse(fs.readFileSync(source, 'utf8'));
if (!Array.isArray(blueprint.flow)) throw new Error('Not a Make scenario blueprint.');

function clean(value) {
  if (Array.isArray(value)) return value.map(clean);
  if (!value || typeof value !== 'object') {
    if (typeof value === 'string' && /https?:\/\/|[\w.+-]+@[\w.-]+\.[a-z]{2,}/i.test(value)) {
      throw new Error('Review the export: a URL or email remains.');
    }
    return value;
  }
  const out = {};
  for (const [key, child] of Object.entries(value)) {
    if (key === 'metadata') continue; // Make metadata can contain account resources.
    if (/^(hook|datastore|makeConnectionId)$/i.test(key)) { out[key] = null; continue; }
    if (key === 'type' && typeof child === 'number') { out[key] = null; continue; }
    if (/token|secret|password|credential|connection/i.test(key)) {
      throw new Error(`Review unexpected sensitive field: ${key}`);
    }
    out[key] = clean(child);
  }
  return out;
}

fs.writeFileSync(target, JSON.stringify(clean(blueprint), null, 2) + '\n', { flag: 'wx' });
console.log('Redacted snapshot written; review it before sharing.');
