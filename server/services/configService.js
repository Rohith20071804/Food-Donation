const fs = require('fs');
const path = require('path');

const CONFIG_PATH = path.join(__dirname, '..', '..', 'config', 'siteConfig.json');

function getConfig() {
  const raw = fs.readFileSync(CONFIG_PATH, 'utf-8');
  return JSON.parse(raw);
}

function updateConfig(updates) {
  const current = getConfig();
  const next = { ...current };
  for (const key of Object.keys(current)) {
    if (Object.prototype.hasOwnProperty.call(updates, key) && typeof updates[key] === 'string') {
      next[key] = updates[key];
    }
  }
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(next, null, 2) + '\n', 'utf-8');
  return next;
}

module.exports = { getConfig, updateConfig };
