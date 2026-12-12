// Fork-only: merge one platform's updater manifest into the latest.json already on the release,
// so the Linux and macOS release workflows can publish to the same tag without dropping each other.
// Usage: node scripts/fork-merge-latest.mjs <existing latest.json or ""> <new latest.json (rewritten in place)>
import fs from "node:fs";

const [existingPath, nextPath] = process.argv.slice(2);
const next = JSON.parse(fs.readFileSync(nextPath, "utf8"));
let existing = null;
if (existingPath && fs.existsSync(existingPath)) {
  try {
    existing = JSON.parse(fs.readFileSync(existingPath, "utf8"));
  } catch {
    existing = null;
  }
}

// Entries from another version would point the updater at stale assets, so only same-version ones carry over.
const carried = existing?.version === next.version ? (existing.platforms ?? {}) : {};
const merged = { ...next, platforms: { ...carried, ...next.platforms } };
fs.writeFileSync(nextPath, JSON.stringify(merged, null, 2) + "\n");
console.log(`latest.json ${merged.version}: ${Object.keys(merged.platforms).sort().join(", ")}`);
