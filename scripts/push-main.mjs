// The only way to push to main: npm run push:main
//
// It pushes one exact commit, and only when `npm run check`, the fact sheet test and the hover test have just passed on
// that commit.
// Anything that fails stops it before the push. `npm run push:main -- --dry-run` does everything but push.
import { execFileSync, execSync } from 'node:child_process';
import { connect } from 'node:net';

const git = (...a) => execFileSync('git', a, { encoding: 'utf8' }).trim();
const stop = (why) => { console.error(`push:main: NOT PUSHED. ${why}`); process.exit(1); };
const open = (host, port) => new Promise((ok) => { const s = connect({ host, port, timeout: 1500 }); const end = (v) => { s.destroy(); ok(v); }; s.on('connect', () => end(true)); s.on('error', () => end(false)); s.on('timeout', () => end(false)); });

process.chdir(git('rev-parse', '--show-toplevel'));
if (git('branch', '--show-current') !== 'main') stop('You are not on main.');
if (git('status', '--porcelain')) stop('There are changes that are not committed, so the check would not be of what is pushed.');
// The preview server rebuilds _site while the check reads it.
if (await open('127.0.0.1', 8792) || await open('::1', 8792)) stop('The preview server is running on port 8792. Stop it first.');
const commit = git('rev-parse', 'HEAD');
git('fetch', '--quiet', 'origin', 'main');
try { git('merge-base', '--is-ancestor', 'origin/main', commit); } catch { stop('GitHub has commits on main that are not here. Pull them first.'); }

for (const command of ['npm run check', 'node scripts/check-sheets.mjs', 'node scripts/check-hover.mjs']) {
  console.log(`push:main: ${command}`);
  try { execSync(command, { stdio: 'inherit' }); } catch { stop(`"${command}" failed.`); }
}
if (git('rev-parse', 'HEAD') !== commit || git('status', '--porcelain')) stop('The files changed while the check ran.');
if (process.argv.includes('--dry-run')) { console.log(`push:main: everything passed on ${commit.slice(0, 7)}. Dry run, nothing pushed.`); process.exit(0); }
execFileSync('git', ['push', 'origin', `${commit}:refs/heads/main`], { stdio: 'inherit' });
console.log(`push:main: pushed ${commit.slice(0, 7)} to main`);
