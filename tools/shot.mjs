/* Headless Chrome flow runner + console capture via DevTools protocol (no deps).
 * Usage: node tools/shot.mjs <url> <out.png|-> <waitMs> [w] [h] [steps] [mobile] [dlDir]
 * steps: separated by ";;" — supports click:x,y | move:x,y | clickEl:selector | file:selector@@path | wait:ms | shot:path | JS expression.
 */
import { execFileSync } from 'node:child_process';
import { writeFileSync, mkdtempSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

let [url, out, waitArg, wArg, hArg, stepsArg, mobileArg, dlDir] = process.argv.slice(2);
if (stepsArg && stepsArg.startsWith('@')) stepsArg = readFileSync(stepsArg.slice(1), 'utf8').trim();
const waitMs = Number(waitArg || 6000);
const width = Number(wArg || 1440), height = Number(hArg || 1000);
const mobile = mobileArg === 'mobile';
const chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const port = 9300 + Math.floor(Math.random() * 500);
const profileBase = 'C:/Users/xjdq/AppData/Local/Temp/opencode';
const profile = mkdtempSync(join(profileBase, 'pn-shot-'));
const args = [
  '--headless=new', '--no-sandbox', '--disable-gpu', '--enable-unsafe-swiftshader',
  '--allow-file-access-from-files', '--hide-scrollbars', '--mute-audio',
  `--remote-debugging-port=${port}`, '--remote-allow-origins=*', `--user-data-dir=${profile}`,
  `--window-size=${width},${height}`, 'about:blank'
];
const psArgs = args.map(a => "'" + a.replace(/'/g, "''") + "'").join(',');
let pid = '';
try {
  pid = execFileSync('powershell.exe', ['-NoProfile', '-Command', `$p = Start-Process -FilePath '${chrome}' -ArgumentList @(${psArgs}) -PassThru -WindowStyle Hidden; $p.Id`], { encoding: 'utf8' }).trim();
} catch (e) { console.error('launch failed', String(e)); process.exit(1); }
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function getTarget() {
  let lastErr = '';
  for (let i = 0; i < 80; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${port}/json/list`);
      const list = await r.json();
      const page = list.find(t => t.type === 'page');
      if (page) return page.webSocketDebuggerUrl;
      lastErr = 'no page in list';
    } catch (e) { lastErr = String(e) + ' ' + (e.cause && e.cause.message || ''); }
    await sleep(200);
  }
  throw new Error('no debug target: ' + lastErr);
}

try {
  const wsUrl = await getTarget();
  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0; const pending = new Map(); const logs = [];
  ws.onmessage = ev => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); return; }
    if (msg.method === 'Runtime.consoleAPICalled') {
      const txt = msg.params.args.map(a => a.value !== undefined ? a.value : (a.description || a.type)).join(' ');
      if (!/AudioContext was not allowed/.test(txt)) logs.push('[console.' + msg.params.type + '] ' + txt);
    } else if (msg.method === 'Runtime.exceptionThrown') {
      const d = msg.params.exceptionDetails;
      logs.push('[exception] ' + (d.exception && (d.exception.description || d.exception.value) || d.text) + ' @' + (d.url || '') + ':' + d.lineNumber);
    } else if (msg.method === 'Log.entryAdded') {
      const t = msg.params.entry.text;
      if (!/GPU stall|GL Driver Message|AudioContext was not allowed/.test(t)) logs.push('[log.' + msg.params.entry.level + '] ' + t);
    }
  };
  const send = (method, params) => new Promise(res => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params: params || {} })); });
  await send('Runtime.enable'); await send('Page.enable'); await send('Log.enable');
  if (dlDir) { try { await send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: dlDir }); } catch (e) { logs.push('[dl] ' + e); } }
  if (mobile) {
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 3, mobile: true });
    await send('Emulation.setTouchEmulationEnabled', { enabled: true });
  } else {
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
  }
  await send('Page.navigate', { url });
  await sleep(waitMs);

  const click = async (x, y) => {
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'none' });
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
  };
  const evalJs = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: true });
    if (r.result && r.result.result) {
      const v = r.result.result.value !== undefined ? r.result.result.value : r.result.result.description;
      logs.push('[eval] ' + (typeof v === 'string' ? v : JSON.stringify(v)));
    }
    if (r.result && r.result.exceptionDetails) logs.push('[eval-exception] ' + (r.result.exceptionDetails.exception && r.result.exceptionDetails.exception.description || r.result.exceptionDetails.text));
  };
  if (stepsArg && stepsArg !== '-' && stepsArg !== '0') {
    const steps = stepsArg.split(';;').map(s => s.trim()).filter(Boolean);
    for (const step of steps) {
      let m;
      if ((m = /^click:(-?[\d.]+),(-?[\d.]+)$/.exec(step))) { await click(Number(m[1]), Number(m[2])); await sleep(80); }
      else if ((m = /^move:(-?[\d.]+),(-?[\d.]+)$/.exec(step))) { await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: Number(m[1]), y: Number(m[2]), button: 'none' }); await sleep(60); }
      else if ((m = /^clickEl:(.+)$/.exec(step))) {
        const rr = await send('Runtime.evaluate', { expression: `(()=>{const e=document.querySelector(${JSON.stringify(m[1])});if(!e)return 'null';e.scrollIntoView({block:'center', inline:'nearest'});const r=e.getBoundingClientRect();return JSON.stringify([r.left+r.width/2, r.top+r.height/2]);})()`, returnByValue: true });
        await sleep(250);
        if (rr.result.result.value === 'null') logs.push('[clickEl] not found: ' + m[1]);
        else { const xy = JSON.parse(rr.result.result.value); await click(xy[0], xy[1]); await sleep(80); }
      }
      else if ((m = /^file:(.+)@@(.+)$/.exec(step))) {
        await send('DOM.enable');
        const doc = await send('DOM.getDocument', { depth: 1 });
        const q = await send('DOM.querySelector', { nodeId: doc.result.root.nodeId, selector: m[1] });
        if (q.result && q.result.nodeId) { await send('DOM.setFileInputFiles', { nodeId: q.result.nodeId, files: [m[2].trim()] }); logs.push('[file] ' + m[2].trim()); }
        else logs.push('[file] selector not found: ' + m[1]);
      }
      else if ((m = /^wait:(\d+)$/.exec(step))) { await sleep(Number(m[1])); }
      else if ((m = /^shot:(.+)$/.exec(step))) {
        const shot = await send('Page.captureScreenshot', { format: 'png' });
        writeFileSync(m[1], Buffer.from(shot.result.data, 'base64'));
        logs.push('[screenshot] ' + m[1]);
      } else await evalJs(step);
    }
    await sleep(900);
  }
  if (out && out !== '-') {
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    writeFileSync(out, Buffer.from(shot.result.data, 'base64'));
    logs.push('[screenshot] ' + out);
  }
  console.log(logs.join('\n'));
  try { await send('Browser.close'); } catch (e) { /* ignore */ }
  ws.close();
} catch (e) {
  console.error('SHOT ERROR', e);
} finally {
  await sleep(400);
  if (pid) { try { execFileSync('taskkill', ['/PID', pid, '/T', '/F'], { stdio: 'ignore' }); } catch (e) { /* already closed */ } }
  process.exit(0);
}
