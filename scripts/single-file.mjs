// Packs the demo build into one HTML file that opens without a server.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
const dir = 'dist-demo';
const read = (ext) => readFileSync(`${dir}/assets/${readdirSync(`${dir}/assets`).find(f => f.endsWith(ext))}`, 'utf8');
const logo = `data:image/png;base64,${readFileSync('public/yogym-logo.png').toString('base64')}`;
const js = read('.js').replaceAll('/yogym-logo.png', logo).replaceAll('</script', '<\\/script');
const css = read('.css').replaceAll('</style', '<\\/style');
const html = readFileSync(`${dir}/index.html`, 'utf8')
  .replace(/<script type="module"[^>]*><\/script>/, '')
  .replace(/<link rel="stylesheet"[^>]*assets[^>]*>/, () => `<style>${css}</style>`)
  .replace('href="/yogym-logo.png"', () => `href="${logo}"`)
  .replace('</body>', () => `<script type="module">${js}</script></body>`);
writeFileSync(`${dir}/yogym-demo.html`, html);
console.log(`${dir}/yogym-demo.html`, Math.round(html.length / 1024), 'KB');
