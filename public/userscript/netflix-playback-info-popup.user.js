// ==UserScript==
// @name         Netflix 재생정보 팝업
// @namespace    https://blog.joyfui.com/
// @version      2
// @author       joyfuI
// @description  Netflix 제목, 재생시간, 진행률을 별도 창에 표시하는 버튼을 추가합니다.
// @homepageURL  https://bluejump-fan.vercel.app/tools/soop-vod-playback-info-popup
// @downloadURL  https://gist.github.com/joyfuI/5898be2770fb1eac003f9abb164b7a08/raw/netflix-playback-info-popup.user.js
// @updateURL    https://gist.github.com/joyfuI/5898be2770fb1eac003f9abb164b7a08/raw/netflix-playback-info-popup.user.js
// @match        https://www.netflix.com/*
// @noframes
// @run-at       document-end
// @require      https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js
// @grant        unsafeWindow
// @grant        GM.xmlHttpRequest
// @connect      soop-chat-api.joyfui.workers.dev
// ==/UserScript==

(() => {
  // biome-ignore lint/suspicious/noRedundantUseStrict: 유저 스크립트는 ES 모듈이 아닌 일반 스크립트로 실행된다.
  'use strict';

  const pageWindow = unsafeWindow;

  const serviceName = 'Netflix';
  const serviceId = 'netflix';
  const observerOptions = {
    childList: true,
    characterData: true,
    subtree: true,
  };
  const flagSelector = 'button[data-uia="control-flag"]';
  let currentVideoId = null;
  let cachedVodTitle = '';

  function getVodTitle() {
    const videoId = pageWindow.location.pathname.match(/^\/watch\/(\d+)/)?.[1];
    if (videoId !== currentVideoId) {
      currentVideoId = videoId;
      cachedVodTitle = '';
    }
    if (!videoId) return '재생 중인 영상 없음';

    const titleElement =
      document.querySelector('[data-uia="video-title"]') ||
      (!cachedVodTitle &&
        document.querySelector(
          '[data-uia="pause-ad-title-display-info-container"] span',
        ));
    const title = titleElement?.children?.length
      ? [...titleElement.children]
          .map((element) => element.textContent.trim())
          .filter(Boolean)
          .join(' ')
      : titleElement?.textContent?.trim();
    // 조작부가 숨겨지면 제목 DOM도 사라지므로 영상별로 마지막 제목을 유지한다.
    if (title) cachedVodTitle = title;
    return cachedVodTitle || '제목 불러오는 중...';
  }

  function getMainVideo() {
    if (!/^\/watch\/\d+/.test(pageWindow.location.pathname)) return null;
    // 탐색 화면의 자동 재생 미리보기는 전송하지 않는다.
    const videos = [
      ...document.querySelectorAll('.watch-video--player-view video'),
    ];

    // 플레이어가 여럿이면 화면에서 가장 큰 영상을 사용한다.
    videos.sort(
      (a, b) => b.clientWidth * b.clientHeight - a.clientWidth * a.clientHeight,
    );
    return videos[0];
  }

  function getPlaybackInfo() {
    const video = getMainVideo();
    return {
      title: getVodTitle(),
      currentTime: Number.isFinite(video?.currentTime)
        ? Math.max(0, video.currentTime)
        : 0,
      duration: Number.isFinite(video?.duration)
        ? Math.max(0, video.duration)
        : 0,
    };
  }

  function getButtonParent() {
    getVodTitle();
    if (!getMainVideo()) return null;
    return document
      .querySelector(flagSelector)
      ?.closest('.watch-video--flag-container');
  }

  function mountButtons(parent, buttons) {
    const flagButton = parent.querySelector(flagSelector);
    Object.assign(buttons.style, {
      alignSelf: 'flex-start',
      gap: '6px',
      height: `${flagButton.clientHeight}px`,
      marginRight: '14px',
    });
    parent.prepend(buttons);
  }

  // 공통 코드 (세 유저스크립트에서 동일하게 유지)
  const logPrefix = `[${serviceName} INFO]`;
  let infoWindow = null;
  let updateTimer = null;

  // 같은 탭에서는 새로고침해도 소스 URL을 계속 재사용한다.
  const externalPeerIdKey = `${serviceId}-playback-info-popup:peer-id`;
  let externalPeerId = crypto.randomUUID();
  try {
    externalPeerId =
      pageWindow.sessionStorage.getItem(externalPeerIdKey) || externalPeerId;
    pageWindow.sessionStorage.setItem(externalPeerIdKey, externalPeerId);
  } catch (error) {
    console.warn(`${logPrefix} 연결코드 저장 실패 · 메모리에서 유지`, error);
  }
  const turnApi = 'https://soop-chat-api.joyfui.workers.dev/turn';
  let connectionWindow = null;
  let externalPeer = null;
  const externalConnections = new Map();
  let retryTimer = null;
  let attemptTimer = null;
  let turnRequest = null;
  let connectionGeneration = 0;

  // 두 창이 열려 있어도 한 번만 읽은 재생정보를 함께 사용한다.
  function updatePlayback() {
    if (infoWindow?.closed) stopInfoWindow();
    if (connectionWindow?.closed) stopExternalConnection();
    if (!infoWindow && !connectionWindow) return;

    const info = getPlaybackInfo();
    if (infoWindow) updateInfo(info);
    if (connectionWindow) sendPlaybackInfo(info);
  }

  function syncUpdateTimer() {
    if (infoWindow || connectionWindow) {
      updateTimer ??= setInterval(updatePlayback, 500);
    } else {
      clearInterval(updateTimer);
      updateTimer = null;
    }
  }

  // Trusted Types가 적용된 페이지에서도 팝업을 만들 수 있게 DOM 요소를 직접 생성한다.
  function append(parent, tag, properties) {
    const node = parent.ownerDocument.createElement(tag);
    Object.assign(node, properties);
    parent.appendChild(node);
    return node;
  }

  function formatTime(seconds) {
    return [
      Math.floor(seconds / 3600),
      Math.floor(seconds / 60) % 60,
      Math.floor(seconds % 60),
    ]
      .map((value) => String(value).padStart(2, '0'))
      .join(':');
  }

  function updateInfo(info) {
    const doc = infoWindow.document;
    const { title, currentTime, duration } = info;
    const progress = duration ? Math.min(1, currentTime / duration) * 100 : 0;
    const titleElement = doc.querySelector('#vod-title');
    titleElement.textContent = title;
    titleElement.title = title;
    doc.querySelector('#vod-time').textContent =
      `${formatTime(currentTime)} / ${formatTime(duration)}`;
    doc.querySelector('#progress-fill').style.width = `${progress}%`;
  }

  function buildInfoPopup(win) {
    const { body, head } = win.document;
    win.document.title = `${serviceName} 재생정보`;
    append(head, 'style', {
      textContent: `
      body { margin: 0; height: 100vh; display: flex; flex-direction: column;
        justify-content: center; padding: 0 22px; overflow: hidden; background: #17181c;
        color: #f5f5f5; font: 650 17px/1.3 Pretendard, "Noto Sans KR", -apple-system,
          BlinkMacSystemFont, "Segoe UI", sans-serif; pointer-events: none; user-select: none; }
      #info-row { display: flex; align-items: center; gap: 24px; white-space: nowrap; }
      #vod-title { flex: 1; overflow: hidden; text-overflow: ellipsis; }
      #vod-time { color: #ddd; font: 600 17px "SFMono-Regular", Consolas,
          "Liberation Mono", monospace; font-variant-numeric: tabular-nums; }
      #progress-track { height: 5px; margin: 19px 0 6px; border-radius: 999px; background: #45474f; }
      #progress-fill { position: relative; height: 100%; border-radius: inherit; background: white; }
      #progress-fill::after { content: ""; position: absolute; right: 0; top: 50%; width: 13px;
        height: 13px; transform: translate(50%,-50%); border-radius: 50%; background: white;
        box-shadow: 0 1px 4px rgba(0,0,0,.5); }
    `,
    });
    const row = append(body, 'div', { id: 'info-row' });
    append(row, 'div', { id: 'vod-title' });
    append(row, 'div', { id: 'vod-time' });
    const track = append(body, 'div', { id: 'progress-track' });
    append(track, 'div', { id: 'progress-fill' });
  }

  function stopInfoWindow() {
    infoWindow = null;
    syncUpdateTimer();
  }

  async function openInfoWindow() {
    if (infoWindow && !infoWindow.closed) {
      infoWindow.focus?.();
      updateInfo(getPlaybackInfo());
      return;
    }
    let win;
    if (pageWindow.documentPictureInPicture) {
      try {
        win = await pageWindow.documentPictureInPicture.requestWindow({
          width: 680,
          height: 110,
        });
      } catch (error) {
        console.warn(`${logPrefix} Document PiP 열기 실패`, error);
      }
    }
    win ??= pageWindow.open(
      '',
      '_blank',
      'width=680,height=140,resizable=yes,scrollbars=no',
    );
    if (!win) {
      alert(
        '재생정보 창을 열 수 없습니다.\n브라우저의 팝업 차단 설정을 확인해주세요.',
      );
      return;
    }
    buildInfoPopup(win);
    infoWindow = win;
    win.addEventListener(
      'pagehide',
      () => {
        if (infoWindow === win) stopInfoWindow();
      },
      { once: true },
    );
    syncUpdateTimer();
    updateInfo(getPlaybackInfo());
  }

  // 외부 연결 관리 (기존 수신 페이지와 메시지 형식을 함께 유지)
  function updateConnectionStatus(message) {
    if (!connectionWindow || connectionWindow.closed) return;
    const count = [...externalConnections.keys()].filter(
      (connection) => connection.open,
    ).length;
    connectionWindow.document.querySelector('#connection-status').textContent =
      message ||
      (externalPeer?.open
        ? count
          ? `연결됨 (${count}개)`
          : '연결 대기 중'
        : '연결 준비 중...');
    connectionWindow.document.querySelector('#copy-code').disabled =
      !externalPeer?.open;
  }

  function destroyExternalPeer() {
    connectionGeneration++;
    clearTimeout(retryTimer);
    retryTimer = null;
    clearTimeout(attemptTimer);
    attemptTimer = null;
    turnRequest?.abort();
    turnRequest = null;
    const peer = externalPeer;
    externalPeer = null;
    for (const [connection, timeout] of externalConnections) {
      clearTimeout(timeout);
      if (connection.open) connection.close({ flush: true });
      connection.close();
    }
    externalConnections.clear();
    peer?.destroy();
  }

  function stopExternalConnection() {
    connectionWindow = null;
    destroyExternalPeer();
    syncUpdateTimer();
  }

  function retryExternalConnection(message) {
    if (!connectionWindow || connectionWindow.closed) return;
    if (retryTimer !== null) return;
    clearTimeout(attemptTimer);
    attemptTimer = null;
    // 시그널링 단절 중에도 이미 연결된 수신자에게는 계속 송신한다.
    if (![...externalConnections.keys()].some((connection) => connection.open))
      destroyExternalPeer();
    updateConnectionStatus(message);
    retryTimer = setTimeout(() => {
      retryTimer = null;
      void startExternalConnection();
    }, 3000);
  }

  function sendPlaybackInfo(info, target) {
    if (!connectionWindow || connectionWindow.closed) {
      stopExternalConnection();
      return;
    }
    for (const connection of target ? [target] : externalConnections.keys()) {
      if (!connection.open) continue;
      try {
        connection.send(info);
      } catch (error) {
        console.warn(`${logPrefix} 재생정보 송신 실패`, error);
        connection.close();
      }
    }
  }

  function isIceServers(value) {
    return (
      Array.isArray(value) &&
      value.length > 0 &&
      value.every((server) => {
        if (typeof server !== 'object' || server === null) return false;
        const urls =
          typeof server.urls === 'string' ? [server.urls] : server.urls;
        return (
          Array.isArray(urls) &&
          urls.length > 0 &&
          urls.every(
            (url) =>
              typeof url === 'string' &&
              /^(stun|stuns|turn|turns):\S+$/.test(url),
          ) &&
          (!urls.some((url) => /^turns?:/.test(url)) ||
            (typeof server.username === 'string' &&
              server.username.length > 0 &&
              typeof server.credential === 'string' &&
              server.credential.length > 0))
        );
      })
    );
  }

  async function requestExternalIceServers() {
    // 페이지의 CORS 설정과 무관하게 기존 TURN API를 사용한다.
    const request = GM.xmlHttpRequest({
      method: 'GET',
      url: turnApi,
      responseType: 'json',
      timeout: 10000,
      anonymous: true,
    });
    turnRequest = request;
    try {
      const response = await request;
      if (response.status < 200 || response.status >= 300)
        throw new Error('TURN 발급 요청 실패');
      if (!isIceServers(response.response?.iceServers))
        throw new Error('TURN 서버 응답 형식 오류');
      return response.response.iceServers;
    } finally {
      if (turnRequest === request) turnRequest = null;
    }
  }

  async function refreshExternalIceServers(peer) {
    if (externalPeer !== peer || turnRequest) return;
    const generation = connectionGeneration;
    try {
      const iceServers = await requestExternalIceServers();
      if (externalPeer !== peer || generation !== connectionGeneration) return;
      // 장시간 켜 둔 송신자의 TURN이 만료돼도 기존 수신 연결은 유지한다.
      peer.options.config.iceServers = iceServers;
    } catch (error) {
      if (externalPeer !== peer || generation !== connectionGeneration) return;
      console.warn(`${logPrefix} TURN 재발급 실패`, error);
    }
  }

  async function startExternalConnection() {
    if (!connectionWindow || connectionWindow.closed) return;
    if (externalPeer?.open) return;
    const generation = ++connectionGeneration;
    updateConnectionStatus('연결 준비 중...');
    clearTimeout(attemptTimer);
    attemptTimer = setTimeout(() => {
      externalPeer?.disconnect();
      retryExternalConnection('연결 시간 초과 · 재시도 중');
    }, 10000);
    try {
      if (externalPeer) {
        if (externalPeer.disconnected) externalPeer.reconnect();
        return;
      }
      const iceServers = await requestExternalIceServers();
      if (generation !== connectionGeneration) return;
      const peer = new window.peerjs.Peer(externalPeerId, {
        config: { iceServers },
      });
      externalPeer = peer;
      peer.on('open', () => {
        if (externalPeer !== peer) return;
        clearTimeout(attemptTimer);
        attemptTimer = null;
        clearTimeout(retryTimer);
        retryTimer = null;
        updateConnectionStatus();
      });
      peer.on('connection', (connection) => {
        if (externalPeer !== peer) {
          connection.close();
          return;
        }
        const remove = () => {
          clearTimeout(externalConnections.get(connection));
          if (!externalConnections.delete(connection)) return;
          connection.close();
          if (externalPeer === peer) updateConnectionStatus();
        };
        const timeout = setTimeout(() => {
          remove();
          void refreshExternalIceServers(peer);
        }, 10000);
        externalConnections.set(connection, timeout);
        connection.on('open', () => {
          if (externalPeer !== peer || !externalConnections.has(connection))
            return;
          clearTimeout(timeout);
          sendPlaybackInfo(getPlaybackInfo(), connection);
          updateConnectionStatus();
        });
        connection.on('close', remove);
        connection.on('error', (error) => {
          remove();
          if (error.type === 'negotiation-failed')
            void refreshExternalIceServers(peer);
        });
      });
      peer.on('disconnected', () => {
        if (externalPeer !== peer) return;
        retryExternalConnection('서버 재연결 중');
      });
      peer.on('error', (error) => {
        if (externalPeer !== peer) return;
        console.warn(`${logPrefix} 외부 연결 오류`, error);
        retryExternalConnection(
          error.type === 'unavailable-id'
            ? '연결코드 사용 중 · 다른 탭을 닫거나 재발급하세요'
            : '연결 오류 · 재연결 중',
        );
      });
      peer.on('close', () => {
        if (externalPeer !== peer) return;
        retryExternalConnection('연결 끊김 · 재연결 중');
      });
    } catch (error) {
      if (generation !== connectionGeneration) return;
      console.warn(`${logPrefix} 외부 연결 준비 실패`, error);
      retryExternalConnection('연결 준비 실패 · 재시도 중');
    }
  }

  function buildConnectionPopup(win) {
    win.document.title = `${serviceName} 외부연결`;
    const { head, body } = win.document;
    append(head, 'style', {
      textContent: `
      * { box-sizing: border-box; }
      body { margin: 0; padding: 14px; background: #17181c; color: #f5f5f5;
        font: 14px/1.5 Pretendard, "Noto Sans KR", sans-serif; }
      label { display: block; margin-bottom: 8px; font-weight: 600; }
      .code-row { display: flex; gap: 8px; }
      input { flex: 1; min-width: 0; padding: 8px; border: 1px solid #45474f;
        border-radius: 5px; background: #202126; color: #fff; font: 12px monospace; }
      button { padding: 8px 12px; border: 1px solid #45474f; border-radius: 5px;
        background: #303138; color: #fff; cursor: pointer; }
      button:disabled { opacity: .5; cursor: default; }
      #connection-status { margin-top: 16px; }
      p { color: #aaa; font-size: 12px; white-space: pre-line; }
    `,
    });
    append(body, 'label', {
      htmlFor: 'connection-code',
      textContent: '연결코드',
    });
    const row = append(body, 'div', { className: 'code-row' });
    const codeInput = append(row, 'input', {
      id: 'connection-code',
      readOnly: true,
      value: externalPeerId,
    });
    const copyButton = append(row, 'button', {
      id: 'copy-code',
      type: 'button',
      disabled: true,
      textContent: '복사',
    });
    const regenerateButton = append(row, 'button', {
      id: 'regenerate-code',
      type: 'button',
      textContent: '재발급',
    });
    append(body, 'div', {
      id: 'connection-status',
      role: 'status',
      textContent: '연결 준비 중...',
    });
    append(body, 'p', {
      textContent:
        '재생정보를 보내는 동안 이 창을 열어 두세요.\n새로고침해도 연결코드는 유지됩니다.\n재발급하면 원본 페이지가 새로고침되며 소스 URL 갱신이 필요합니다.',
    });
    copyButton.addEventListener('click', async () => {
      try {
        if (win.navigator.clipboard) {
          await win.navigator.clipboard.writeText(externalPeerId);
        } else {
          codeInput.select();
          if (!win.document.execCommand('copy')) throw new Error('복사 실패');
        }
        if (!win.closed) copyButton.textContent = '복사됨';
      } catch (error) {
        console.warn(`${logPrefix} 연결코드 복사 실패`, error);
        if (!win.closed) {
          codeInput.select();
          win.alert('복사하지 못했습니다. 연결코드를 직접 복사해주세요.');
        }
      }
    });
    regenerateButton.addEventListener('click', () => {
      try {
        pageWindow.sessionStorage.removeItem(externalPeerIdKey);
      } catch (error) {
        console.warn(`${logPrefix} 연결코드 재발급 실패`, error);
        win.alert(
          '연결코드를 재발급하지 못했습니다. 브라우저의 저장소 설정을 확인해주세요.',
        );
        return;
      }
      pageWindow.location.reload();
    });
  }

  function openConnectionWindow() {
    if (connectionWindow && !connectionWindow.closed) {
      connectionWindow.focus();
      return;
    }
    if (connectionWindow) stopExternalConnection();
    const win = pageWindow.open(
      '',
      '_blank',
      'width=380,height=200,resizable=yes,scrollbars=no',
    );
    if (!win) {
      alert(
        '외부연결 창을 열 수 없습니다.\n브라우저의 팝업 차단 설정을 확인해주세요.',
      );
      return;
    }
    buildConnectionPopup(win);
    connectionWindow = win;
    win.addEventListener(
      'pagehide',
      () => {
        if (connectionWindow === win) stopExternalConnection();
      },
      { once: true },
    );
    syncUpdateTimer();
    void startExternalConnection();
  }

  function updateButtons() {
    const group = document.querySelector(
      `#${serviceId}-playback-popup-buttons`,
    );
    const parent = getButtonParent();
    if (
      group &&
      group.parentNode === parent &&
      group.querySelectorAll('button').length === 2
    )
      return;
    group?.remove();
    if (!parent) return;

    const buttons = document.createElement('span');
    buttons.id = `${serviceId}-playback-popup-buttons`;
    buttons.setAttribute('role', 'group');
    buttons.setAttribute('aria-label', '재생정보 도구');
    Object.assign(buttons.style, {
      display: 'inline-flex',
      alignItems: 'center',
      flexShrink: '0',
      verticalAlign: 'middle',
      gap: '4px',
    });
    for (const [type, textContent, open] of [
      ['info', '재생정보 팝업', openInfoWindow],
      ['external', '외부연결 팝업', openConnectionWindow],
    ]) {
      const button = append(buttons, 'button', {
        id: `${serviceId}-${type}-popup-button`,
        type: 'button',
        textContent,
      });
      Object.assign(button.style, {
        padding: '4px 9px',
        background: '#202126',
        color: '#fff',
        border: '1px solid rgba(255,255,255,.2)',
        borderRadius: '5px',
        font: '600 12px/1.4 sans-serif',
        cursor: 'pointer',
        whiteSpace: 'nowrap',
      });
      button.addEventListener('mouseenter', () => {
        button.style.background = '#303138';
      });
      button.addEventListener('mouseleave', () => {
        button.style.background = '#202126';
      });
      button.addEventListener('click', (event) => {
        event.stopPropagation();
        void open();
      });
      button.addEventListener('keydown', (event) => event.stopPropagation());
      button.addEventListener('keyup', (event) => event.stopPropagation());
    }
    mountButtons(parent, buttons);
  }

  // 사이트가 제목이나 조작부를 다시 그리면 버튼을 복구한다.
  updateButtons();
  const observer = new MutationObserver(updateButtons);
  observer.observe(document.documentElement, observerOptions);

  pageWindow.addEventListener('pagehide', () => {
    const local = infoWindow;
    const external = connectionWindow;
    infoWindow = null;
    stopExternalConnection();
    local?.close();
    external?.close();
  });
})();
