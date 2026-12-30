// Every version on main reaches users through automatic updates, so a changed script needs a higher version.
// Usage: node .github/check-version.mjs [base git ref]
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const file = 'cookiesweep.user.js';
const fail = message => { console.error(message); process.exit(1); };
const read = (source, name) => {
  const header = source.match(/^\/\/ @version\s+(\d+\.\d+\.\d+)\s*$/mu)?.[1];
  const constant = source.match(/const VERSION = '([^']+)'/u)?.[1];
  if (!header) fail(`${name}: @version is missing or is not in the form 1.2.3.`);
  return { header, constant };
};

const source = readFileSync(file, 'utf8');
const { header, constant } = read(source, file);
if (header !== constant) fail(`@version is ${header}, but VERSION is ${constant}.`);

const base = process.argv[2];
if (base) {
  const previous = execFileSync('git', ['show', `${base}:${file}`], { encoding: 'utf8', maxBuffer: 1e8 });
  const old = read(previous, base).header;
  const [next, last] = [header, old].map(version => version.split('.').map(Number));
  const at = next.findIndex((part, index) => part !== last[index]);
  if (source !== previous && (at < 0 || next[at] < last[at])) fail(`${file} changed, so its version must be higher than ${old}; it is ${header}.`);
}
console.log(`Version ${header} is fine.`);
