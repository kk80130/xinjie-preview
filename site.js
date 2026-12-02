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
(() => {
  "use strict";
  const canvas = document.getElementById("relationCanvas");
  if (!canvas) return;
  let ctx = canvas.getContext("2d");
  if (!ctx) {
    document.querySelectorAll("#introReplay, #replayWholeIntro").forEach((button) => { button.disabled = true; });
    return;
  }
  // 首页与开场共用画布和原始模型；资料页只按需绘制局部演示。
  const landingScene = canvas.closest("[data-relation-scene]");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  canvas.hidden = !landingScene;
  let width = 1, height = 1, clock = 3.2;
  let cinematicActive = false;
  const canvasParent = canvas.parentNode;
  const canvasNext = canvas.nextSibling;
  const warm = [184, 91, 68], cool = [64, 106, 116];
  const tiltSin = Math.sin(0.48), tiltCos = Math.cos(0.48);
  let projectedAngle = NaN, rotationSin = 0, rotationCos = 1;
  const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  const ease = (x) => {
    const v = Math.max(0, Math.min(1, x));
    return v * v * (3 - 2 * v);
  };

  function project(x, y, z, center, radius, angle) {
    // 一圈线框共享旋转矩阵，缓存三角函数，避免每个顶点重复计算。
    if (angle !== projectedAngle) {
      projectedAngle = angle; rotationSin = Math.sin(angle); rotationCos = Math.cos(angle);
    }
    const yy = y * tiltCos - z * tiltSin;
    const zz = y * tiltSin + z * tiltCos;
    const xx = x * rotationCos + zz * rotationSin;
    const depth = -x * rotationSin + zz * rotationCos;
    const perspective = 3.7 / (3.7 - depth);
    return { x: center.x + xx * radius * perspective,
      y: center.y + yy * radius * perspective, depth };
  }

  function orb(center, radius, color, direction, growth, squash = 1, miniature = false) {
    const spin = clock * 0.115 * direction + direction * 0.5;
    // 两个水平轴取平方根，竖轴取倒数，三轴乘积为1，保持空间体积。
    const breadth = Math.sqrt(Math.max(.7, squash));
    const rings = miniature ? 8 : 19, segments = miniature ? 24 : 64;
    const meridians = miniature ? 10 : 22, meridianSegments = miniature ? 18 : 42;
    const orbitSegments = miniature ? 32 : 100;
    ctx.lineWidth = 0.8;
    for (let r = 0; r < rings; r++) {
      const latitude = Math.PI * (r + 1) / (rings + 1);
      // 先长出中部轮廓，再向两极铺开，避免所有线条同时淡入。
      const order = Math.abs(r - (rings - 1) / 2) / ((rings - 1) / 2);
      const reveal = ease((growth - order * 0.60) * 3);
      if (!reveal) continue;
      ctx.beginPath();
      for (let s = 0; s <= Math.ceil(segments * reveal); s++) {
        const longitude = Math.min(s, segments * reveal) / segments * Math.PI * 2;
        const faceting = 1 + 0.085 * Math.cos(longitude * 6 + latitude * 4 + clock * 0.2 * direction);
        const p = project(Math.sin(latitude) * Math.cos(longitude) * faceting * breadth,
          Math.cos(latitude) / squash, Math.sin(latitude) * Math.sin(longitude) * faceting * breadth,
          center, radius, spin);
        if (!s) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
      }
      ctx.strokeStyle = rgba(color, 0.24 + Math.sin(latitude) * 0.32);
      ctx.stroke();
      if (growth < 1 && reveal < 1 && r % 3 === 0) {
        const longitude = reveal * Math.PI * 2;
        const faceting = 1 + 0.085 * Math.cos(longitude * 6 + latitude * 4 + clock * 0.2 * direction);
        const tip = project(Math.sin(latitude) * Math.cos(longitude) * faceting * breadth,
          Math.cos(latitude) / squash, Math.sin(latitude) * Math.sin(longitude) * faceting * breadth,
          center, radius, spin);
        ctx.beginPath(); ctx.arc(tip.x, tip.y, 1.5, 0, Math.PI * 2);
        ctx.fillStyle = rgba(color, 0.8); ctx.fill();
      }
    }
    for (let m = 0; m < meridians; m++) {
      const longitude = m / meridians * Math.PI * 2;
      const reveal = ease((growth - m / meridians * 0.5) * 3);
      if (!reveal) continue;
      ctx.beginPath();
      for (let s = 0; s <= Math.ceil(meridianSegments * reveal); s++) {
        const latitude = Math.min(s, meridianSegments * reveal) / meridianSegments * Math.PI;
        const twist = longitude + Math.sin(latitude * 3 + clock * 0.15) * 0.18;
        const p = project(Math.sin(latitude) * Math.cos(twist) * breadth,
          Math.cos(latitude) / squash, Math.sin(latitude) * Math.sin(twist) * breadth,
          center, radius * 1.025, spin);
        if (!s) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
      }
      ctx.strokeStyle = rgba(color, 0.30);
      ctx.stroke();
    }
    const glow = ctx.createRadialGradient(center.x, center.y, 0, center.x, center.y, radius * 1.6);
    glow.addColorStop(0, rgba(color, 0.08 * growth)); glow.addColorStop(1, rgba(color, 0));
    ctx.fillStyle = glow; ctx.fillRect(center.x - radius * 2, center.y - radius * 2, radius * 4, radius * 4);
    // 外轨道使用倾斜的空间圆弧，为两个核心保留独立的轮廓和运动方向。
    for (let k = 0; k < 3; k++) {
      const reveal = ease((growth - k * 0.1) * 1.4);
      if (!reveal) continue;
      ctx.beginPath();
      for (let s = 0; s <= Math.ceil(orbitSegments * reveal); s++) {
        const a = Math.min(s, orbitSegments * reveal) / orbitSegments * Math.PI * 2;
        const p = project(Math.cos(a) * (1.25 + k * 0.12), Math.sin(a) * 0.35,
          Math.sin(a) * (1.1 + k * 0.1), center, radius, spin + k * 0.7);
        if (!s) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
      }
      ctx.strokeStyle = rgba(color, k ? 0.12 : 0.38); ctx.stroke();
    }
  }

  const landingRadius = (w, h) => Math.min(w * .225, h * .31);
  function landingLayout() {
    if (landingScene) {
      const rect = landingScene.getBoundingClientRect();
      return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2,
        radius: landingRadius(rect.width, rect.height) };
    }
    return { x: innerWidth / 2, y: innerHeight / 2, radius: Math.min(innerWidth * .255, innerHeight * .225) };
  }
  function draw(scene) {
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = `rgba(238,231,220,${scene.cover})`;
    ctx.fillRect(0, 0, width, height);
    const warmLine = warm, coolLine = cool;
    const { x: baseX, y: baseY, radius, growthA, growthB, distance, distanceB } = scene;
    const a = { x: baseX - radius * .60 * distance, y: baseY - radius * .50 * distance };
    const b = { x: baseX + radius * .56 * distanceB, y: baseY + radius * .59 * distanceB };
    const breathe = 1 + Math.sin(clock * 0.65) * 0.025;
    ctx.save();
    ctx.globalCompositeOperation = "multiply";
    orb(a, radius * breathe, warmLine, 1, growthA, scene.squashA);
    orb(b, radius * .86 / breathe, coolLine, -1, growthB, scene.squashB);
    const connectionColor = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
    connectionColor.addColorStop(0, rgba(warmLine, 0.11));
    connectionColor.addColorStop(0.5, "rgba(133,113,105,0.16)");
    connectionColor.addColorStop(1, rgba(coolLine, 0.15));
    // 连线从两端共同生长；相位差让“连接”保留微小的不一致。
    for (let i = 0; i < 28; i++) {
      const phase = i / 28 * Math.PI * 2;
      const tension = Math.sin(clock * 0.45 + phase) * radius * 0.14;
      const start = { x: a.x + Math.cos(phase) * radius * 0.45,
        y: a.y + Math.sin(phase) * radius * 0.6 };
      const end = { x: b.x + Math.cos(phase + 0.22) * radius * 0.45,
        y: b.y + Math.sin(phase + 0.22) * radius * 0.55 };
      const c1 = { x: start.x + radius * 0.65, y: start.y + tension };
      const c2 = { x: end.x - radius * 0.65, y: end.y - tension };
      const delay = i / 28 * 0.14;
      const pathGrowth = ease((scene.connection - delay) / (1 - delay));
      if (!pathGrowth) continue;
      // 未交汇时分别从两端生长，交汇后恢复整条曲线，首页沿用相同路径。
      const spans = pathGrowth === 1 ? [[0, 1]] : [[0, pathGrowth / 2], [1 - pathGrowth / 2, 1]];
      ctx.beginPath();
      for (const [from, to] of spans) {
        const steps = Math.max(1, Math.ceil((to - from) * 50));
        for (let s = 0; s <= steps; s++) {
          const p = bezier(start, c1, c2, end, from + (to - from) * s / steps);
          if (!s) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
        }
      }
      ctx.strokeStyle = connectionColor; ctx.lineWidth = 0.7; ctx.stroke();
      const travel = (clock * (i % 2 ? 0.075 : -0.06) + i / 28 + 1000) % 1;
      if (pathGrowth === 1 || travel < pathGrowth / 2 || travel > 1 - pathGrowth / 2) {
        const p = bezier(start, c1, c2, end, travel);
        ctx.beginPath(); ctx.arc(p.x, p.y, i % 5 ? 1.15 : 2, 0, Math.PI * 2);
        ctx.fillStyle = rgba(i % 2 ? coolLine : warmLine, 0.75); ctx.fill();
      }
    }
    // 少量轨道碎片属于次要动作，避免持续噪点争夺标题和入口的注意力。
    for (let i = 0; i < 36; i++) {
      const angle = i * 2.39996 + clock * 0.045 * (i % 2 ? 1 : -1);
      const orbit = radius * (1.45 + i % 5 * 0.17);
      const x = baseX + Math.cos(angle) * orbit;
      const y = baseY + Math.sin(angle) * orbit * 0.72;
      ctx.save(); ctx.translate(x, y); ctx.rotate(angle + clock * 0.06);
      ctx.strokeStyle = rgba(i % 2 ? warmLine : coolLine, 0.17 * Math.min(growthA, growthB));
      ctx.strokeRect(-2, -2, 4 + i % 3 * 2, 4 + i % 3 * 2); ctx.restore();
    }
    ctx.restore();
  }
  function bezier(a, b, c, d, t) {
    const u = 1 - t;
    return { x: u ** 3 * a.x + 3 * u * u * t * b.x + 3 * u * t * t * c.x + t ** 3 * d.x,
      y: u ** 3 * a.y + 3 * u * u * t * b.y + 3 * u * t * t * c.y + t ** 3 * d.y };
  }
  function sizeOverlay() {
    width = innerWidth;
    height = innerHeight;
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    const pixelWidth = Math.round(width * dpr), pixelHeight = Math.round(height * dpr);
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  let idleFrame = 0, idleLast = 0, onScreen = true, hovering = false, prepareUntil = 0;
  let distanceA = 1, distanceB = 1, velocityA = 0, velocityB = 0, squeeze = 0, squeezeVelocity = 0;
  const paused = () => reducedMotion.matches || document.documentElement.classList.contains("visual-paused");
  function sizeLanding() {
    if (!landingScene || cinematicActive) return;
    const rect = landingScene.getBoundingClientRect();
    width = rect.width; height = rect.height;
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    const pixelWidth = Math.max(1, Math.round(width * dpr)), pixelHeight = Math.max(1, Math.round(height * dpr));
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth; canvas.height = pixelHeight;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function drawLanding() {
    if (!landingScene || cinematicActive || !width || !height) return;
    draw({ x: width / 2, y: height / 2, radius: landingRadius(width, height),
      distance: distanceA, distanceB, growthA: 1, growthB: 1, connection: 1,
      squashA: 1 + squeeze, squashB: 1 + squeeze * .8, cover: 0 });
  }
  function idleTick(now) {
    idleFrame = 0;
    if (!landingScene || cinematicActive || document.hidden || !onScreen || paused()) { idleLast = 0; return; }
    const dt = idleLast ? Math.min((now - idleLast) / 1000, .032) : 0;
    idleLast = now; clock += dt;
    const target = hovering ? now < prepareUntil ? 1.04 : .85 : 1;
    // 保留当前速度，移入、移出与连续点击都从当前姿势继续收束。
    velocityA += ((target - distanceA) * 38 - velocityA * 10) * dt;
    distanceA += velocityA * dt;
    velocityB += ((distanceA - distanceB) * 32 - velocityB * 9) * dt;
    distanceB += velocityB * dt;
    squeezeVelocity += (-squeeze * 75 - squeezeVelocity * 10) * dt;
    squeeze += squeezeVelocity * dt;
    drawLanding();
    idleFrame = requestAnimationFrame(idleTick);
  }
  function syncLanding() {
    cancelAnimationFrame(idleFrame); idleFrame = 0; idleLast = 0;
    if (!landingScene || cinematicActive) return;
    canvas.hidden = false;
    sizeLanding(); drawLanding();
    if (!document.hidden && onScreen && !paused()) idleFrame = requestAnimationFrame(idleTick);
  }
  if (landingScene) {
    landingScene.addEventListener("pointerenter", event => {
      if (event.pointerType !== "mouse" || paused()) return;
      hovering = true; prepareUntil = performance.now() + 80;
    });
    landingScene.addEventListener("pointerleave", () => { hovering = false; prepareUntil = 0; });
    landingScene.addEventListener("pointerdown", () => {
      if (!paused()) squeezeVelocity = Math.min(squeezeVelocity + .8, 1.4);
    });
    new ResizeObserver(syncLanding).observe(landingScene);
    new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; syncLanding(); }).observe(landingScene);
    new MutationObserver(syncLanding).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    reducedMotion.addEventListener("change", syncLanding);
    document.addEventListener("visibilitychange", syncLanding);
    addEventListener("pageshow", syncLanding);
    addEventListener("pagehide", () => { cancelAnimationFrame(idleFrame); idleFrame = 0; });
  }
  window.uiRelationVisual = {
    canvas, ctx, landingLayout,
    sphere(targetCanvas, kind, time = 3.2) {
      const sphereContext = targetCanvas.getContext("2d");
      if (!sphereContext) return;
      const rect = targetCanvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const previous = { ctx, clock };
      try {
        const dpr = Math.min(devicePixelRatio || 1, 1.5);
        const pixelWidth = Math.round(rect.width * dpr), pixelHeight = Math.round(rect.height * dpr);
        if (targetCanvas.width !== pixelWidth || targetCanvas.height !== pixelHeight) {
          targetCanvas.width = pixelWidth; targetCanvas.height = pixelHeight;
        }
        ctx = sphereContext; clock = time;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, rect.width, rect.height);
        // 数据图只取原始双球各自的线框，刻度数值由独立SVG编码。
        orb({ x: rect.width / 2, y: rect.height / 2 }, Math.min(rect.width, rect.height) * .29,
          kind === "cool" ? cool : warm, kind === "cool" ? -1 : 1, 1, 1);
      } finally {
        ctx = previous.ctx; clock = previous.clock;
      }
    },
    guide(targetCanvas, progress, elapsed = 0) {
      const guideContext = targetCanvas.getContext("2d");
      if (!guideContext) return;
      const previous = { ctx, clock };
      try {
        const size = 84, dpr = Math.min(devicePixelRatio || 1, 1.5);
        if (targetCanvas.width !== Math.round(size * dpr)) {
          targetCanvas.width = Math.round(size * dpr);
          targetCanvas.height = Math.round(size * dpr);
        }
        ctx = guideContext; clock = 3.2 + progress * 8 + elapsed;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, size, size);
        // 共用首页线框模型；公转独立于滚动，路径位置仍由滚动决定。
        const angle = .78 + elapsed * .55;
        const ox = Math.cos(angle) * 13, oy = Math.sin(angle) * 10;
        ctx.beginPath(); ctx.ellipse(42, 42, 25, 17, .35, 0, Math.PI * 2);
        ctx.strokeStyle = rgba(warm, .13); ctx.lineWidth = .6; ctx.stroke();
        orb({ x: 42 - ox, y: 42 - oy }, 18, warm, 1, 1, 1, true);
        orb({ x: 42 + ox, y: 42 + oy }, 15.5, cool, -1, 1, 1, true);
      } finally {
        ctx = previous.ctx; clock = previous.clock;
      }
    },
    preview(targetCanvas, pose, time) {
      if (cinematicActive) return;
      const previewContext = targetCanvas.getContext("2d");
      if (!previewContext) return;
      const rect = targetCanvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const previous = { ctx, width, height, clock };
      try {
        const dpr = Math.min(devicePixelRatio || 1, 1.5);
        const pixelWidth = Math.round(rect.width * dpr), pixelHeight = Math.round(rect.height * dpr);
        if (targetCanvas.width !== pixelWidth || targetCanvas.height !== pixelHeight) {
          targetCanvas.width = pixelWidth; targetCanvas.height = pixelHeight;
        }
        ctx = previewContext; width = rect.width; height = rect.height; clock = time;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        // 局部演示共享球体、投影与线框生长，不再引入另一套几何造型。
        const centerX = width * (0.5 + (pose.x || 0));
        const centerY = height * (0.5 + (pose.y || 0));
        // 包络包含最大蓄力间距、透视轨道、碎片与1.35倍姿势；先统一适配再播放，避免逐帧缩放抽动。
        const padding = 10;
        const baseRadius = Math.max(1, Math.min((width * .38 - padding) / 2.85, (height * .41 - padding) / 1.92));
        draw({ x: centerX, y: centerY,
          radius: baseRadius * (pose.scale || 1),
          distance: pose.distance ?? 1, distanceB: pose.distanceB ?? 1,
          growthA: pose.growthA ?? 1, growthB: pose.growthB ?? 1,
          squashA: pose.squashA ?? 1, squashB: pose.squashB ?? 1,
          connection: pose.connection ?? 1, cover: 0 });
      } finally {
        ctx = previous.ctx; width = previous.width; height = previous.height; clock = previous.clock;
      }
    },
    begin(container) {
      cancelAnimationFrame(idleFrame); idleFrame = 0; idleLast = 0;
      cinematicActive = true;
      clock = 3.2;
      container.prepend(canvas);
      canvas.hidden = false;
      sizeOverlay();
    },
    render(scene, dt) {
      if (!cinematicActive) return;
      sizeOverlay();
      clock += Math.max(0, dt);
      draw(scene);
    },
    end() {
      cinematicActive = false;
      canvas.hidden = !landingScene;
      canvasParent.insertBefore(canvas, canvasNext);
      distanceA = distanceB = 1; velocityA = velocityB = squeeze = squeezeVelocity = 0;
      hovering = false; prepareUntil = 0;
      syncLanding();
    }
  };
  syncLanding();
})();

;
(() => {
  "use strict";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const toggle = document.getElementById("motionToggle");
  let paused = false;
  function syncMotion() {
    const stopped = paused || reduced.matches;
    document.documentElement.classList.toggle("visual-paused", stopped);
    if (!toggle) return;
    toggle.disabled = reduced.matches;
    toggle.setAttribute("aria-pressed", String(stopped));
    toggle.textContent = reduced.matches ? "已减少动态" : paused ? "播放动画" : "暂停动画";
  }
  toggle?.addEventListener("click", () => { paused = !paused; syncMotion(); });
  reduced.addEventListener("change", syncMotion);
  syncMotion();
  // 保留旧分享链接；路径仍相对当前站点，兼容 GitHub Pages 子目录。
  if (document.body.dataset.page === "home") {
    if (location.hash === "#play") location.replace("game.html");
    const previousSections = { "how-to-play": "rules", concept: "concept", research: "research",
      system: "system", motion: "motion", flow: "rules", process: "process", deliverables: "deliverables" };
    const target = previousSections[location.hash.slice(1)];
    if (target) location.replace(`about.html#${target}`);
  }
})();

;
(() => {
  "use strict";
  const overlay = document.getElementById("introOverlay");
  const visual = window.uiRelationVisual;
  const canvas = visual?.canvas;
  const skip = document.getElementById("introOverlaySkip");
  const replayButtons = [...document.querySelectorAll("#introReplay, #replayWholeIntro")];
  const background = new Set();
  if (!overlay || !canvas || !skip || !replayButtons.length) return;
  const ctx = visual.ctx;
  if (!ctx) return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const duration = 6;
  const warm = "#b85b44", cool = "#406a74", ink = "#2d2925";
  let w = 1, h = 1, active = false, raf = 0, startedAt = 0, hiddenAt = 0;
  let elapsed = 0, previousElapsed = 0, opener;
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const smooth = (v) => { const x = clamp(v); return x * x * (3 - 2 * x); };
  const cubicOut = (v) => 1 - (1 - clamp(v)) ** 3;
  // 使用固定种子，重播保持相同构图，不在逐帧绘制中随机闪烁。
  const waveParticles = Array.from({ length: 176 }, (_, i) => ({
    angle: i * 2.399963,
    lag: i % 4 === 3 ? 0.16 + (i % 7) * 0.018 : (i % 5) * 0.012,
    speed: 1 + Math.sin(i * 2.17) * 0.045,
    size: 0.85 + ((i * 7) % 9) / 8 * 0.8,
    warm: i % 2 === 0
  }));

  function wavePoint(particle, age, unit) {
    const radius = unit * (0.018 + cubicOut(age / 1.18) * 0.78) * particle.speed;
    const angle = particle.angle + Math.sin(age * 1.45) * 0.16;
    const px = Math.cos(angle) * radius, py = Math.sin(angle) * radius * 0.58;
    return { x: px * 0.9553 + py * 0.2955, y: py * 0.9553 - px * 0.2955 };
  }


  function resize() {
    w = innerWidth; h = innerHeight;
    if (active) draw(elapsed);
  }

  function draw(t) {
    const mobile = w < 700, unit = Math.min(w, h);
    const growthA = 0.14 + 0.86 * smooth(t / 1.05);
    const growthB = 0.06 + 0.94 * smooth((t - 0.12) / 1.08);
    const connection = smooth((t - 0.55) / 1.45);
    const prepare = smooth((t - 1.2) / 0.28);
    const rush = smooth((t - 1.48) / 0.52);
    const recoilAge = Math.max(0, t - 2);
    const rebound = (lag) => {
      const age = t - 2 - lag;
      return age > 0 ? Math.sin(age * 9) * Math.exp(-age * 2.9) : 0;
    };
    const recoilA = rebound(0), recoilB = rebound(0.09);
    const settle = smooth((t - 3.2) / 2.3);
    const landing = visual.landingLayout();
    const radius = unit * 0.48 * (1 - settle) + landing.radius * settle;
    const arc = Math.sin(settle * Math.PI);
    const x = w * 0.5 * (1 - settle) + landing.x * settle + arc * unit * 0.025;
    const y = h * 0.5 * (1 - settle) + landing.y * settle - arc * unit * 0.07;
    const opening = smooth((t - 4.4) / 1.1);
    const separation = (1.45 + prepare * 0.20) * (1 - rush) + 0.48 * rush;
    const distance = (separation + recoilA * 0.20) * (1 - settle) + settle;
    const distanceB = (separation + recoilB * 0.17) * (1 - settle) + settle;
    const squashA = 1 - Math.sin(rush * Math.PI) * 0.10 + recoilA * 0.09 * (1 - settle);
    const squashB = 1 - Math.sin(rush * Math.PI) * 0.08 + recoilB * 0.08 * (1 - settle);
    // 生长只改变同一模型的可见线段；结尾参数全部归一，沿用首页的旋转时钟。
    visual.render({ x, y, radius, distance, distanceB, squashA, squashB,
      growthA, growthB, connection, cover: 1 - opening }, t - previousElapsed);
    previousElapsed = t;

    ctx.save();
    if (t > 2 && t < 3.9) {
      // 两球连接的交汇处发出粒子前沿，延迟的碎粒跟随同一弧线，没有实体圆环。
      const originX = x + radius * (-0.60 * distance + 0.56 * distanceB) / 2;
      const originY = y + radius * (-0.50 * distance + 0.59 * distanceB) / 2;
      const count = mobile ? 112 : waveParticles.length;
      for (let i = 0; i < count; i++) {
        const particle = waveParticles[i];
        const age = recoilAge - particle.lag;
        if (age <= 0 || age >= 1.6) continue;
        const opacity = smooth(age / 0.075) * (1 - smooth((age - 0.46) / 1.14));
        const point = wavePoint(particle, age, unit);
        const tail = wavePoint(particle, Math.max(0, age - 0.035), unit);
        const color = particle.warm ? warm : cool;
        ctx.globalAlpha = opacity * 0.45;
        ctx.strokeStyle = color; ctx.lineWidth = particle.size * 0.65;
        ctx.beginPath(); ctx.moveTo(originX + tail.x, originY + tail.y);
        ctx.lineTo(originX + point.x, originY + point.y); ctx.stroke();
        ctx.globalAlpha = opacity * 0.92; ctx.fillStyle = color;
        ctx.beginPath(); ctx.arc(originX + point.x, originY + point.y,
          particle.size * (1.1 + 0.3 * Math.exp(-age * 3)), 0, Math.PI * 2); ctx.fill();
      }
    }
    const typeSize = unit * (mobile ? 0.32 : 0.31);
    ctx.font = `400 ${typeSize}px Impact, "Arial Narrow", sans-serif`;
    ctx.textBaseline = "middle"; ctx.textAlign = "center";
    const typeOpacity = 1 - smooth((t - 1.55) / 0.85);
    ctx.globalAlpha = typeOpacity;
    const letterGap = unit * (0.37 * (1 - rush) + 0.22 * rush);
    ctx.fillStyle = ink;
    ctx.fillText("YOU", w * 0.5 - letterGap * (mobile ? 0.6 : 0.95), h * 0.5 - (mobile ? unit * 0.2 : 0));
    ctx.fillStyle = warm;
    ctx.fillText("I", w * 0.5 + letterGap * (mobile ? 0.75 : 1.05), h * 0.5 + (mobile ? unit * 0.25 : 0));
    ctx.globalAlpha = typeOpacity * rush;
    ctx.font = `italic ${typeSize * 0.62}px Georgia, serif`; ctx.fillStyle = cool;
    ctx.fillText("&", w * 0.5 + unit * 0.055, h * 0.5);
    ctx.restore();
    overlay.dataset.phase = t < 1.2 ? "生长" : t < 1.48 ? "蓄力" : t < 2 ? "牵引" : t < 3.2 ? "粒子扩散" : "收束";
  }

  const soundMarks = [
    { at: .12, name: "pose" },
    { at: 1.2, name: "motion-prepare" },
    { at: 1.48, name: "motion-pull", accentMs: 260, durationMs: 520 },
    { at: 2, name: "motion-land" },
    { at: 4.15, name: "motion-settle", accentMs: 180, durationMs: 420 },
    { at: 5.5, name: "ack", gain: .65 }
  ];
  let soundAt = 0;
  function tick(now) {
    raf = 0;
    if (!active || document.hidden) return;
    // 时间轴使用真实经过时间，掉帧只跳过中间帧，不把6秒动画拖成长等待。
    elapsed = (now - startedAt) / 1000;
    for (const cue of soundMarks) if (cue.at > soundAt && cue.at <= elapsed && elapsed - cue.at < .15) {
      window.uiSiteAudio?.play(cue.name, { ...cue, scope: "intro", accentMs: Math.max(0, (cue.accentMs || 0) - (elapsed - cue.at) * 1000) });
    }
    soundAt = elapsed;
    if (elapsed >= duration) { draw(duration); finish(); return; }
    draw(elapsed);
    raf = requestAnimationFrame(tick);
  }
  function finish() {
    window.uiSiteAudio?.cancel("intro");
    active = false; cancelAnimationFrame(raf); raf = 0;
    try { visual.end(); }
    finally {
      overlay.hidden = true;
      background.forEach((element) => { element.inert = false; });
      background.clear();
      document.documentElement.classList.remove("intro-running");
    }
    opener?.focus({ preventScroll: true });
  }
  function play(event) {
    if (active || reduced.matches || document.documentElement.classList.contains("visual-paused")) return;
    // 结束后回到发起重播的章节，保留阅读位置和分享锚点。
    opener = event.currentTarget;
    window.uiSiteAudio?.cancel("intro"); soundAt = 0;
    active = true; elapsed = 0; previousElapsed = 0; hiddenAt = 0;
    overlay.hidden = false;
    // 全屏播放期间，页脚、跨栏快捷键与固定控件也应退出键盘顺序。
    for (const sibling of overlay.parentElement.children) {
      if (sibling === overlay || sibling.inert || sibling.matches("script, style, link")) continue;
      sibling.inert = true;
      background.add(sibling);
    }
    document.documentElement.classList.add("intro-running");
    visual.begin(overlay);
    resize(); startedAt = performance.now(); draw(0);
    skip.focus({ preventScroll: true });
    cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
  }
  skip.addEventListener("click", () => { finish(); window.uiSiteAudio?.play("pause"); });
  document.getElementById("introPlay")?.addEventListener("click", () => {
    finish();
    location.href = "game.html";
  });
  replayButtons.forEach((button) => button.addEventListener("click", play));
  document.addEventListener("keydown", (event) => {
    if (active && event.key === "Escape") { event.preventDefault(); finish(); }
  });
  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", () => {
    if (!active) return;
    if (document.hidden) { hiddenAt = performance.now(); cancelAnimationFrame(raf); raf = 0; window.uiSiteAudio?.cancel("intro"); }
    else {
      if (hiddenAt) startedAt += performance.now() - hiddenAt;
      hiddenAt = 0; raf = requestAnimationFrame(tick);
    }
  });
  function syncMotionPreference() {
    const stopped = reduced.matches || document.documentElement.classList.contains("visual-paused");
    if (stopped && active) finish();
    replayButtons.forEach((button) => { button.disabled = stopped; });
  }
  new MutationObserver(syncMotionPreference).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  reduced.addEventListener("change", syncMotionPreference);
  syncMotionPreference();
})();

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
(function (root) {
  "use strict";

  const content = root.uiMatchContent;
  const rules = root.uiMatchRules;
  if (!content || !rules) throw new Error("首页演示需要先加载现有游戏内容与规则。");

  function freeze(value) {
    if (value && typeof value === "object" && !Object.isFrozen(value)) {
      Object.values(value).forEach(freeze);
      Object.freeze(value);
    }
    return value;
  }
  const clone = value => JSON.parse(JSON.stringify(value));
  const label = id => id === "advance" ? "下一单" : content.actionLabels[id];
  const choices = (view, selected) => view.actor === "player" || view.phase === "deal-end"
    ? view.legalActions.filter(id => id !== "offer").map(id => ({ id, label: label(id), selected: id === selected }))
    : [];

  function scene(id, seed, firstLeader) {
    // 固定种子只规定公开演示片段；真实游戏仍使用原有的随机对局。
    const match = rules.createMatch({ opponent: id, trait: "question", seed, firstLeader });
    const messages = [];
    function collect() {
      const view = match.getView();
      for (const event of match.drainEvents()) {
        if (event.type === "dialogue" && event.situation !== "offer") messages.push({ side: "ai", text: event.text });
        else if (event.type === "offer") messages.push({
          side: event.leader === "player" ? "player" : "ai",
          text: event.text || view.item.description,
        });
      }
    }
    collect();
    function frame(key, caption, selectedAction = null, focusQuote = "") {
      const view = match.getView();
      return { key, caption, view, messages: clone(messages), choices: choices(view, selectedAction), selectedAction,
        focusQuote: focusQuote || messages.at(-1)?.text || "" };
    }
    function act(action) {
      if (action.type !== "offer") messages.push({ side: "player", text: label(action.type) });
      match.act(action);
      collect();
    }
    function step() { match.stepAI(); collect(); }
    return { match, frame, act, step };
  }

  const lin = scene("lin", 87, "opponent");
  const linFrames = [lin.frame("select", "选一位交易对手"), lin.frame("greeting", "从一句问候开始")];
  lin.step();
  linFrames.push(lin.frame("offer", "先看对方怎么说"));
  linFrames.push(lin.frame("decision", "再看一处细节", "challenge", content.actionLabels.challenge));
  lin.act({ type: "challenge" });
  linFrames.push(lin.frame("feedback", "说法之外，还有实拍", null, lin.match.getView().item.truth));

  const cheng = scene("cheng", 5, "player");
  const chengFrames = [cheng.frame("select", "选一位交易对手"), cheng.frame("greeting", "这次，换你当卖家")];
  const keyboard = cheng.match.getView().hand.findIndex(card => card.itemId === "keyboard");
  const keyboardGrade = cheng.match.getView().hand[keyboard].bottom;
  cheng.act({ type: "offer", cardIndex: keyboard, claim: keyboardGrade });
  chengFrames.push(cheng.frame("offer", "挂出你的旧物"));
  cheng.step();
  chengFrames.push(cheng.frame("decision", "价格，也是一轮试探", "concede"));
  cheng.act({ type: "concede" });
  const chengView = cheng.match.getView();
  chengFrames.push(cheng.frame("feedback", "让一步，接着谈", null,
    `${((chengView.priceLevel + 1) * chengView.unit).toFixed(1)} → ${(chengView.priceLevel * chengView.unit).toFixed(1)} 枚`));

  const xu = scene("xu", 36, "opponent");
  const xuFrames = [xu.frame("select", "选一位交易对手"), xu.frame("greeting", "有些回应，留得很短")];
  xu.step();
  xuFrames.push(xu.frame("offer", "看过描述，再谈条件"));
  xuFrames.push(xu.frame("decision", "要一份担保", "raise", content.actionLabels.raise));
  xu.act({ type: "raise" });
  xu.step();
  xuFrames.push(xu.frame("feedback", "条件变了，决定仍在你", null, xu.match.getView().utterance.text));

  // 只公开 getView() 的玩家视角，不保存引擎实例、隐藏底或整局复盘。
  root.uiHomeDemos = freeze({
    schemaVersion: 1,
    characters: [["lin", linFrames], ["cheng", chengFrames], ["xu", xuFrames]].map(([id, frames]) => ({
      id, name: content.opponents[id].name, bio: content.opponents[id].description,
      portrait: `assets/opponents-${id}.webp`, frames,
    })),
  });
})(typeof globalThis !== "undefined" ? globalThis : this);

;
(() => {
  "use strict";
  const story = document.getElementById("game-demo");
  const deck = document.getElementById("phoneDeck");
  const characters = window.uiHomeDemos?.characters;
  if (!story || !deck || characters?.length !== 3) return;
  const content = window.uiMatchContent;
  const escape = value => String(value ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
  const clamp = value => Math.max(0, Math.min(1, value));
  const smooth = value => { const x = clamp(value); return x * x * (3 - 2 * x); };
  const mix = (a, b, t) => a + (b - a) * t;
  const amount = value => Number(value || 0).toFixed(1);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const narrow = matchMedia("(max-width: 900px)");
  const short = matchMedia("(max-height: 650px)");
  const title = document.getElementById("showcaseTitle");
  const quote = document.getElementById("showcaseQuote");
  const speaker = document.getElementById("showcaseSpeaker");
  const caption = document.getElementById("showcaseCaption");
  const portrait = document.getElementById("showcasePortrait");
  const focusChoices = document.getElementById("showcaseFocusChoices");
  const playback = document.getElementById("showcasePlayback");
  const jumps = [...story.querySelectorAll("[data-demo-jump]")];
  const manual = [2,2,2];
  let staticMode = false, pending = 0, progress = 0, start = 0, travel = 1;
  let timer = 0, sceneKey = "", autoFrame = 0, pickedPerson = 0, inView = false, autoplay = false;
  const durations = [2200, 1600, 2800, 2600, 4000];
  const titles = ["多看一处细节。", "价格，还能谈。", "一句担保，够吗？"];
  const subtitles = ["追问实拍", "砍价让价", "要求担保"];
  function icon(id) {
    const item = content.items.find(item => item.id === id);
    return item ? `<svg viewBox="0 0 36 36" aria-hidden="true"><path d="${escape(item.iconPath)}"/></svg>` : "";
  }
  function selectScreen(selected) {
    return `<div class="demo-preparing"><small>轮流当买卖双方 · 最多 5 单</small><h3>选一位交易对手</h3><div class="demo-person-picker">${characters.map(person => `<div class="demo-person-option${person.id === selected ? " is-picked" : ""}"><img src="${person.portrait}" width="160" height="160" alt="" loading="lazy" decoding="async"><b>${escape(person.name)}</b><p>${escape(person.bio)}</p></div>`).join("")}</div><p class="demo-trait-label">你的特质</p><div class="demo-traits">${Object.values(content.traits).map(trait => `<span>${escape(trait.name)}</span>`).join("")}</div><p class="demo-fake-start">开始对局</p></div>`;
  }
  const artifacts = document.getElementById("showcaseArtifacts");
  artifacts.innerHTML = characters.map((person, index) => {
    const item = person.frames[2].view.item;
    return `<div class="showcase-object" data-object="${index}">${icon(item.id)}<span>${escape(item.name)}</span></div>`;
  }).join("");
  function frameScreen(person, frame) {
    const v = frame.view;
    const item = v.item ? `<div class="demo-item">${icon(v.item.id)}<div><small>挂出旧物 / ${v.leader === "player" ? "你是卖家" : "你是买家"}</small><h3>${escape(v.item.name)}</h3><p>${escape(v.item.description)}</p><span class="demo-price">${amount((v.priceLevel || v.claim) * v.unit)} 枚${v.multiplier > 1 ? ` · 担保 ×${v.multiplier}` : ""}</span>${v.item.truth ? `<div class="demo-truth"><b>实拍</b><p>${escape(v.item.truth)}</p></div>` : ""}</div></div>` : v.hand.length ? `<div class="demo-hand">${v.hand.map(card => `<span>${icon(card.itemId)}<b>${escape(card.name)}</b></span>`).join("")}</div>` : "";
    const messages = frame.messages.slice(-3).map(message => `<p class="demo-message" data-side="${escape(message.side)}">${escape(message.text)}</p>`).join("");
    const waiting = v.phase === "deal-end" ? "本单已结算" : v.actor === "player" ? "选一件旧物" : "对方正在输入 · · ·";
    const choices = frame.choices.length ? frame.choices.map(choice => `<span class="demo-choice${choice.selected ? " is-selected" : ""}">${escape(choice.label)}</span>`).join("") : `<span class="demo-waiting">${waiting}</span>`;
    return `<div class="demo-contact"><span class="demo-back" aria-hidden="true">‹</span><img src="${person.portrait}" width="40" height="40" alt="" loading="lazy" decoding="async"><div><strong>${escape(person.name)}</strong><small>${v.phase === "deal-end" ? "本单已结算" : v.actor === "player" ? "轮到你了" : "等待对方"}</small></div><span class="demo-dots" aria-label="第1单，共5单">●····</span></div><div class="demo-wallet"><span>${v.leader === "player" ? "你是卖家" : "你是买家"}</span><span>你 <b>${amount(v.wallets.player)}</b>　对方 <b>${amount(v.wallets.opponent)}</b></span></div><div class="demo-conversation">${item}<div class="demo-messages">${messages}</div></div><div class="demo-readonly-actions">${choices}</div>`;
  }
  deck.replaceChildren();
  const phones = characters.map((person,index) => {
    const phone = document.createElement("article");
    phone.className = "demo-phone"; phone.dataset.demoPerson = person.id;
    phone.setAttribute("aria-label",`${person.name}的游戏片段`);
    phone.innerHTML = `<div class="demo-person-meta"><strong>${escape(person.name)}</strong><span>${subtitles[index]}</span></div><div class="demo-device"><div class="demo-device-inner"><div class="demo-os-bar" aria-hidden="true"><span>9:41</span><i></i><span>▰</span></div><div class="demo-screen" data-phone-screen></div><span class="demo-home-indicator" aria-hidden="true"></span></div></div><div class="demo-phone-stepper"><button type="button" data-demo-prev aria-label="${escape(person.name)}的上一步">←</button><span data-demo-counter></span><button type="button" data-demo-next aria-label="${escape(person.name)}的下一步">→</button></div>`;
    deck.append(phone);
    return { element:phone, screen:phone.querySelector("[data-phone-screen]"), previous:phone.querySelector("[data-demo-prev]"), next:phone.querySelector("[data-demo-next]"), counter:phone.querySelector("[data-demo-counter]"), cache:"" };
  });
  function render(index, frameIndex, picked = characters[index].id) {
    const person = characters[index], phone = phones[index], frame = person.frames[frameIndex];
    const key = `${frame.key}-${picked}`;
    if (phone.cache === key) return;
    phone.cache = key;
    phone.element.dataset.frameKey = frame.key;
    phone.screen.classList.toggle("is-select-screen", frameIndex === 0);
    phone.screen.innerHTML = frameIndex === 0 ? selectScreen(picked) : frameScreen(person, frame);
    phone.element.dataset.demoFrame = String(frameIndex);
    // 准备页使用单一容器，避免把游戏屏幕的四行网格套到人物选择上。
    phone.screen.style.display = frameIndex === 0 ? "block" : "";
    phone.counter.textContent = `${frameIndex + 1} / ${person.frames.length} · ${frame.caption}`;
    phone.previous.disabled = frameIndex === 0;
    phone.next.disabled = frameIndex === person.frames.length - 1;
  }
  function personPose(x,y,scale,opacity,angle=0) { return {x,y,scale,opacity,angle}; }
  function poses(mode,active) {
    if (narrow.matches) return characters.map((_,index) => personPose(0,0,1,index === active ? 1 : 0));
    const spread = Math.min(innerWidth * .245,342);
    if (mode === "select") return [personPose(0,7,1,1),personPose(0,35,.9,0),personPose(0,55,.84,0)];
    // 短桌面视口上抬扇形辅机，保留手机尺寸并避开底部人物与播放操作。
    const fanLift = innerHeight <= 780 ? 32 : 0;
    if (mode === "fan" || mode === "finish") return [personPose(-spread,25-fanLift,.94,1,-4),personPose(0,0,1,1),personPose(spread,37-fanLift,.94,1,4)];
    const x = Math.min(innerWidth * .13,220);
    let behind=0;
    return characters.map((_,index) => index === active ? personPose(x,0,1,1) : personPose(x+230+(behind++)*160,35+behind*16,.84-behind*.06,1,3+behind));
  }
  function currentState(p) {
    if (p < .14) return {mode:"select",active:0};
    if (p < .27) return {mode:"fan",active:0};
    if (p < .88) { const n=(p-.27)/.61*3,active=Math.min(2,Math.floor(n)); return {mode:"focus",active}; }
    return {mode:"finish",active:2};
  }
  // 只在相邻关键姿势间内插，正反滚共享同一个坐标函数，不排队追赶旧动作。
  function poseFor(p,state) {
    const anchors=[{at:0,mode:"select",active:0},{at:.10,mode:"select",active:0},{at:.21,mode:"fan",active:0},{at:.27,mode:"fan",active:0},{at:.32,mode:"focus",active:0},{at:.455,mode:"focus",active:0},{at:.50,mode:"focus",active:1},{at:.66,mode:"focus",active:1},{at:.705,mode:"focus",active:2},{at:.87,mode:"focus",active:2},{at:.96,mode:"finish",active:2},{at:1,mode:"finish",active:2}];
    if (narrow.matches) {
      // 窄屏只显示当前人物，切换时保留一套清晰文字。
      return poses(state.mode,state.active);
    }
    const end=anchors.findIndex(anchor=>anchor.at>=p);
    const a=anchors[Math.max(0,end-1)],b=anchors[Math.max(0,end)];
    const t=a===b ? 0 : smooth((p-a.at)/(b.at-a.at));
    const from=poses(a.mode,a.active),to=poses(b.mode,b.active);
    return from.map((pose,index)=>Object.fromEntries(Object.keys(pose).map(key=>[key,mix(pose[key],to[index][key],t)])));
  }
  function isPlaying() { return autoplay && !staticMode && !document.hidden && inView && currentState(progress).mode !== "finish"; }
  function updatePlayback() {
    playback.setAttribute("aria-pressed",String(autoplay));
    playback.innerHTML=autoplay ? '暂停播放 <span aria-hidden="true">Ⅱ</span>' : '自动播放片段 <span aria-hidden="true">▷</span>';
  }
  function clearTimer() { clearTimeout(timer); timer = 0; }
  function queueFrame() {
    clearTimer();
    const state = currentState(progress);
    if (!isPlaying() || state.mode === "finish") return;
    timer = setTimeout(() => {
      timer = 0;
      if (!isPlaying()) return;
      if (state.mode === "select") pickedPerson = (pickedPerson + 1) % characters.length;
      else autoFrame = autoFrame >= 4 ? 2 : autoFrame + 1;
      applyProgress();
      queueFrame();
    }, durations[autoFrame]);
  }
  function applyProgress() {
    pending=0;
    if (staticMode) return;
    const nextProgress=clamp((scrollY-start)/travel);
    if (autoplay && Math.abs(nextProgress-progress)>.002) {
      autoplay=false;clearTimer();updatePlayback();
    }
    progress=nextProgress;
    const state=currentState(progress),pose=poseFor(progress,state);
    const nextKey = `${state.mode}-${state.active}`;
    const entered = nextKey !== sceneKey;
    if (entered) {
      sceneKey = nextKey;
      // 展开阶段已经出现商品，聚焦时接着谈，不倒退到空白的问候页。
      autoFrame = state.mode === "select" ? 0 : state.mode === "finish" ? 4 : 2;
      pickedPerson = 0;
    }
    if (!autoplay) {
      const part=clamp(((progress-.27)/.61*3)-state.active);
      autoFrame=state.mode==="select" ? 0 : state.mode==="finish" ? 4 : state.mode==="fan" ? 2 : 2+Math.min(2,Math.floor(part*3));
      pickedPerson=Math.min(2,Math.floor(progress/.14*3));
    }
    story.dataset.scene=state.mode==="focus" ? characters[state.active].id : state.mode;
    // 三机移向首个人物的过程中仍保留紧凑标题，避免文字先于手机位置切换。
    story.dataset.headingLayout=state.mode==="fan" || state.mode==="finish" || state.mode==="focus" && progress<.32 ? "compact" : "full";
    story.dataset.playing=String(isPlaying());
    story.style.setProperty("--story-p",String(progress));
    title.textContent=state.mode==="select" ? "先选一个人。" : state.mode==="fan" || state.mode==="finish" ? "三个人，三种回应。" : titles[state.active];
    characters.forEach((person,index)=>{
      const frame=state.mode==="select" ? 0 : state.mode==="fan" ? autoFrame : state.mode==="finish" ? 4 : index<state.active ? 4 : index===state.active ? autoFrame : 2;
      render(index,frame,state.mode==="select" ? characters[pickedPerson].id : person.id);
      const phone=phones[index].element,p=pose[index];
      phone.style.setProperty("--phone-x",`${p.x.toFixed(2)}px`);phone.style.setProperty("--phone-y",`${p.y.toFixed(2)}px`);
      phone.style.setProperty("--phone-scale",p.scale.toFixed(4));phone.style.setProperty("--phone-opacity",p.opacity.toFixed(4));phone.style.setProperty("--phone-angle",`${p.angle.toFixed(2)}deg`);
      phone.style.zIndex=String(index===state.active ? 4 : 2-index);
      const hidden = p.opacity < .05 || (narrow.matches && index!==state.active);
      phone.setAttribute("aria-hidden",String(hidden));
      phone.inert = hidden;
    });
    const person=characters[state.active],frame=person.frames[autoFrame];
    const quoteKey=`${person.id}-${autoFrame}`;
    if (quote.dataset.frame !== quoteKey) {
      quote.dataset.frame=quoteKey;
      quote.textContent=frame.selectedAction ? frame.messages.at(-1)?.text || frame.focusQuote : frame.focusQuote;
      speaker.textContent=frame.view.item?.truth ? "实拍 · 细节" : state.active===1 && autoFrame===4 ? "报价变化" : frame.messages.at(-1)?.side==="player" ? "你的消息" : person.name;
      portrait.src=person.portrait;
      quote.parentElement.dataset.side=frame.view.item?.truth || state.active===1 && autoFrame===4 ? "detail" : frame.messages.at(-1)?.side || "ai";
      portrait.hidden=quote.parentElement.dataset.side!=="ai";
      focusChoices.innerHTML=frame.choices.map(choice=>`<span${choice.selected ? ' class="is-selected"' : ''}>${escape(choice.label)}${choice.selected ? ' ✓' : ''}</span>`).join("");
    }
    const quoteIn=state.mode==="focus" ? smooth((progress-.27)/.045)*(1-smooth((progress-.855)/.025)) : 0;
    story.style.setProperty("--quote-opacity",quoteIn.toFixed(3));story.style.setProperty("--quote-y",`${(1-quoteIn)*12}px`);
    caption.textContent=state.mode==="select" ? "三位交易对手，自己选择" : state.mode==="fan" ? "向下滚动，查看三段对话" : state.mode==="finish" ? "继续向下，看看设计背后的问题" : `${person.name} · ${frame.caption}`;
    jumps.forEach((button,index)=>{if(index===state.active && state.mode!=="select")button.setAttribute("aria-current","step");else button.removeAttribute("aria-current");});
    if (entered) queueFrame();
  }
  function schedule() { if(!pending && !staticMode && !document.hidden)pending=requestAnimationFrame(applyProgress); }
  function measure() {
    const rect = story.getBoundingClientRect();
    const navigationHeight = document.querySelector('[data-home-navigation]')?.offsetHeight || 0;
    start = scrollY + rect.top - navigationHeight;
    travel = Math.max(1, story.offsetHeight - (innerHeight - navigationHeight));
    schedule();
  }
  function syncMode() {
    staticMode=reduced.matches || short.matches || document.documentElement.classList.contains("visual-paused") || !CSS.supports("position","sticky") || !("IntersectionObserver" in window);
    story.classList.toggle("is-static",staticMode);
    clearTimer();sceneKey="";
    cancelAnimationFrame(pending);pending=0;
    if(staticMode){
      delete story.dataset.headingLayout;
      story.dataset.scene="static";title.textContent="三个人，三种回应。";
      phones.forEach((phone,index)=>{phone.element.inert=false;phone.element.removeAttribute("aria-hidden");phone.element.style.removeProperty("--message-opacity");phone.element.style.removeProperty("--message-lift");render(index,manual[index]);});
    }
    measure();
  }
  playback.addEventListener("click",()=>{
    autoplay=!autoplay;
    updatePlayback();
    story.dataset.playing=String(isPlaying());
    if(autoplay)queueFrame();else clearTimer();
    window.uiSiteAudio?.play(autoplay ? "tick" : "pause", { scope: "showcase-control" });
  });
  phones.forEach((phone,index)=>{
    // 仅用户切换实际步骤时发声，自动换帧与无效的边界点击保持静音。
    phone.previous.addEventListener("click",()=>{
      if(phone.previous.disabled || manual[index]===0)return;
      manual[index]--;render(index,manual[index]);
      window.uiSiteAudio?.play("tick", { scope: "showcase-control" });
    });
    phone.next.addEventListener("click",()=>{
      if(phone.next.disabled || manual[index]===characters[index].frames.length-1)return;
      manual[index]++;render(index,manual[index]);
      window.uiSiteAudio?.play("tick", { scope: "showcase-control" });
    });
  });
  jumps.forEach((button,index)=>button.addEventListener("click",()=>{
    window.uiSiteAudio?.play("navigation", { scope: "showcase-control" });
    if(staticMode){phones[index].element.scrollIntoView({behavior:"auto",block:"center"});return;}
    scrollTo({top:start+travel*(.27+index*.61/3+.045),behavior:"smooth"});
  }));
  story.classList.add("is-enhanced");
  addEventListener("scroll",schedule,{passive:true});addEventListener("resize",()=>{syncMode();});
  addEventListener("pageshow",measure);document.addEventListener("visibilitychange",()=>{clearTimer();if(document.hidden){cancelAnimationFrame(pending);pending=0;}else{schedule();queueFrame();}});
  if("IntersectionObserver" in window)new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;story.dataset.playing=String(isPlaying());if(inView)queueFrame();else clearTimer();},{threshold:.25}).observe(story.querySelector(".showcase-stage"));
  new MutationObserver(syncMode).observe(document.documentElement,{attributes:true,attributeFilter:["class"]});
  reduced.addEventListener("change",syncMode);short.addEventListener("change",syncMode);narrow.addEventListener("change",syncMode);
  document.fonts?.ready.then(measure);
  window.uiHomeShowcase=Object.freeze({getState:()=>({progress,scene:story.dataset.scene,staticMode,playing:isPlaying(),frame:autoFrame})});
  syncMode();
})();

;
(() => {
  "use strict";
  // 保留题项和公开披露边界，避免后续把不同题目拼成一个总体或补造样本量。
  const source = Object.freeze({
    publisher: "艾媒咨询",
    title: "2025—2026年中国二手电商行业发展状况与消费者行为调研数据",
    url: "https://www.iimedia.cn/c400/111494.html",
    mirror: "https://tech.iimedia.cn/c400/111494.html",
    publishedAt: "2026-05-25",
    surveyYear: 2025,
    sampleSize: 594,
    surveyedAt: "2025-07",
    samplingMethod: null,
    multipleChoice: true,
    denominator: "原图各题均注明样本量N=594；保留报告百分比，不反推人数",
    limitation: "不同题目分别以100%为基准，不可相加，不推算差值；不是全国人群发生率或被骗率。"
  });
  const metrics = Object.freeze([
    Object.freeze({ id: "reputation", value: 64.71, context: "线上二手交易", label: "更看重卖家信誉度", chart: "ruler" }),
    Object.freeze({ id: "buyerOpacity", value: 55.62, context: "购买二手商品时遇到的问题", label: "信息不透明、卖方刻意隐瞒物品真实情况", chart: "radial" }),
    Object.freeze({ id: "sellerAsymmetry", value: 33.82, context: "出售二手商品时遇到的问题", label: "买卖双方信息不对等", chart: "radial" })
  ]);
  window.uiHomeEvidenceData = Object.freeze({ source, metrics });
})();

;
(() => {
  "use strict";
  const section = document.getElementById("real-world");
  const data = window.uiHomeEvidenceData;
  if (!section || !data) return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = value => Math.max(0, Math.min(1, value));
  const smooth = value => { const x = clamp(value); return x * x * (3 - 2 * x); };
  const charts = data.metrics.map(metric => ({
    ...metric,
    element: section.querySelector(`[data-evidence-chart="${metric.id}"]`),
    valueElement: section.querySelector(`[data-evidence-value="${metric.id}"]`)
  })).filter(chart => chart.element);
  let visible = false, pending = 0;
  const staticMode = () => reduced.matches || document.documentElement.classList.contains("visual-paused") || !("IntersectionObserver" in window);
  function paint() {
    pending = 0;
    const stopped = staticMode();
    section.dataset.evidenceMode = stopped ? "static" : "scroll";
    charts.forEach((chart, index) => {
      const rect = chart.element.getBoundingClientRect();
      // 数字始终是最终调查值；只让图形沿滚动显现，不生成瞬时的伪统计数字。
      const progress = stopped ? 1 : smooth((innerHeight * .98 - rect.top) / Math.min(rect.height * .62, innerHeight * .45));
      chart.element.dataset.evidenceProgress = progress.toFixed(4);
      if (chart.valueElement.textContent !== chart.value.toFixed(2)) chart.valueElement.textContent = chart.value.toFixed(2);
      const arc = chart.element.querySelector("[data-evidence-arc]");
      if (arc) arc.setAttribute("stroke-dasharray", `${(chart.value * progress).toFixed(4)} 100`);
      const fill = chart.element.querySelector("[data-evidence-fill]");
      if (fill) {
        fill.setAttribute("width", (chart.value * 10 * progress).toFixed(3));
        const x = chart.value * 10 * progress;
        chart.element.querySelector("[data-evidence-marker]").setAttribute("d", `M${x.toFixed(3)} 0V57`);
      }
      if (index > 0) {
        const canvas = chart.element.querySelector("[data-evidence-sphere]");
        // 沿用首页原始投影模型；只随浏览轻转，没有额外常驻动画循环。
        if (canvas) window.uiRelationVisual?.sphere?.(canvas, canvas.dataset.evidenceSphere, 3.2 + progress * .65);
      }
    });
  }
  function schedule() {
    if (!pending && !document.hidden && visible) pending = requestAnimationFrame(paint);
  }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      if (visible) schedule();
      else { cancelAnimationFrame(pending); pending = 0; }
    }, { rootMargin: "100px 0px" }).observe(section);
  } else visible = true;
  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", schedule, { passive: true });
  addEventListener("pageshow", schedule);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { cancelAnimationFrame(pending); pending = 0; }
    else schedule();
  });
  new MutationObserver(schedule).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  reduced.addEventListener("change", schedule);
  document.fonts?.ready.then(schedule);
  // 无脚本时HTML/SVG直接呈现最终数据；增强失败不影响阅读来源和数值。
  charts.forEach(chart => { chart.valueElement.textContent = chart.value.toFixed(2); });
  window.uiHomeEvidence = Object.freeze({
    getState: () => ({ visible, staticMode: staticMode(), pending: Boolean(pending), values: charts.map(({ id, value }) => ({ id, value })) })
  });
})();

;
(() => {
  "use strict";
  const section = document.getElementById("designer-letter");
  if (!section) return;
  const status = section.querySelector("#letterCopyStatus");
  const envelope = section.querySelector("#letterEnvelope");
  const toggle = section.querySelector("#letterEnvelopeToggle");
  const drawer = section.querySelector("#letterPaper");
  const paper = section.querySelector(".letter-content");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let targetOpen = envelope.open, generation = 0, motions = [];
  const staticMotion = () => reduced.matches || document.documentElement.classList.contains("visual-paused") || !drawer.animate;
  envelope.classList.add("letter-enhanced");
  const bottomClose = section.querySelector("[data-close-letter]");
  bottomClose.hidden = false;

  function settle(open) {
    envelope.open = open;
    envelope.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    drawer.inert = !open;
  }
  function finishMotion() {
    generation++;
    motions.forEach(motion => motion.cancel());
    motions = [];
    settle(targetOpen);
  }
  function setOpen(open) {
    if (targetOpen === open) return;
    targetOpen = open;
    const version = ++generation;
    const fromHeader = toggle.getBoundingClientRect().height;
    const fromDrawer = envelope.open ? drawer.getBoundingClientRect().height : 0;
    const fromOpacity = envelope.open ? getComputedStyle(paper).opacity : "0";
    const fromTransform = envelope.open ? getComputedStyle(paper).transform : "translateY(-24px)";
    motions.forEach(motion => motion.cancel());
    motions = [];
    if (!open && drawer.contains(document.activeElement)) toggle.focus({ preventScroll: true });
    // 关闭时先移除正文焦点，再保持原生details打开至退场结束，避免文字突然消失。
    envelope.open = true;
    envelope.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    drawer.inert = !open;
    status.textContent = "";
    window.uiSiteAudio?.cancel("letter-envelope");
    window.uiSiteAudio?.play(open ? "open" : "close", { scope: "letter-envelope" });
    if (staticMotion()) { settle(open); return; }
    const toHeader = toggle.getBoundingClientRect().height;
    const toDrawer = open ? drawer.scrollHeight : 0;
    const duration = open ? 560 : 380;
    const easing = open ? "cubic-bezier(.18,.72,.25,1)" : "cubic-bezier(.55,.06,.72,.44)";
    // 高度与信纸从当前屏幕姿势续接，连续点击不会回到起始帧或排队播放。
    motions = [
      toggle.animate([{ height: `${fromHeader}px` }, { height: `${toHeader}px` }], { duration, easing }),
      drawer.animate([{ height: `${fromDrawer}px` }, { height: `${toDrawer}px` }], { duration, easing }),
      paper.animate([
        { opacity: fromOpacity, transform: fromTransform },
        { opacity: open ? 1 : 0, transform: open ? "translateY(0)" : "translateY(-24px)" },
      ], { duration: open ? 460 : 260, delay: open ? 80 : 0, fill: "both", easing }),
    ];
    Promise.allSettled(motions.map(motion => motion.finished)).then(() => {
      if (version !== generation) return;
      motions.forEach(motion => motion.cancel());
      motions = [];
      settle(open);
    });
  }
  settle(targetOpen);
  toggle.addEventListener("click", event => { event.preventDefault(); setOpen(!targetOpen); });
  bottomClose.addEventListener("click", () => {
    const offscreen = toggle.getBoundingClientRect().top < 0;
    if (offscreen) section.scrollIntoView({ block: "start", behavior: "instant" });
    setOpen(false);
  });
  reduced.addEventListener("change", finishMotion);
  new MutationObserver(() => { if (staticMotion()) finishMotion(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  document.addEventListener("visibilitychange", () => { if (document.hidden) finishMotion(); });
  window.addEventListener("resize", () => { if (motions.length) finishMotion(); });
  section.querySelectorAll("[data-copy-contact]").forEach(button => { button.hidden = !navigator.clipboard?.writeText; });
  // 仅复制用户点击的公开联系方式；失败时保留可直接选中的文字，不伪报成功。
  section.addEventListener("click", async event => {
    const button = event.target.closest?.("[data-copy-contact]");
    if (!button || button.disabled) return;
    const value = button.dataset.copyContact, label = button.dataset.contactLabel;
    if (!value || !label) return;
    button.disabled = true;
    try {
      if (!navigator.clipboard?.writeText) throw new Error("clipboard unavailable");
      await navigator.clipboard.writeText(value);
      status.textContent = `${label}已复制`;
      window.uiSiteAudio?.play("ack", { scope: "contact-copy" });
    } catch {
      status.textContent = `未能自动复制，请选中上方${label}手动复制。`;
      window.uiSiteAudio?.play("error", { scope: "contact-copy" });
    } finally {
      button.disabled = false;
    }
  });
})();

;
(() => {
  'use strict';
  const dialog = document.querySelector('#merchDialog');
  if (!dialog) return;
  const preview = dialog.querySelector('img');
  const title = dialog.querySelector('[data-preview-title]');
  let opener;

  document.querySelectorAll('[data-merch-section]').forEach(section => {
    const image = section.querySelector('[data-merch-image]');
    const buttons = section.querySelectorAll('[data-merch-view]');
    const flip = section.querySelector('.merch-flipper');
    const status = section.querySelector('[role="status"]');
    const posters = [...section.querySelectorAll('[data-merch-poster]')];
    buttons.forEach(button => button.addEventListener('click', () => {
      buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      if (posters.length) {
        posters.forEach(poster => {
          const selected = poster.dataset.merchPoster === button.dataset.merchView;
          poster.classList.toggle('is-selected', selected);
          poster.setAttribute('aria-pressed', String(selected));
        });
      } else if (section.id === 'merch-fold') {
        section.classList.toggle('is-detail', button.dataset.merchView === 'detail');
      } else if (flip) {
        const back = button.dataset.merchView === 'back';
        flip.classList.toggle('is-flipped', back);
        flip.querySelector('.merch-face--front').setAttribute('aria-hidden', String(back));
        flip.querySelector('.merch-face--back').setAttribute('aria-hidden', String(!back));
      } else {
        image.src = button.dataset.src;
        image.alt = button.dataset.alt;
        image.classList.toggle('is-cover', button.dataset.merchView === 'cover');
      }
      status.textContent = `正在展示${button.textContent.trim()}`;
    }));
    posters.forEach(poster => poster.addEventListener('click', () => {
      section.querySelector(`[data-merch-view="${poster.dataset.merchPoster}"]`).click();
    }));
    section.querySelector('[data-merch-enlarge]').addEventListener('click', event => {
      const shown = posters.length ? section.querySelector('.poster-panel.is-selected img') : flip?.classList.contains('is-flipped')
        ? flip.querySelector('.merch-face--back img') : image;
      preview.src = shown.src;
      preview.alt = shown.alt;
      title.textContent = section.querySelector('h2').textContent;
      opener = event.currentTarget;
      dialog.showModal();
    });
  });
  dialog.querySelector('[data-close-preview]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => opener?.focus());
})();

;
(() => {
  'use strict';
  const gallery = document.getElementById('collectionWearTrack');
  if (!gallery) return;
  const previous = document.querySelector('[data-collection-previous]');
  const next = document.querySelector('[data-collection-next]');
  previous.hidden = false;
  next.hidden = false;
  const items = [...gallery.querySelectorAll('.collection-item')];
  const links = [...document.querySelectorAll('[data-collection-target]')];
  const status = document.querySelector('[data-collection-status]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let active = 0;
  let scheduled = false;
  const behavior = () => reduced.matches || document.documentElement.classList.contains('visual-paused') ? 'instant' : 'smooth';

  function updateControls() {
    scheduled = false;
    const left = gallery.getBoundingClientRect().left;
    const padding = parseFloat(getComputedStyle(gallery).paddingLeft);
    const distances = items.map(item => Math.abs(item.getBoundingClientRect().left - left - padding));
    previous.disabled = gallery.scrollLeft <= 2;
    next.disabled = gallery.scrollLeft >= gallery.scrollWidth - gallery.clientWidth - 2;
    // 末项无法继续左对齐，滚到尽头时按实际末项同步导航与读屏状态。
    active = next.disabled ? items.length - 1 : distances.indexOf(Math.min(...distances));
    if (previous.disabled) active = 0;
    links.forEach((link, index) => link.setAttribute('aria-current', String(index === active)));
    const description = `正在展示${items[active].querySelector('h3').firstChild.textContent.trim()}`;
    if (status.textContent !== description) status.textContent = description;
  }

  function showItem(index) {
    const item = items[Math.max(0, Math.min(index, items.length - 1))];
    const padding = parseFloat(getComputedStyle(gallery).paddingLeft);
    const distance = item.getBoundingClientRect().left - gallery.getBoundingClientRect().left - padding;
    gallery.scrollTo({ left: gallery.scrollLeft + distance, behavior: behavior() });
  }
  previous.addEventListener('click', () => showItem(active - 1));
  next.addEventListener('click', () => showItem(active + 1));
  links.forEach((link, index) => link.addEventListener('click', event => {
    event.preventDefault();
    showItem(index);
  }));
  gallery.addEventListener('keydown', event => {
    // 子项按钮继续使用原生空格与回车，方向键只控制当前画廊。
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft' && event.key !== 'Home' && event.key !== 'End') return;
    event.preventDefault();
    if (event.key === 'Home') showItem(0);
    else if (event.key === 'End') showItem(items.length - 1);
    else showItem(active + (event.key === 'ArrowRight' ? 1 : -1));
  });
  gallery.addEventListener('scroll', () => {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(updateControls);
    }
  }, { passive: true });
  new ResizeObserver(updateControls).observe(gallery);
  updateControls();

  const dialog = document.getElementById('collectionDialog');
  const picture = dialog.querySelector('img');
  const title = dialog.querySelector('[data-collection-dialog-title]');
  let opener;
  document.querySelectorAll('[data-collection-preview]').forEach(control => {
    control.setAttribute('aria-haspopup', 'dialog');
    control.addEventListener('click', event => {
      // 保留链接的新标签页与下载手势，普通点击再增强为站内预览。
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const image = control.querySelector('img');
      picture.src = control.href || image.currentSrc || image.src;
      picture.alt = image.alt;
      title.textContent = control.dataset.collectionPreview;
      opener = control;
      dialog.showModal();
    });
  });
  dialog.querySelector('[data-collection-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => opener?.focus({ preventScroll: true }));
})();

;
(() => {
  'use strict';
  if (document.body.dataset.page !== 'home') return;
  const header = document.querySelector('[data-home-navigation]');
  const menu = header?.querySelector('.home-nav-dropdown');
  if (!header || !menu) return;
  const trigger = menu.querySelector('summary');
  const panel = menu.querySelector('.home-nav-panel');
  const hover = matchMedia('(hover: hover) and (pointer: fine)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let closeTimer = 0;
  let pointerFocus = false;
  let restoringFocus = false;
  let expanded = menu.open;
  let openedBy = expanded ? 'click' : '';
  menu.classList.add('is-enhanced');
  panel.inert = !expanded;
  trigger.setAttribute('aria-expanded', String(expanded));
  menu.classList.toggle('is-open', expanded);

  function openMenu(source = 'focus') {
    clearTimeout(closeTimer);
    if (expanded) return;
    expanded = true;
    openedBy = source;
    menu.open = true;
    panel.inert = false;
    trigger.setAttribute('aria-expanded', 'true');
    // 让原生 details 先进入布局，再从当前透明度连续展开。
    panel.getBoundingClientRect();
    menu.classList.add('is-open');
  }

  function closeMenu(restore = false) {
    clearTimeout(closeTimer);
    expanded = false;
    openedBy = '';
    menu.classList.remove('is-open');
    panel.inert = true;
    trigger.setAttribute('aria-expanded', 'false');
    if (restore) {
      restoringFocus = true;
      trigger.focus({ preventScroll: true });
      restoringFocus = false;
    }
    const immediate = reduced.matches || document.documentElement.classList.contains('visual-paused');
    closeTimer = setTimeout(() => { if (!expanded) menu.open = false; }, immediate ? 0 : 200);
  }

  trigger.addEventListener('pointerdown', () => { pointerFocus = true; });
  trigger.addEventListener('click', event => {
    event.preventDefault();
    pointerFocus = false;
    // 鼠标移入已经展开时，首次点击保留面板，避免悬停和点击相互抵消。
    if (expanded && openedBy === 'hover') openedBy = 'click';
    else if (expanded) closeMenu();
    else openMenu('click');
  });
  trigger.addEventListener('pointercancel', () => { pointerFocus = false; });
  menu.addEventListener('pointerenter', () => { if (hover.matches) openMenu('hover'); });
  menu.addEventListener('pointerleave', () => {
    if (!hover.matches || menu.contains(document.activeElement)) return;
    clearTimeout(closeTimer);
    closeTimer = setTimeout(() => closeMenu(), 120);
  });
  menu.addEventListener('focusin', () => {
    if (!pointerFocus && !restoringFocus) openMenu();
  });
  menu.addEventListener('focusout', event => {
    if (!menu.contains(event.relatedTarget)) closeMenu();
  });
  menu.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      closeMenu(true);
    }
    if (event.key === 'ArrowDown' && event.target === trigger) {
      event.preventDefault();
      openMenu();
      // 手机专用链接在桌面隐藏，键盘必须跳到当前版式中可见的第一项。
      [...panel.querySelectorAll('a')].find(link => link.getClientRects().length)?.focus();
    }
  });
  panel.addEventListener('click', event => { if (event.target.closest('a')) closeMenu(true); });
  document.addEventListener('pointerdown', event => { if (!menu.contains(event.target)) closeMenu(); });

  // 导航表面只在阈值变化时更新；连续滚动不触发布局重算。
  let scrolled = false;
  function updateHeader() {
    const next = scrollY > 24;
    if (next === scrolled) return;
    scrolled = next;
    header.classList.toggle('is-scrolled', next);
  }
  addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();
})();

;
(() => {
  'use strict';
  if (document.body.dataset.page !== 'home' || !('IntersectionObserver' in window)) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const body = document.body;
  const reveals = [...document.querySelectorAll('.evidence-header, .card-back-study, .letter-intro')];
  const parallax = [...document.querySelectorAll('[data-parallax]')];
  const masks = [...document.querySelectorAll('[data-collection-mask]')];
  const marquee = document.querySelector('.brand-marquee');
  const marqueeToggle = document.getElementById('marqueeToggle');
  const active = new Set();
  let stopped;
  let pending = 0;
  let marqueePaused = false;
  const clamp = value => Math.max(0, Math.min(1, value));

  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -5% 0px', threshold: 0.1 });
  reveals.forEach(element => {
    element.classList.add('motion-reveal');
    // 初始屏与直接分享的锚点立即可见，避免加载后再次退回隐藏状态。
    const bounds = element.getBoundingClientRect();
    if (bounds.top < innerHeight && bounds.bottom > 0) element.classList.add('is-visible');
    else revealObserver.observe(element);
  });

  function paint() {
    pending = 0;
    if (stopped || document.hidden) return;
    const viewport = innerHeight;
    active.forEach(element => {
      const rect = element.hasAttribute('data-parallax') ? element.parentElement.getBoundingClientRect() : element.getBoundingClientRect();
      if (element.hasAttribute('data-parallax')) {
        const offset = clamp((viewport - rect.top) / (viewport + rect.height)) * 2 - 1;
        element.style.setProperty('--parallax-y', `${(offset * Number(element.dataset.parallax)).toFixed(2)}px`);
      }
      if (element.hasAttribute('data-collection-mask')) {
        const progress = clamp((viewport * .9 - rect.top) / (viewport * .55));
        const inset = element.dataset.maskUnlocked ? 0 : 12 * (1 - progress);
        element.style.setProperty('--mask-inset', `${inset.toFixed(2)}%`);
      }
    });
  }
  function schedule() {
    if (!pending && !stopped && !document.hidden) pending = requestAnimationFrame(paint);
  }
  const sceneObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.target === marquee) marquee.classList.toggle('is-in-view', entry.isIntersecting);
      else if (entry.isIntersecting) active.add(entry.target);
      else active.delete(entry.target);
    });
    schedule();
  }, { rootMargin: '15% 0px' });
  [...parallax, ...masks].forEach(element => sceneObserver.observe(element));
  if (marquee) sceneObserver.observe(marquee);

  function syncMarquee() {
    marquee?.classList.toggle('is-paused', marqueePaused || document.hidden);
    if (!marqueeToggle) return;
    marqueeToggle.hidden = false;
    marqueeToggle.disabled = stopped;
    marqueeToggle.setAttribute('aria-pressed', String(marqueePaused || stopped));
    marqueeToggle.textContent = stopped ? '动态已暂停' : marqueePaused ? '播放字带 ▷' : '暂停字带 Ⅱ';
  }
  marqueeToggle?.addEventListener('click', () => {
    marqueePaused = !marqueePaused;
    syncMarquee();
  });
  function syncMotion() {
    const next = reduced.matches || document.documentElement.classList.contains('visual-paused');
    if (next === stopped) return;
    stopped = next;
    body.classList.toggle('motion-stopped', stopped);
    if (stopped) {
      cancelAnimationFrame(pending);
      pending = 0;
      reveals.forEach(element => element.classList.add('is-visible'));
      parallax.forEach(element => element.style.removeProperty('--parallax-y'));
      masks.forEach(element => element.style.removeProperty('--mask-inset'));
    } else schedule();
    syncMarquee();
  }
  document.addEventListener('focusin', event => {
    event.target.closest('.motion-reveal')?.classList.add('is-visible');
    const mask = event.target.closest('[data-collection-mask]');
    if (mask) {
      mask.dataset.maskUnlocked = 'true';
      mask.style.setProperty('--mask-inset', '0%');
    }
  });
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  document.addEventListener('visibilitychange', () => {
    syncMarquee();
    if (document.hidden) { cancelAnimationFrame(pending); pending = 0; }
    else schedule();
  });
  new MutationObserver(syncMotion).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  reduced.addEventListener('change', syncMotion);
  syncMotion();
  body.classList.add('home-motion-ready');
})();
