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
defaultGifts.push({
  id: 'g7',
  name: '2027神秘猫耳惊喜',
  note: '恭喜抽中大“蒋”！喵~ 祝你 2026 平安顺遂，2027 快乐加倍！',
  data: 'data:image/gif;base64,' + b64('vendor/naiwa/gift_2027_cat.gif')
});

const DEFAULT_DATA = {
  v: 2,
  to: '亲爱的朋友',
  from: '圣诞老人',
  msg: '圣诞快乐，愿你被这个世界温柔以待。',
  musicOn: true,
  track: 'jingle-bells',
  gifts: defaultGifts
};

const template = read('src/template.html');
let css = read('src/style.css');
css = css.replace('/*__FONT_TITLE__*/', () => 'data:font/woff2;base64,' + b64('vendor/berkshire-swash-400.woff2'))
         .replace('/*__FONT_CALLIG__*/', () => 'data:font/woff2;base64,' + b64('vendor/great-vibes-400.woff2'))
         .replace('/*__FONT_C5__*/', () => 'data:font/woff2;base64,' + b64('vendor/cormorant-500.woff2'))
         .replace('/*__FONT_C6__*/', () => 'data:font/woff2;base64,' + b64('vendor/cormorant-600.woff2'))
         .replace('/*__FONT_C5I__*/', () => 'data:font/woff2;base64,' + b64('vendor/cormorant-500i.woff2'));

const json = JSON.stringify(DEFAULT_DATA).replace(/</g, '\\u003c');
const naiwaParts = ['santa_body', 'santa_sack_arm', 'santa_arm_r', 'santa_foot_l', 'santa_foot_r', 'santa_pompom'];
const naiwaHeadMeta = [
  ['head_00', '灭霸奶蛙', '打个响指！圣诞快乐💥'],
  ['head_01', '金刚狼奶蛙', '嗷呜~ 爪子抓不住树枝啦！'],
  ['head_02', '死侍奶蛙', '别点啦！我要掉下去啦~'],
  ['head_03', '雷神奶蛙', '雷神之锤来接住我⚡'],
  ['head_04', '钢铁侠奶蛙', '贾维斯！启动降落伞！'],
  ['head_05', '蜘蛛侠奶蛙', '蜘蛛感应失灵啦🕸️'],
  ['head_06', '美队奶蛙', '盾牌当雪橇滑下去！'],
  ['head_07', '浩克奶蛙', '浩克砸雪堆！咚！'],
  ['head_08', '邪笑奶蛙', '嘿嘿嘿~ 抓不到我！'],
  ['head_09', '暴躁奶蛙', '谁剪我绳子！！键盘警告⌨️'],
  ['head_10', '倒水奶蛙', '咕嘟咕嘟~ 滑雪咯！'],
  ['head_11', '睡着奶蛙', 'zzZ… 哎呀滚醒了！']
];
const NAIWA_ASSETS = { parts: {}, heads: [] };
for (const name of naiwaParts) {
  NAIWA_ASSETS.parts[name] = 'data:image/webp;base64,' + b64(`vendor/naiwa/${name}.webp`);
}
for (const [id, title, quote] of naiwaHeadMeta) {
  NAIWA_ASSETS.heads.push({ id, title, quote, src: 'data:image/webp;base64,' + b64(`vendor/naiwa/${id}.webp`) });
}
const naiwaJson = JSON.stringify(NAIWA_ASSETS).replace(/</g, '\\u003c');

const parts = {
  '/*__CSS__*/': css,
  '/*__DATA__*/': json,
  '/*__NAIWA__*/': naiwaJson,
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

// Sender console (寄卡台): standalone page that edits recipients and generates per-friend links (#g=...) + QR PNGs.
// Lives next to index.html in the deployed share root, and never needs a rebuild when adding a recipient.
let editor = read('src/editor.html');
const editorParts = {
  '/*__FONT_CALLIG__*/': 'data:font/woff2;base64,' + b64('vendor/great-vibes-400.woff2'),
  '/*__FONT_C5__*/': 'data:font/woff2;base64,' + b64('vendor/cormorant-500.woff2'),
  '/*__FONT_C6__*/': 'data:font/woff2;base64,' + b64('vendor/cormorant-600.woff2'),
  '/*__QRCODE__*/': read('vendor/qrcode.js').replace(/<\/script/gi, '<\\/script'),
  '/*__DEFAULT_GIFTS__*/': JSON.stringify(defaultGifts).replace(/</g, '\\u003c')
};
for (const [token, content] of Object.entries(editorParts)) {
  const i = editor.indexOf(token);
  if (i < 0) throw new Error('editor token missing: ' + token);
  editor = editor.slice(0, i) + content + editor.slice(i + token.length);
}
const editorDest = join(root, 'editor.html');
writeFileSync(editorDest, editor, 'utf8');
console.log('built galaxy-tree/editor.html', Math.round(statSync(editorDest).size / 1024) + ' KB');
