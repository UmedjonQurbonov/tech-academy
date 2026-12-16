/** The build command of Vercel (vercel.json). Elsewhere use `npm run build`. */
import { execSync } from 'node:child_process';
import { mkdirSync, renameSync, rmSync } from 'node:fs';
import process from 'node:process';

const run = (command) => execSync(command, { stdio: 'inherit' });

run('npm run build -w @wta/web');
run('npm run build:vercel -w @wta/api');

// The function puts the title and description of each page into index.html. As a file of the site
// the CDN would serve it first, without them.
rmSync('apps/api/dist/site', { recursive: true, force: true });
mkdirSync('apps/api/dist/site');
renameSync('apps/web/dist/index.html', 'apps/api/dist/site/index.html');

// A preview must not change the database of the real site.
if (process.env.VERCEL_ENV === 'production') {
  run('npm run db:deploy');
  // Samples for a site that is not open yet, see docs/deployment.md.
  const flags = { '': '', on: ' -- --demo', remove: ' -- --remove-demo' };
  const flag = flags[process.env.DEMO_DATA ?? ''];
  if (flag === undefined) throw new Error('DEMO_DATA must be "on", "remove" or absent.');
  run(`npm run db:seed${flag}`);
}
