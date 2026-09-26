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
const markup = renderToString(React.createElement(App));
const html = template.replace('<div id="root"></div>', () => `<div id="root" data-prerendered="true">${markup}</div>`);
for (const text of ['how to get your image', 'reading an artwork result', 'questions &amp; troubleshooting', '640 × 640', '1493 × 640']) {
  assert.ok(html.includes(text), `Missing initial HTML content: ${text}`);
}
assert.ok(!html.includes('pagead/js/adsbygoogle.js'), 'Automatic ad loading must stay disabled');
assert.ok(html.includes('google-adsense-account'), 'Keep AdSense account verification');
fs.writeFileSync(file, html);
console.log('Prerender verified: guide, examples, and form are present in initial HTML; no ad loader.');
