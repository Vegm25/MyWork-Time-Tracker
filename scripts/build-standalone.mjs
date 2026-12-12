import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import esbuild from 'esbuild';

const rootDir = process.cwd();
const assetsDir = path.join(rootDir, 'dist', 'assets');
const versionFile = fs.readFileSync(path.join(rootDir, 'src', 'version.ts'), 'utf8');
const versionMatch = versionFile.match(/APP_VERSION\s*=\s*['"]([^'"]+)['"]/);
if (!versionMatch) {
  throw new Error('Could not parse APP_VERSION from src/version.ts');
}
const appVersion = versionMatch[1];
const outputFilename = `MyWork_Time_Tracker_${appVersion}.html`;

const files = fs.readdirSync(assetsDir);
const jsFile = files.find((f) => f.startsWith('index-') && f.endsWith('.js'));
const cssFile = files.find((f) => f.startsWith('index-') && f.endsWith('.css'));
if (!jsFile || !cssFile) {
  throw new Error('Missing dist/assets/index-*.js or index-*.css. Run "npm run build" first.');
}

const bundled = esbuild.buildSync({
  entryPoints: [path.join(assetsDir, jsFile)],
  bundle: true,
  format: 'iife',
  minify: true,
  write: false,
});

const jsCode = bundled.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const cssCode = fs
  .readFileSync(path.join(assetsDir, cssFile), 'utf8')
  .replace(/<\/style/gi, '<\\/style');

const iconSvgPath = path.join(rootDir, 'public', 'icon.svg');
const iconDataUri = fs.existsSync(iconSvgPath)
  ? `data:image/svg+xml;base64,${fs.readFileSync(iconSvgPath).toString('base64')}`
  : '';

let html = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
html = html.replace(/<link[^>]*fonts\.googleapis\.com[^>]*>\s*/gi, '');
html = html.replace(/<link[^>]*fonts\.gstatic\.com[^>]*>\s*/gi, '');
html = html.replace(/<link[^>]*apple-touch-icon[^>]*>\s*/gi, '');
if (iconDataUri) {
  html = html.replace(/href=["']\/icon\.svg["']/i, () => `href="${iconDataUri}"`);
}
html = html.replace(/<script[^>]*src=["'][^"']*\/src\/main\.tsx["'][^>]*><\/script>\s*/i, '');
const scriptTagMarker = '<script id="standalone-app-bundle">';
html = html.replace('</head>', () => `<style>${cssCode}</style>\n  </head>`);
html = html.replace('</body>', () => `${scriptTagMarker}${jsCode}</script>\n  </body>`);

const bodyCloseCount = (html.match(/<\/body>/gi) || []).length;
const scriptCloseCount = (html.match(/<\/script>/gi) || []).length;
if (bodyCloseCount !== 1 || scriptCloseCount !== 1) {
  throw new Error(
    `Standalone HTML integrity check failed: ${JSON.stringify({ bodyCloseCount, scriptCloseCount })}`
  );
}

const scriptStart = html.indexOf(scriptTagMarker);
const scriptEnd = html.lastIndexOf('</script>');
if (scriptStart === -1 || scriptEnd <= scriptStart) {
  throw new Error('Could not locate injected <script> tag');
}
const extractedJs = html.slice(scriptStart + scriptTagMarker.length, scriptEnd);
new vm.Script(extractedJs);

// Clean up stale standalone HTML files in root and public/
for (const dir of [rootDir, path.join(rootDir, 'public')]) {
  for (const name of fs.readdirSync(dir)) {
    if (/^MyWork_Time_Tracker_.*\.html$/i.test(name) && name !== outputFilename) {
      fs.unlinkSync(path.join(dir, name));
    }
  }
}

fs.writeFileSync(path.join(rootDir, outputFilename), html, 'utf8');
fs.writeFileSync(path.join(rootDir, 'public', outputFilename), html, 'utf8');
console.log(
  `Generated & verified ${outputFilename} (${Buffer.byteLength(html, 'utf8')} bytes)`
);
