/* =====================================================================
   RENDIMIENTO COMPARTIDO (index.html · carta.html · pantalla.html)
   - Perfil adaptativo por dispositivo (tier 0 básico · 1 medio · 2 alto) con bajada automática si hay lag.
   - Reloj único: RT.step(ts) → factor de tiempo (1 = 16,67 ms), con tope y sin saltos al volver a la pestaña.
   - RT.onResize: resize con debounce; la barra de URL / teclado no reinician la escena.
   - RT.audio: un solo AudioContext, desbloqueo único con el primer toque, reverb precalculado, cooldown y tope de voces.
   - RT.jitter / RT.idle / RT.prefetch: ayudas para que ~14 teléfonos no golpeen la red a la vez.
   ===================================================================== */
(function () {
  "use strict";
  if (window.MesarioRT) return;
  const nav = navigator, W0 = innerWidth, H0 = innerHeight;
  const tactil = matchMedia("(hover: none)").matches || (nav.maxTouchPoints > 0 && Math.min(W0, H0) < 820);
  const mem = nav.deviceMemory || 4, nucleos = nav.hardwareConcurrency || 4;
  const calma = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const con = nav.connection || {};
  const ahorro = !!con.saveData || /(^|-)2g$/.test(con.effectiveType || "");

  let tier = 2;
  if (tactil) tier = (mem <= 2 || nucleos <= 4) ? 0 : (mem >= 6 && nucleos >= 8 ? 2 : 1);
  if (calma || ahorro) tier = 0;

  const PERFILES = [
    { tier: 0, dpr: 1,    nodos: 30, flores: 4, degradados: false, fps: 30, blur: false, fotos: 24, sprite: 160, polvo: 0.5 },
    { tier: 1, dpr: 1.25, nodos: 44, flores: 5, degradados: true,  fps: 60, blur: false, fotos: 36, sprite: 192, polvo: 0.75 },
    { tier: 2, dpr: 1.5,  nodos: 58, flores: 9, degradados: true,  fps: 60, blur: true,  fotos: 60, sprite: 256, polvo: 1 }
  ];
  const RT = { tactil, calma, ahorro, perfil: Object.assign({}, PERFILES[tier]), _bajar: [] };
  RT.dprTope = (n) => Math.min(n || 1, RT.perfil.dpr);
  const marcar = () => {
    const c = document.documentElement.classList;
    for (let i = 0; i < 3; i++) c.remove("rt-t" + i);
    c.add("rt-t" + RT.perfil.tier);
  };
  marcar();

  /* ---- reloj único con calidad adaptativa ---- */
  let ult = 0, ema = 16.7, n = 0, enfriar = 0;
  RT.step = function (ts) {
    if (!ult) { ult = ts; return 1; }
    let ms = ts - ult;
    if (ms < 1000 / RT.perfil.fps - 1.5) return 0;         // tope de cuadros del perfil (120 Hz → 60; tier 0 → 30)
    ult = ts;
    if (ms > 250) ms = 16.7;                                // volvió de otra pestaña / pantalla bloqueada: sin salto
    if (ms > 50) ms = 50;
    ema += (ms - ema) * 0.1;
    if (++n % 45 === 0 && !document.hidden) vigilar();
    return ms / 16.667;
  };
  function vigilar() {
    if (enfriar > 0) { enfriar--; return; }
    if (RT.perfil.tier > 0 && ema > 1000 / RT.perfil.fps + 8) {   // va por debajo de ~42 fps sostenidos
      Object.assign(RT.perfil, PERFILES[RT.perfil.tier - 1]);
      marcar(); enfriar = 4;
      RT._bajar.forEach((f) => { try { f(RT.perfil); } catch (_) {} });
    }
  }
  RT.alBajar = (f) => { RT._bajar.push(f); };
  RT.reanudar = () => { ult = 0; };                          // llamar al reanudar una escena pausada
  document.addEventListener("visibilitychange", () => { if (!document.hidden) ult = 0; });

  /* ---- resize con debounce: height-only (barra de URL, teclado) → ajuste suave sin reiniciar ---- */
  RT.onResize = function (fn, ms) {
    let lw = innerWidth, lh = innerHeight, t = 0;
    addEventListener("resize", () => {
      clearTimeout(t);
      t = setTimeout(() => {
        const w = innerWidth, h = innerHeight;
        if (Math.abs(w - lw) < 2 && Math.abs(h - lh) < 2) return;
        const soloAlto = RT.tactil && Math.abs(w - lw) < 2;
        lw = w; lh = h; fn(soloAlto);
      }, ms || 180);
    }, { passive: true });
  };

  /* ---- ayudas de red / hilo principal ---- */
  RT.jitter = (base, spread) => base + Math.random() * (spread || base * 0.35);
  RT.idle = (f, timeout) => (window.requestIdleCallback ? requestIdleCallback(f, { timeout: timeout || 1500 }) : setTimeout(f, 60));
  RT.prefetch = function (url, retardo) {
    if (RT.ahorro) return;
    setTimeout(() => RT.idle(() => {
      try { const l = document.createElement("link"); l.rel = "prefetch"; l.as = "document"; l.href = url; document.head.appendChild(l); } catch (_) {}
    }), RT.jitter(retardo || 800, 4000));                    // escalonado: 14 teléfonos no piden a la vez
  };
  RT.preconectar = function (url) {
    try { const o = new URL(url).origin, l = document.createElement("link"); l.rel = "preconnect"; l.href = o; l.crossOrigin = ""; document.head.appendChild(l); } catch (_) {}
  };

  /* ---- audio: un contexto, desbloqueo único, reverb precalculado, cooldown y tope de voces ---- */
  const A = (RT.audio = {});
  let ac = null, salida = null, rv = null, voces = 0;
  const ultimo = Object.create(null);
  A.ctx = function () {
    try {
      if (!ac) {
        const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
        ac = new AC({ latencyHint: "interactive" });
        const comp = ac.createDynamicsCompressor();          // evita saturación cuando coinciden varios sonidos
        comp.threshold.value = -14; comp.ratio.value = 6;
        salida = ac.createGain(); salida.gain.value = 0.9; salida.connect(comp); comp.connect(ac.destination);
        RT.idle(construirReverb, 800);
      }
      if (ac.state === "suspended") ac.resume().catch(() => {});
      return ac;
    } catch (_) { return null; }
  };
  function construirReverb() {                               // fuera del toque del usuario y en trozos: sin tirón
    if (rv || !ac) return;
    const seg = RT.perfil.tier === 0 ? 1.5 : 2.4, len = Math.floor(ac.sampleRate * seg), buf = ac.createBuffer(2, len, ac.sampleRate);
    let c = 0, i = 0, lp = [0, 0];
    (function trozo() {
      const fin = Math.min(len, i + 24000);
      for (; i < fin; i++) for (c = 0; c < 2; c++) { lp[c] += 0.4 * ((Math.random() * 2 - 1) - lp[c]); buf.getChannelData(c)[i] = lp[c] * Math.pow(1 - i / len, 2.4); }
      if (i < len) return setTimeout(trozo, 0);
      const r = ac.createConvolver(); r.buffer = buf; const g = ac.createGain(); g.gain.value = 0.55; r.connect(g); g.connect(salida); rv = r;
    })();
  }
  A.desbloquear = () => !!A.ctx();
  A.listo = () => !!(ac && ac.state !== "closed");
  A.t = () => (ac ? ac.currentTime : 0);
  A.puede = function (clave, ms) {                           // cooldown por tipo de sonido
    const ahora = performance.now();
    if (ultimo[clave] && ahora - ultimo[clave] < ms) return false;
    ultimo[clave] = ahora; return true;
  };
  A.nota = function (f, t, gain, dur, pan) {
    if (!ac || voces > 18) return;                           // tope de voces: nunca se satura ni se atrasa
    voces++;
    const o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(), g2 = ac.createGain();
    o.type = o2.type = "sine"; o.frequency.value = f; o2.frequency.value = f * 2.004; g2.gain.value = 0.18;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); o2.connect(g2); g2.connect(g);
    let out = g; if (ac.createStereoPanner) { out = ac.createStereoPanner(); out.pan.value = pan || 0; g.connect(out); }
    out.connect(salida); if (rv) out.connect(rv);
    o.onended = () => { voces--; try { out.disconnect(); g.disconnect(); } catch (_) {} };
    o.start(t); o2.start(t); o.stop(t + dur + 0.05); o2.stop(t + dur + 0.05);
  };
  /* primer toque en cualquier parte: se crea/desbloquea el contexto una sola vez (el reverb se calcula en reposo) */
  const unico = () => { A.ctx(); removeEventListener("pointerdown", unico, true); removeEventListener("touchstart", unico, true); removeEventListener("keydown", unico, true); };
  addEventListener("pointerdown", unico, { capture: true, passive: true });
  addEventListener("touchstart", unico, { capture: true, passive: true });
  addEventListener("keydown", unico, true);
  document.addEventListener("visibilitychange", () => {
    if (!ac) return;
    if (document.hidden) ac.suspend().catch(() => {}); else ac.resume().catch(() => {});
  });

  window.MesarioRT = RT;
})();
