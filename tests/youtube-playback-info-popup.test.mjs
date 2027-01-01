import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';

const source = readFileSync(
  new URL(
    '../public/userscript/youtube-playback-info-popup.user.js',
    import.meta.url,
  ),
  'utf8',
);

function createPlayer() {
  const location = { pathname: '/watch', search: '?v=first&list=playlist' };
  const data = { video_id: 'first', title: '첫 영상', isLive: false };
  const video = { currentTime: 65.5, duration: 3600, ad: false };
  const player = {
    getVideoData: () => data,
    getCurrentTime: () => video.currentTime,
    getDuration: () => video.duration,
    classList: { contains: () => false },
    matches: (selector) => video.ad && selector.includes('.ad-showing'),
  };
  const document = {
    querySelector(selector) {
      if (selector === 'ytd-watch-flexy #movie_player') return player;
      if (selector === 'ytd-watch-metadata #title h1') return heading;
      return title.children.find((child) => selector === `#${child.id}`);
    },
    createElement(tag) {
      return {
        tag,
        ownerDocument: document,
        style: {},
        children: [],
        setAttribute() {},
        addEventListener() {},
        querySelectorAll(selector) {
          return this.children.filter((child) => child.tag === selector);
        },
        appendChild(child) {
          child.parentNode = this;
          this.children.push(child);
        },
        remove() {
          this.parentNode.children = this.parentNode.children.filter(
            (item) => item !== this,
          );
        },
      };
    },
  };
  const title = document.createElement('div');
  const heading = { parentNode: title };
  const context = {
    document,
    unsafeWindow: {
      document,
      location,
      sessionStorage: { getItem: () => null, setItem() {} },
      addEventListener() {},
    },
    crypto: { randomUUID: () => 'test-peer-id' },
    URLSearchParams,
    MutationObserver: class {
      constructor(callback) {
        context.onMutation = callback;
      }
      observe() {}
    },
    setInterval(callback, delay) {
      assert.equal(delay, 500);
      context.tick = callback;
    },
  };
  // 실제 갱신 루프에 수신기 하나만 연결해 전송된 값과 버튼을 함께 확인한다.
  runInNewContext(
    source.replace(
      /\}\)\(\);\s*$/,
      `connectionWindow = { closed: false };
       externalConnections.set({ open: true, send(info) { globalThis.sent = info; } });
       syncUpdateTimer();
      })();`,
    ),
    context,
  );
  return {
    data,
    location,
    title,
    video,
    tick() {
      context.onMutation();
      context.tick();
      return structuredClone(context.sent);
    },
  };
}

test('일반 영상과 종료된 방송에 버튼을 한 번만 추가하고 제목 영역이 바뀌면 복구한다', () => {
  const { data, title, tick } = createPlayer();
  data.isLiveContent = true;
  assert.deepEqual(tick(), {
    title: '첫 영상',
    currentTime: 65.5,
    duration: 3600,
  });
  tick();
  assert.equal(title.children.length, 1);
  assert.equal(title.children[0].style.marginLeft, 'auto');
  title.children[0].remove();
  tick();
  assert.deepEqual(
    title.children[0].children
      .filter((node) => node.tag === 'button')
      .map((node) => node.textContent),
    ['재생정보 팝업', '외부연결 팝업'],
  );
});

test('중간 광고는 본편 위치를 유지하고 다음 영상의 광고에는 이전 정보를 보내지 않는다', () => {
  const { data, video, location, tick } = createPlayer();
  const first = tick();
  video.ad = true;
  video.currentTime = 2;
  video.duration = 15;
  data.title = '광고';
  assert.deepEqual(tick(), first);
  location.search = '?list=playlist&v=second';
  const waiting = {
    title: '본편 재생 대기 중...',
    currentTime: 0,
    duration: 0,
  };
  assert.deepEqual(tick(), waiting);
  video.ad = false;
  assert.deepEqual(tick(), waiting);
  data.video_id = 'second';
  data.title = '두 번째 영상';
  video.duration = 75;
  assert.deepEqual(tick(), {
    title: '두 번째 영상',
    currentTime: 2,
    duration: 75,
  });
});

test('실시간 방송, 쇼츠, 탐색 화면에서는 버튼을 숨기고 대기 상태를 계속 보낸다', () => {
  const { data, location, tick, title } = createPlayer();
  const idle = { title: '재생 중인 영상 없음', currentTime: 0, duration: 0 };
  data.isLive = true;
  assert.deepEqual(tick(), idle);
  assert.equal(title.children.length, 0);
  data.isLive = false;
  for (const path of ['/shorts/first', '/', '/results']) {
    location.pathname = path;
    assert.deepEqual(tick(), idle);
    assert.equal(title.children.length, 0);
  }
  location.pathname = '/watch';
  assert.equal(tick().title, '첫 영상');
  assert.equal(title.children.length, 1);
});

test('로딩 중인 영상의 잘못된 시간을 전송하지 않는다', () => {
  const { tick, video } = createPlayer();
  for (const value of [Number.NaN, Number.POSITIVE_INFINITY, -1]) {
    video.currentTime = value;
    assert.equal(tick().currentTime, 0);
    video.currentTime = 10;
    video.duration = value;
    assert.equal(tick().duration, 0);
    video.duration = 3600;
  }
});
