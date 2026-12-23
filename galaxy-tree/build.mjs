/* Build: inline CSS, fonts, scripts and default data into one offline HTML file. */
import { readFileSync, writeFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import vm from 'node:vm';

const root = dirname(fileURLToPath(import.meta.url));
const read = p => readFileSync(join(root, p), 'utf8');
const b64 = p => readFileSync(join(root, p)).toString('base64');

// default gifts (run gifts.js in a tiny sandbox to reuse the exact SVG artworks)
const sandbox = { window: {} };
vm.runInNewContext(read('src/gifts.js'), sandbox);
const defaultGifts = sandbox.window.StarryGifts.defaultData();

const DEFAULT_DATA = {
  v: 2,
  to: '亲爱的朋友',
  from: '圣诞老人',
  msg: '圣诞快乐，愿你被这个世界温柔以待。',
  musicOn: true,
  track: 'silent-night',
  gifts: defaultGifts
};

const template = read('src/template.html');
let css = read('src/style.css');
css = css.replace('/*__FONT_TITLE__*/', () => 'data:font/woff2;base64,' + b64('vendor/berkshire-swash-400.woff2'))
         .replace('/*__FONT_C5__*/', () => 'data:font/woff2;base64,' + b64('vendor/cormorant-500.woff2'))
         .replace('/*__FONT_C6__*/', () => 'data:font/woff2;base64,' + b64('vendor/cormorant-600.woff2'))
         .replace('/*__FONT_C5I__*/', () => 'data:font/woff2;base64,' + b64('vendor/cormorant-500i.woff2'));

const json = JSON.stringify(DEFAULT_DATA).replace(/</g, '\\u003c');
const parts = {
  '/*__CSS__*/': css,
  '/*__DATA__*/': json,
  '/*__THREE__*/': read('vendor/three.min.js'),
  '/*__SPRITES__*/': read('src/sprites.js'),
  '/*__SANTA__*/': read('src/santa.js'),
  '/*__GIFTS__*/': read('src/gifts.js'),
  '/*__FX__*/': read('src/fx.js'),
  '/*__AUDIO__*/': read('src/audio.js'),
  '/*__APP__*/': read('src/app.js')
};
let out = template;
for (const [token, content] of Object.entries(parts)) {
  const i = out.indexOf(token);
  if (i < 0) throw new Error('token missing: ' + token);
  out = out.slice(0, i) + content + out.slice(i + token.length);
}
const dest = join(root, 'index.html');
writeFileSync(dest, out, 'utf8');
console.log('built galaxy-tree/index.html', Math.round(statSync(dest).size / 1024) + ' KB');
