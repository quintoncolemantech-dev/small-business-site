// Runs axe-core against each page at three widths (desktop, 200% zoom, 320 px reflow)
// and exits non-zero if any serious or critical violation is found.
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const VIEWPORTS = [
  { name: 'desktop 1280px', width: 1280, height: 800 },
  { name: '200% zoom (640px)', width: 640, height: 800 },
  { name: 'reflow 320px', width: 320, height: 640 },
];

async function scan(page, file) {
  await page.goto('file://' + path.resolve(file));
  await page.addScriptTag({ content: AXE });
  return page.evaluate(async () => {
    const r = await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'] });
    return r.violations.map(v => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.length }));
  });
}

(async () => {
  const files = process.argv.slice(2);
  if (!files.length) { console.error('Usage: node src/check.js <page.html> [...]'); process.exit(2); }
  const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
  let blocking = 0;
  for (const file of files) {
    for (const vp of VIEWPORTS) {
      const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
      const violations = await scan(page, file);
      await page.close();
      const serious = violations.filter(v => v.impact === 'serious' || v.impact === 'critical');
      blocking += serious.length;
      console.log(`\n${path.basename(file)} @ ${vp.name}: ${violations.length} violation(s), ${serious.length} serious/critical`);
      for (const v of violations) console.log(`  [${v.impact}] ${v.id} (${v.nodes} element${v.nodes > 1 ? 's' : ''}): ${v.help}`);
    }
  }
  await browser.close();
  console.log(blocking ? `\nFAIL: ${blocking} serious/critical finding(s).` : '\nPASS: no serious or critical findings.');
  process.exit(blocking ? 1 : 0);
})();
