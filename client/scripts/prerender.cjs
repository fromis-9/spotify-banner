// Render the same components used by the browser. No network requests or browser sessions.
process.env.NODE_ENV = 'production';
// Match CRA's .env loading so build-time feature flags hydrate consistently.
require('react-scripts/config/env');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const babel = require('@babel/core');
const sourceRoot = path.resolve(__dirname, '../src') + path.sep;
const loadJs = require.extensions['.js'];
require.extensions['.css'] = () => {};
require.extensions['.js'] = (module, filename) => {
  if (!filename.startsWith(sourceRoot)) return loadJs(module, filename);
  const { code } = babel.transformFileSync(filename, {
    babelrc: false, configFile: false,
    presets: [[require.resolve('@babel/preset-env'), {targets: {node: 'current'}}], require.resolve('@babel/preset-react')]
  });
  module._compile(code, filename);
};
const React = require('react');
const { renderToString } = require('react-dom/server');
const App = require('../src/App').default;
const file = path.resolve(__dirname, '../build/index.html');
const template = fs.readFileSync(file, 'utf8');
assert.ok(template.includes('<div id="root"></div>'), 'Expected empty build root');
const pages = [
  ['/', 'spotifybanner | Spotify banners and cover artwork', 'get artwork'],
  ['/maker', 'banner and profile picture maker | spotifybanner', 'banner and profile picture maker'],
  ['/privacy', 'Privacy | spotifybanner', 'privacy questions'],
  ['/legal', 'Legal and image permissions | spotifybanner', 'image permissions'],
  ['/guides/artwork-crops', 'Framing artwork for a banner and avatar | spotifybanner', 'Start with the square']
];
for (const [page, title, expected] of pages) {
  const markup = renderToString(React.createElement(App, { page }));
  const html = template.replace('<div id="root"></div>', () => `<div id="root" data-prerendered="true">${markup}</div>`)
    .replace(/<title>.*?<\/title>/, () => `<title>${title}</title>`)
    .replace('</head>', `<link rel="canonical" href="https://spotifybanner.com${page}"/></head>`);
  assert.ok(html.includes(expected), `Missing content for ${page}`);
  assert.ok(!html.includes('pagead/js/adsbygoogle.js'));
  assert.ok(html.includes('google-adsense-account'));
  const destination = path.join(path.dirname(file), page, 'index.html');
  fs.mkdirSync(path.dirname(destination), {recursive:true});
  fs.writeFileSync(destination, html);
}
console.log('Verified initial HTML for the checker, guide, privacy, and legal pages.');
