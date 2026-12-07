#!/usr/bin/env node
// Screenshots the options page in light and dark with sample settings filled in: <prefix>-popup-*.png
// at the size Chrome caps a toolbar popup to (560 wide, 600 tall), <prefix>-full-*.png the whole page.
// With --store it instead writes docs/org-tokens.png, the token sections used for store screenshot 2
// (token checks answered by a stub, so no real tokens are needed).
// Usage: node scripts/options-shots.mjs <out-dir> [prefix] | node scripts/options-shots.mjs --store
import { chromium } from 'playwright';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const extDir = path.resolve(import.meta.dirname, '..');
const store = process.argv[2] === '--store';
const outDir = store ? path.join(extDir, 'docs') : path.resolve(process.argv[2] || 'shots');
const prefix = process.argv[3] || 'options';
mkdirSync(outDir, { recursive: true });
const extId = [...createHash('sha256').update(extDir).digest('hex').slice(0, 32)]
  .map((c) => String.fromCharCode(97 + parseInt(c, 16))).join('');

for (const scheme of store ? ['light'] : ['light', 'dark']) {
  const ctx = await chromium.launchPersistentContext(mkdtempSync(path.join(tmpdir(), 'ghdf-')), {
    channel: 'chromium',
    args: [`--disable-extensions-except=${extDir}`, `--load-extension=${extDir}`],
    viewport: { width: 560, height: 600 },
    deviceScaleFactor: 2,
    colorScheme: scheme,
  });
  const remaining = { github_pat_default: 4990, github_pat_acme: 4874, github_pat_globex: 5000 };
  await ctx.route('https://api.github.com/rate_limit', (route) => {
    const token = (route.request().headers().authorization || '').replace('Bearer ', '');
    route.fulfill({ json: { resources: { core: { remaining: remaining[token] ?? 60, limit: token ? 5000 : 60 } } } });
  });
  const page = await ctx.newPage();
  const url = `chrome-extension://${extId}/src/options.html`;
  await page.goto(url);
  await page.evaluate(async (store) => {
    await globalThis.chrome.storage.local.set(store ? {
      token: 'github_pat_default',
      ownerTokens: [{ owner: 'acme', token: 'github_pat_acme' }, { owner: 'globex', token: 'github_pat_globex' }],
    } : {
      token: 'github_pat_default',
      ownerTokens: [{ owner: 'acme', token: 'github_pat_acme' }],
    });
  }, store);
  await page.goto(url);
  await page.evaluate(() => document.fonts.ready);
  await page.click('#save');
  await page.waitForTimeout(200);
  if (store) {
    await page.click('#check');
    await page.mouse.move(0, 0);
    await page.waitForFunction(() => /left/.test(document.getElementById('token-status').textContent));
    await page.addStyleTag({ content: 'footer { position: static !important; }' });
    // From the GitHub token section to the end of the page.
    const top = await page.evaluate(() => document.querySelectorAll('section')[2].getBoundingClientRect().top + scrollY);
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    await page.screenshot({ path: path.join(outDir, 'org-tokens.png'), fullPage: true, clip: { x: 0, y: top - 8, width: 560, height: height - top + 8 } });
    await ctx.close();
    continue;
  }
  await page.screenshot({ path: path.join(outDir, `${prefix}-popup-${scheme}.png`) });
  // The footer is sticky in the popup; let it sit at the end for the full-page shot.
  await page.addStyleTag({ content: 'footer { position: static !important; }' });
  await page.screenshot({ path: path.join(outDir, `${prefix}-full-${scheme}.png`), fullPage: true });
  await ctx.close();
}
console.log(outDir);
