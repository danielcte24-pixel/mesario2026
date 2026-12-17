    /* =========================================================================
       SISTEMA UNIFICADO: galaxia + fotos + frases comparten UNA sola cámara
       -------------------------------------------------------------------------
       · Cada foto y cada frase vive en el plano de la galaxia con coordenadas FIJAS (wx, wy),
         medidas en "radios de galaxia". Nunca se guardan posiciones en píxeles.
       · En cada cuadro se proyectan con exactamente la misma transformación que las partículas:
            giro (galaxy.rotOffset) → escala (galaxy.radius, que ya incluye el zoom)
            → aplastado (galaxy.aspect) → inclinación (tiltAngle) → centro (gx, gy)
       · Zoom, giro, inclinación y "respiración" de la galaxia mueven todo como un solo conjunto.
       · El reparto se calcula UNA vez (mejor-candidato aleatorio con semilla fija), sin filas ni anillos:
         cada elemento reserva el hueco que necesita (con su tamaño real) y deja margen suficiente
         para que no se toquen aunque la galaxia gire.
       ========================================================================= */
    const OL = { W: 0, H: 0, R1: 0, LR: 0.8, scale: 1, target: 1, phSz: 60, gap: 0, ct: 1, st: 0, ghosts: [], done: false };
    const OL_ASP = 0.7;          // el reparto garantiza no-solapamiento para cualquier giro con inclinación de cámara ≥ 0.7 (y casi siempre con la inclinación normal 0.56)
    const OL_TILT = -0.61;       // inclinación base de la galaxia (la misma que usa renderCosmos)
    const OL_DEPTH = 0.11;       // ± escala por profundidad (frente más grande, fondo más pequeño)
    const OL_GAP = 9;            // separación mínima entre elementos (px a zoom 1)
    const OL_MIN_SCALE = 0.5;
    const OL_LOAD = 14;          // roce potencial máximo tolerado (px de penetración media por elemento al girar); lo demás lo absorbe la red de seguridad
    const olR1 = () => Math.max(W * 0.52, Math.min(W * 0.68, H * 0.52)) * GALAXY_SIZE;   // radio de la galaxia con zoom = 1
    function olRng(seed) {
      let a = seed >>> 0;
      return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    }
    function olHash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
    /* Pinta una tarjeta de frase (cristal oscuro + marco dorado) en el contexto g ya trasladado al centro de la tarjeta.
       S = escala en píxeles reales (los blur de sombra no se escalan con la transformación). */
    function olPaintCard(g, item, w, h, fs, lh, S, hov) {
          g.shadowColor = "rgba(255,196,90,0.72)"; g.shadowBlur = fs * (1.5 + 1.3 * hov) * S;
          const bg = g.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
          bg.addColorStop(0, "rgba(58,42,92,0.96)"); bg.addColorStop(1, "rgba(12,10,32,0.97)");
          g.fillStyle = bg; rrect(g, -w / 2, -h / 2, w, h, fs * 0.95); g.fill();
          g.shadowBlur = 0; g.shadowColor = "rgba(0,0,0,0)";
          const rg = g.createRadialGradient(0, -h * 0.15, 0, 0, -h * 0.15, w * 0.7);   // luz dorada tenue desde dentro
          rg.addColorStop(0, "rgba(255,206,110,0.16)"); rg.addColorStop(1, "rgba(255,206,110,0)");
          g.fillStyle = rg; rrect(g, -w / 2, -h / 2, w, h, fs * 0.95); g.fill();
          const sh = g.createLinearGradient(0, -h / 2, 0, 0);
          sh.addColorStop(0, "rgba(255,255,255,0.15)"); sh.addColorStop(1, "rgba(255,255,255,0)");
          g.fillStyle = sh; rrect(g, -w / 2 + 1, -h / 2 + 1, w - 2, h / 2, fs * 0.9); g.fill();
          const bd = g.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
          bd.addColorStop(0, "#fff3c4"); bd.addColorStop(0.5, "#c9962f"); bd.addColorStop(1, "#ffe08a");
          g.strokeStyle = bd; g.lineWidth = Math.max(1.4, fs * 0.14); rrect(g, -w / 2, -h / 2, w, h, fs * 0.95); g.stroke();
          g.strokeStyle = "rgba(255,226,150,0.3)"; g.lineWidth = 1; rrect(g, -w / 2 + fs * 0.38, -h / 2 + fs * 0.38, w - fs * 0.76, h - fs * 0.76, fs * 0.65); g.stroke();
          g.textAlign = "center"; g.textBaseline = "middle";
          g.fillStyle = "#ffd978"; g.font = `${(fs * 1.0).toFixed(1)}px serif`; g.fillText("✦", 0, -h / 2 + fs * 1.15);
          const ly = -h / 2 + fs * 1.15 + fs * 0.85;                                       // filete dorado bajo el adorno
          const lg = g.createLinearGradient(-w * 0.28, 0, w * 0.28, 0);
          lg.addColorStop(0, "rgba(255,217,120,0)"); lg.addColorStop(0.5, "rgba(255,217,120,0.75)"); lg.addColorStop(1, "rgba(255,217,120,0)");
          g.fillStyle = lg; g.fillRect(-w * 0.28, ly, w * 0.56, 1);
          g.font = PH_FONT(fs * PH_K); setLS(g, fs * 0.035);
          const y0 = ly + fs * 0.95 + (h / 2 - (ly + fs * 0.95) - fs * 0.7) / 2 - ((item.lines.length - 1) * lh) / 2 + fs * 0.1;
          const tg = g.createLinearGradient(0, y0 - lh * 0.6, 0, y0 + (item.lines.length - 0.4) * lh);   // crema → oro suave: legible y elegante
          tg.addColorStop(0, "#ffffff"); tg.addColorStop(0.55, "#fff3d4"); tg.addColorStop(1, "#ffdc9a");
          g.lineJoin = "round"; g.lineWidth = Math.max(1.6, fs * 0.2); g.strokeStyle = "rgba(10,6,28,0.62)";   // contorno oscuro fino: las letras no se pierden sobre la arenilla
          g.shadowColor = "rgba(255,206,120,0.3)"; g.shadowBlur = fs * 0.5 * S; g.shadowOffsetY = 0;
          item.lines.forEach((ln, k) => g.strokeText(ln, 0, y0 + k * lh));
          g.fillStyle = tg; g.shadowColor = "rgba(8,5,22,0.7)"; g.shadowBlur = fs * 0.22 * S; g.shadowOffsetY = 1;
          item.lines.forEach((ln, k) => g.fillText(ln, 0, y0 + k * lh));
    }
    /* Las tarjetas son estáticas: se pintan UNA vez en un lienzo aparte (con su resplandor) y cada cuadro solo se estampa.
       Se vuelve a pintar únicamente si cambia el tamaño o el zoom exige más nitidez. */
    function olCardSprite(item, w, h, fs, lh, S) {
      let sp = item._spr;
      const want = Math.min(2.5, Math.max(0.5, Math.ceil(S * 2) / 2));
      if (sp && sp.w === w && sp.h === h && sp.fs === fs && sp.lh === lh && sp.lines === item.lines && sp.Q >= Math.min(S, 2.5) - 0.001 && sp.Q <= Math.max(1, S * 2)) return sp;
      const pad = Math.ceil(fs * 3.2), cw = w + pad * 2, ch = h + pad * 2;
      let Q = want;
      if (cw * Q > 1600 || ch * Q > 1600) Q = Math.min(1600 / cw, 1600 / ch);
      const c = (sp && sp.c) || document.createElement("canvas");
      c.width = Math.ceil(cw * Q); c.height = Math.ceil(ch * Q);
      const g = c.getContext("2d");
      g.setTransform(Q, 0, 0, Q, c.width / 2, c.height / 2);
      olPaintCard(g, item, w, h, fs, lh, Q, 0);
      sp = item._spr = { c, w, h, fs, lh, lines: item.lines, Q, dw: c.width / Q, dh: c.height / Q };
      return sp;
    }
    /** Medidas de una frase a zoom 1 (px): mismo cuerpo de letra y caja que antes, ahora fijas y escaladas por la cámara. */
    function olMetrics(item) {
      const fs = Math.max(W < 700 ? 10 : 11.5, 13.6 * Math.min(1, Math.min(W, H) / 640)) * (item.vs || 1);
      cCtx.save(); cCtx.font = PH_FONT(fs * PH_K); setLS(cCtx, fs * 0.035);
      let tw = 0; item.lines.forEach((ln) => { tw = Math.max(tw, cCtx.measureText(ln).width); });
      cCtx.restore();
      const pad = fs * 0.95, lh = fs * 1.78;
      return { fs, lh, pad, w: Math.max(tw + pad * 2, fs * 7.6), h: Math.max(item.lines.length * lh + pad * 1.5 + fs * 1.35, fs * 5.2) };
    }
    /** Distancia mínima (en radios de galaxia) entre los centros de dos elementos para que, girando la galaxia a cualquier ángulo,
        sus cajas en pantalla nunca se crucen. Es exacta: las 4 esquinas de la caja deben quedar dentro de la elipse que dibuja el giro. */
    function olNeed(a, b, s) {
      const Wd = (a.hw0 + b.hw0) * s + 2 * OL.gap, Hd = (a.hh0 + b.hh0) * s + 2 * OL.gap, c = OL.ct, n = OL.st;
      let m = 0;
      for (let sg = -1; sg <= 1; sg += 2) { const u = c * Wd + sg * n * Hd, v = (-n * Wd + sg * c * Hd) / OL_ASP; m = Math.max(m, u * u + v * v); }
      return Math.sqrt(m);
    }
    /** Reparto de `items` (los primeros nFixed ya tienen sitio) con el tamaño `s`: mejor-candidato aleatorio con semilla fija
        y dos pasadas de refinado. Devuelve las posiciones y la holgura mínima (1 = justo el hueco que garantiza cero roces
        con cualquier giro; 0.5 = holgura a la mitad, los roces posibles son leves y los absorbe la red de seguridad). */
    function olSolve(items, nFixed, s) {
      const n = items.length, NEED = new Float32Array(n * n), X = new Float64Array(n), Y = new Float64Array(n), has = new Uint8Array(n);
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) NEED[i * n + j] = NEED[j * n + i] = olNeed(items[i], items[j], s);
      for (let i = 0; i < nFixed; i++) { X[i] = items[i].wx; Y[i] = items[i].wy; has[i] = 1; }
      const clear = (i, x, y) => { let c = Infinity; for (let j = 0; j < n; j++) { if (!has[j] || j === i) continue; const q = Math.hypot(x - X[j], y - Y[j]) / NEED[i * n + j]; if (q < c) c = q; } return c; };
      const pick = (i, rng, tries) => {
        const it = items[i], ext = Math.max(it.hw0, it.hh0) * s, rMin = 0.12 + 0.25 * ext, rMax = Math.max(rMin + 0.02, OL.LR - 0.35 * ext);
        let bx = 0, by = 0, bc = -1;
        for (let t = 0; t < tries; t++) {
          const r = Math.sqrt(rMin * rMin + (rMax * rMax - rMin * rMin) * rng()), a = rng() * 6.283185, x = Math.cos(a) * r, y = Math.sin(a) * r, c = clear(i, x, y);
          if (c > bc) { bc = c; bx = x; by = y; }
        }
        return { x: bx, y: by, c: bc };
      };
      for (let i = nFixed; i < n; i++) { const r = pick(i, olRng(olHash(items[i].id)), 150); X[i] = r.x; Y[i] = r.y; has[i] = 1; }
      for (let round = 0; round < 2; round++) for (let i = nFixed; i < n; i++) {
        has[i] = 0; const cur = clear(i, X[i], Y[i]), r = pick(i, olRng(olHash(items[i].id) + 977 * (round + 1)), 120);
        if (r.c > cur) { X[i] = r.x; Y[i] = r.y; } has[i] = 1;
      }
      let minC = Infinity;
      for (let i = nFixed; i < n; i++) { has[i] = 0; minC = Math.min(minC, clear(i, X[i], Y[i])); has[i] = 1; }
      // carga real: penetración media por elemento (px) de las cajas al girar la galaxia, con la inclinación normal de cámara
      const K = 12, R1 = OL.R1, asp = ORBIT_ASPECT(), px = new Float64Array(n), py = new Float64Array(n), pp = new Float64Array(n);
      let load = 0;
      for (let k = 0; k < K; k++) {
        const c = Math.cos(k / K * 6.283185), sn = Math.sin(k / K * 6.283185);
        for (let i = 0; i < n; i++) {
          const qx = X[i] * c - Y[i] * sn, qy = X[i] * sn + Y[i] * c, lx = qx * R1, ly = qy * R1 * asp;
          px[i] = lx * OL.ct - ly * OL.st; py[i] = lx * OL.st + ly * OL.ct; pp[i] = 1 + OL_DEPTH * qy / OL.LR;
        }
        for (let i = nFixed; i < n; i++) for (let j = 0; j < n; j++) {
          if (j === i || (j >= nFixed && j < i)) continue;
          const ox = (items[i].hw0 + items[j].hw0) * R1 * s * (pp[i] + pp[j]) / 2 / (1 + OL_DEPTH) + OL_GAP - Math.abs(px[i] - px[j]);
          const oy = (items[i].hh0 + items[j].hh0) * R1 * s * (pp[i] + pp[j]) / 2 / (1 + OL_DEPTH) + OL_GAP - Math.abs(py[i] - py[j]);
          if (ox > 0 && oy > 0) load += Math.min(ox, oy);
        }
      }
      load /= (K * Math.max(1, n - nFixed));
      return { X, Y, minC, load };
    }
    function olEnsure(texts) {
      const R1 = olR1(), nar = W < 700;
      if (OL.done && (OL.W !== W || OL.H !== H || Math.abs(OL.R1 - R1) > 0.5)) OL.done = false;   // cambió el tamaño de la ventana → se recalcula una vez
      const full = !OL.done;
      OL.ct = Math.cos(OL_TILT); OL.st = Math.sin(OL_TILT);
      if (full) {
        OL.W = W; OL.H = H; OL.R1 = R1; OL.gap = OL_GAP / R1;
        const asp = ORBIT_ASPECT(), hx = Math.hypot(OL.ct, asp * OL.st), hy = Math.hypot(OL.st, asp * OL.ct), mg = nar ? 22 : 30;
        const top = getSafeTop(), bot = Math.max(top + 120, safeBot || H - 20);
        const fx = (W / 2 - mg) / (R1 * hx), fy = (Math.min(H / 2 - 30, bot - H / 2 + 14) - mg) / (R1 * hy);   // cabe en pantalla; por abajo casi no invade el rótulo
        OL.LR = Math.max(0.5, Math.min(1, fx, fy)) * 0.95;             // disco repartible: cabe en pantalla con zoom 1 y ocupa todo el cuerpo de la galaxia
        OL.phSz = Math.max(46, Math.min(84, R1 * 0.085)) * (nar ? 0.68 : 1);
        for (const p of photos) { p.wx = undefined; p.wy = undefined; p.ox = 0; p.oy = 0; }
        for (const t of orbitList) { t.wx = undefined; t.wy = undefined; t.ox = 0; t.oy = 0; t.m = null; }
        OL.ghosts = [];
      }
      for (const p of photos) { p.hw0 = p.hh0 = (OL.phSz * (p.vs || 1) / 2 * (1 + OL_DEPTH)) / R1; p.id = "p" + p.n; }
      for (const t of texts) {
        if (!t.m) t.m = olMetrics(t);
        t.hw0 = t.m.w / 2 * (1 + OL_DEPTH) / R1; t.hh0 = t.m.h / 2 * (1 + OL_DEPTH) / R1; t.id = "t" + t.txt;
      }
      const todoT = texts.filter((t) => t.wx === undefined), todoP = photos.filter((p) => p.wx === undefined);
      if (!full && !todoT.length && !todoP.length) return;
      // huecos reservados para las frases que aún no llegan (así, al llegar, no desplazan nada)
      const pend = Math.max(0, CONFIG.TOTAL_CARTAS - texts.length);
      if (full) {
        let aw = 0, ah = 0; texts.forEach((t) => { aw += t.hw0; ah += t.hh0; });
        const k0 = texts.length ? 1.1 / texts.length : 0, def = 175 / 2 * (1 + OL_DEPTH) / R1, deh = 125 / 2 * (1 + OL_DEPTH) / R1;
        for (let g = 0; g < pend; g++) OL.ghosts.push({ ghost: true, id: "g" + g, hw0: Math.max(def, aw * k0), hh0: Math.max(deh, ah * k0), wx: undefined, wy: undefined });
      }
      let todo = [];
      for (const t of todoT) {       // una frase nueva ocupa el hueco reservado si cabe
        const gi = OL.ghosts.findIndex((g) => g.wx !== undefined && t.hw0 <= g.hw0 * 1.02 && t.hh0 <= g.hh0 * 1.02);
        if (gi >= 0) { const g = OL.ghosts.splice(gi, 1)[0]; t.wx = g.wx; t.wy = g.wy; t.ox = 0; t.oy = 0; }
        else todo.push(t);
      }
      if (!full) while (OL.ghosts.length > pend) OL.ghosts.pop();    // si no cupo, se libera un hueco reservado
      todo = todo.concat(full ? OL.ghosts.filter((g) => g.wx === undefined) : [], todoP);
      if (!todo.length) { OL.done = true; return; }
      const fixed = texts.concat(photos, OL.ghosts).filter((e) => e.wx !== undefined);
      todo.sort((a, b) => (b.hw0 * b.hh0) - (a.hw0 * a.hh0));      // primero lo más grande
      const items = fixed.concat(todo);
      let s = full ? 1 : OL.target, sol;
      for (; ; s -= 0.05) {
        sol = olSolve(items, fixed.length, s);
        if (sol.load <= OL_LOAD || s <= OL_MIN_SCALE + 1e-6) break;
      }
      for (let i = fixed.length; i < items.length; i++) { const it = items[i]; it.wx = sol.X[i]; it.wy = sol.Y[i]; it.ox = 0; it.oy = 0; }
      OL.target = Math.max(OL_MIN_SCALE, Math.min(s, full ? 1 : OL.target));
      if (full) OL.scale = OL.target;
      OL.done = true;
    }

    function drawPhotos(gx, gy, cosT, sinT) {
      orbitAlpha = lerp(orbitAlpha, currentPhase === "orbit" ? 1 : 0, 0.06);
      if (orbitAlpha < 0.01 || !photos.length) return;
      orbitAng += curDt * energy;
      drawOrbitSand(gx, gy, cosT, sinT);

      const texts = getOrbitTexts();
      olEnsure(texts);
      OL.scale = lerp(OL.scale, OL.target, 1 - Math.exp(-Math.max(curDt, 0.008) * 2.5));   // si llega una frase y hace falta más sitio, todo se aprieta con suavidad

      /* ---- CÁMARA ÚNICA (idéntica a la de las partículas de la galaxia) ---- */
      const R = galaxy.radius, asp = galaxy.aspect, R1 = OL.R1, M = R / R1, sc = OL.scale;   // M = zoom real en este cuadro (zoom de cámara × respiración)
      const rotA = galaxy.rotOffset, cr = Math.cos(rotA), sr = Math.sin(rotA);
      const proj = (e, k) => {
        let c = cr, s = sr;
        if (k < 1) { const a = rotA + (1 - k) * 2.5; c = Math.cos(a); s = Math.sin(a); }       // al nacer: salen del centro girando
        const qx = (e.wx * c - e.wy * s) * k, qy = (e.wx * s + e.wy * c) * k, lx = qx * R, ly = qy * R * asp;
        e.px = gx + lx * cosT - ly * sinT; e.py = gy + lx * sinT + ly * cosT;
        return Math.max(-1, Math.min(1, qy / OL.LR));                                            // profundidad: −1 fondo · +1 frente
      };

      const boxes = [], drawList = [];
      const rrect = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
      const gapPx = OL_GAP * 0.5 * M * sc;

      /* 1) fotos */
      for (const p of photos) {
        const e = Math.min(1, Math.max(0, (time - orbitT0 - p.n * orbitStag) / orbitEmerge)), k = 1 - Math.pow(1 - e, 3);
        p.d = proj(p, k); p.k = k;
        p.s = OL.phSz * (p.vs || 1) * sc * M * (1 + OL_DEPTH * p.d) * (0.4 + 0.6 * k) * (1 + 0.04 * Math.sin(time * 1.3 + p.n)) * (p === hoverPhoto ? 1.35 : 1);
        if (p.ox === undefined) { p.ox = 0; p.oy = 0; }
        if (p.spr && k > 0.9) boxes.push({ o: p, x: p.px, y: p.py, hw: p.s / (p === hoverPhoto ? 1.35 : 1) / 2 + gapPx, hh: p.s / (p === hoverPhoto ? 1.35 : 1) / 2 + gapPx });
        else { p.ox = 0; p.oy = 0; p.sx = 0; p.sy = 0; }
      }

      /* 2) frases (mismo plano; la caja conserva su tamaño de letra y se escala con la cámara) */
      const cards = [];
      texts.forEach((item, i) => {
        if (item.wx === undefined) return;
        if (item.ox === undefined) { item.ox = 0; item.oy = 0; }
        const m = item.m, e = Math.min(1, Math.max(0, (time - orbitT0 - (i % 7) * 0.12 - 0.2) / orbitEmerge)), k = 1 - Math.pow(1 - e, 3);
        const d = proj(item, k);
        if (item.born === undefined) item.born = time;
        const nw = Math.max(0, 1 - (time - item.born) / 3);                                      // frase recién llegada: late un momento
        item.hv = lerp(item.hv || 0, item === hoverPhrase ? 1 : 0, 0.18);
        if (item.tilt === undefined) item.tilt = ((olHash(item.txt) % 1000) / 1000 - 0.5) * 0.12;
        const rot = item.tilt + Math.sin(time * 0.9 + i) * 0.02;                                   // el texto siempre se mantiene legible (nunca boca abajo)
        const S = sc * M * (1 + OL_DEPTH * d) * (0.4 + 0.6 * k) * (1 + 0.12 * nw * (0.5 + 0.5 * Math.sin(time * 6))) * (1 + 0.14 * item.hv);
        const cd = { item, i, d, dd: (d + 1) / 2, rot, S, k, m };
        cards.push(cd);
        if (k > 0.9) { const S0 = sc * M * (1 + OL_DEPTH * d); boxes.push({ o: item, x: item.px, y: item.py, hw: m.w * S0 / 2 + gapPx, hh: m.h * S0 / 2 + gapPx }); }
        else { item.ox = 0; item.oy = 0; item.sx = 0; item.sy = 0; }
      });

      /* 3) red de seguridad anti-roce: si dos cajas llegaran a tocarse, se apartan lo justo (el desplazamiento se acumula
            poco a poco, sin saltos) y vuelven a su sitio con suavidad cuando ya no se tocan. El desplazamiento se mide en
            radios de galaxia, así que también escala con el zoom: el conjunto sigue siendo una sola pieza con la cámara. */
      {
        const dec = Math.exp(-Math.min(Math.max(curDt, 0.004), 0.1) * 1.6), CAPN = 0.25, n = boxes.length;
        for (const b of boxes) { b.o.ox *= dec; b.o.oy *= dec; }
        for (let it = 0; it < 10; it++) {
          let moved = false;
          for (let i = 0; i < n; i++) {
            const A = boxes[i];
            for (let j = i + 1; j < n; j++) {
              const B = boxes[j];
              const dx = (A.x + A.o.ox * R) - (B.x + B.o.ox * R), dy = (A.y + A.o.oy * R) - (B.y + B.o.oy * R);
              const ox = A.hw + B.hw - Math.abs(dx), oy = A.hh + B.hh - Math.abs(dy);
              if (ox <= 0 || oy <= 0) continue;
              moved = true;
              if (ox < oy) { const mv = (ox / 2 + 0.3) / R * (dx >= 0 ? 1 : -1); A.o.ox += mv; B.o.ox -= mv; }
              else { const mv = (oy / 2 + 0.3) / R * (dy >= 0 ? 1 : -1); A.o.oy += mv; B.o.oy -= mv; }
            }
          }
          for (const b of boxes) { const m = Math.hypot(b.o.ox, b.o.oy); if (m > CAPN) { b.o.ox *= CAPN / m; b.o.oy *= CAPN / m; } }
          if (!moved) break;
        }
        const kf = 1 - Math.exp(-Math.min(Math.max(curDt, 0.004), 0.1) / 0.07);   // lo que se ve sigue al cálculo con un filtro de ~0,07 s: sin tirones
        for (const b of boxes) { const o = b.o; if (o.sx === undefined) { o.sx = o.ox; o.sy = o.oy; } o.sx += (o.ox - o.sx) * kf; o.sy += (o.oy - o.sy) * kf; }
      }
      for (const p of photos) { p.x = p.px + (p.sx || 0) * R; p.y = p.py + (p.sy || 0) * R; }
      const vx0 = -120, vx1 = W + 120, vy0 = -120, vy1 = H + 120;

      /* 4) dibujo de frases (cristal oscuro con marco dorado) */
      for (const cd of cards) {
        const { item, d, dd, rot, S, m } = cd, x = item.px + (item.sx || 0) * R, y = item.py + (item.sy || 0) * R, hov = item.hv;
        const { fs, lh, w, h } = m;
        if (x < vx0 - w * S || x > vx1 + w * S || y < vy0 - h * S || y > vy1 + h * S) { item.hit = null; continue; }   // fuera de pantalla (zoom): no se dibuja
        item.hit = { x, y, rot, w: w * S, h: h * S, d: d + (item === hoverPhrase ? 2 : 0) };
        drawList.push({ d: d + (item === hoverPhrase ? 2 : 0), fn: () => {
          cCtx.save();
          cCtx.translate(x, y); cCtx.rotate(rot); cCtx.scale(S, S);
          cCtx.globalAlpha = Math.min(1, orbitAlpha * cd.k * (0.8 + 0.2 * dd + 0.25 * hov));
          if (hov > 0.02) olPaintCard(cCtx, item, w, h, fs, lh, S, hov);   // solo la tarjeta bajo el puntero usa el trazo completo (brillo variable)
          else { const sp = olCardSprite(item, w, h, fs, lh, S); cCtx.drawImage(sp.c, -sp.dw / 2, -sp.dh / 2, sp.dw, sp.dh); }
          cCtx.restore();
        } });
      }

      /* 5) fotos: marco dorado + halo cálido (halo más intenso al pasar el puntero) */
      for (const p of photos) {
        if (!p.spr || p.k <= 0) continue;
        if (p.x < vx0 - p.s || p.x > vx1 + p.s || p.y < vy0 - p.s || p.y > vy1 + p.s) continue;   // fuera de pantalla (zoom): no se dibuja
        drawList.push({ d: p.d + (p === hoverPhoto ? 2 : 0), fn: () => {
          const h = p === hoverPhoto, dp = (p.d + 1) / 2, s = p.s;
          const a = orbitAlpha * p.k * (0.85 + 0.15 * dp);
          cCtx.save();
          cCtx.globalCompositeOperation = "lighter";
          cCtx.globalAlpha = a * (h ? 0.95 : 0.55);
          const g = cCtx.createRadialGradient(p.x, p.y, s * 0.4, p.x, p.y, s * 0.98);
          g.addColorStop(0, "rgba(255,206,120,0.5)"); g.addColorStop(1, "rgba(0,0,0,0)");
          cCtx.fillStyle = g; cCtx.beginPath(); cCtx.arc(p.x, p.y, s * 0.98, 0, 6.283); cCtx.fill();
          cCtx.restore();
          cCtx.save(); cCtx.globalAlpha = a;
          cCtx.translate(p.x, p.y); cCtx.rotate(Math.sin(time * 0.7 + p.n * 2.1) * 0.06);
          cCtx.drawImage(p.spr, -s / 2, -s / 2, s, s);
          cCtx.restore();
          if (h) {
            cCtx.save(); cCtx.globalAlpha = a; cCtx.textAlign = "center"; cCtx.textBaseline = "top";
            cCtx.font = PH_FONT(Math.max(13, s * 0.25));
            cCtx.fillStyle = "#ffe9b0"; cCtx.shadowColor = "rgba(0,0,0,0.9)"; cCtx.shadowBlur = 6;
            cCtx.fillText(`Recuerdo #${p.n}`, p.x, p.y + s / 2 + 6); cCtx.restore();
          }
        } });
      }
      drawList.sort((a, b) => a.d - b.d).forEach((o) => o.fn());   // fotos y frases juntas, de lo más lejano a lo más cercano
    }

