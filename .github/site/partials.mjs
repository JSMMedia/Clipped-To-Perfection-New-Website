// Stamps the shared motion scripts, header, footer and contact button into every page.
//
//   node .github/site/partials.mjs          write the pages
//   node .github/site/partials.mjs --check  only report pages that are out of date
//
// Edit the files in .github/site/partials/, run this, and commit the pages it changes.
// There is no build step on deploy: what is committed is what goes live.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..');
const check = process.argv.includes('--check');

// page file -> which menu item is the current page
const pages = {
  'index.html': 'home',
  'our-work.html': 'our-work',
  'contact.html': 'contact',
  'success.html': '',
  'privacy-policy.html': '',
  'terms-of-service.html': '',
  'text-messaging.html': '',
};

const partials = ['motion', 'header', 'footer', 'fab'].map((name) => ({
  name,
  html: readFileSync(join(here, 'partials', `${name}.html`), 'utf8').trim(),
}));

let stale = 0;
for (const [file, current] of Object.entries(pages)) {
  const path = join(root, file);
  const before = readFileSync(path, 'utf8');
  let after = before;

  for (const { name, html } of partials) {
    const open = `<!-- partial:${name} -->`;
    const close = `<!-- /partial:${name} -->`;
    const start = after.indexOf(open);
    const end = after.indexOf(close);
    if (start < 0 || end < start) throw new Error(`${file}: missing "${open}" or "${close}"`);

    const filled = html
      // {{current:home}} marks the current page in the menus
      .replace(/\{\{current:([\w-]+)\}\}/g, (_, id) => (id === current ? ' aria-current="page"' : ''))
      // {{fab}} hides the contact button on the contact page below 1100px
      .replace(/\{\{fab\}\}/g, current === 'contact' ? ' hm' : '');
    after = `${after.slice(0, start + open.length)}\n${filled}\n${after.slice(end)}`;
  }

  if (after === before) continue;
  stale += 1;
  console.log(`${check ? 'out of date' : 'updated'}  ${file}`);
  if (!check) writeFileSync(path, after);
}
if (!stale) console.log('All pages are up to date.');
if (check && stale) process.exitCode = 1;
