import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';

function createStorage() {
  const values = new Map();
  return {
    values,
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  };
}

function createSender(source, sessionStorage, readInfo) {
  const pageEvents = new Map();
  const timers = new Map();
  const state = { peers: [], popups: [], alerts: [], warnings: [], reloads: 0 };
  let timerId = 0;
  const schedule = (callback, delay) => {
    timers.set(++timerId, { callback, delay });
    return timerId;
  };
  const pageWindow = {
    sessionStorage,
    location: {
      pathname: '/watch/123',
      reload() {
        state.reloads++;
        pageEvents.get('pagehide')();
      },
    },
    addEventListener: (name, callback) => pageEvents.set(name, callback),
    open() {
      const elements = new Map();
      const popupEvents = new Map();
      function createElement() {
        const listeners = new Map();
        return {
          ownerDocument: { createElement },
          style: {},
          appendChild(element) {
            if (element.id) elements.set(`#${element.id}`, element);
          },
          addEventListener: (name, callback) => listeners.set(name, callback),
          click: () => listeners.get('click')(),
        };
      }
      const popup = {
        closed: false,
        document: {
          head: createElement(),
          body: createElement(),
          querySelector: (selector) => elements.get(selector),
        },
        navigator: {
          clipboard: {
            writeText: async (value) => {
              state.copied = value;
            },
          },
        },
        alert: (message) => state.alerts.push(message),
        addEventListener: (name, callback) => popupEvents.set(name, callback),
        close() {
          this.closed = true;
          popupEvents.get('pagehide')();
        },
      };
      state.popups.push(popup);
      return popup;
    },
  };
  const context = {
    readInfo,
    unsafeWindow: pageWindow,
    crypto: { randomUUID },
    console: { warn: (...args) => state.warnings.push(args) },
    document: {
      documentElement: {},
      querySelector: () => null,
      querySelectorAll: () => [],
    },
    MutationObserver: class {
      observe() {}
    },
    setTimeout: schedule,
    setInterval: schedule,
    clearTimeout: (id) => timers.delete(id),
    clearInterval: (id) => timers.delete(id),
    GM: {
      xmlHttpRequest: () =>
        Object.assign(
          Promise.resolve({
            status: 200,
            response: { iceServers: [{ urls: 'stun:example.com' }] },
          }),
          { abort() {} },
        ),
    },
    window: {
      peerjs: {
        Peer: class {
          constructor(id) {
            this.id = id;
            this.handlers = new Map();
            state.peers.push(this);
          }
          on(name, callback) {
            this.handlers.set(name, callback);
          }
          destroy() {
            this.destroyed = true;
            this.handlers.get('close')?.();
          }
        },
      },
    },
  };
  runInNewContext(
    source.replace(
      /\}\)\(\);\s*$/,
      `if (readInfo) getPlaybackInfo = readInfo;
       Object.assign(globalThis, { openInfoWindow, openConnectionWindow });
      })();`,
    ),
    context,
  );
  return {
    state,
    timers,
    hide: () => pageEvents.get('pagehide')(),
    async openInfo() {
      await context.openInfoWindow();
      return state.popups.at(-1);
    },
    async open() {
      context.openConnectionWindow();
      await new Promise(setImmediate);
      const peer = state.peers.at(-1);
      peer.open = true;
      peer.handlers.get('open')();
      return state.popups.at(-1);
    },
  };
}

const services = ['soop-vod', 'netflix', 'youtube'];
const scripts = services.map((service) =>
  readFileSync(
    new URL(
      `../public/userscript/${service}-playback-info-popup.user.js`,
      import.meta.url,
    ),
    'utf8',
  ),
);

test('서비스별 처리 뒤의 팝업·송신 코드는 세 설치 파일에서 동일하다', () => {
  const common = scripts.map((source) => {
    const start = source.indexOf('  // 공통 코드');
    assert.notEqual(start, -1);
    return source.slice(start);
  });
  assert.equal(new Set(common).size, 1);
});

for (const [index, service] of services.entries()) {
  const source = scripts[index];
  const codeOf = (popup) =>
    popup.document.querySelector('#connection-code').value;

  test(`${service}: 두 창이 0.5초마다 한 번 읽은 정보를 공유하고 마지막 창이 닫히면 멈춘다`, async () => {
    let reads = 0;
    const sender = createSender(source, createStorage(), () => ({
      title: '테스트 영상',
      currentTime: ++reads,
      duration: 100,
    }));
    assert.equal(sender.timers.size, 0);
    const local = await sender.openInfo();
    const external = await sender.open();
    const peer = sender.state.peers[0];
    const handlers = new Map();
    const sent = [];
    peer.handlers.get('connection')({
      open: true,
      on: (event, handler) => handlers.set(event, handler),
      send: (info) => sent.push(info),
      close() {},
    });
    handlers.get('open')();
    assert.equal(sent.length, 1);
    assert.equal(sender.timers.size, 1);
    const [timer] = sender.timers.values();
    assert.equal(timer.delay, 500);
    const before = reads;
    timer.callback();
    assert.equal(reads, before + 1);
    assert.equal(sent.length, 2);
    assert.equal(sent[1].currentTime, reads);
    assert.equal(
      local.document.querySelector('#vod-time').textContent,
      `00:00:0${reads} / 00:01:40`,
    );
    assert.equal(
      local.document.querySelector('#progress-fill').style.width,
      `${reads}%`,
    );
    external.close();
    assert.equal(peer.destroyed, true);
    assert.equal(sender.timers.size, 1);
    timer.callback();
    assert.equal(sent.length, 2);
    assert.equal(reads, before + 2);
    local.close();
    assert.equal(sender.timers.size, 0);
  });

  test(`${service}: 재생정보 창을 먼저 닫아도 외부연결과 갱신 주기를 유지한다`, async () => {
    const sender = createSender(source, createStorage());
    const external = await sender.open();
    const local = await sender.openInfo();
    local.close();
    assert.equal(sender.timers.size, 1);
    assert.equal(sender.state.peers[0].destroyed, undefined);
    external.close();
    assert.equal(sender.timers.size, 0);
  });

  test(`${service}: 새로고침 뒤 같은 연결코드를 등록하고 복사한다`, async () => {
    const storage = createStorage();
    const first = createSender(source, storage);
    const oldCode = codeOf(await first.open());
    first.hide();
    const next = createSender(source, storage);
    const popup = await next.open();
    assert.equal(codeOf(popup), oldCode);
    assert.equal(next.state.peers[0].id, oldCode);
    await popup.document.querySelector('#copy-code').click();
    assert.equal(next.state.copied, oldCode);
  });

  test(`${service}: 팝업만 닫고 다시 열어도 코드를 유지한다`, async () => {
    const sender = createSender(source, createStorage());
    const first = await sender.open();
    const oldCode = codeOf(first);
    first.close();
    assert.equal(sender.state.peers[0].destroyed, true);
    assert.equal(codeOf(await sender.open()), oldCode);
    assert.equal(sender.state.peers[1].id, oldCode);
  });

  test(`${service}: 재발급은 해당 키만 삭제하고 새로고침으로 연결을 정리한다`, async () => {
    const storage = createStorage();
    storage.setItem('unrelated', 'keep');
    const sender = createSender(source, storage);
    const popup = await sender.open();
    const oldCode = codeOf(popup);
    popup.document.querySelector('#regenerate-code').click();
    assert.deepEqual([...storage.values], [['unrelated', 'keep']]);
    assert.equal(sender.state.reloads, 1);
    assert.equal(sender.state.peers[0].destroyed, true);
    assert.equal(popup.closed, true);
    assert.equal(sender.timers.size, 0);
    const next = createSender(source, storage);
    assert.notEqual(codeOf(await next.open()), oldCode);
  });

  test(`${service}: 저장소 읽기나 쓰기가 차단돼도 메모리 코드로 연결한다`, async () => {
    for (const method of ['getItem', 'setItem']) {
      const storage = createStorage();
      storage[method] = () => {
        throw new Error('storage blocked');
      };
      const sender = createSender(source, storage);
      const popup = await sender.open();
      assert.equal(sender.state.peers[0].id, codeOf(popup));
      assert.equal(sender.state.warnings.length, 1);
    }
  });

  test(`${service}: 저장값 삭제에 실패하면 기존 연결을 유지하고 알린다`, async () => {
    const storage = createStorage();
    storage.removeItem = () => {
      throw new Error('storage blocked');
    };
    const sender = createSender(source, storage);
    const popup = await sender.open();
    popup.document.querySelector('#regenerate-code').click();
    assert.equal(sender.state.reloads, 0);
    assert.equal(sender.state.peers[0].destroyed, undefined);
    assert.equal(popup.closed, false);
    assert.equal(sender.state.alerts.length, 1);
    assert.equal([...storage.values.values()][0], codeOf(popup));
  });

  test(`${service}: 다른 탭과 코드가 겹쳐도 재발급할 수 있다`, async () => {
    const sender = createSender(source, createStorage());
    const popup = await sender.open();
    sender.state.peers[0].open = false;
    sender.state.peers[0].handlers.get('error')({ type: 'unavailable-id' });
    assert.match(
      popup.document.querySelector('#connection-status').textContent,
      /재발급/,
    );
    popup.document.querySelector('#regenerate-code').click();
    assert.equal(sender.state.reloads, 1);
    assert.equal(sender.timers.size, 0);
  });
}
