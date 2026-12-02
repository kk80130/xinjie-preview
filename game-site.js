(() => {
  "use strict";
  // 只有 Node 入口提供接收服务，静态展览继续使用已有的本机记录。
  if (!document.documentElement.hasAttribute("data-recording-service")) {
    const localCopy = [
      [".recording-disclosure p", "静态展览的体验记录和反馈保存在当前浏览器。"],
      [".feedback-notice", "反馈保存在当前浏览器，可从本机记录中导出。请勿填写个人信息。"],
      ["#storyFeedback [type=submit]", "保存到本机"],
      ["[data-records-status]", "当前为静态展览。"]
    ];
    for (const [selector, text] of localCopy) {
      const node = document.querySelector(selector);
      if (node) node.textContent = text;
    }
    return;
  }
  const queueKey = "ui-records-pending-v1", sessionKey = "ui-records-session-v1";
  const randomId = () => globalThis.crypto?.randomUUID?.() || `r-${Date.now()}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
  let sessionId = randomId(), pending = [], persisted = true, online = false, sending = false, timer = 0;
  let visitSent = false, healthChecked = false;
  const completedIds = new Set();
  try {
    sessionId = sessionStorage.getItem(sessionKey) || sessionId;
    sessionStorage.setItem(sessionKey, sessionId);
  } catch { /* 无法持久化时仍允许本页使用，状态提示不承诺跨页保存。 */ }
  try {
    const saved = JSON.parse(localStorage.getItem(queueKey) || "[]");
    if (Array.isArray(saved)) pending = saved.filter((item) => item && typeof item.id === "string" &&
      (item.type === "feedback" || item.sessionId === sessionId) && Date.now() - Date.parse(item.occurredAt) < 7 * 86400000).slice(-300);
  } catch { persisted = false; }
  function save() {
    try { localStorage.setItem(queueKey, JSON.stringify(pending)); persisted = true; } catch { persisted = false; }
  }
  function status() {
    const text = pending.length ? `有 ${pending.length} 条记录等待送达。${persisted ? "已在本机暂存。" : "请保持此页面打开。"}` :
      online ? "匿名体验记录自动保存；反馈在提交时发送。" : healthChecked ? "接收服务暂不可用，未送达记录会暂存并重试。" : "正在连接记录服务。";
    document.querySelectorAll("[data-records-status]").forEach((node) => { node.textContent = text; });
  }
  function requestRetry(delay = 8000) {
    clearTimeout(timer);
    if (pending.length && !document.hidden) timer = setTimeout(flush, delay);
  }
  async function flush() {
    if (sending) return;
    sending = true;
    let failed = false;
    try {
      while (pending.length) {
        const record = pending[0];
        let response;
        try {
          response = await fetch("/api/records", { method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify(record), signal: AbortSignal.timeout(6500), credentials: "same-origin" });
        } catch { online = false; failed = true; break; }
        if (response.ok) {
          online = true; completedIds.add(record.id);
          if (pending[0]?.id === record.id) pending.shift();
          else pending = pending.filter((item) => item.id !== record.id);
          save();
          document.dispatchEvent(new CustomEvent("ui-record-saved", { detail: { id: record.id, type: record.type } }));
        } else {
          online = false; failed = true;
          // 暂时错误保留原ID重试；确定无效的记录单独标明，不阻塞后续有效反馈。
          if ([400, 413, 415, 422].includes(response.status)) {
            pending = pending.filter((item) => item.id !== record.id); save();
            document.dispatchEvent(new CustomEvent("ui-record-rejected", { detail: { id: record.id } }));
            continue;
          }
          break;
        }
      }
    } finally {
      sending = false; status();
      if (failed && pending.length) requestRetry();
    }
  }
  function enqueue(type, data = {}, matchId = "", id = randomId()) {
    const record = { id, sessionId, type, occurredAt: new Date().toISOString(), data, ...(matchId ? { matchId } : {}) };
    if (!pending.some((item) => item.id === id) && !completedIds.has(id)) {
      if (pending.length >= 300) {
        const discard = pending.findIndex((item) => item.type !== "feedback");
        if (discard >= 0) pending.splice(discard, 1);
        else return null;
      }
      pending.push(record); save(); status();
    }
    return id;
  }
  function track(type, data = {}, matchId = "") {
    if (enqueue(type, data, matchId)) void flush();
  }
  function startVisit() {
    if (!visitSent) { visitSent = true; track("visit"); }
  }
  document.addEventListener("click", (event) => {
    if (event.target.closest("[data-prepare-match], [data-game-entry]")) track("entry");
    const choice = event.target.closest("[data-scene-choice]");
    if (choice) track("choice", { source: "narrative", choice: choice.dataset.sceneChoice });
  }, { capture: true });
  document.addEventListener("ui-match-event", ({ detail }) => {
    if (!detail?.matchId) return;
    if (detail.type === "match_start") {
      const data = {};
      // 显式挑选公开实验条件；不把规则层的内部状态整体送入记录端。
      for (const key of ["opponent", "trait", "skin"]) if (detail[key] !== undefined) data[key] = detail[key];
      track("match_start", data, detail.matchId);
    }
    if (["player_card", "player_response"].includes(detail.type) && detail.action)
      track("choice", { source: "match", choice: detail.action, round: detail.round }, detail.matchId);
    if (detail.type === "settlement") {
      const data = {};
      for (const key of ["rounds", "wallet", "pending", "locked", "deals", "opponentWallet", "outcome", "bluffsCaught"])
        if (detail.summary?.[key] !== undefined) data[key] = detail.summary[key];
      track("settlement", data, detail.matchId);
    }
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) clearTimeout(timer); else void flush();
  });
  document.addEventListener("site-mode-change", status);
  window.addEventListener("online", () => void flush());
  window.uiRecords = {
    async sendFeedback(data, retryId) {
      const id = enqueue("feedback", data, "", retryId || randomId());
      if (!id) return { state: "full", persisted };
      await flush();
      return { id, state: completedIds.has(id) ? "sent" : pending.some((item) => item.id === id) ? "pending" : "rejected", persisted };
    },
    retry: () => { void flush(); },
    getStatus: () => ({ enabled: true, online, pending: pending.length, persisted })
  };
  status();
  fetch("/api/health", { signal: AbortSignal.timeout(4000) }).then((response) => response.ok ? response.json() : null)
    .then((health) => { healthChecked = true; online = health?.recording === true; status(); })
    .catch(() => { healthChecked = true; online = false; status(); });
  startVisit();
  if (pending.length) void flush();
})();

;
(() => {
  "use strict";
  const root = document.documentElement;
  // 变体按信息用途和动作次序分配，不随机改变操作的含义。
  const cues = {
    tick: { clips: ["key-light", "key-dry"], gain: .18, priority: 1 },
    navigation: { clips: ["ui-step"], gain: .2, priority: 2 },
    palette: { clips: ["tap-soft"], gain: .2, priority: 2 },
    pose: { clips: ["tap-soft"], gain: .18, priority: 2 },
    "card-prepare": { clips: ["key-body"], gain: .2, priority: 2 },
    confirm: { clips: ["ui-press"], gain: .32, priority: 3 },
    ack: { clips: ["ui-confirm"], gain: .34, priority: 4 },
    settle: { clips: ["ui-notice"], gain: .42, priority: 5 },
    card: { clips: ["paper-swipe"], gain: .28, priority: 4, tempo: true },
    message: { clips: ["message-soft", "ui-confirm"], gain: .28, priority: 2 },
    open: { clips: ["ui-open"], gain: .26, priority: 3 },
    back: { clips: ["ui-close"], gain: .22, priority: 3 },
    close: { clips: ["ui-close"], gain: .21, priority: 3 },
    pause: { clips: ["key-dry"], gain: .17, priority: 3 },
    error: { clips: ["ui-error"], gain: .34, priority: 5 },
    "response-land": { clips: ["tap-soft", "key-body"], gain: .12, priority: 1 },
    "motion-prepare": { clips: ["brush-soft"], gain: .12, priority: 1 },
    "motion-pull": { clips: ["ui-radiate", "ui-tap"], gain: .22, priority: 2, tempo: true },
    "motion-land": { clips: ["ui-press"], gain: .24, priority: 2 },
    "motion-follow": { clips: ["key-light"], gain: .1, priority: 1 },
    "motion-settle": { clips: ["brush-soft"], gain: .17, priority: 1, tempo: true },
    "scroll-enter": { clips: ["paper-swipe"], gain: .12, priority: 1, scroll: true, tempo: true },
    "scroll-expand": { clips: ["key-light", "key-body", "key-dry"], gain: .12, priority: 1, scroll: true },
    "scroll-retract": { clips: ["brush-soft"], gain: .1, priority: 1, scroll: true, tempo: true },
    "scroll-leave": { clips: ["ui-close"], gain: .1, priority: 1, scroll: true }
  };
  let context = null, master = null, loading = null, ready = false;
  let loadFailed = false, unsupported = false, lastLoadAt = -Infinity, resumePending = null, wheelResumeAttempted = false;
  let lastName = "", lastScrollAt = -Infinity, lastDirection = 0;
  let played = 0, scrollPlayed = 0;
  let contextTransition = null, pageDormant = false;
  const buffers = new Map(), clipPeaks = new Map(), voices = new Set(), lastEvents = new Map(), variants = new Map();
  const clipNames = [...new Set(Object.values(cues).flatMap((cue) => cue.clips))];
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  const now = () => performance.now();
  const matchScope = (scope) => /^match(?:$|[-:])/.test(scope);
  const state = () => unsupported ? "unsupported" : document.hidden || pageDormant ? "paused" : loadFailed ? "error" : !ready ? "loading" : context?.state === "running" ? "on" : "waiting";
  function publishState() {
    root.dataset.audioState = state();
    root.dataset.audioContext = context?.state || "uninitialized";
    if (context?.state === "running") wheelResumeAttempted = false;
  }
  function stopVoice(voice) {
    if (voice.stopping) return;
    voice.stopping = true;
    // 被撤回的声音立即交还活动槽，尾部淡出独立完成，不挤占后续有效操作。
    voices.delete(voice);
    const at = context.currentTime;
    if (voice.start > at) {
      voice.gain.gain.cancelScheduledValues(at);
      try { voice.source.stop(at); } catch { /* 尚未起声的动作直接撤回，不留下短促漏音。 */ }
      return;
    }
    voice.gain.gain.cancelScheduledValues(at);
    voice.gain.gain.setValueAtTime(voice.gain.gain.value, at);
    voice.gain.gain.linearRampToValueAtTime(0, at + .018);
    try { voice.source.stop(at + .022); } catch { /* 已自然结束的声音无需再次停止。 */ }
  }
  function stopAll(scrollOnly = false) {
    for (const voice of voices) if (!scrollOnly || voice.scroll) stopVoice(voice);
  }
  function cancel(scope) {
    if (!scope) return;
    for (const voice of voices) if (voice.scope === scope || voice.scope.startsWith(`${scope}:`)) stopVoice(voice);
    for (const key of lastEvents.keys()) if (key.startsWith(`${scope}|`) || key.startsWith(`${scope}:`)) lastEvents.delete(key);
  }
  async function loadBank() {
    const response = await fetch("assets/shapeforms-ui.bank?v=20261104-shapeforms");
    if (!response.ok) throw new Error("声音资源未载入");
    const data = await response.arrayBuffer();
    const bytes = new Uint8Array(data);
    if (bytes.length < 12 || new TextDecoder().decode(bytes.subarray(0, 8)) !== "UIASFX02") throw new Error("声音资源格式不匹配");
    const length = new DataView(data).getUint32(8, true), start = 12 + length;
    if (start > data.byteLength) throw new Error("声音资源不完整");
    const manifest = JSON.parse(new TextDecoder().decode(bytes.subarray(12, start)));
    if (manifest.version !== 2 || manifest.library !== "Shapeforms Audio Free Sound Effects" || manifest.encoding !== "xorshift32-v1") throw new Error("声音资源版本不匹配");
    const decoded = await Promise.all(clipNames.map(async (name) => {
      const clip = manifest.clips[name];
      if (!clip || !Number.isInteger(clip.offset) || !Number.isInteger(clip.length) || clip.offset < 0 || clip.length < 44 || start + clip.offset + clip.length > data.byteLength) throw new Error("声音片段不完整");
      if (!Number.isFinite(clip.peakSeconds) || clip.peakSeconds < 0 || clip.peakSeconds > clip.durationSeconds) throw new Error("声音强调点无效");
      if (!Number.isFinite(clip.durationSeconds) || clip.durationSeconds <= 0 || !Number.isInteger(clip.maskSeed) || clip.maskSeed <= 0 || clip.maskSeed > 0xffffffff) throw new Error("声音片段元数据无效");
      const packed = bytes.subarray(start + clip.offset, start + clip.offset + clip.length);
      const wav = new Uint8Array(clip.length);
      let seed = clip.maskSeed >>> 0;
      // 每片独立还原，避免把散装WAV直接放入公开资源；该包装不承担安全加密用途。
      for (let index = 0; index < packed.length; index++) {
        seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; seed >>>= 0;
        wav[index] = packed[index] ^ (seed & 255);
      }
      return [name, await context.decodeAudioData(wav.buffer), clip.peakSeconds];
    }));
    decoded.forEach(([name, buffer, peak]) => { buffers.set(name, buffer); clipPeaks.set(name, peak); });
    ready = true;
  }
  function play(name, detail = {}) {
    const cue = cues[name];
    // 未准备好的旧操作直接丢弃，资源载入后不补播过去的点击或滚动。
    if (!cue || !ready || document.hidden || pageDormant || context?.state !== "running") return false;
    const at = now();
    const scope = detail.scope || (cue.scroll ? "scroll" : name);
    const eventKey = `${scope}|${name}`;
    if (at - (lastEvents.get(eventKey) ?? -Infinity) < (detail.cooldownMs ?? 70)) return false;
    if (matchScope(scope)) {
      if (name === "settle") {
        // 同一结算批次里的消息、点击和结果只保留主落点，不叠成三层提示。
        for (const voice of voices) if (matchScope(voice.scope)) stopVoice(voice);
      } else if ([...voices].some((voice) => matchScope(voice.scope) && voice.name === "settle")) return false;
    }
    if (cue.scroll) {
      const direction = detail.direction || 0;
      if (direction && lastDirection && direction !== lastDirection) stopAll(true);
      lastDirection = direction;
      if (at - lastScrollAt < clamp(detail.intervalMs || 380, 280, 480)) return false;
    }
    if (cue.priority > 1) stopAll(true);
    const count = variants.get(name) || 0;
    const selectedVariant = typeof detail.variant === "string" ? { incoming: 0, transaction: 1, enter: 0 }[detail.variant] : detail.variant;
    const index = Number.isFinite(selectedVariant) ? Math.abs(Math.trunc(selectedVariant)) : count;
    const clip = cue.clips[index % cue.clips.length], buffer = buffers.get(clip);
    if (!buffer) return false;
    // 一帧跨过多项只保留当前声；高优先级操作可以替代仍在收束的滚动声。
    if (cue.scroll) stopAll(true);
    if (voices.size >= 4) {
      const oldest = [...voices].sort((a, b) => a.priority - b.priority || a.start - b.start)[0];
      if (oldest.priority > cue.priority) return false;
      stopVoice(oldest);
    }
    const source = context.createBufferSource(), gain = context.createGain();
    const tempo = cue.tempo && detail.durationMs > 0 ? clamp(buffer.duration * 1000 / detail.durationMs, .88, 1.18) : 1;
    const rate = clamp(tempo * (detail.rate || 1) * [1, .98, 1.025][index % 3], .86, 1.2);
    source.buffer = buffer; source.playbackRate.value = rate;
    // 用实测能量强调点对齐动作落点，而不是把文件起点机械对齐按钮点击。
    const accent = clamp(Number(detail.accentMs) || 0, 0, 600) / 1000;
    const start = context.currentTime + Math.max(matchScope(scope) && cue.priority < 5 ? .012 : 0, accent - clipPeaks.get(clip) / rate);
    // 短动作可以收尾，但不能在声音自身的强调点之前把片段截断。
    const duration = Math.min(buffer.duration / rate, detail.durationMs > 0 ?
      Math.max(.06, detail.durationMs / 1000 + .07, clipPeaks.get(clip) / rate + .035) : Infinity);
    const end = start + duration, level = cue.gain * clamp(detail.gain || 1, .45, 1.25);
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(level, Math.min(end, start + .003));
    gain.gain.setValueAtTime(level, Math.max(start + .003, end - .016));
    gain.gain.linearRampToValueAtTime(0, end);
    source.connect(gain); gain.connect(master);
    const voice = { source, gain, name, scope, priority: cue.priority, start, scroll: Boolean(cue.scroll), stopping: false };
    voices.add(voice);
    source.onended = () => { voices.delete(voice); source.disconnect(); gain.disconnect(); };
    source.start(start); source.stop(end + .002);
    lastEvents.set(eventKey, at); variants.set(name, count + 1);
    if (lastEvents.size > 64) lastEvents.delete(lastEvents.keys().next().value);
    lastName = name; played++;
    if (cue.scroll) { lastScrollAt = at; scrollPlayed++; }
    root.dataset.audioLastCue = name;
    root.dataset.audioLastClip = clip; root.dataset.audioAccentMs = String(Math.round(accent * 1000));
    root.dataset.audioPlayed = String(played); root.dataset.audioScrollPlayed = String(scrollPlayed);
    return true;
  }
  function requestResume(fromGesture = false) {
    if (!context || context.state === "running" || document.hidden || pageDormant) return;
    // 自动播放可能让resume一直等待；真实操作必须能重新调用，不能被旧Promise锁住。
    if (resumePending && !fromGesture) return;
    try {
      const pending = Promise.resolve(context.resume());
      resumePending = pending;
      void pending.then(() => {
        publishState();
        if (document.hidden || pageDormant) void reconcileContext();
      }, () => { publishState(); }).finally(() => { if (resumePending === pending) resumePending = null; });
    } catch { publishState(); }
  }
  function prepareAudio() {
    if (unsupported) return;
    try {
      if (!context) {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (!Audio) { unsupported = true; publishState(); return; }
        context = new Audio(); master = context.createGain(); master.gain.value = 1.2; master.connect(context.destination);
        context.addEventListener("statechange", publishState);
      }
    } catch { unsupported = true; publishState(); return; }
    if (!ready && !loading && (!loadFailed || now() - lastLoadAt >= 800)) {
      loadFailed = false; lastLoadAt = now();
      // 解码与自动播放许可分开完成，网络就绪后普通操作即可直接使用音效。
      loading = loadBank().catch(() => { loadFailed = true; }).finally(() => { loading = null; publishState(); });
    }
    requestResume(); publishState();
  }
  function reconcileContext() {
    if (!context) return Promise.resolve();
    if (contextTransition) return contextTransition;
    if (!document.hidden && !pageDormant) { requestResume(); publishState(); return Promise.resolve(); }
    if (context.state !== "running") { publishState(); return Promise.resolve(); }
    // 只等待后台暂停；回前台时按最新可见性恢复，不等待可能被浏览器拦住的resume。
    contextTransition = context.suspend().catch(() => {}).finally(() => {
      contextTransition = null;
      if (!document.hidden && !pageDormant) requestResume();
      publishState();
    });
    return contextTransition;
  }
  function unlockOnInteraction(event) {
    if (document.hidden || pageDormant) return;
    if (ready && context?.state === "running") return;
    prepareAudio();
    // 捕获阶段同步解锁，原有按钮/滑动随后照常处理，不增加确认步骤。
    const retry = event.type !== "wheel" || !wheelResumeAttempted;
    if (event.type === "wheel") wheelResumeAttempted = true;
    requestResume(retry);
  }
  for (const type of ["pointerdown", "pointerup", "touchend", "click", "keydown", "wheel"]) {
    document.addEventListener(type, unlockOnInteraction, { capture: true, passive: true });
  }
  document.addEventListener("ui-sound", ({ detail }) => {
    // 部分内嵌页面会转发操作而不转发原指针事件，语义动作也保留同一次解锁机会。
    if (!ready || context?.state !== "running") { prepareAudio(); requestResume(true); }
    play(detail?.name, detail);
  });
  document.addEventListener("ui-sound-cancel", ({ detail }) => cancel(detail?.scope));
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopAll();
    // 返回时只恢复音频上下文，不重播离开期间的事件。
    else publishState();
    void reconcileContext();
  });
  window.addEventListener("pagehide", () => { pageDormant = true; stopAll(); void reconcileContext(); });
  window.addEventListener("pageshow", () => { pageDormant = false; void reconcileContext(); });
  let navigationAt = -Infinity, inlineScopeIndex = 0;
  const inlineStates = new WeakMap(), inlineScopes = new WeakMap();
  document.addEventListener("click", (event) => {
    if (event.target.closest?.("[data-view-target]")) navigationAt = now();
  }, { capture: true });
  document.addEventListener("toggle", (event) => {
    const detail = event.target;
    if (!detail.matches?.("details.chapter-more, details.system-details, details.mobile-chapter-menu, details[data-sound-details]")) return;
    const open = Boolean(detail.open), previous = inlineStates.get(detail) ?? false;
    inlineStates.set(detail, open);
    if (open === previous || !open && now() - navigationAt < 120) return;
    let scope = inlineScopes.get(detail);
    if (!scope) { scope = `inline:${++inlineScopeIndex}`; inlineScopes.set(detail, scope); }
    cancel(scope);
    play(open ? "open" : "close", { scope });
  }, { capture: true });
  document.addEventListener("click", (event) => {
    const target = event.target.closest?.("[data-view-target],#motionToggle,[data-object-reveal]");
    if (!target || target.disabled) return;
    if (target.id === "motionToggle") {
      cancel("study"); cancel("scroll");
      play(document.documentElement.classList.contains("visual-paused") ? "pause" : "tick");
    } else if (target.matches("[data-object-reveal]")) {
      cancel("object-study");
      play(target.getAttribute("aria-pressed") === "true" ? "open" : "close", { scope: "object-study" });
    } else play("navigation");
  });
  document.addEventListener("change", (event) => {
    if (event.target.matches('input[type="range"],input[type="radio"]')) play("tick");
  });
  window.uiSiteAudio = Object.freeze({
    play, cancel,
    get status() { return { enabled: true, ready, state: state(), contextState: context?.state || "uninitialized", activeVoices: voices.size, played, scrollPlayed, lastCue: lastName, clips: buffers.size }; }
  });
  prepareAudio();
})();

;
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (typeof define === 'function' && define.amd) define([], function () { return api; });
  root.uiMatchContent = api;
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function freeze(value) {
    if (value && typeof value === 'object' && !Object.isFrozen(value)) {
      Object.values(value).forEach(freeze); Object.freeze(value);
    }
    return value;
  }
  function item(id, name, iconPath, sampleIds, descriptions, truths) {
    return { id, name, iconId: id, iconPath, sampleIds,
      descriptions: { 1: descriptions[0], 2: descriptions[1], 3: descriptions[2] },
      truths: { 1: truths[0], 2: truths[1], 3: truths[2] } };
  }
  function lines(texts, sampleIds, delayMs) {
    return texts.map(text => ({ text, honest: 5, bluff: 5, delayMs: delayMs.slice(), sampleIds: sampleIds.slice() }));
  }
  function offer(text, signal, delayMs, sampleIds) {
    return { text, signal, honest: signal ? 3 : 7, bluff: signal ? 7 : 3, delayMs, sampleIds };
  }

  // sampleIds 指向已采集的表达与品类依据；三档均为游戏创作，不是原物品的检验结论。
  const items = [
    item('camera', '胶片相机', 'M5 10h5l2-4h12l2 4h5v19H5Z M18 13a6 6 0 1 0 0 12 6 6 0 0 0 0-12 M8 13h3 M25 13h3',
      ['P033', 'P034', 'P035'],
      ['按有小毛病估，别按全新收', '机身有磨痕，拍照正常', '边角没掉漆，快门测光正常'],
      ['快门常卡，测光读数不稳', '边角掉漆，快门测光正常', '功能测试正常，镜头清透']),
    item('phone', '旧手机', 'M11 3h14v30H11Z M15 6h6 M16 29h4 M14 10h8v15h-8Z',
      ['P001', 'P013', 'P014'],
      ['按有小毛病估，别按全新收', '边框有碰痕，屏幕能用', '边框没掉漆，触控充电正常'],
      ['屏幕摔伤，触控经常乱跳', '边框掉漆，触控充电正常', '屏幕无明显划痕，功能正常']),
    item('keyboard', '机械键盘', 'M3 10h30v17H3Z M7 14h2m3 0h2m3 0h2m3 0h2m3 0h2 M7 18h2m3 0h2m3 0h2m3 0h2m3 0h2 M9 23h18',
      ['P010', 'P006'],
      ['按有小毛病估，别按全新收', '键帽有磨痕，按键都能用', '键帽没有磨亮，各键正常'],
      ['进过液体，有几个键不灵', '键帽磨亮，按键触发正常', '键帽干净，各键测试正常']),
    item('monitor', '显示器', 'M4 5h28v21H4Z M7 8h22v15H7Z M18 26v6 M11 32h14',
      ['P009', 'P040'],
      ['按有小毛病估，别按全新收', '边框有磨痕，画面正常', '边框没有划痕，显示正常'],
      ['显示不稳定，偶尔闪屏', '边框有划痕，显示接口正常', '显示稳定，接口配线齐全']),
    item('headphones', '头戴耳机', 'M6 22v-5a12 12 0 0 1 24 0v5 M6 19h5v11H6Z M25 19h5v11h-5Z M10 14a8 8 0 0 1 16 0',
      ['P012', 'P006'],
      ['按有小毛病估，别按全新收', '耳垫有磨痕，两边都有声', '耳垫没有磨损，两边有声'],
      ['接头松动，一边断续出声', '耳垫有磨损，声音正常', '耳垫整洁，左右声音正常']),
    item('lamp', '旧台灯', 'M13 5h10l5 10H8Z M18 15v5l-6 9 M12 29h14 M9 32h20 M24 17l3 3',
      ['P019', 'P006'],
      ['按有小毛病估，别按全新收', '灯罩有旧痕，照明正常', '灯罩没有旧痕，照明正常'],
      ['开关接触不稳，偶尔闪烁', '灯罩有旧痕，照明开关正常', '灯罩完好，持续照明稳定']),
    item('reader', '电子阅读器', 'M8 3h20v30H8Z M11 7h14v20H11Z M13 11h10m-10 4h10m-10 4h7 M16 30h4',
      ['P016', 'P025'],
      ['按有小毛病估，别按全新收', '外壳有划痕，登录翻页正常', '外壳没有划痕，登录翻页正常'],
      ['无法登录原账户，阅读范围受限', '外壳有划痕，登录翻页正常', '屏幕清晰，登录翻页均正常']),
    item('watch', '旧手表', 'M13 2h10l2 8v16l-2 8H13l-2-8V10Z M11 10h14v16H11Z M18 13v6l4 2 M25 15h3v5h-3',
      ['P015', 'P006'],
      ['按有小毛病估，别按全新收', '表面有划痕，续航正常', '表面没有划痕，续航正常'],
      ['电池衰减明显，需要频繁充电', '表面两处划痕，功能正常', '表面无明显划痕，续航正常']),
    item('router', '路由器', 'M5 21h26v10H5Z M9 21V9 M27 21V9 M8 26h2m4 0h2m4 0h2 M13 13a7 7 0 0 1 10 0 M16 16a3 3 0 0 1 4 0',
      ['P020', 'P028', 'P006'],
      ['按有小毛病估，别按全新收', '外壳有旧痕，连网正常', '外壳没有划痕，连接稳定'],
      ['连接不稳定，经常需要重启', '外壳有划痕，连接稳定', '接口正常，电源和配件齐全']),
    item('laptop', '笔记本电脑', 'M7 4h22v21H7Z M10 7h16v15H10Z M7 25l-5 6h32l-5-6 M14 28h8',
      ['P018', 'P039'],
      ['按有小毛病估，别按全新收', '屏幕外层有旧痕，相机声音正常', '屏幕外层没有裂纹，功能正常'],
      ['相机和声音无法正常工作', '屏幕外层一角裂纹，显示正常', '屏幕完好，相机声音均正常']),
    item('tablet', '小平板', 'M6 4h24v28H6Z M9 7h18v20H9Z M17 29h2 M12 12h12m-12 4h12m-12 4h8',
      ['P011', 'P020', 'P014'],
      ['按有小毛病估，别按全新收', '边角有小磕碰，使用正常', '屏幕触控正常，边角完好'],
      ['一角摔伤，触控会误触', '边角一处磕碰，触控正常', '边角完好，显示触控正常']),
    item('guitar', '旧吉他', 'M21 3l4 2-5 12c7 5 8 10 3 14-4 4-10 2-13-1-4-5-2-10 4-12l7-15Z M18 19a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M14 30L24 5 M20 7l6 2',
      ['P021', 'P022', 'P023', 'P024'],
      ['按有小毛病估，别按全新收', '琴身有使用痕迹，发声正常', '琴身没有磨痕，弹奏正常'],
      ['琴颈有偏移，多处打品', '琴身有磨痕，弹奏无明显杂音', '琴颈平整，琴身和发声正常'])
  ];

  // tell、signal 与权重供规则抽取／局末复盘；角色卡和消息只显示明确挑选的文字字段。
  const opponents = {
    lin: {
      name: '林谙', description: '快搬家了，想把旧东西慢慢清掉。',
      tell: { description: '东西成色差时，话反而更客气。', condition: 'poor', reliability: 0.7 },
      lines: {
        greeting: lines(['你好，看看有没有你用得上的。', '最近搬家，有些东西想转出去。', '你好，东西还在，可以聊。'], ['P017', 'P038'], [1500, 2300]),
        offer: [
          offer('不好意思，再看看细节。', true, [1700, 2400], ['P002', 'P006']),
          offer('放心，不急，你再看看。', true, [1800, 2600], ['P034', 'P036']),
          offer('东西的情况，我都写在这里了。', false, [1500, 2300], ['P005', 'P006']),
          offer('这是我这次想出的那件。', false, [1600, 2400], ['P017', 'P020'])
        ],
        unusedUrge: lines(['方便的话，今天能定下来吗？', '我这边快要打包了。', '你考虑好了，跟我说一声。'], ['P017', 'P037', 'P038'], [1700, 2400]),
        challenge: lines(['可以，我给你再拍近一点。', '你想看哪一处？我补给你。', '稍等，我把细节拍清楚。'], ['P002', 'P025', 'P035'], [1800, 2600]),
        caught: lines(['这处确实没说清，是我的问题。', '你看得对，这单先别成交了。', '是我描述得太好了，抱歉。'], ['P006', 'P031', 'P034'], [1800, 2600]),
        raise: lines(['能不能多给我一点保障？', '有问题的话，你能担保吗？', '我还是想先把这事讲明白。'], ['P008', 'P029', 'P035'], [1700, 2400]),
        stand: lines(['可以，咱们就按担保的来。', '没问题，我答应。', '你放心，这个条件我接受。'], ['P027', 'P032', 'P035'], [1600, 2400]),
        withdraw: lines(['不好意思，我还是先不卖了。', '这个条件我有些犹豫。', '这次先算了，耽误你了。'], ['P004', 'P030', 'P038'], [1700, 2500]),
        accept: lines(['好，那就这么定。', '谢谢，你能用上就好。', '行，咱们说好了。'], ['P020', 'P027'], [1500, 2200]),
        fold: lines(['谢谢你，我再考虑一下。', '不好意思，这次先不买了。', '暂时用不上，就不耽误你了。'], ['P024', 'P030'], [1600, 2300]),
        haggle: lines(['这个价，能不能再让一点？', '如果再便宜一档，我就考虑。', '你看价格还有商量吗？'], ['P002', 'P026', 'P027'], [1700, 2400]),
        concede: lines(['好，我再让一点。', '你确实需要的话，这个价可以。', '行，按你刚才提的来。'], ['P017', 'P027', 'P038'], [1700, 2400]),
        hold: lines(['抱歉，这次就不再让了。', '这个价我已经考虑过了。', '暂时还是按原来的价吧。'], ['P026', 'P029', 'P038'], [1700, 2400])
      }
    },
    cheng: {
      name: '程野', description: '旧物转得勤，谈价喜欢直来直去。',
      tell: { description: '说得比实际好时，回复更快，也更催。', condition: 'bluff', reliability: 0.7 },
      lines: {
        greeting: lines(['想要哪件？直接聊。', '东西还在，看好了说。', '你好，今天我正好有空。'], ['P020', 'P021', 'P037'], [700, 1300]),
        offer: [
          offer('今天就出，看好就定吧。', true, [500, 900], ['P017', 'P038']),
          offer('快点定，我这边还得打包。', true, [600, 1000], ['P017', 'P037']),
          offer('细节都列了，你先看看。', false, [1600, 2300], ['P005', 'P006']),
          offer('你有什么想问的，直接说。', false, [1500, 2200], ['P007', 'P029'])
        ],
        unusedUrge: lines(['你要就定，别一直搁着。', '今天能不能给个准话？', '我要收拾了，你想好了没？'], ['P017', 'P037', 'P038'], [500, 1100]),
        challenge: lines(['行，拍给你看。', '看哪儿？一次说清。', '近照我补一张，稍等。'], ['P002', 'P025', 'P029'], [900, 1600]),
        caught: lines(['行，这处是我没讲清。', '确实有问题，这单算了。', '描述过了，按说好的赔。'], ['P004', 'P006', 'P031'], [700, 1500]),
        raise: lines(['有问题双倍赔，你答应吗？', '给个担保，我再考虑。', '你敢担保，我就接着谈。'], ['P008', 'P029', 'P035'], [600, 1200]),
        stand: lines(['可以，就这么办。', '担保我接了，你决定。', '行，按新的条件来。'], ['P027', 'P035'], [700, 1300]),
        withdraw: lines(['这个条件我不接，算了。', '不卖了，这单到这儿。', '担保我不答应，先停。'], ['P004', 'P030', 'P038'], [700, 1300]),
        accept: lines(['成，就这个价。', '好，定了。', '没问题，成交。'], ['P020', 'P027'], [600, 1200]),
        fold: lines(['不收了，下次再说。', '这件不合适，我不要了。', '先算了，不谈这单了。'], ['P024', 'P030'], [700, 1300]),
        haggle: lines(['便宜一档，我再看看。', '这个价高了，能让吗？', '价格松一点，咱们接着谈。'], ['P002', 'P026', 'P030'], [600, 1200]),
        concede: lines(['行，给你让一档。', '这次按你的价。', '可以，别再往下了。'], ['P017', 'P027', 'P038'], [600, 1200]),
        hold: lines(['不让，就这个价。', '价已经说好了，不改。', '这个数不行，你再想想。'], ['P026', 'P029', 'P038'], [700, 1300])
      }
    },
    xu: {
      name: '许默', description: '收藏过一阵子，只留真正想留的。',
      tell: { description: '说得比实际好时，停顿更久、话更短。', condition: 'bluff', reliability: 0.7 },
      lines: {
        greeting: lines(['你好，东西还在。', '可以，慢慢看。', '你好，有想问的就说。'], ['P021', 'P024', 'P033'], [1400, 2200]),
        offer: [
          offer('就这样。', true, [2700, 3500], ['P005', 'P024']),
          offer('你定。', true, [2800, 3600], ['P026', 'P038']),
          offer('情况都写清了，你可以先看看。', false, [1300, 2000], ['P005', 'P006']),
          offer('你在意的地方，可以再问问。', false, [1400, 2100], ['P029', 'P033'])
        ],
        unusedUrge: lines(['考虑好了吗？', '还要留着吗？', '你定了，告诉我。'], ['P017', 'P037', 'P038'], [1700, 2500]),
        challenge: lines(['可以，看这里。', '我补张近照。', '等一下，我再拍。'], ['P002', 'P025', 'P035'], [1800, 2700]),
        caught: lines(['是我没说清。', '嗯，这次不成交了。', '这处确实有问题。'], ['P004', 'P006', 'P031'], [2200, 3200]),
        raise: lines(['能担保吗？', '我想多一层保障。', '担保后，再定。'], ['P008', 'P029', 'P035'], [1600, 2400]),
        stand: lines(['可以，我答应。', '按担保的来。', '嗯，你决定。'], ['P027', 'P035'], [1700, 2500]),
        withdraw: lines(['先不卖了。', '这次算了。', '这个条件，我不接。'], ['P004', 'P030', 'P038'], [2200, 3100]),
        accept: lines(['好，就这样。', '可以，定了。', '嗯，成交。'], ['P020', 'P027'], [1300, 2000]),
        fold: lines(['先不买了。', '这件不合适。', '嗯，再想想。'], ['P024', 'P030'], [1800, 2600]),
        haggle: lines(['能再低一档吗？', '这个价，可以商量吗？', '让一点，再谈。'], ['P002', 'P026', 'P030'], [1700, 2500]),
        concede: lines(['好，让一档。', '这个价可以。', '按你提的来。'], ['P017', 'P027', 'P038'], [1700, 2500]),
        hold: lines(['价格不改。', '暂时不让。', '还是原价。'], ['P026', 'P029', 'P038'], [1700, 2500])
      }
    }
  };

  // 主动话语与对动作的回应分角色，避免买家替卖家补图。
  const reactions = {
    seller: {
      fold: ["好，那下次。", "行，这件我先留着。", "没事，想好再聊。"],
      timeout: ["还没想好？这单先算了。", "先不等了，下次聊。", "没回复，我先收起来。"],
      raise: ["担保的事，我想一下。", "先把条件说清。", "我看看能不能接。"],
      haggle: ["你想便宜一点是吧？", "价格我再想想。", "我算一下。"],
      supplement: ["在意哪处可以问。", "细节可以再看。", "情况都写在上面了。"]
    },
    buyer: {
      challenge: ["补张近照行吗？", "我想看看细节。", "这处能拍清楚点吗？"],
      caught: ["这和你说的不一样。", "这处之前没说吧？", "实拍和描述对不上。"],
      stand: ["好，那我再看看。", "担保说好了。", "行，我接着考虑。"],
      withdraw: ["好，那就不买了。", "行，这单算了。", "不卖就先到这儿吧。"],
      concede: ["好，按这个价再看看。", "让价收到了，我想一下。", "这个价我再考虑。"],
      hold: ["那我再想想。", "原价是吧，知道了。", "行，我再看看。"],
      offer: ["东西我看到了。", "我先看看描述。", "让我看下细节。"],
      supplement: ["还有别的细节吗？", "这处怎么回事？", "我再问个细节。"],
      timeout: ["没想好，这次先不买。", "这单先算了。", "我再想想，下次聊。"]
    }
  };
  for (const person of Object.values(opponents)) {
    const flat = person.lines;
    delete flat.unusedUrge;
    const roleLines = role => {
      const result = {};
      for (const situation of Object.keys(flat)) {
        result[situation] = reactions[role][situation]
          ? lines(reactions[role][situation], ["P025", "P030"], [1000, 1800])
          : flat[situation];
      }
      for (const [situation, texts] of Object.entries(reactions[role])) {
        if (!result[situation]) result[situation] = lines(texts, ["P025", "P030"], [1000, 1800]);
      }
      return result;
    };
    person.lines = {
      seller: roleLines("seller"),
      buyer: roleLines("buyer")
    };
  }

  return freeze({
    schemaVersion: 1,
    provenance: { research: 'research/二手聊天语料.md',
      scope: '公开文字观察的游戏改写，非原聊天引文；真实成色与角色概率均为游戏设定。' },
    iconStyle: { viewBox: '0 0 36 36', strokeWidth: 1.2, fill: 'none', linecap: 'round', linejoin: 'round' },
    grades: { 1: { bottom: '次', claim: '有小毛病' }, 2: { bottom: '中', claim: '有使用痕迹' }, 3: { bottom: '好', claim: '完好' } },
    actionLabels: { offer: '挂出旧物', accept: '成交', challenge: '要实拍', raise: '要担保',
      stand: '答应担保', withdraw: '改口不卖', fold: '不买了', haggle: '砍价', concede: '让价', hold: '不让' },
    traits: {
      question: { name: '追问', description: '要实拍的额外费用减半。' },
      calm: { name: '镇定', description: '每单最多可以要两次担保。' },
      reserve: { name: '留后手', description: '不买了，只付四分之一个单位筹码。' }
    },
    items, opponents
  });
}));

;
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof define === "function" && define.amd)
    define([], function () {
      return api;
    });
  // 工程的 .js 属于 ESM；import/require 均可副作用加载，再从此入口取 API。
  root.uiMatchRules = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const DEFAULT_CONFIG = Object.freeze({
    initialWallet: 100,
    deals: 5,
    baseUnit: 4,
    responseMs: 8000,
    challengeFee: 1,
    exitFee: 0.5,
    withdrawalFee: 1,
    honestYield: 1.5,
    bluffPenalty: 1,
    aiChallengeScale: 0.4,
    aiCaughtWeight: 0.8,
    signalReliability: 0.95,
  });
  const TRAITS = Object.freeze(["question", "calm", "reserve"]);
  const STYLES = {
    lin: { bluff: 0.32, challenge: 0.26, raise: 0.1, exit: 0.05, retreat: 0.3 },
    cheng: { bluff: 0.52, challenge: 0.24, raise: 0.35, exit: 0.04, retreat: 0.18 },
    xu: { bluff: 0.32, challenge: 0.23, raise: 0.19, exit: 0.1, retreat: 0.48 },
  };
  const clone = (value) => JSON.parse(JSON.stringify(value));
  const other = (actor) => (actor === "player" ? "opponent" : "player");
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  function requireThat(condition, message) {
    if (!condition) throw new Error(message);
  }
  function createSeededRandom(seed = 1) {
    requireThat(Number.isSafeInteger(seed), "种子必须是安全整数");
    let state = seed >>> 0;
    return function () {
      state = (state + 0x6d2b79f5) >>> 0;
      let t = Math.imul(state ^ (state >>> 15), 1 | state);
      t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function checkedRandom(source) {
    return function () {
      const value = source();
      requireThat(Number.isFinite(value) && value >= 0 && value < 1, "随机数必须在 [0, 1)");
      return value;
    };
  }
  function configFrom(input = {}) {
    for (const key of Object.keys(input))
      requireThat(Object.hasOwn(DEFAULT_CONFIG, key), `未知配置：${key}`);
    const config = { ...DEFAULT_CONFIG, ...input };
    requireThat(config.signalReliability < 1, "信号概率必须小于 1，不能成为确定性揭晓");
    for (const value of Object.values(config))
      requireThat(Number.isFinite(value) && value > 0, "配置必须是正有限数");
    requireThat(Number.isSafeInteger(config.deals) && config.deals <= 100, "交易数必须是 1–100 的整数");
    requireThat(Number.isSafeInteger(config.responseMs), "响应时间必须为整数毫秒");
    // 留后手可能产生 2.5 币；保持半币精度，不靠显示时四舍五入掩盖误差。
    for (const key of ["initialWallet", "baseUnit"])
      requireThat(Number.isSafeInteger(config[key]) && config[key] % 2 === 0, `${key} 必须为正偶数`);
    for (const key of ["challengeFee", "exitFee", "withdrawalFee", "honestYield", "bluffPenalty"]) {
      requireThat(Number.isSafeInteger(config[key] * 2), `${key} 必须为半整数`);
    }
    return config;
  }
  function calculateSettlement(input, overrides = {}) {
    const config = configFrom(overrides);
    const { bottom, claim, multiplier = 1, outcome, responderTrait = null, priceLevel = claim } = input;
    requireThat([1, 2, 3].includes(bottom) && [1, 2, 3].includes(claim), "底与说法必须为 1/2/3");
    requireThat([1, 2, 3].includes(priceLevel) && priceLevel <= claim, "成交价格档位不能高于说法");
    requireThat([1, 2, 4].includes(multiplier), "倍率必须为 1/2/4");
    requireThat(responderTrait === null || TRAITS.includes(responderTrait), "未知应手特质");
    const unit = config.baseUnit * multiplier;
    const bluff = claim > bottom;
    let lead = 0;
    let response = 0;
    if (outcome === "accept" || (outcome === "challenge" && !bluff)) {
      lead = priceLevel * unit;
      response = (config.honestYield * bottom - priceLevel) * unit;
      if (outcome === "challenge") {
        const fee = config.challengeFee * unit * (responderTrait === "question" ? 0.5 : 1);
        lead += fee;
        response -= fee;
      }
    } else if (outcome === "challenge") {
      response = (claim - bottom + config.bluffPenalty) * unit;
      lead = -response;
    } else if (outcome === "fold") {
      lead = unit * (responderTrait === "reserve" ? 0.25 : config.exitFee);
      response = -lead;
    } else if (outcome === "withdraw") {
      requireThat(
        [1, 2].includes(input.originalMultiplier) && multiplier === input.originalMultiplier * 2,
        "撤回必须对应最近一次加码",
      );
      response = config.withdrawalFee * config.baseUnit * input.originalMultiplier;
      lead = -response;
    } else throw new Error("未知结算方式");
    return { lead, response, revealed: outcome === "challenge" };
  }

  function weightedChoice(items, weight, random) {
    let ticket = random() * items.reduce((sum, item) => sum + weight(item), 0);
    for (const item of items) {
      ticket -= weight(item);
      if (ticket < 0) return item;
    }
    return items[items.length - 1];
  }
  function dialogue(catalog, id, bottom, claim, random, situation = "offer", reliability = 0.7, role = "buyer") {
    const character = catalog.opponents[id];
    const condition =
      bottom !== null && (character.tell.condition === "poor" ? bottom === 1 : claim > bottom);
    const pool = character.lines[role]?.[situation] || character.lines[situation];
    const line = weightedChoice(
      pool,
      (entry) => {
        if (situation === "offer") {
          return entry.signal === condition ? reliability : 1 - reliability;
        }
        return condition ? entry.bluff : entry.honest;
      },
      random,
    );
    return {
      text: line.text,
      delayMs: Math.round(line.delayMs[0] + random() * (line.delayMs[1] - line.delayMs[0])),
      signal: line.signal,
      condition,
    };
  }
  // 只从公开观察取信息；调用方不传手牌、底、诈唬标签或整份内部状态。
  function chooseAiResponse(observation, id, source, config = DEFAULT_CONFIG) {
    requireThat(Object.hasOwn(STYLES, id), "未知对手");
    const random = checkedRandom(source);
    const style = STYLES[id];
    const claim = observation.claim;
    requireThat([1, 2, 3].includes(claim), "应手需要公开说法");
    const caught = clamp(observation.playerBluffsCaught || 0, 0, 5);
    const challenge = clamp(
      (style.challenge + (claim - 2) * 0.07) * config.aiChallengeScale + caught * config.aiCaughtWeight,
      0.01,
      0.9,
    );
    const raise = observation.canRaise ? style.raise : 0;
    const exit = style.exit + (observation.wallet < observation.unit * 2 ? 0.13 : 0);
    if (observation.canHaggle && random() < { lin: 0.22, cheng: 0.48, xu: 0.36 }[id]) return "haggle";
    const value = random();
    if (value < challenge) return "challenge";
    if (value < challenge + raise) return "raise";
    if (value < challenge + raise + exit) return "fold";
    return "accept";
  }

  function createMatch(options = {}) {
    const id = options.opponent || "lin";
    const trait = options.trait || "question";
    const catalog = clone(options.content || globalThis.uiMatchContent || null);
    requireThat(
      catalog?.items?.length === 12 && catalog.opponents,
      "请先加载 match-content.js 或注入内容",
    );
    requireThat(Object.hasOwn(catalog.opponents, id) && TRAITS.includes(trait), "未知对手或特质");
    const config = configFrom(options.config);
    const rng = checkedRandom(options.random || createSeededRandom(options.seed ?? 1));
    const firstLeader = options.firstLeader ?? (rng() < 0.5 ? "player" : "opponent");
    requireThat(["player", "opponent"].includes(firstLeader), "未知先手");
    // 先发完各单手牌，使前一单是否加码不影响下一单发牌；分开台词和决策随机流。
    const hands = Array.from({ length: config.deals }, () => {
      const items = [...catalog.items];
      return Array.from({ length: 3 }, () => ({
        itemId: items.splice(Math.floor(rng() * items.length), 1)[0].id,
        bottom: 1 + Math.floor(rng() * 3),
      }));
    });
    const stream = (number, salt) =>
      options.random
        ? rng
        : createSeededRandom(((options.seed ?? 1) ^ Math.imul(number, 0x9e3779b1) ^ salt) >>> 0);
    const wallets = { player: config.initialWallet, opponent: config.initialWallet };
    const events = [];
    const history = [];
    let playerBluffsCaught = 0;
    let paused = false;
    let turn;
    let result = null;
    function emit(type, data) {
      events.push({ type, deal: turn?.number || 0, ...clone(data) });
    }
    function actor() {
      if (["offer", "stand", "haggle"].includes(turn.phase)) return turn.leader;
      if (turn.phase === "response") return other(turn.leader);
      return null;
    }
    function raiseLimit() {
      return other(turn.leader) === "player" && trait === "calm" ? 2 : 1;
    }
    function legal() {
      if (turn.phase === "offer") return ["offer"];
      if (turn.phase === "stand") return ["stand", "withdraw"];
      if (turn.phase === "haggle") return ["concede", "hold"];
      if (turn.phase === "response")
        return [
          "accept",
          "challenge",
          ...(turn.raises < raiseLimit() ? ["raise"] : []),
          "fold",
          ...(!turn.haggled && turn.raises === 0 && turn.claim > 1 ? ["haggle"] : []),
        ];
      return turn.phase === "deal-end" ? ["advance"] : [];
    }
    function startDeal(number) {
      turn = {
        number,
        leader: number % 2 === 1 ? firstLeader : other(firstLeader),
        phase: "offer",
        hand: hands[number - 1],
        random: stream(number, 0x39d62415),
        speechRandom: stream(number, 0xaf175023),
        bottom: null,
        claim: null,
        priceLevel: null,
        haggled: false,
        multiplier: 1,
        originalMultiplier: null,
        raises: 0,
        itemId: null,
        remainingMs: config.responseMs,
        cue: null,
        resolution: null,
        utterance: null,
      };
      emit("deal_start", { leader: turn.leader });
    }
    function say(situation) {
      const ownOffer = turn.leader === "opponent";
      const utterance = dialogue(
        catalog,
        id,
        ownOffer ? turn.bottom : null,
        turn.claim,
        turn.speechRandom,
        situation,
        config.signalReliability,
        ownOffer ? "seller" : "buyer",
      );
      turn.utterance = {
        text: utterance.text,
        delayMs: utterance.delayMs,
        situation,
        actor: "opponent",
      };
      emit("dialogue", turn.utterance);
      return utterance;
    }
    function finish() {
      turn.phase = "finished";
      result = {
        wallet: wallets.player,
        opponentWallet: wallets.opponent,
        outcome:
          wallets.player === wallets.opponent
            ? "draw"
            : wallets.player > wallets.opponent
              ? "win"
              : "loss",
        deals: history.length,
        bluffsCaught: playerBluffsCaught,
        jointGrowth: wallets.player + wallets.opponent - 2 * config.initialWallet,
      };
      emit("match_end", result);
    }
    function settle(outcome, timedOut = false) {
      const responder = other(turn.leader);
      const delta = calculateSettlement(
        {
          bottom: turn.bottom,
          claim: turn.claim,
          multiplier: turn.multiplier,
          originalMultiplier: turn.originalMultiplier,
          priceLevel: turn.priceLevel,
          outcome,
          responderTrait: responder === "player" ? trait : null,
        },
        config,
      );
      let leadDelta = delta.lead;
      let responseDelta = delta.response;
      // 赔付只用已有钱包，少付部分同时从收款方扣除，禁止凭空补足或出现负余额。
      if (leadDelta < -wallets[turn.leader]) {
        responseDelta -= -leadDelta - wallets[turn.leader];
        leadDelta = -wallets[turn.leader];
      }
      if (responseDelta < -wallets[responder]) {
        leadDelta -= -responseDelta - wallets[responder];
        responseDelta = -wallets[responder];
      }
      wallets[turn.leader] += leadDelta;
      wallets[responder] += responseDelta;
      if (outcome === "challenge" && turn.claim > turn.bottom && turn.leader === "player")
        playerBluffsCaught += 1;
      turn.resolution = {
        outcome,
        leadDelta,
        responseDelta,
        wallets: { ...wallets },
        ...(delta.revealed ? { revealedBottom: turn.bottom } : {}),
      };
      if (outcome === "challenge")
        say(turn.leader === "opponent" && turn.claim > turn.bottom ? "caught" : "challenge");
      else say(timedOut ? "timeout" : outcome);
      history.push({
        deal: turn.number,
        leader: turn.leader,
        bottom: turn.bottom,
        claim: turn.claim,
        priceLevel: turn.priceLevel,
        itemId: turn.itemId,
        truth: catalog.items.find((item) => item.id === turn.itemId).truths[turn.bottom],
        bluff: turn.claim > turn.bottom,
        multiplier: turn.multiplier,
        cue: turn.cue ? { ...turn.cue } : null,
        ...clone(turn.resolution),
      });
      turn.phase = "deal-end";
      emit("deal_end", turn.resolution);
      if (wallets.player === 0 || wallets.opponent === 0 || turn.number === config.deals) finish();
    }
    function apply(action) {
      requireThat(action && legal().includes(action.type), "当前阶段不能执行该操作");
      if (action.type === "advance") {
        startDeal(turn.number + 1);
        return;
      }
      if (action.type === "offer") {
        requireThat(
          Number.isInteger(action.cardIndex) && action.cardIndex >= 0 && action.cardIndex < 3,
          "必须选择手牌中的一张",
        );
        requireThat([1, 2, 3].includes(action.claim), "说法必须为 1/2/3");
        const card = turn.hand[action.cardIndex];
        turn.bottom = card.bottom;
        turn.itemId = card.itemId;
        turn.claim = action.claim;
        turn.priceLevel = action.claim;
        turn.cue = turn.leader === "opponent" ? say("offer") : null;
        turn.phase = "response";
        turn.remainingMs = config.responseMs;
        emit("offer", {
          leader: turn.leader,
          claim: turn.claim,
          itemId: turn.itemId,
          ...(turn.cue ? { text: turn.cue.text, delayMs: turn.cue.delayMs } : {}),
        });
      } else if (action.type === "raise") {
        if (actor() === "opponent") say("raise");
        turn.originalMultiplier = turn.multiplier;
        turn.multiplier *= 2;
        turn.raises += 1;
        turn.phase = "stand";
        emit("raise", { multiplier: turn.multiplier, actor: other(turn.leader) });
      } else if (action.type === "stand") {
        if (actor() === "opponent") say("stand");
        turn.phase = "response";
        turn.remainingMs = config.responseMs;
        emit("stand", { actor: turn.leader, multiplier: turn.multiplier });
      } else if (action.type === "haggle") {
        if (actor() === "opponent") say("haggle");
        turn.haggled = true;
        turn.phase = "haggle";
        emit("haggle", { actor: other(turn.leader), proposedPriceLevel: turn.claim - 1 });
      } else if (action.type === "concede" || action.type === "hold") {
        if (actor() === "opponent") say(action.type);
        if (action.type === "concede") turn.priceLevel = turn.claim - 1;
        turn.phase = "response";
        emit(action.type, { actor: turn.leader, priceLevel: turn.priceLevel });
      } else settle(action.type);
    }
    function view() {
      return clone({
        opponent: id,
        trait,
        config,
        wallets,
        deal: turn.number,
        leader: turn.leader,
        actor: actor(),
        phase: turn.phase,
        multiplier: turn.multiplier,
        unit: config.baseUnit * turn.multiplier,
        raises: turn.raises,
        remainingMs: turn.phase === "response" ? turn.remainingMs : null,
        paused,
        legalActions: legal(),
        claim: turn.claim,
        priceLevel: turn.priceLevel,
        haggled: turn.haggled,
        playerBluffsCaught,
        // 完整描述与真相仅供玩家自己的卖家手牌，买家看不到对手手牌。
        hand:
          turn.leader === "player" && turn.phase === "offer"
            ? turn.hand.map((card) => {
                const item = catalog.items.find((item) => item.id === card.itemId);
                return {
                  ...card,
                  name: item.name,
                  iconId: item.iconId,
                  truth: item.truths[card.bottom],
                  descriptions: item.descriptions,
                };
              })
            : [],
        ownBottom: turn.leader === "player" ? turn.bottom : null,
        item: turn.itemId
          ? (() => {
              const item = catalog.items.find((item) => item.id === turn.itemId);
              return {
                id: item.id,
                name: item.name,
                iconId: item.iconId,
                description: item.descriptions[turn.claim],
                ...(turn.resolution?.revealedBottom ? { truth: item.truths[turn.bottom] } : {}),
              };
            })()
          : null,
        dialogue: turn.cue ? { text: turn.cue.text, delayMs: turn.cue.delayMs } : null,
        utterance: turn.utterance,
        resolution: turn.resolution,
        result,
      });
    }
    startDeal(1);
    say("greeting");
    return Object.freeze({
      getView: view,
      act(action) {
        requireThat(!paused, "暂停中不能操作");
        requireThat(
          actor() === "player" || (action?.type === "advance" && turn.phase === "deal-end"),
          "当前不是玩家行动",
        );
        apply(action);
        return view();
      },
      stepAI() {
        requireThat(!paused && actor() === "opponent", "当前不是对手行动");
        if (turn.phase === "offer") {
          const bluff = turn.random() < STYLES[id].bluff;
          const eligible = turn.hand
            .map((card, index) => ({ bottom: card.bottom, index }))
            .filter((card) => !bluff || card.bottom < 3);
          const card =
            bluff && eligible.length
              ? weightedChoice(eligible, (entry) => (entry.bottom === 1 ? 9 : 1), turn.random)
              : turn.hand
                  .map((card, index) => ({ bottom: card.bottom, index }))
                  .sort((a, b) => b.bottom - a.bottom)[0];
          apply({
            type: "offer",
            cardIndex: card.index,
            claim: bluff && card.bottom < 3 ? 3 : card.bottom,
          });
        } else if (turn.phase === "response") {
          apply({
            type: chooseAiResponse(
              {
                claim: turn.claim,
                unit: config.baseUnit * turn.multiplier,
                playerBluffsCaught,
                wallet: wallets.opponent,
                canRaise: legal().includes("raise"),
                canHaggle: legal().includes("haggle"),
              },
              id,
              turn.random,
              config,
            ),
          });
        } else if (turn.phase === "haggle") {
          const concession =
            { lin: 0.6, cheng: 0.2, xu: 0.38 }[id] + (turn.claim > turn.bottom ? 0.15 : 0);
          apply({ type: turn.random() < concession ? "concede" : "hold" });
        } else {
          const bluff = turn.claim > turn.bottom;
          const retreat = bluff ? STYLES[id].retreat : 0.025;
          apply({ type: turn.random() < retreat ? "withdraw" : "stand" });
        }
        return view();
      },
      elapse(milliseconds) {
        requireThat(Number.isFinite(milliseconds) && milliseconds >= 0, "时间必须是非负有限毫秒");
        // 由界面传入有效经过时间；暂停、等待消息和非应手阶段均不消耗倒计时。
        if (!paused && turn.phase === "response") {
          turn.remainingMs = Math.max(0, turn.remainingMs - milliseconds);
          if (turn.remainingMs === 0) {
            emit("timeout", { actor: other(turn.leader) });
            settle("fold", true);
          }
        }
        return view();
      },
      setPaused(value) {
        requireThat(typeof value === "boolean", "暂停标记必须是布尔值");
        paused = value;
        return view();
      },
      drainEvents() {
        return events.splice(0).map(clone);
      },
      getReview() {
        requireThat(turn.phase === "finished", "局末才能查看复盘");
        return clone({
          ...result,
          history,
          tell: {
            reliability: config.signalReliability,
            description: catalog.opponents[id].tell.description,
            meaning: `条件成立时信号出现概率 ${config.signalReliability * 100}%，这不等于见到信号就确定诈唬。`,
          },
        });
      },
    });
  }
  return Object.freeze({
    DEFAULT_CONFIG,
    TRAITS,
    createSeededRandom,
    calculateSettlement,
    chooseAiResponse,
    createMatch,
  });
});

;
const stageContent = document.querySelector("#stageContent");
const stageControls = document.querySelector("#stageControls");
const chatStage = document.querySelector("#chatStage");
const game = { round: 0, result: null, messages: [], matchId: "" };
const presentedMessages = new WeakSet();
const audibleMessages = new WeakSet();
const messageElements = new WeakMap();
const stagePulseJobs = new Map();

function cancelMatchSound() {
  ["match", "match-card", "match-entry"].forEach((scope) => {
    document.dispatchEvent(new CustomEvent("ui-sound-cancel", { detail: { scope } }));
  });
}

function emitMatchSound(name, detail = {}, matchId = game.matchId) {
  const mode = document.getElementById("home").dataset.mode;
  const scope = detail.scope || "match";
  const preparing = name === "open" && scope === "match-entry" && mode === "briefing";
  // 游戏仍可在后台推进，但离开对局或重开后，不播放旧动作的提示。
  if (document.hidden || matchId !== game.matchId || (mode !== "playing" && !preparing)) {
    return false;
  }
  document.dispatchEvent(new CustomEvent("ui-sound", { detail: { name, ...detail, scope, matchId } }));
  return true;
}

function addMessage(side, text, time = "", extra = {}, audible = true) {
  const message = { side, text, time, ...extra };
  game.messages.push(message);
  // 抵达数据不等于已经可见；声音由提交后的新消息节点决定。
  if (audible && (side === "ai" || side === "transaction")) {
    audibleMessages.add(message);
  }
}

function animationTiming(element) {
  const style = getComputedStyle(element);
  const milliseconds = (value) => {
    const first = String(value || "0s")
      .split(",")[0]
      .trim();
    return (parseFloat(first) || 0) * (first.endsWith("ms") ? 1 : 1000);
  };
  if (style.animationName === "none") {
    return { accentMs: 0, durationMs: 0 };
  }
  const durationMs = Math.max(0, milliseconds(style.animationDuration));
  const delayMs = Math.max(0, milliseconds(style.animationDelay));
  return { accentMs: delayMs + Math.min(65, durationMs * 0.15), durationMs };
}

function clearStagePulses() {
  stagePulseJobs.forEach((job, className) => {
    cancelAnimationFrame(job.frame);
    clearTimeout(job.timer);
    chatStage.classList.remove(className);
  });
  stagePulseJobs.clear();
}

function settleMatchPresentation() {
  cancelMatchSound();
  clearStagePulses();
  stageContent.querySelectorAll(".is-new").forEach((element) => element.classList.remove("is-new"));
}

function pulseStage(className) {
  const previous = stagePulseJobs.get(className);
  if (previous) {
    cancelAnimationFrame(previous.frame);
    clearTimeout(previous.timer);
  }
  chatStage.classList.remove(className);
  stagePulseJobs.delete(className);
  if (
    document.hidden ||
    document.getElementById("home").dataset.mode !== "playing" ||
    matchMedia("(prefers-reduced-motion: reduce)").matches ||
    document.documentElement.classList.contains("visual-paused")
  ) {
    return;
  }
  const job = { frame: 0, timer: 0, matchId: game.matchId };
  stagePulseJobs.set(className, job);
  job.frame = requestAnimationFrame(() => {
    if (stagePulseJobs.get(className) !== job || job.matchId !== game.matchId) {
      return;
    }
    chatStage.classList.add(className);
    const style = getComputedStyle(chatStage);
    const durations = style.animationDuration
      .split(",")
      .map((value) => (parseFloat(value) || 0) * (value.trim().endsWith("ms") ? 1 : 1000));
    const delays = style.animationDelay
      .split(",")
      .map((value) => (parseFloat(value) || 0) * (value.trim().endsWith("ms") ? 1 : 1000));
    const duration = Math.max(
      0,
      ...durations.map((value, index) => value + (delays[index % delays.length] || 0)),
    );
    // 清理跟随实际 CSS 时长；同类新动作会撤销旧任务，不能截断后一次脉冲。
    job.timer = window.setTimeout(() => {
      if (stagePulseJobs.get(className) !== job) {
        return;
      }
      chatStage.classList.remove(className);
      stagePulseJobs.delete(className);
    }, duration);
  });
}

function renderMessage(message, index) {
  const fresh = presentedMessages.has(message) ? "" : " is-new";
  if (message.side === "transaction") {
    return `<div class="transaction-slip${fresh}" style="--message-index:${index}">
      <span>${message.label}</span><strong>${message.amount}</strong><span>${message.status}</span>
    </div>`;
  }
  const sideClass =
    message.side === "player" ? " is-player" : message.side === "system" ? " is-system" : "";
  return `<div class="message-row${sideClass}${fresh}" style="--message-index:${index}">
    <div class="message-bubble">${message.text}</div>
    ${message.time ? `<span class="message-time">${message.time}</span>` : ""}
  </div>`;
}

function renderMessages() {
  const messages = game.messages.map(renderMessage).join("");
  return `<div class="message-list" role="log" aria-live="polite"
    aria-relevant="additions">${messages}</div>`;
}

function commitMessages() {
  const matchId = game.matchId;
  let list = stageContent.querySelector(":scope > .message-list");
  const created = [];
  if (!list) {
    stageContent.innerHTML = renderMessages();
    list = stageContent.querySelector(":scope > .message-list");
    [...list.children].forEach((element, index) =>
      created.push({ message: game.messages[index], element }),
    );
  } else {
    game.messages.forEach((message, index) => {
      if (messageElements.get(message)?.parentElement === list) {
        return;
      }
      list.insertAdjacentHTML("beforeend", renderMessage(message, index));
      created.push({ message, element: list.lastElementChild });
    });
  }
  const fresh = [];
  created.forEach(({ message, element }) => {
    const firstPresentation = !presentedMessages.has(message);
    presentedMessages.add(message);
    messageElements.set(message, element);
    if (!firstPresentation) {
      return;
    }
    if (
      document.hidden ||
      document.getElementById("home").dataset.mode !== "playing" ||
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      document.documentElement.classList.contains("visual-paused")
    ) {
      element.classList.remove("is-new");
    }
    const timing = animationTiming(element);
    fresh.push({ message, element, ...timing });
    const finish = (event) => {
      if (event.target !== element) {
        return;
      }
      element.classList.remove("is-new");
      element.removeEventListener("animationend", finish);
    };
    element.addEventListener("animationend", finish);
  });
  // 同一批回应与凭据属于一次抵达，取最后的可见落点，避免并排响两次通知。
  const incoming = fresh.filter(({ message }) => audibleMessages.has(message)).at(-1);
  if (incoming) {
    emitMatchSound(
      "message",
      {
        accentMs: incoming.accentMs,
        durationMs: incoming.durationMs,
        variant: incoming.message.side === "transaction" ? "transaction" : "incoming",
      },
      matchId,
    );
  }
  return fresh;
}

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    settleMatchPresentation();
  }
});
new MutationObserver(() => {
  if (document.documentElement.classList.contains("visual-paused")) {
    settleMatchPresentation();
  }
}).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

function syncEntryLabels() {
  const label = game.result ? "查看结算" : game.round > 0 ? "继续对局" : "进入对局";
  document.querySelectorAll("[data-prepare-match]").forEach((button) => {
    if (button.classList.contains("hero-enter")) {
      button.querySelector("span").textContent = label;
      button.setAttribute("aria-label", label);
    } else {
      button.innerHTML = `${label} <span aria-hidden="true">↗</span>`;
    }
  });
}

function setSiteMode(mode) {
  const home = document.getElementById("home");
  if (mode !== "playing") {
    settleMatchPresentation();
  }
  if (mode === "landing" && location.hash === "#play") {
    history.replaceState(history.state, "", location.pathname + location.search);
  }
  home.dataset.mode = mode;
  document.getElementById("experience").hidden = mode === "landing";
  document.querySelectorAll("[data-prepare-match]").forEach((button) => {
    button.setAttribute("aria-expanded", String(mode !== "landing"));
    button.setAttribute("aria-controls", "experience");
  });
  document.dispatchEvent(new CustomEvent("site-mode-change", { detail: mode }));
}

function prepareMatch() {
  // 从展开的移动导航进入时，同步收起菜单并释放导航自己持有的滚动锁。
  document.querySelector(".nav__toggle[aria-expanded='true']")?.click();
  const nextMode = game.round > 0 ? "playing" : "briefing";
  const entering = document.getElementById("home").dataset.mode !== nextMode;
  setSiteMode(nextMode);
  if (entering) {
    emitMatchSound("open", { scope: "match-entry", accentMs: 0, durationMs: 300, variant: "enter" });
  }
  window.scrollTo({ top: 0, behavior: "instant" });
  requestAnimationFrame(() => {
    const control = game.round > 0 ? chatStage : stageControls.querySelector("[data-start-match]");
    control?.focus({ preventScroll: true });
  });
}

document.querySelectorAll("[data-prepare-match]").forEach((button) => {
  button.addEventListener("click", (event) => {
    event.preventDefault();
    prepareMatch();
  });
});
chatStage.setAttribute("tabindex", "-1");

function setView(viewName) {
  if (viewName === "experience") {
    prepareMatch();
    return;
  }
  if (viewName === "home" && document.body.dataset.page === "game") {
    // 独立对局页的返回入口回到作品首页，保留相对路径以兼容子目录发布。
    location.assign("index.html");
    return;
  }
  setSiteMode("landing");
  const target = document.querySelector(`[data-view="${viewName}"]`);
  if (target) {
    const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const behavior = reduceMotion ? "auto" : "smooth";
    if (viewName === "home") {
      window.scrollTo({ top: 0, behavior });
    } else {
      target.scrollIntoView({ behavior, block: "start" });
    }
  }
}

document.querySelectorAll("[data-view-target]").forEach((button) => {
  // 链接由浏览器处理锚点、历史和修改键，按钮才需要手动定位。
  if (button.matches("a[href]")) return;
  button.addEventListener("click", () => {
    const view = button.dataset.viewTarget;
    setView(view);
    const title = document.querySelector(`[data-view="${view}"] h1, [data-view="${view}"] h2`);
    if (title) {
      title.tabIndex = -1;
      title.focus({ preventScroll: true });
    }
  });
});

const navigationSections = [...document.querySelectorAll("main > section[data-view]")];
const chapterLinks = [...document.querySelectorAll("#chapterNav a[data-view-target]")];
let navigationFrame = 0;
function syncSectionNavigation() {
  navigationFrame = 0;
  const header = document.querySelector(".topbar");
  // 手机顶栏会随页面离开视口，不能用负数位置把阅读落点带回首页。
  const headerBottom = Math.max(0, header?.getBoundingClientRect().bottom || 0);
  const readingY = Math.min(innerHeight * 0.5, headerBottom + innerHeight * 0.2);
  const current = navigationSections.find((section) => {
    const box = section.getBoundingClientRect();
    return box.top <= readingY && box.bottom > readingY;
  });
  if (!current) {
    return;
  }
  const activeView = current.dataset.view;
  chapterLinks.forEach((link) => {
    const isActive = link.dataset.viewTarget === activeView;
    if (isActive) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
}
function scheduleSectionNavigation() {
  if (!navigationFrame) {
    navigationFrame = requestAnimationFrame(syncSectionNavigation);
  }
}
window.addEventListener("scroll", scheduleSectionNavigation, { passive: true });
window.addEventListener("resize", scheduleSectionNavigation);
const navigationMain = document.getElementById("main-content");
if (navigationMain) new ResizeObserver(scheduleSectionNavigation).observe(navigationMain);
scheduleSectionNavigation();

// 分享入口等脚本与对局界面完成初始化后再展开。
function openSharedGame() {
  if (location.hash === "#play") prepareMatch();
}
window.addEventListener("load", openSharedGame);
window.addEventListener("hashchange", openSharedGame);

;
const DEBUG_MATCH_LOG = new URLSearchParams(location.search).get("matchDebug") === "1";
const money = (value) => Number(value || 0).toFixed(1);
const escapeText = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
const names = {
  offer: "挂出旧物",
  accept: "成交",
  challenge: "要实拍",
  raise: "要担保",
  fold: "不买了",
  haggle: "砍价",
  stand: "答应担保",
  withdraw: "改口不卖",
  concede: "让价",
  hold: "不让",
  advance: "下一单",
};
const levels = { 1: "有小毛病", 2: "有使用痕迹", 3: "完好" };
const traits = {
  question: ["追问", "实拍费减半"],
  calm: ["镇定", "可担保两次"],
  reserve: ["留后手", "退出费减半"],
};
let match = null;
let selection = { opponent: "lin", trait: "question" };
let selectedCard = null;
let pendingAi = null;
let pendingView = null;
let aiLeft = 0;
let lastTick = performance.now();
let matchClockActive = false;
let panelKey = "";
let hasShownFirstBuyerHint = false;

function conversationPosition() {
  const list = stageContent.querySelector(".message-list");
  if (!list || !list.clientHeight) return { follow: true, top: 0 };
  return {
    follow: list.scrollHeight - list.clientHeight - list.scrollTop <= 32,
    top: list.scrollTop,
  };
}
function scrollConversation(position, follow = false) {
  // 隐藏的历史没有可用高度；在显示后的重绘里处理，避免切屏时误判位置。
  const list = stageContent.querySelector(".message-list");
  if (!list || !list.clientHeight) return;
  // 收到消息时保留正在阅读的位置，主动回应才回到最新消息。
  list.scrollTop = follow || position.follow ? list.scrollHeight : position.top;
}
function publicEvent(type, action = "", summary) {
  const detail = {
    type,
    matchId: game.matchId,
    round: game.round,
    action,
    ...(type === "match_start"
      ? {
          opponent: selection.opponent,
          trait: selection.trait,
          skin: document.querySelector("#experience").dataset.skin,
        }
      : {}),
    ...(summary ? { summary } : {}),
  };
  document.dispatchEvent(new CustomEvent("ui-match-event", { detail }));
  // 显式启用也只记录公开摘要，不打印模型或复盘对象。
  if (DEBUG_MATCH_LOG) {
    console.info("[信界 match]", detail);
  }
}
function icon(id) {
  const item = window.uiMatchContent?.items.find((item) => item.id === id);
  return item?.iconPath
    ? `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="${escapeText(item.iconPath)}"/></svg>`
    : '<span aria-hidden="true">◇</span>';
}
function marks(count, kind) {
  const nodes = Array.from({ length: count || 0 }, () => "<i></i>").join("");
  const description = kind === "truth" ? "实际成色" : "描述成色";
  return `<span class="level-marks ${kind}" aria-hidden="true">${nodes}</span><span class="sr-only">${description}：${levels[count]}</span>`;
}
function addSystem(text) {
  addMessage("system", escapeText(text), "", {}, false);
}
function collectEvents(events, follow = false) {
  const position = conversationPosition();
  for (const event of events) {
    if (event.type === "offer") {
      const v = match.getView();
      addMessage(
        event.leader === "player" ? "player" : "ai",
        escapeText(event.text || v.item?.description || v.item?.name),
      );
    } else if (event.type === "timeout") {
      addSystem("回应时间到了，本单按不买了处理。");
    } else if (event.type === "dialogue" && event.situation !== "offer") {
      addMessage("ai", escapeText(event.text));
    } else if (event.type === "deal_end") {
      const v = match.getView();
      const mine = v.leader === "player" ? event.leadDelta : event.responseDelta;
      addMessage("transaction", "", "", {
        label: `第 ${event.deal} 单 · ${event.outcome === "challenge"
          ? (v.claim > event.revealedBottom ? "实拍发现描述抬高" : "实拍未发现描述抬高")
          : names[event.outcome] || event.outcome}`,
        amount: `你 ${mine >= 0 ? "+" : ""}${money(mine)}`,
        status: `双方钱包 ${money(event.wallets.player)} / ${money(event.wallets.opponent)}`,
      });
    }
  }
  commitMessages();
  scrollConversation(position, follow);
}
function syncRuleCopy() {
  const config = window.uiMatchRules.DEFAULT_CONFIG;
  const fields = {
    walletValue: config.initialWallet,
    stakeValue: config.initialWallet,
    pendingValue: config.baseUnit,
  };
  Object.entries(fields).forEach(([id, value]) => {
    const field = document.getElementById(id);
    if (field) field.textContent = money(value);
  });
  const examplePrice = document.querySelector(".narrative-request-amount strong");
  if (examplePrice) {
    examplePrice.textContent = money(3 * config.baseUnit);
  }
}
function resetGame() {
  settleMatchPresentation();
  match = null;
  pendingAi = null;
  pendingView = null;
  selectedCard = null;
  panelKey = "";
  delete chatStage.dataset.phase;
  delete chatStage.dataset.actor;
  game.round = 0;
  game.result = null;
  game.messages = [];
  game.matchId = "";
  document.querySelector("#experience").dataset.skin = Math.random() < 0.5 ? "warm" : "cool";
  syncRuleCopy();
  renderBriefing();
  syncEntryLabels();
  if (document.getElementById("home").dataset.mode === "playing") {
    setSiteMode("briefing");
  }
}
function renderPickerEntry(id, name, description, kind, current) {
  return `<button type="button" data-${kind}="${id}" aria-pressed="${current === id}">
    ${kind === "opponent" ? `<img class="opponent-portrait" src="assets/opponents-${escapeText(id)}.webp" width="160" height="160" alt="" decoding="async">` : ""}
    <b>${escapeText(name)}</b><span>${escapeText(description)}</span>
  </button>`;
}
function renderRulesButton() {
  return `<button type="button" class="match-help-button" data-match-help aria-haspopup="dialog" aria-controls="matchRulesDialog" aria-expanded="${Boolean(chatStage.querySelector('.match-help-card')?.open)}" aria-label="查看游戏规则">?</button>`;
}
function ensureRulesCard() {
  let card = chatStage.querySelector(".match-help-card");
  if (card) return card;
  card = document.createElement("dialog");
  card.id = "matchRulesDialog";
  card.className = "match-help-card";
  card.setAttribute("aria-label", "游戏规则");
  card.innerHTML = `<header><strong>怎么玩</strong><button type="button" data-close-match-help aria-label="关闭规则">×</button></header><ol></ol>`;
  chatStage.append(card);
  card.querySelector("[data-close-match-help]").addEventListener("click", () => setRulesOpen(false));
  card.addEventListener("close", () => {
    chatStage.querySelectorAll("[data-match-help]").forEach((button) => button.setAttribute("aria-expanded", "false"));
    syncPause();
  });
  return card;
}
function buyerFees(config, unit, trait) {
  return {
    challenge: config.challengeFee * unit * (trait === "question" ? 0.5 : 1),
    exit: unit * (trait === "reserve" ? 0.25 : config.exitFee),
  };
}
function setRulesOpen(open) {
  const card = ensureRulesCard();
  const view = pendingView || match?.getView();
  const config = view?.config || window.uiMatchRules.DEFAULT_CONFIG;
  const unit = view?.unit || config.baseUnit;
  // 只在玩家当买家时应用其特质；卖家查看规则时展示对手实际承担的费用。
  const trait = view?.leader === "player" ? null : (view?.trait || selection.trait);
  const fees = buyerFees(config, unit, trait);
  card.querySelector("ol").innerHTML = `
      <li>轮流当卖家，最多 ${config.deals} 单，余额多者赢。一方归零即结束。</li>
      <li>卖家知道实际成色，可自行选择发给买家的描述。</li>
      <li>成交：卖家拿报价，买家拿“实际价值 − 报价”。</li>
      <li>要实拍：描述抬高，卖家赔付；否则按报价成交，买家另付 ${fees.challenge} 枚。</li>
      <li>要担保：筹码翻倍，卖家可以改口不卖。</li>
      <li>砍价可降一档。买家退出需付 ${fees.exit} 枚占用费。</li>
    `;
  if (open && !card.open) card.showModal();
  if (!open && card.open) card.close();
  chatStage.querySelectorAll("[data-match-help]").forEach((button) => {
    button.setAttribute("aria-expanded", String(open));
  });
  syncPause();
}
function bindRulesButtons() {
  ensureRulesCard();
  stageControls.querySelectorAll("[data-match-help]").forEach((button) => {
    button.addEventListener("click", () => setRulesOpen(!ensureRulesCard().open));
  });
}
function renderBriefing() {
  const config = window.uiMatchRules.DEFAULT_CONFIG;
  const people = Object.entries(window.uiMatchContent.opponents)
    .map(([id, person]) =>
      renderPickerEntry(id, person.name, person.description, "opponent", selection.opponent),
    )
    .join("");
  const habits = Object.entries(traits)
    .map(([id, text]) => renderPickerEntry(id, text[0], text[1], "trait", selection.trait))
    .join("");
  stageContent.innerHTML = `<div class="launch-screen">
    <header class="briefing-intro"><h1>选一位<br class="briefing-desktop-break">交易对手</h1>
    <p class="launch-kicker">轮流当卖家<br>最多 ${config.deals} 单，余额多者赢。</p></header>
    <fieldset class="match-picker"><legend>交易对手</legend>${people}</fieldset>
    <fieldset class="match-picker traits"><legend>你的特质</legend>${habits}</fieldset>
  </div>`;
  stageControls.innerHTML = `<div class="single-action">
    ${renderRulesButton()}
    <button type="button" class="secondary-action" data-return-home>返回</button>
    <button type="button" class="primary-action" data-start-match>开始对局</button>
  </div>`;
  stageContent.querySelectorAll("[data-opponent]").forEach((entry) => {
    entry.addEventListener("click", () => {
      selection.opponent = entry.dataset.opponent;
      renderBriefing();
      stageContent.querySelector(`[data-opponent="${selection.opponent}"]`)?.focus({ preventScroll: true });
    });
  });
  stageContent.querySelectorAll("[data-trait]").forEach((entry) => {
    entry.addEventListener("click", () => {
      selection.trait = entry.dataset.trait;
      renderBriefing();
      stageContent.querySelector(`[data-trait="${selection.trait}"]`)?.focus({ preventScroll: true });
    });
  });
  stageControls.querySelector("[data-return-home]").addEventListener("click", () => setView("home"));
  stageControls.querySelector("[data-start-match]").addEventListener("click", startMatch);
  bindRulesButtons();
  setRulesOpen(false);
  document.querySelector("#contactStatus").textContent = "选择对手与特质";
  document.querySelector("#matchScoreboard").hidden = true;
  document.querySelector("#dealDots").innerHTML = "";
}
function startMatch() {
  setRulesOpen(false);
  match = window.uiMatchRules.createMatch({
    ...selection,
    seed: crypto.getRandomValues(new Uint32Array(1))[0],
  });
  // 局域网 HTTP 仍支持 getRandomValues。记录 ID 与对局种子分开取样。
  const id = crypto.randomUUID?.() || Array.from(
    crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, "0"),
  ).join("");
  game.matchId = `match-${id}`;
  game.messages = [];
  game.round = 1;
  syncEntryLabels();
  panelKey = "";
  selectedCard = null;
  hasShownFirstBuyerHint = false;
  stageContent.innerHTML = "";
  setSiteMode("playing");
  publicEvent("match_start");
  collectEvents(match.drainEvents());
  renderMatch();
  queueAI();
}
function renderStatusBar(view) {
  const bar = document.querySelector("#matchScoreboard");
  const role = view.leader === "player" ? "卖家" : "买家";
  bar.hidden = false;
  bar.innerHTML = `<span class="status-role">你是${role}</span>
    <span>你 <b>${money(view.wallets.player)}</b></span>
    <span>对方 <b>${money(view.wallets.opponent)}</b></span>
    ${view.multiplier > 1 ? `<span class="status-multiplier">×${view.multiplier}</span>` : ""}`;
  document.querySelector("#dealDots").innerHTML = Array.from(
    { length: view.config.deals },
    (_, index) => `<li class="${index + 1 < view.deal ? "is-done" : ""} ${index + 1 === view.deal ? "is-active" : ""}"
      ${index + 1 === view.deal ? 'aria-current="step"' : ""}><span class="sr-only">第 ${index + 1} 单</span></li>`,
  ).join("");
}
function renderMatch() {
  // 对方台词抵达前保留此前可见状态，不能提前显示内部已计算的结算钱包。
  if (!match) {
    return;
  }
  const position = conversationPosition();
  const v = pendingView || match.getView();
  chatStage.dataset.phase = v.phase;
  chatStage.dataset.actor = v.actor;
  if (v.phase === "offer" && v.actor === "player" && selectedCard === null) selectedCard = 0;
  game.round = v.deal;
  game.result = v.result;
  renderStatusBar(v);
  const person = window.uiMatchContent.opponents[v.opponent];
  document.querySelector(".contact-copy strong").textContent = person.name;
  document.querySelector(".contact-avatar").innerHTML = `<img src="assets/opponents-${escapeText(v.opponent)}.webp" alt="" width="40" height="40">`;
  const status = pendingAi
    ? "对方正在输入…"
    : v.phase === "finished"
      ? "本局结束"
      : v.phase === "deal-end"
        ? "本单已结算"
      : v.actor === "player"
        ? "轮到你了"
        : "等待对方";
  const statusNode = document.querySelector("#contactStatus");
  if (statusNode.textContent !== status) statusNode.textContent = status;
  if (pendingAi) {
    stageControls.innerHTML =
      `<div class="control-utility"><div class="match-wait" role="status">对方正在输入<span aria-hidden="true"> · · ·</span></div>${renderRulesButton()}</div>`;
    bindRulesButtons();
    scrollConversation(position);
    return;
  }
  const key = `${v.deal}-${v.phase}-${v.multiplier}-${v.priceLevel}-${selectedCard}`;
  if (key !== panelKey) {
    panelKey = key;
    stageContent.querySelector(".deal-panel")?.remove();
    const panel = document.createElement("div");
    panel.className = "deal-panel";
    if (v.phase === "finished") {
      stageContent.querySelector(".message-list")?.remove();
      renderResult(panel, v);
    } else if (v.item) {
      panel.innerHTML = renderObjectCard(v);
    } else if (v.phase === "offer" && v.actor === "player") {
      panel.innerHTML = renderHandPreview(v);
    }
    stageContent.append(panel);
    if (v.phase === "finished") stageContent.scrollTop = 0;
  }
  if (v.phase === "finished") {
    stageControls.innerHTML =
      `<div class="single-action">${renderRulesButton()}<button type="button" class="primary-action" data-restart>再来一局</button></div>`;
    stageControls.querySelector("[data-restart]").addEventListener("click", resetGame);
    bindRulesButtons();
    syncEntryLabels();
    return;
  }
  if (v.phase === "offer" && v.actor === "player") {
    stageControls.innerHTML = renderSellerHand(v);
    bindRulesButtons();
    stageControls.querySelectorAll("[data-card]").forEach((b) =>
      b.addEventListener("click", () => {
        selectedCard = Number(b.dataset.card);
        emitMatchSound("card-prepare", { scope: "match-card" });
        renderMatch();
        stageControls.querySelector(`[data-card="${selectedCard}"]`)?.focus({ preventScroll: true });
      }),
    );
    stageControls
      .querySelectorAll("[data-claim]")
      .forEach((b) => {
        const preview = () => {
          const panel = stageContent.querySelector(".deal-panel");
          if (panel) panel.innerHTML = renderHandPreview(v, Number(b.dataset.claim));
        };
        b.addEventListener("pointerenter", preview);
        b.addEventListener("focus", preview);
        b.addEventListener("click", () =>
          act({ type: "offer", cardIndex: selectedCard, claim: Number(b.dataset.claim) }),
        );
      });
  } else if (v.actor === "player" || v.phase === "deal-end") {
    stageControls.innerHTML = renderResponseControls(v);
    bindRulesButtons();
    stageControls
      .querySelectorAll("[data-action]")
      .forEach((b) => b.addEventListener("click", () => act({ type: b.dataset.action })));
    updateClock(v);
  } else {
    stageControls.innerHTML = `<div class="control-utility"><div class="match-wait">等待对方…</div>${renderRulesButton()}</div>`;
    bindRulesButtons();
  }
  scrollConversation(position);
}
function renderTruthFace(view) {
  if (!view.resolution?.revealedBottom) {
    return "";
  }
  return `<div class="truth-face">${marks(view.resolution.revealedBottom, "truth")}
    <b>实拍</b><p>${escapeText(view.item.truth)}</p></div>`;
}
function renderObjectCard(view) {
  const identity = view.leader === "player" ? "你是卖家" : "你是买家";
  const price = money((view.priceLevel || view.claim) * view.unit);
  return `<div class="match-object">${icon(view.item.id)}<div>
    <small>挂出旧物 / ${identity}</small><h3>${escapeText(view.item.name)}</h3>
    <p>${escapeText(view.item.description)}</p>${marks(view.claim, "claim")}
    <span class="price">${price} 枚</span>${renderTruthFace(view)}
  </div></div>`;
}
function renderHandCard(card, index) {
  return `<button type="button" data-card="${index}" aria-pressed="${selectedCard === index}">
    ${icon(card.itemId)}<b>${escapeText(card.name)}</b>${marks(card.bottom, "truth")}
    <small>${escapeText(card.truth)}</small></button>`;
}
function renderHandPreview(view, claim) {
  const card = view.hand[selectedCard];
  const level = claim || card.bottom;
  return `<div class="match-object seller-preview">${icon(card.itemId)}<div>
    <small>仅你可见 · 实际成色</small><h3>${escapeText(card.name)}</h3>
    ${marks(card.bottom, "truth")}<p>${escapeText(card.truth)}</p>
    <div class="seller-claim-preview"><small>发出的描述</small><p>${escapeText(card.descriptions[level])}</p>
    ${marks(level, "claim")}<span class="price">${money(level * view.unit)} 枚</span></div>
  </div></div>`;
}
function renderClaimOption(card, level, unit) {
  const warning = level > card.bottom ? '<em aria-label="描述高于实际成色">抬高</em>' : "";
  return `<button type="button" data-claim="${level}">
    ${marks(level, "claim")}<b>${levels[level]}</b><span class="claim-price">${money(level * unit)} 枚</span>${warning}</button>`;
}
function renderClaimPicker(view) {
  if (selectedCard === null) {
    return "";
  }
  const options = [1, 2, 3].map((level) => renderClaimOption(view.hand[selectedCard], level, view.unit)).join("");
  return `<fieldset class="claim-picker"><legend>选一句描述，发给买家</legend>${options}</fieldset>`;
}
function renderSellerHand(view) {
  const cards = view.hand.map(renderHandCard).join("");
  return `<div class="control-utility"><p class="control-title">选一件旧物</p>${renderRulesButton()}</div>
    <div class="object-hand">${cards}</div>${renderClaimPicker(view)}`;
}
function renderResponseControls(view) {
  const time = view.config.responseMs;
  const clock =
    view.phase === "response"
      ? `<div class="response-clock">
    <span>限时回应 · 超时按不买了处理</span><strong data-seconds></strong>
    <progress data-timer max="${time}" value="${time}" aria-label="回应剩余时间"></progress></div>`
      : "";
  const haggle = view.legalActions.includes("haggle")
    ? `<button type="button"
    class="haggle-action" data-action="haggle">砍价</button>`
    : "";
  const actions = view.legalActions.filter((action) => !["haggle", "offer"].includes(action));
  const showHint = view.deal === 1 && view.leader === "opponent" && view.phase === "response" && !hasShownFirstBuyerHint;
  if (showHint) hasShownFirstBuyerHint = true;
  const fees = buyerFees(view.config, view.unit, view.trait);
  const price = view.priceLevel * view.unit;
  const consequences = {
    accept: `按 ${price} 枚结算`,
    challenge: `未抬高另付 ${fees.challenge} 枚`,
    raise: `筹码变为 ×${view.multiplier * 2}`,
    fold: `占用费 ${fees.exit} 枚`,
    stand: `按 ×${view.multiplier} 继续`,
    withdraw: `撤回费 ${view.config.withdrawalFee * view.unit / 2} 枚`,
    concede: `改报 ${price - view.unit} 枚`,
    hold: `维持 ${price} 枚`,
  };
  const buttons = actions.map(action => {
    const hint = showHint && action === "challenge" ? 'data-first-hint="可核验对方的描述"' : "";
    const detail = consequences[action] ? `<small>${consequences[action]}</small>` : "";
    return `<button type="button" data-action="${action}" ${hint}>${names[action]}${detail}</button>`;
  });
  return `${clock}<div class="response-tools">${haggle}${renderRulesButton()}</div>
    <div class="match-actions">${buttons.join("")}</div>`;
}
function renderReviewRow(row) {
  const item = window.uiMatchContent.items.find((entry) => entry.id === row.itemId);
  const identity = row.leader === "player" ? "你" : "对方";
  const mine = row.leader === "player" ? row.leadDelta : row.responseDelta;
  const theirs = row.leader === "player" ? row.responseDelta : row.leadDelta;
  const verdict = row.bluff ? "说得比实际好" : "描述没有抬高";
  return `<details><summary><span>第 ${row.deal} 单 · ${escapeText(item?.name || "旧物")}</span>
    <b>${verdict}</b><small>${names[row.outcome] || row.outcome} ↗</small></summary>
    <p>${identity}当卖家 · 担保 ×${row.multiplier}</p>
    <div class="review-levels"><span>${marks(row.claim, "claim")}说法：${levels[row.claim]}</span>
    <span>${marks(row.bottom, "truth")}成色：${levels[row.bottom]}</span></div>
    <p>${escapeText(row.truth || item?.truths[row.bottom])}</p>
    <p>本单收支　你 ${money(mine)} / 对方 ${money(theirs)}</p>
    <p>单后余额　你 ${money(row.wallets.player)} / 对方 ${money(row.wallets.opponent)}</p></details>`;
}
function renderWalletChart(history, initialWallet) {
  // 两条轨迹共享同一坐标轴；起点和每个折点都对应本局真实的钱包记录。
  const balances = [{ player: initialWallet, opponent: initialWallet }, ...history.map(row => row.wallets)];
  const values = balances.flatMap(row => [row.player, row.opponent]);
  const low = Math.min(...values);
  const high = Math.max(...values);
  const x = index => 6 + 288 * index / Math.max(1, history.length);
  const y = amount => high === low ? 36 : 64 - 56 * (amount - low) / (high - low);
  const trace = key => {
    const points = balances.map((row, index) => [x(index), y(row[key])]);
    return `<g class="wallet-${key}"><polyline points="${points.map(point => point.join(",")).join(" ")}"/>
      ${points.map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="2.7"/>`).join("")}</g>`;
  };
  return `<figure class="wallet-chart"><figcaption><b>余额走势</b><span>实线 · 你　虚线 · 对方</span></figcaption>
    <div class="wallet-plot"><div class="wallet-scale" aria-hidden="true"><span>${money(high)}</span><span>${money(low)}</span></div>
    <svg viewBox="0 0 300 72" preserveAspectRatio="none" role="img" aria-label="双方从 ${money(initialWallet)} 枚起步。每单余额可在下方复盘展开查看。">
      ${balances.map((_, i) => `<line x1="${x(i)}" x2="${x(i)}" y1="3" y2="69"/>`).join("")}
      ${trace("player")}${trace("opponent")}
    </svg></div><div class="wallet-axis" aria-hidden="true"><span>开局</span>${history.map(row => `<span>第${row.deal}单</span>`).join("")}</div></figure>`;
}
function renderResult(panel, view) {
  const review = match.getReview();
  const title = { win: "这局，你领先。", loss: "这局，对方领先。", draw: "这局，平手。" };
  const person = window.uiMatchContent.opponents[view.opponent];
  panel.innerHTML = `<div class="result-screen"><div><p class="launch-kicker">交易结束</p>
    <h2>${title[view.result.outcome]}</h2><div class="match-totals">
    <span>你<strong>${money(view.wallets.player)}</strong></span>
    <span>对方<strong>${money(view.wallets.opponent)}</strong></span>
    <span>双方共同增长<strong>${money(view.result.jointGrowth)}</strong></span></div>
    ${renderWalletChart(review.history, view.config.initialWallet)}</div>
    <div><h3>逐单复盘</h3>
    <div class="match-review">${review.history.map(renderReviewRow).join("")}</div>
    <div class="tell-note"><h3>${escapeText(person.name)}的一个习惯</h3>
    <p>${escapeText(review.tell.description)}</p><small>线索不保证真假</small></div></div></div>`;
}
function act(action) {
  if (!match || pendingAi) {
    return;
  }
  const v = match.getView();
  try {
    match.act(action);
  } catch {
    return;
  }
  if (action.type === "advance") {
    game.messages = [];
    stageContent.innerHTML = "";
    selectedCard = null;
  } else if (action.type !== "offer") {
    // 保留玩家已经发出的回应，方便在对手回话和转账单之间对应这次选择。
    addMessage("player", names[action.type]);
  }
  publicEvent(action.type === "offer" ? "player_card" : "player_response", action.type);
  collectEvents(match.drainEvents(), true);
  panelKey = "";
  renderMatch();
  emitMatchSound(
    action.type === "offer"
      ? "card"
      : action.type === "challenge"
        ? "open"
        : ["withdraw", "fold"].includes(action.type)
          ? "back"
          : "confirm",
    { scope: "match-card", durationMs: 240 },
  );
  if (match.getView().phase === "finished" && !v.result) {
    publicEvent("settlement", "", match.getView().result);
    emitMatchSound("settle", { durationMs: 420 });
  }
  queueAI();
}
function queueAI() {
  if (!match || pendingAi || match.getView().actor !== "opponent") {
    return;
  }
  pendingView = match.getView();
  match.stepAI();
  const v = match.getView();
  pendingAi = match.drainEvents();
  aiLeft = v.dialogue?.delayMs || v.utterance?.delayMs || 700;
  renderMatch();
}
function updateClock(v) {
  const seconds = stageControls.querySelector("[data-seconds]");
  if (seconds) {
    seconds.textContent = `${Math.ceil(v.remainingMs / 1000)} 秒`;
  }
  const timer = stageControls.querySelector("[data-timer]");
  if (timer) {
    timer.value = v.remainingMs;
  }
}
const inactiveMatchBackground = new Set();
document.addEventListener("site-mode-change", (event) => {
  const experience = document.getElementById("experience");
  // 对局占据整屏，阻止键盘进入屏幕后面的展览；离开时仅恢复本处屏蔽的元素。
  if (event.detail !== "landing" && !inactiveMatchBackground.size) {
    for (let active = experience; active !== document.body; active = active.parentElement) {
      for (const sibling of active.parentElement.children) {
        if (sibling === active || sibling.inert || sibling.matches("script, style, link")) continue;
        sibling.inert = true;
        inactiveMatchBackground.add(sibling);
      }
    }
  } else if (event.detail === "landing" && inactiveMatchBackground.size) {
    for (const element of inactiveMatchBackground) element.inert = false;
    inactiveMatchBackground.clear();
    document.querySelector(".hero-enter")?.focus({ preventScroll: true });
  }
  document.getElementById("experience").dataset.matchMode = event.detail;
  // 对局占满视口并锁住背景；退出时同时恢复文档滚动。
  document.documentElement.classList.toggle("is-playing-match", event.detail === "playing");
  document.documentElement.classList.toggle("is-preparing-match", event.detail === "briefing");
  if (event.detail !== "landing") window.scrollTo({ top: 0, behavior: "instant" });
  if (event.detail !== "playing") setRulesOpen(false);
  syncPause();
});
// 洗牌或对方回复会替换操作按钮。仅当焦点因此丢失时，移回持续存在的对局区。
new MutationObserver(() => {
  if (!document.getElementById("experience").hidden && document.hasFocus() && document.activeElement === document.body) {
    chatStage.focus({ preventScroll: true });
  }
}).observe(stageControls, { childList: true });
function syncPause() {
  const active = Boolean(match) && !document.hidden && document.getElementById("home").dataset.mode === "playing" && !chatStage.querySelector(".match-help-card")?.open;
  if (active !== matchClockActive) {
    // 恢复时从当前时刻计时，不能将后台或规则弹窗停留时间计入回应。
    lastTick = performance.now();
    matchClockActive = active;
  }
  if (match) {
    match.setPaused(!active);
  }
  return active;
}
document.addEventListener("visibilitychange", () => {
  // 后台 interval 可能被长期节流，必须在可见性边界立即暂停并重置基线。
  lastTick = performance.now();
  syncPause();
});
function tickAiReply(elapsed) {
  aiLeft -= elapsed;
  if (aiLeft > 0) {
    return;
  }
  const events = pendingAi;
  pendingAi = null;
  pendingView = null;
  collectEvents(events);
  panelKey = "";
  renderMatch();
  if (match.getView().phase === "finished") {
    publicEvent("settlement", "", match.getView().result);
    emitMatchSound("settle", { durationMs: 420 });
  }
  queueAI();
}
function tickPlayerClock(elapsed) {
  const before = match.getView();
  if (before.phase !== "response" || before.actor !== "player") {
    return;
  }
  const view = match.elapse(elapsed);
  updateClock(view);
  if (view.phase !== before.phase) {
    collectEvents(match.drainEvents());
    panelKey = "";
    renderMatch();
    if (view.phase === "finished") {
      publicEvent("settlement", "", view.result);
    }
  }
}
function tickMatch() {
  const now = performance.now();
  if (!match || !syncPause()) {
    lastTick = now;
    return;
  }
  const elapsed = Math.max(0, now - lastTick);
  lastTick = now;
  if (pendingAi) {
    tickAiReply(elapsed);
  } else {
    tickPlayerClock(elapsed);
  }
}
setInterval(tickMatch, 100);

document.querySelector("[data-match-home]").addEventListener("click", () => setView("home"));
window.addEventListener("beforeunload", (event) => {
  if (document.body.dataset.page !== "game" || !match || game.result) return;
  // 对局只在当前页面内保存，避免玩家刷新或离开时无提示丢失进行中的选择。
  event.preventDefault();
  event.returnValue = "";
});
resetGame();

;
(() => {
  "use strict";
  // 三个页面共用同一份本机记录逻辑，首页无需下载研究演示模块。
  function bindEvidence() {
    const storageKey = "ui-story-evidence-v1";
    const setText = (id, value) => {
      const node = document.getElementById(id);
      if (node) node.textContent = value;
    };
    const evidence = { views: 0, entry: 0, started: 0, completed: 0, startIds: [], finishIds: [], feedback: [] };
    let persistent = true, lastFeedback = "", lastRemoteSignature = "", lastRemoteId = "";
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || "null");
      if (saved && typeof saved === "object") {
        for (const key of ["views", "entry", "started", "completed"])
          evidence[key] = Number.isFinite(saved[key]) ? Math.max(0, Math.floor(saved[key])) : 0;
        for (const key of ["startIds", "finishIds"])
          evidence[key] = Array.isArray(saved[key]) ? saved[key].filter((value) => typeof value === "string").slice(-200) : [];
        evidence.feedback = Array.isArray(saved.feedback) ? saved.feedback.filter((item) =>
          item && ["willing", "cautious", "uncertain"].includes(item.impression) && typeof item.comment === "string").slice(-40) : [];
      }
    } catch { persistent = false; }
    const impressions = { willing: "更愿意相信", cautious: "更谨慎", uncertain: "说不清" };
    function updateEvidence() {
      try { localStorage.setItem(storageKey, JSON.stringify(evidence)); } catch { persistent = false; }
      setText("metricViews", evidence.views);
      setText("metricEntry", evidence.entry);
      setText("metricCompleted", evidence.completed);
      setText("metricRate", evidence.started ? `${Math.round(evidence.completed / evidence.started * 100)}%` : "—");
      setText("metricRateLabel", evidence.started ? `完成率 · 开始 ${evidence.started} 局` : "尚未开始对局");
      setText("evidenceStorageNote", persistent ?
        "这些数字仅涵盖当前浏览器。清除浏览器数据后，记录也会清除。" : "当前浏览器无法保存，数字仅在本次打开期间保留。");
      const list = document.getElementById("feedbackList");
      if (!list) return;
      list.replaceChildren();
      evidence.feedback.slice(-3).reverse().forEach((item) => {
        const entry = document.createElement("p");
        const impression = document.createElement("strong");
        impression.textContent = impressions[item.impression];
        const comment = document.createElement("span");
        comment.textContent = item.comment || "未补充文字。";
        entry.append(impression, comment);
        list.append(entry);
      });
    }
    evidence.views++; updateEvidence();
    document.addEventListener("click", (event) => {
      if (event.target.closest("[data-prepare-match], [data-game-entry], a[href='game.html'], a[href^='game.html#']")) { evidence.entry++; updateEvidence(); }
    }, { capture: true });
    document.addEventListener("ui-match-event", ({ detail }) => {
      if (detail.type === "match_start" && !evidence.startIds.includes(detail.matchId)) {
        evidence.started++; evidence.startIds.push(detail.matchId); evidence.startIds = evidence.startIds.slice(-200);
      } else if (detail.type === "settlement" && !evidence.finishIds.includes(detail.matchId)) {
        evidence.completed++; evidence.finishIds.push(detail.matchId); evidence.finishIds = evidence.finishIds.slice(-200);
      } else return;
      updateEvidence();
    });
    document.getElementById("storyFeedback")?.addEventListener("submit", async (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      if (!form.reportValidity()) return;
      const data = new FormData(form);
      const impression = data.get("impression"), comment = String(data.get("comment") || "").trim().slice(0, 280);
      const signature = `${impression}:${comment}`;
      if (signature !== lastFeedback) {
        evidence.feedback.push({ impression, comment, timestamp: new Date().toISOString() });
        evidence.feedback = evidence.feedback.slice(-40); lastFeedback = signature; updateEvidence();
      }
      const submit = form.querySelector('[type="submit"]');
      if (!document.documentElement.hasAttribute("data-recording-service")) {
        setText("feedbackStatus", persistent ? "反馈已保存到当前浏览器，可在本机记录中导出。" : "反馈仅在本页保留，请在关闭前导出。");
        return;
      }
      if (!window.uiRecords) { setText("feedbackStatus", "接收功能未加载，反馈仅保留在本机。刷新后可重试。"); return; }
      if (submit) submit.disabled = true;
      setText("feedbackStatus", "正在提交给设计者…");
      try {
        const result = await window.uiRecords.sendFeedback({ impression, comment }, signature === lastRemoteSignature ? lastRemoteId : undefined);
        lastRemoteSignature = signature; lastRemoteId = result.id || "";
        setText("feedbackStatus", result.state === "sent" ? "已送达设计者，谢谢你的反馈。" : result.state === "pending" ?
          result.persisted ? "暂未送达，已在本机暂存；恢复连接后自动重试。" : "暂未送达，请保持本页打开并稍后重试。" :
          result.state === "full" ? "本机待发送记录已满，请恢复连接后重试。" : "这条反馈未被接收，请检查内容后重试。");
        if (result.state === "sent") window.uiSiteAudio?.play("ack");
        else if (result.state === "full" || result.state === "rejected") window.uiSiteAudio?.play("error");
        if (result.state === "rejected") lastRemoteId = "";
      } catch { setText("feedbackStatus", "暂未确认送达，本机反馈已保留，可稍后重试。"); }
      finally { if (submit) submit.disabled = false; }
    });
    document.addEventListener("ui-record-saved", ({ detail }) => {
      if (detail.id === lastRemoteId) setText("feedbackStatus", "已送达设计者，谢谢你的反馈。");
    });
    document.addEventListener("ui-record-rejected", ({ detail }) => {
      if (detail.id === lastRemoteId) {
        lastRemoteId = "";
        setText("feedbackStatus", "这条反馈未被接收，请检查内容后重试。");
      }
    });
    document.getElementById("exportEvidence")?.addEventListener("click", () => {
      const data = { scope: "当前浏览器本机记录，非全站或独立访客统计", exportedAt: new Date().toISOString(),
        views: evidence.views, entryClicks: evidence.entry, started: evidence.started, completed: evidence.completed,
        feedback: evidence.feedback };
      const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json;charset=utf-8" }));
      const link = document.createElement("a"); link.href = url; link.download = "信界-本机体验记录.json";
      link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
  }

  bindEvidence();
})();

;
// 所有对局依赖完成初始化后直接进入选人，不再经过介绍页或第二个进入按钮。
prepareMatch();
