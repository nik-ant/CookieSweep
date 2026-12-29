// Minimal Chrome driver over the DevTools protocol, so the tests need no packages.
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const chromePath = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
].find(path => path && existsSync(path));

export const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

export async function launch(scriptPath) {
  if (!chromePath) throw new Error('Chrome not found. Set CHROME_PATH to its executable.');
  const script = await readFile(scriptPath, 'utf8');
  const pages = new Map();
  const server = createServer((request, response) => {
    const html = pages.get(request.url);
    response.writeHead(html ? 200 : 404, { 'content-type': 'text/html; charset=utf-8' });
    response.end(html || '');
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const origin = `http://127.0.0.1:${server.address().port}`;

  const profile = await mkdtemp(join(tmpdir(), 'cookiesweep-'));
  const chrome = spawn(chromePath, [
    '--headless=new', '--disable-gpu', '--no-first-run', '--remote-debugging-port=0', `--user-data-dir=${profile}`,
    ...(process.env.CI ? ['--no-sandbox'] : []), 'about:blank',
  ], { stdio: ['ignore', 'ignore', 'pipe'] });
  const endpoint = await new Promise((resolve, reject) => {
    let output = '';
    chrome.stderr.on('data', chunk => {
      output += chunk;
      const match = output.match(/DevTools listening on (\S+)/u);
      if (match) resolve(match[1]);
    });
    chrome.on('error', reject);
    chrome.on('exit', code => reject(new Error(`Chrome exited (${code}): ${output}`)));
  });
  const socket = new WebSocket(endpoint);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
  const calls = new Map();
  let nextId = 0;
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    const call = calls.get(message.id);
    if (!call) return;
    calls.delete(message.id);
    if (message.error) call.reject(new Error(message.error.message));
    else call.resolve(message.result);
  };
  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    calls.set(++nextId, { resolve, reject });
    socket.send(JSON.stringify({ id: nextId, method, params, sessionId }));
  });

  // Runs the userscript at the end of the page with stand-ins for the Tampermonkey API.
  async function open(body, { lang = 'en', settings = {} } = {}) {
    const path = `/${pages.size}`;
    pages.set(path, `<!doctype html><html lang="${lang}"><meta charset="utf-8"><body>
      <script>
        window.store = ${JSON.stringify(settings)}; window.menu = {}; window.hits = [];
        window.hit = name => { hits.push(name); return false; };
        window.GM_getValue = (key, fallback) => structuredClone(window.store ?? fallback);
        window.GM_setValue = (key, value) => { window.store = structuredClone(value); };
        window.GM_registerMenuCommand = (name, run) => { menu[name] = run; };
        window.alert = text => { window.report = text; };
        window.fullWalks = 0;
        const query = Document.prototype.querySelectorAll;
        Document.prototype.querySelectorAll = function (selector) {
          if (selector === '*') window.fullWalks++;
          return query.call(this, selector);
        };
      </script>${body}<script>${script}</script></body></html>`);
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    const run = async expression => {
      const { result, exceptionDetails } = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }, sessionId);
      if (exceptionDetails) throw new Error(exceptionDetails.exception?.description || exceptionDetails.text);
      return result.value;
    };
    const until = async (expression, timeout = 3000) => {
      const deadline = Date.now() + timeout;
      while (Date.now() < deadline) {
        if (await run(expression).catch(() => false)) return true;
        await sleep(50);
      }
      return false;
    };
    await send('Emulation.setFocusEmulationEnabled', { enabled: true }, sessionId);
    await send('Page.navigate', { url: origin + path }, sessionId);
    if (!await until(`location.pathname === '${path}' && document.readyState === 'complete'`, 10000)) throw new Error('Page did not load');
    return {
      run, until,
      hits: () => run('hits'),
      // A real input event, unlike element.click(), so event.isTrusted is true.
      async click(selector) {
        const point = await run(`(() => { const r = document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();
          return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`);
        for (const type of ['mousePressed', 'mouseReleased']) {
          await send('Input.dispatchMouseEvent', { type, ...point, button: 'left', clickCount: 1 }, sessionId);
        }
      },
      close: () => send('Target.closeTarget', { targetId }),
    };
  }

  async function close() {
    const exited = new Promise(resolve => chrome.once('exit', resolve));
    await send('Browser.close').catch(() => {});
    await exited;
    socket.close();
    server.close();
    await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  }
  return { open, close };
}
