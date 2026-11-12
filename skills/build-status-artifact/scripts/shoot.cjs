// Render the harness pages at phone and desktop widths, light and dark; save full-page screenshots and report
// script errors, page-level horizontal overflow and sections still showing their empty state.
// Usage: PLAYWRIGHT=/path/to/node_modules/playwright node shoot.cjs HARNESS_DIR
// (PLAYWRIGHT defaults to the "playwright" package resolvable from the current directory.)
const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const dir = path.resolve(process.argv[2] || '.');
(async () => {
  const browser = await chromium.launch();
  let bad = 0;
  for (const theme of ['light', 'dark']) {
    for (const width of [400, 1280]) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      const errors = [];
      page.on('pageerror', e => errors.push(String(e)));
      page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
      page.on('requestfailed', r => { if (!/fonts\.(googleapis|gstatic)\.com/.test(r.url())) errors.push('request failed: ' + r.url()); });
      await page.goto('file://' + path.join(dir, 'h-' + theme + '.html'));
      await page.waitForTimeout(800);
      const r = await page.evaluate(() => {
        const vw = document.documentElement.clientWidth;
        const wide = [];
        for (const e of document.querySelectorAll('body *')) {
          const b = e.getBoundingClientRect();
          if (b.width && b.right > vw + 1 && !e.closest('.hscroll, .arch-box')) wide.push(e.tagName.toLowerCase() + '.' + e.className + ' right=' + Math.round(b.right));
        }
        return { vw, scrollW: document.documentElement.scrollWidth, wide: wide.slice(0, 10),
          empties: [...document.querySelectorAll('.empty')].map(e => (e.parentElement.id || '?') + ': ' + e.textContent),
          bodyBg: getComputedStyle(document.body).backgroundColor };
      });
      const overflow = r.scrollW > r.vw;
      if (overflow || errors.length || r.wide.length) bad++;
      console.log(`${theme}-${width}: scrollWidth ${r.scrollW}/${r.vw}${overflow ? ' OVERFLOW' : ''} · bg ${r.bodyBg}` +
        (r.wide.length ? ' · too wide: ' + r.wide.join(', ') : '') +
        (r.empties.length ? ' · empty: ' + r.empties.join(' | ') : '') +
        (errors.length ? ' · ERRORS: ' + errors.join(' | ') : ' · no errors'));
      await page.screenshot({ path: path.join(dir, `shot-${theme}-${width}.png`), fullPage: true });
      await page.close();
    }
  }
  await browser.close();
  process.exit(bad ? 1 : 0);
})();
