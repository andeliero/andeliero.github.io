// Renders each language's page to its PDF using the print stylesheet.
// The pages are the single source of truth: there is no separate PDF layout.
import { writeFile } from 'node:fs/promises';
import puppeteer from 'puppeteer';

const targets = [
  ['../index.html', '../cv.pdf'],
  ['../it/index.html', '../cv-it.pdf'],
];

const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-dev-shm-usage'] });

try {
  for (const [source, target] of targets) {
    const page = await browser.newPage();
    await page.goto(new URL(source, import.meta.url).href, { waitUntil: 'networkidle0' });
    await page.emulateMediaType('print');

    const pdf = await page.pdf({
      format: 'A4',
      printBackground: true,
      preferCSSPageSize: true,
    });

    const output = new URL(target, import.meta.url);
    await writeFile(output, pdf);
    console.log(`Wrote ${output.pathname.split('/').pop()} (${(pdf.length / 1024).toFixed(1)} kB)`);
    await page.close();
  }
} finally {
  await browser.close();
}
