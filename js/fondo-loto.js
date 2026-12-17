/* Fondo animado de la carta (motores originales de los modelos).
   mujer  -> flores de loto de cristal dorado + red etérea (modelo_carta_loto_8)
   hombre -> mismo motor en rojo + telaraña (modelo_carta_telarana) */
function __fondoLoto() {

    /**
     * FLORES DE LOTO DE CRISTAL DORADO & RED ETÉREA INTERACTIVA
     * Fusión de múltiples flores de loto multicapa de cristal ahumado y oro incandescente
     * con una red neuronal/telaraña de luz dorada y azul cian sensible al cursor y al tacto.
     */
    const canvas = document.getElementById("net-canvas");
    const ctx = canvas.getContext("2d", { alpha: false, desynchronized: true });
    // Rendimiento: sin movimiento reducido → 60 fps; con él → 30 fps. Equipos modestos → resolución 1× y menos nodos
    const reducido = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
    const flojo = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
    let dprMax = flojo ? 1 : 1.5, lastT = performance.now(), lenta = 0, degradado = false;
    const minFrame = reducido ? 33 : 0;

    let W = 0, H = 0, dpr = 1;
    let time = 0;

    // Estado del puntero (ratón o toque)
    const pointer = { x: null, y: null, active: false };

    // Configuración adaptativa de la red y las flores
    const MAX_LOTUSES = (window.innerWidth < 700) ? 5 : 9;
    const NODE_COUNT = (reducido || flojo) ? 40 : 58;
    const NODE_LINK_DIST = 135;
    const FLOWER_LINK_DIST = 310;
    const CURSOR_DIST = 195;

    let nodes = [];
    let lotuses = [];
    let shards = [];
    let lotusSprites = []; // Caché offscreen de alta resolución para 60fps fluidos

    const rand = (min, max) => Math.random() * (max - min) + min;
    const lerp = (a, b, t) => a + (b - a) * t;

    /**
     * Dibuja un pétalo individual de cristal ahumado con reflejos frío-plateados,
     * nervaduras luminosas internas y filo dorado incandescente.
     */
    function renderPetalToContext(targetCtx, opts) {
      const {
        baseX, baseY,
        length: L,
        width: Wd,
        angle,
        curveBias = 0,
        tipCurl = 0,
        smokyTint = 0.65,
        brightness = 1.0,
        veinCount = 7
      } = opts;

      targetCtx.save();
      targetCtx.translate(baseX, baseY);
      targetCtx.rotate(angle);

      const tipX = L;
      const tipY = tipCurl * Wd * 0.35;

      const cp1TopX = L * 0.32;
      const cp1TopY = -Wd * (0.86 - curveBias * 0.25);
      const cp2TopX = L * 0.74;
      const cp2TopY = -Wd * (0.58 - curveBias * 0.15) + tipY * 0.3;

      const cp1BotX = L * 0.32;
      const cp1BotY = Wd * (0.86 + curveBias * 0.25);
      const cp2BotX = L * 0.74;
      const cp2BotY = Wd * (0.58 + curveBias * 0.15) + tipY * 0.3;

      const buildPath = () => {
        targetCtx.beginPath();
        targetCtx.moveTo(0, 0);
        targetCtx.bezierCurveTo(cp1TopX, cp1TopY, cp2TopX, cp2TopY, tipX, tipY);
        targetCtx.bezierCurveTo(cp2BotX, cp2BotY, cp1BotX, cp1BotY, 0, 0);
        targetCtx.closePath();
      };

      // 1. Cuerpo translúcido de cristal ahumado con matiz azul-pizarra
      targetCtx.save();
      targetCtx.globalCompositeOperation = "source-over";
      buildPath();
      const glassGrad = targetCtx.createLinearGradient(0, -Wd * 0.5, L, Wd * 0.5);
      glassGrad.addColorStop(0, `rgba(255, 195, 100, ${0.34 * brightness})`);
      glassGrad.addColorStop(0.32, `rgba(22, 28, 42, ${0.78 * smokyTint})`);
      glassGrad.addColorStop(0.68, `rgba(38, 48, 68, ${0.68 * smokyTint})`);
      glassGrad.addColorStop(0.92, `rgba(115, 140, 175, ${0.42 * smokyTint})`);
      glassGrad.addColorStop(1, `rgba(255, 228, 160, ${0.58 * brightness})`);
      targetCtx.fillStyle = glassGrad;
      targetCtx.fill();
      targetCtx.restore();

      // 2. Resplandor interno y nervaduras luminosas (mezcla aditiva)
      targetCtx.save();
      targetCtx.globalCompositeOperation = "lighter";
      buildPath();
      targetCtx.clip();

      const innerGlow = targetCtx.createRadialGradient(0, 0, 2, L * 0.22, 0, L * 0.92);
      innerGlow.addColorStop(0, `rgba(255, 242, 200, ${0.88 * brightness})`);
      innerGlow.addColorStop(0.3, `rgba(255, 175, 65, ${0.44 * brightness})`);
      innerGlow.addColorStop(0.68, `rgba(120, 175, 230, ${0.16 * brightness})`);
      innerGlow.addColorStop(1, "rgba(255, 210, 125, 0.08)");
      targetCtx.fillStyle = innerGlow;
      targetCtx.fillRect(-10, -Wd * 1.2, L + 20, Wd * 2.4);

      // Reflejo especular de vidrio curvado
      const sheen = targetCtx.createLinearGradient(0, -Wd * 0.8, L * 0.85, Wd * 0.4);
      sheen.addColorStop(0, "rgba(255, 255, 255, 0)");
      sheen.addColorStop(0.36, `rgba(180, 220, 255, ${0.18 * brightness})`);
      sheen.addColorStop(0.56, `rgba(255, 235, 185, ${0.24 * brightness})`);
      sheen.addColorStop(1, "rgba(255, 255, 255, 0)");
      targetCtx.fillStyle = sheen;
      targetCtx.fillRect(0, -Wd, L, Wd * 2);

      // Nervaduras cristalinas
      for (let v = 0; v < veinCount; v++) {
        const norm = (v / (veinCount - 1)) * 2 - 1;
        const vAlpha = (1 - Math.abs(norm) * 0.45) * 0.45 * brightness;
        targetCtx.strokeStyle = `rgba(255, 222, 150, ${vAlpha})`;
        targetCtx.lineWidth = norm === 0 ? 1.05 : 0.65;

        targetCtx.beginPath();
        targetCtx.moveTo(0, 0);
        targetCtx.bezierCurveTo(
          L * 0.34, norm * Wd * 0.62 + curveBias * Wd * 0.15,
          L * 0.72, norm * Wd * 0.38 + tipY * 0.35,
          tipX, tipY
        );
        targetCtx.stroke();
      }

      // Micro-destellos internos en el cristal
      const seed = Math.floor(Math.abs(angle * 100 + L));
      for (let s = 0; s < 8; s++) {
        const sx = ((seed * (s + 3) * 37) % 100) / 100 * L * 0.82 + L * 0.1;
        const sy = (((seed * (s + 7) * 53) % 100) / 100 - 0.5) * Wd * 0.9;
        targetCtx.fillStyle = `rgba(255, 245, 210, ${0.42 * brightness})`;
        targetCtx.beginPath();
        targetCtx.arc(sx, sy, 0.95, 0, Math.PI * 2);
        targetCtx.fill();
      }
      targetCtx.restore();

      // 3. Borde dorado incandescente y punta brillante
      targetCtx.save();
      targetCtx.globalCompositeOperation = "lighter";
      buildPath();
      targetCtx.strokeStyle = `rgba(255, 165, 50, ${0.4 * brightness})`;
      targetCtx.lineWidth = 3.2;
      targetCtx.stroke();

      const rimGrad = targetCtx.createLinearGradient(0, 0, L, 0);
      rimGrad.addColorStop(0, `rgba(255, 248, 220, ${0.95 * brightness})`);
      rimGrad.addColorStop(0.5, `rgba(255, 210, 125, ${0.92 * brightness})`);
      rimGrad.addColorStop(0.9, `rgba(255, 238, 190, ${0.96 * brightness})`);
      rimGrad.addColorStop(1, "#FFFFFF");
      targetCtx.strokeStyle = rimGrad;
      targetCtx.lineWidth = 1.25;
      targetCtx.stroke();

      const tipGlow = targetCtx.createRadialGradient(tipX, tipY, 0, tipX, tipY, 7.5);
      tipGlow.addColorStop(0, `rgba(255, 252, 235, ${0.9 * brightness})`);
      tipGlow.addColorStop(0.5, `rgba(255, 195, 90, ${0.38 * brightness})`);
      tipGlow.addColorStop(1, "rgba(255, 170, 50, 0)");
      targetCtx.fillStyle = tipGlow;
      targetCtx.beginPath();
      targetCtx.arc(tipX, tipY, 7.5, 0, Math.PI * 2);
      targetCtx.fill();
      targetCtx.restore();

      targetCtx.restore();
    }

    /**
     * Pre-renderiza variantes de flores de loto de cristal dorado en lienzos offscreen
     * para garantizar máxima fidelidad visual (idéntica a la imagen) a 60fps constantes.
     */
    function buildLotusSpriteCache() {
      lotusSprites = [];
      const variants = [
        { spread: 1.0, hueShift: 0 },
        { spread: 1.08, hueShift: 1 },
        { spread: 0.94, hueShift: 2 }
      ];

      variants.forEach((variant) => {
        const size = 560;
        const off = document.createElement("canvas");
        off.width = size;
        off.height = size;
        const octx = off.getContext("2d");
        const cx = size * 0.5;
        const cy = size * 0.54;
        const sp = variant.spread;

        // Resplandor ambiental suave
        octx.save();
        octx.globalCompositeOperation = "lighter";
        const amb = octx.createRadialGradient(cx, cy, 8, cx, cy, 240);
        amb.addColorStop(0, "rgba(255, 190, 80, 0.25)");
        amb.addColorStop(0.5, "rgba(255, 140, 35, 0.08)");
        amb.addColorStop(1, "rgba(0, 0, 0, 0)");
        octx.fillStyle = amb;
        octx.beginPath();
        octx.arc(cx, cy, 240, 0, Math.PI * 2);
        octx.fill();
        octx.restore();

        // Capa 1: Pétalos traseros superiores
        const backPetals = [
          { angle: -Math.PI * 0.59, len: 165, wid: 48, bx: -16, by: 4, bias: -0.25, curl: -0.15, bright: 0.95 },
          { angle: -Math.PI * 0.41, len: 165, wid: 48, bx: 16, by: 4, bias: 0.25, curl: 0.15, bright: 0.95 },
          { angle: -Math.PI * 0.71, len: 155, wid: 44, bx: -28, by: 10, bias: -0.35, curl: -0.25, bright: 0.88 },
          { angle: -Math.PI * 0.29, len: 155, wid: 44, bx: 28, by: 10, bias: 0.35, curl: 0.25, bright: 0.88 }
        ];
        backPetals.forEach(p => renderPetalToContext(octx, {
          baseX: cx + p.bx * sp, baseY: cy + p.by,
          length: p.len * sp, width: p.wid, angle: p.angle,
          curveBias: p.bias, tipCurl: p.curl, smokyTint: 0.75, brightness: p.bright, veinCount: 9
        }));

        // Capa 2: Pétalos laterales extendidos
        const sidePetals = [
          { angle: -Math.PI * 0.83, len: 185, wid: 42, bx: -34, by: 16, bias: -0.3, curl: -0.35, bright: 0.92 },
          { angle: -Math.PI * 0.95, len: 205, wid: 40, bx: -38, by: 22, bias: -0.2, curl: -0.28, bright: 0.98 },
          { angle: Math.PI * 0.92, len: 185, wid: 40, bx: -32, by: 27, bias: 0.15, curl: 0.22, bright: 0.86 },
          { angle: -Math.PI * 0.17, len: 185, wid: 42, bx: 34, by: 16, bias: 0.3, curl: 0.35, bright: 0.92 },
          { angle: -Math.PI * 0.05, len: 205, wid: 40, bx: 38, by: 22, bias: 0.2, curl: 0.28, bright: 0.98 },
          { angle: Math.PI * 0.08, len: 185, wid: 40, bx: 32, by: 27, bias: -0.15, curl: -0.22, bright: 0.86 }
        ];
        sidePetals.forEach(p => renderPetalToContext(octx, {
          baseX: cx + p.bx * sp, baseY: cy + p.by,
          length: p.len * sp, width: p.wid, angle: p.angle,
          curveBias: p.bias, tipCurl: p.curl, smokyTint: 0.68, brightness: p.bright, veinCount: 8
        }));

        // Corazón solar y estambres luminosos
        octx.save();
        octx.globalCompositeOperation = "lighter";
        const coreY = cy - 4;
        const coreGrad = octx.createRadialGradient(cx, coreY, 2, cx, coreY, 102);
        coreGrad.addColorStop(0, "rgba(255, 253, 240, 0.98)");
        coreGrad.addColorStop(0.24, "rgba(255, 225, 145, 0.82)");
        coreGrad.addColorStop(0.55, "rgba(255, 165, 55, 0.36)");
        coreGrad.addColorStop(1, "rgba(255, 120, 20, 0)");
        octx.fillStyle = coreGrad;
        octx.beginPath();
        octx.arc(cx, coreY, 102, 0, Math.PI * 2);
        octx.fill();

        // Anillos de estambres radiantes
        const stamenRings = [
          { count: 14, rx: 20, ry: 7, hMin: 16, hMax: 25, yOff: -10 },
          { count: 22, rx: 34, ry: 11, hMin: 20, hMax: 30, yOff: -5 },
          { count: 28, rx: 46, ry: 15, hMin: 18, hMax: 28, yOff: 0 }
        ];
        stamenRings.forEach((ring, rIdx) => {
          for (let i = 0; i < ring.count; i++) {
            const ang = (i / ring.count) * Math.PI * 2 + rIdx * 0.3;
            const sx = cx + Math.cos(ang) * ring.rx;
            const sy = cy + Math.sin(ang) * ring.ry + ring.yOff;
            const h = ring.hMin + ((i * 7) % 10) * 0.1 * (ring.hMax - ring.hMin);
            const tx = sx + Math.cos(ang) * 0.26 * h * 0.55;
            const ty = sy - h;

            const sGrad = octx.createLinearGradient(sx, sy, tx, ty);
            sGrad.addColorStop(0, "rgba(255, 200, 100, 0.25)");
            sGrad.addColorStop(0.6, "rgba(255, 225, 145, 0.78)");
            sGrad.addColorStop(1, "rgba(255, 250, 225, 0.98)");
            octx.strokeStyle = sGrad;
            octx.lineWidth = 1.15;
            octx.beginPath();
            octx.moveTo(sx, sy);
            octx.quadraticCurveTo(sx, sy - h * 0.55, tx, ty);
            octx.stroke();

            const tipG = octx.createRadialGradient(tx, ty, 0, tx, ty, 6.2);
            tipG.addColorStop(0, "#FFFFFF");
            tipG.addColorStop(0.42, "#FFD685");
            tipG.addColorStop(1, "rgba(255, 175, 60, 0)");
            octx.fillStyle = tipG;
            octx.beginPath();
            octx.arc(tx, ty, 6.2, 0, Math.PI * 2);
            octx.fill();
          }
        });
        octx.restore();

        // Capa 3: Pétalos medios envolventes
        const midPetals = [
          { angle: -Math.PI * 0.66, len: 125, wid: 38, bx: -28, by: 20, bias: -0.38, curl: -0.2, bright: 0.96 },
          { angle: -Math.PI * 0.34, len: 125, wid: 38, bx: 28, by: 20, bias: 0.38, curl: 0.2, bright: 0.96 },
          { angle: -Math.PI * 0.78, len: 132, wid: 36, bx: -38, by: 25, bias: -0.35, curl: -0.18, bright: 0.9 },
          { angle: -Math.PI * 0.22, len: 132, wid: 36, bx: 38, by: 25, bias: 0.35, curl: 0.18, bright: 0.9 }
        ];
        midPetals.forEach(p => renderPetalToContext(octx, {
          baseX: cx + p.bx * sp, baseY: cy + p.by,
          length: p.len * sp, width: p.wid, angle: p.angle,
          curveBias: p.bias, tipCurl: p.curl, smokyTint: 0.8, brightness: p.bright, veinCount: 7
        }));

        // Capa 4: Pétalos inferiores en abanico
        const lowPetals = [
          { angle: Math.PI * 0.82, len: 158, wid: 40, bx: -24, by: 32, bias: 0.35, curl: 0.35, bright: 0.88 },
          { angle: Math.PI * 0.18, len: 166, wid: 42, bx: 24, by: 32, bias: -0.35, curl: -0.35, bright: 0.9 },
          { angle: Math.PI * 0.68, len: 128, wid: 38, bx: -12, by: 36, bias: 0.3, curl: 0.25, bright: 0.84 },
          { angle: Math.PI * 0.32, len: 134, wid: 40, bx: 12, by: 36, bias: -0.3, curl: -0.25, bright: 0.86 }
        ];
        lowPetals.forEach(p => renderPetalToContext(octx, {
          baseX: cx + p.bx * sp, baseY: cy + p.by,
          length: p.len * sp, width: p.wid, angle: p.angle,
          curveBias: p.bias, tipCurl: p.curl, smokyTint: 0.78, brightness: p.bright, veinCount: 7
        }));

        // Capa 5: Pétalos frontales oscuros de primer plano
        const frontPetals = [
          { angle: -Math.PI * 0.62, len: 112, wid: 42, bx: -22, by: 32, bias: -0.45, curl: -0.12, bright: 1.02 },
          { angle: -Math.PI * 0.38, len: 114, wid: 43, bx: 22, by: 32, bias: 0.45, curl: 0.12, bright: 1.02 },
          { angle: -Math.PI * 0.50, len: 98, wid: 44, bx: 0, by: 38, bias: 0.0, curl: 0.0, bright: 0.96 }
        ];
        frontPetals.forEach(p => renderPetalToContext(octx, {
          baseX: cx + p.bx * sp, baseY: cy + p.by,
          length: p.len * sp, width: p.wid, angle: p.angle,
          curveBias: p.bias, tipCurl: p.curl, smokyTint: 0.9, brightness: p.bright, veinCount: 8
        }));

        // Nodo solar de convergencia en la base
        octx.save();
        octx.globalCompositeOperation = "lighter";
        const baseNode = octx.createRadialGradient(cx, cy + 36, 1, cx, cy + 36, 46);
        baseNode.addColorStop(0, "rgba(255, 252, 235, 0.96)");
        baseNode.addColorStop(0.38, "rgba(255, 190, 80, 0.55)");
        baseNode.addColorStop(1, "rgba(255, 150, 40, 0)");
        octx.fillStyle = baseNode;
        octx.beginPath();
        octx.arc(cx, cy + 36, 46, 0, Math.PI * 2);
        octx.fill();
        octx.restore();

        lotusSprites.push(off);
      });
    }

    /**
     * Crea una flor de loto flotante con física suave, rotación orgánica y filamentos propios
     */
    function createLotus(x, y, scaleOverride = null, newlyBloomed = false) {
      const baseScreenScale = Math.max(0.55, Math.min(1.15, Math.min(W, H) / 860));
      const scale = (scaleOverride ?? rand(0.24, 0.58)) * baseScreenScale;

      return {
        x: x ?? rand(W * 0.12, W * 0.88),
        y: y ?? rand(H * 0.14, H * 0.86),
        vx: (Math.random() - 0.5) * 0.42,
        vy: (Math.random() - 0.5) * 0.42,
        scale,
        currentScale: newlyBloomed ? 0.02 : scale,
        rotation: rand(-0.28, 0.28),
        rotSpeed: (Math.random() - 0.5) * 0.0022,
        phase: rand(0, Math.PI * 2),
        spriteIdx: Math.floor(Math.random() * lotusSprites.length),
        glowBoost: newlyBloomed ? 1.4 : 1.0,
        filamentPhase: rand(0, Math.PI * 2)
      };
    }

    /**
     * Inicializa nodos de la red, fragmentos de cristal y múltiples flores de loto
     */
    function initScene() {
      nodes = [];
      for (let i = 0; i < NODE_COUNT; i++) {
        nodes.push({
          x: Math.random() * W,
          y: Math.random() * H,
          vx: (Math.random() - 0.5) * 0.72,
          vy: (Math.random() - 0.5) * 0.72,
          r: 1.5 + Math.random() * 1.9,
          warm: Math.random() > 0.42,
          twinkle: rand(0, Math.PI * 2)
        });
      }

      // Fragmentos facetados de cristal flotante
      shards = [];
      for (let i = 0; i < 24; i++) {
        shards.push({
          x: Math.random() * W,
          y: Math.random() * H,
          vx: (Math.random() - 0.5) * 0.35,
          vy: rand(-0.28, -0.06),
          size: rand(3.5, 7.5),
          rot: rand(0, Math.PI * 2),
          rotSpeed: rand(-0.015, 0.015),
          phase: rand(0, Math.PI * 2)
        });
      }

      // Distribución equilibrada de 8 flores de loto de distintos tamaños y profundidades
      lotuses = [];
      const initialCount = W < 640 ? 6 : 8;
      const presetScales = [0.62, 0.48, 0.44, 0.36, 0.34, 0.29, 0.26, 0.23];
      for (let i = 0; i < initialCount; i++) {
        const angle = (i / initialCount) * Math.PI * 2 + rand(-0.25, 0.25);
        const radiusX = W * (i === 0 ? 0.04 : rand(0.22, 0.40));
        const radiusY = H * (i === 0 ? 0.04 : rand(0.20, 0.38));
        const lx = W * 0.5 + Math.cos(angle) * radiusX;
        const ly = H * 0.5 + Math.sin(angle) * radiusY;
        lotuses.push(createLotus(lx, ly, presetScales[i % presetScales.length], false));
      }
      // Ordenar de menor a mayor para dar sensación de profundidad espacial
      lotuses.sort((a, b) => a.scale - b.scale);
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, dprMax);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.floor(W * dpr);
      canvas.height = Math.floor(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (lotusSprites.length === 0) {
        buildLotusSpriteCache();
      }
      initScene();
    }

    /**
     * Dibuja los filamentos mágicos ondulantes que emergen de cada flor de loto
     */
    function drawFlowerFilaments(flower, proximityBoost) {
      const s = flower.currentScale;
      if (s < 0.05) return;

      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const filamentCount = 5;

      for (let f = 0; f < filamentCount; f++) {
        const dirAngle = flower.rotation + ((f - (filamentCount - 1) * 0.5) * 0.42) + (f % 2 === 0 ? -Math.PI * 0.5 : Math.PI * 0.5);
        const len = (145 + f * 24) * s;
        const t = time * 1.15 + flower.filamentPhase + f * 1.3;

        const dirX = Math.cos(dirAngle);
        const dirY = Math.sin(dirAngle);
        const perpX = -dirY;
        const perpY = dirX;

        const segments = 12;
        const pts = [];
        for (let i = 0; i <= segments; i++) {
          const r = i / segments;
          const wave = Math.sin(r * Math.PI * 2.1 - t) * (24 * s) * Math.pow(r, 0.85);
          pts.push({
            x: flower.x + dirX * (len * r) + perpX * wave,
            y: flower.y + dirY * (len * r) + perpY * wave
          });
        }

        const endPt = pts[pts.length - 1];
        const grad = ctx.createLinearGradient(flower.x, flower.y, endPt.x, endPt.y);
        const alpha = (0.42 + proximityBoost * 0.35);
        grad.addColorStop(0, "rgba(255, 220, 140, 0)");
        grad.addColorStop(0.3, `rgba(255, 195, 90, ${alpha})`);
        grad.addColorStop(0.8, `rgba(140, 220, 255, ${alpha * 0.7})`);
        grad.addColorStop(1, "rgba(255, 210, 125, 0)");

        ctx.strokeStyle = grad;
        ctx.lineWidth = Math.max(0.65, 1.4 * s);
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length - 1; i++) {
          const xc = (pts[i].x + pts[i + 1].x) * 0.5;
          const yc = (pts[i].y + pts[i + 1].y) * 0.5;
          ctx.quadraticCurveTo(pts[i].x, pts[i].y, xc, yc);
        }
        ctx.stroke();

        // Pequeña esfera luminosa en el filamento
        const orb = pts[Math.floor(segments * 0.72)];
        const orbR = Math.max(1.5, 4.2 * s);
        const oGrad = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, orbR * 2.6);
        oGrad.addColorStop(0, "#FFFFFF");
        oGrad.addColorStop(0.4, "#FFD27D");
        oGrad.addColorStop(1, "rgba(255, 179, 71, 0)");
        ctx.fillStyle = oGrad;
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, orbR * 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    /**
     * Dibuja un fragmento facetado de cristal dorado flotando en el espacio
     */
    function drawCrystalShard(sh) {
      ctx.save();
      ctx.translate(sh.x, sh.y);
      ctx.rotate(sh.rot);
      ctx.globalCompositeOperation = "lighter";

      const s = sh.size;
      const pulse = 0.65 + 0.35 * Math.sin(time * 2.2 + sh.phase);
      ctx.globalAlpha = pulse * 0.85;

      const aura = ctx.createRadialGradient(0, 0, 0, 0, 0, s * 2.2);
      aura.addColorStop(0, "rgba(255, 215, 130, 0.45)");
      aura.addColorStop(1, "rgba(255, 160, 40, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, s * 2.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.lineTo(s * 0.6, 0);
      ctx.lineTo(0, s);
      ctx.lineTo(-s * 0.6, 0);
      ctx.closePath();

      const g = ctx.createLinearGradient(-s, -s, s, s);
      g.addColorStop(0, "#FFF8E6");
      g.addColorStop(0.5, "#FFB84D");
      g.addColorStop(1, "#7A4310");
      ctx.fillStyle = g;
      ctx.fill();

      ctx.strokeStyle = "#FFE4A3";
      ctx.lineWidth = 0.75;
      ctx.stroke();
      ctx.restore();
    }

    /**
     * Bucle principal de física y renderizado
     */
    function updateAndDraw(now) {
      if (!canvas.isConnected) {   // el canvas ya no existe (cambio de vista): se detiene el bucle y se sueltan los eventos
        window.removeEventListener("resize", resize); window.removeEventListener("mousemove", onMove);
        window.removeEventListener("mouseleave", onLeave); window.removeEventListener("mousedown", onDown);
        window.removeEventListener("touchstart", onDown); window.removeEventListener("touchmove", onMove);
        window.removeEventListener("touchend", onLeave);
        return;
      }
      now = now || performance.now();
      if (minFrame && now - lastT < minFrame - 1) { requestAnimationFrame(updateAndDraw); return; }
      let dtMs = Math.min(50, now - lastT); lastT = now;
      if (dtMs <= 0) dtMs = 16.667;
      const k = dtMs / 16.667;   // 1 a 60 fps: la velocidad visual es la misma a 30, 60 o 120 Hz
      time += 0.016 * k;
      // Si va lento de forma sostenida, baja la resolución del lienzo y reduce nodos (una sola vez)
      if (!degradado) {
        lenta = Math.max(0, lenta + (dtMs > 26 ? 1 : -1));
        if (lenta > 90) {
          degradado = true; dprMax = 1; dpr = 1;
          canvas.width = Math.floor(W); canvas.height = Math.floor(H); ctx.setTransform(1, 0, 0, 1, 0, 0);
          if (nodes.length > 34) nodes.length = 34;
        }
      }

      // Fondo oscuro exacto de TELARAÑA.html
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#050507";
      ctx.fillRect(0, 0, W, H);

      // 1. Actualizar física de nodos de la telaraña
      for (const n of nodes) {
        n.x += n.vx * k;
        n.y += n.vy * k;

        if (n.x < 0 || n.x > W) n.vx *= -1;
        if (n.y < 0 || n.y > H) n.vy *= -1;

        if (pointer.active && pointer.x !== null) {
          const dx = pointer.x - n.x;
          const dy = pointer.y - n.y;
          const dist = Math.hypot(dx, dy);
          if (dist < CURSOR_DIST && dist > 1) {
            n.vx += (dx / dist) * 0.045 * k;
            n.vy += (dy / dist) * 0.045 * k;
          }
        }

        const spd = Math.hypot(n.vx, n.vy);
        if (spd > 1.55) {
          n.vx = (n.vx / spd) * 1.55;
          n.vy = (n.vy / spd) * 1.55;
        }
      }

      // 2. Actualizar física suave de las flores de loto
      for (const f of lotuses) {
        f.currentScale = lerp(f.currentScale, f.scale, 1 - Math.pow(0.955, k));
        f.glowBoost = lerp(f.glowBoost, 1.0, 1 - Math.pow(0.97, k));
        f.rotation += f.rotSpeed * k;

        f.x += (f.vx + Math.sin(time * 0.6 + f.phase) * 0.14) * k;
        f.y += (f.vy + Math.cos(time * 0.5 + f.phase) * 0.14) * k;

        const margin = 95 * f.currentScale;
        if (f.x < margin) { f.x = margin; f.vx = Math.abs(f.vx); }
        if (f.x > W - margin) { f.x = W - margin; f.vx = -Math.abs(f.vx); }
        if (f.y < margin) { f.y = margin; f.vy = Math.abs(f.vy); }
        if (f.y > H - margin) { f.y = H - margin; f.vy = -Math.abs(f.vy); }

        // Atracción magnética suave hacia el cursor/dedo
        if (pointer.active && pointer.x !== null) {
          const dx = pointer.x - f.x;
          const dy = pointer.y - f.y;
          const dist = Math.hypot(dx, dy);
          if (dist < CURSOR_DIST * 1.35 && dist > 18) {
            f.vx += (dx / dist) * 0.016 * k;
            f.vy += (dy / dist) * 0.016 * k;
          }
        }

        // Repulsión suave entre flores para evitar que se apilen unas encima de otras
        for (const other of lotuses) {
          if (other === f) continue;
          const dx = f.x - other.x;
          const dy = f.y - other.y;
          const dist = Math.hypot(dx, dy);
          const minDist = (f.currentScale + other.currentScale) * 210;
          if (dist < minDist && dist > 1) {
            const push = (1 - dist / minDist) * 0.025;
            f.vx += (dx / dist) * push * k;
            f.vy += (dy / dist) * push * k;
          }
        }

        const fSpd = Math.hypot(f.vx, f.vy);
        if (fSpd > 0.85) {
          f.vx = (f.vx / fSpd) * 0.85;
          f.vy = (f.vy / fSpd) * 0.85;
        }
      }

      // 3. Dibujar red de telaraña luminosa entre nodos y flores
      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      // Conexiones entre nodos (estilo TELARAÑA.html)
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const ddx = a.x - b.x;
          if (ddx > NODE_LINK_DIST || ddx < -NODE_LINK_DIST) continue;
          const d = Math.hypot(ddx, a.y - b.y);
          if (d < NODE_LINK_DIST) {
            const alpha = (1 - d / NODE_LINK_DIST) * 0.30;
            ctx.strokeStyle = `rgba(220, 232, 255, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.85;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }

        // Conexiones entre nodos cercanos y flores de loto
        for (const f of lotuses) {
          const df = Math.hypot(a.x - f.x, a.y - f.y);
          const maxNodeFlowerDist = 175 * (0.7 + f.currentScale);
          if (df < maxNodeFlowerDist) {
            const alpha = (1 - df / maxNodeFlowerDist) * 0.36;
            ctx.strokeStyle = a.warm ? `rgba(255, 207, 108, ${(alpha * 0.8).toFixed(3)})` : `rgba(195, 215, 185, ${(alpha * 0.85).toFixed(3)})`;
            ctx.lineWidth = 0.9;
            ctx.beginPath();
            ctx.moveTo(f.x, f.y);
            ctx.lineTo(a.x, a.y);
            ctx.stroke();
          }
        }

        // Hilos degradados cian-dorado desde el cursor hacia los nodos cercanos
        if (pointer.active && pointer.x !== null) {
          const dc = Math.hypot(a.x - pointer.x, a.y - pointer.y);
          if (dc < CURSOR_DIST) {
            const alpha = (1 - dc / CURSOR_DIST) * 0.72;
            const grad = ctx.createLinearGradient(pointer.x, pointer.y, a.x, a.y);
            grad.addColorStop(0, `rgba(90, 210, 255, ${alpha.toFixed(3)})`);
            grad.addColorStop(1, `rgba(255, 195, 75, ${alpha.toFixed(3)})`);
            ctx.strokeStyle = grad;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(pointer.x, pointer.y);
            ctx.lineTo(a.x, a.y);
            ctx.stroke();
          }
        }

        // Dibujar nodo brillante (dorado cálido o azul cian)
        const tw = 0.75 + 0.25 * Math.sin(time * 3 + a.twinkle);
        ctx.fillStyle = a.warm
          ? `rgba(255, 210, 110, ${(0.85 * tw).toFixed(3)})`
          : `rgba(130, 220, 255, ${(0.85 * tw).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Filamentos de luz que unen las flores de loto entre sí
      for (let i = 0; i < lotuses.length; i++) {
        const fa = lotuses[i];
        for (let j = i + 1; j < lotuses.length; j++) {
          const fb = lotuses[j];
          const d = Math.hypot(fa.x - fb.x, fa.y - fb.y);
          if (d < FLOWER_LINK_DIST) {
            const alpha = (1 - d / FLOWER_LINK_DIST) * 0.45;
            const midX = (fa.x + fb.x) * 0.5 + Math.sin(time * 1.4 + i + j) * 22;
            const midY = (fa.y + fb.y) * 0.5 + Math.cos(time * 1.2 + i) * 22;

            const grad = ctx.createLinearGradient(fa.x, fa.y, fb.x, fb.y);
            grad.addColorStop(0, `rgba(255, 200, 95, ${alpha.toFixed(3)})`);
            grad.addColorStop(0.5, `rgba(130, 220, 255, ${(alpha * 0.85).toFixed(3)})`);
            grad.addColorStop(1, `rgba(255, 200, 95, ${alpha.toFixed(3)})`);

            ctx.strokeStyle = grad;
            ctx.lineWidth = 1.25;
            ctx.beginPath();
            ctx.moveTo(fa.x, fa.y);
            ctx.quadraticCurveTo(midX, midY, fb.x, fb.y);
            ctx.stroke();
          }
        }

        // Rayos interactivos desde el cursor hacia las flores cercanas
        if (pointer.active && pointer.x !== null) {
          const dCursor = Math.hypot(fa.x - pointer.x, fa.y - pointer.y);
          if (dCursor < CURSOR_DIST * 1.45) {
            const alpha = (1 - dCursor / (CURSOR_DIST * 1.45)) * 0.85;
            const grad = ctx.createLinearGradient(pointer.x, pointer.y, fa.x, fa.y);
            grad.addColorStop(0, `rgba(90, 210, 255, ${alpha.toFixed(3)})`);
            grad.addColorStop(0.55, `rgba(255, 215, 130, ${alpha.toFixed(3)})`);
            grad.addColorStop(1, `rgba(255, 185, 65, ${alpha.toFixed(3)})`);

            ctx.strokeStyle = grad;
            ctx.lineWidth = 1.65;
            ctx.beginPath();
            ctx.moveTo(pointer.x, pointer.y);
            ctx.lineTo(fa.x, fa.y);
            ctx.stroke();
          }
        }
      }
      ctx.restore();

      // 4. Actualizar y dibujar fragmentos de cristal flotantes
      for (const sh of shards) {
        sh.x += (sh.vx + Math.sin(time + sh.phase) * 0.15) * k;
        sh.y += sh.vy * k;
        sh.rot += sh.rotSpeed * k;
        if (sh.y < -15) { sh.y = H + 15; sh.x = Math.random() * W; }
        if (sh.x < -15) sh.x = W + 15;
        if (sh.x > W + 15) sh.x = -15;
        drawCrystalShard(sh);
      }

      // 5. Renderizar cada flor de loto de cristal dorado con sus filamentos y respiración
      for (const f of lotuses) {
        let proximityBoost = 0;
        if (pointer.active && pointer.x !== null) {
          const d = Math.hypot(f.x - pointer.x, f.y - pointer.y);
          if (d < CURSOR_DIST * 1.4) {
            proximityBoost = 1 - d / (CURSOR_DIST * 1.4);
          }
        }

        // Filamentos ondulantes de cada flor
        drawFlowerFilaments(f, proximityBoost);

        // Respiración orgánica y apertura sutil al acercar el cursor
        const breath = 1 + Math.sin(time * 1.4 + f.phase) * 0.035 + proximityBoost * 0.12;
        const drawScale = f.currentScale * breath;
        const sprite = lotusSprites[f.spriteIdx];
        const drawW = sprite.width * drawScale;
        const drawH = sprite.height * drawScale;

        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.rotate(f.rotation + Math.sin(time * 0.7 + f.phase) * 0.04);

        // Dibujar cuerpo principal de cristal ahumado y oro
        ctx.globalCompositeOperation = "source-over";
        ctx.drawImage(sprite, -drawW * 0.5, -drawH * 0.54, drawW, drawH);

        // Intensificar luminiscencia dorada al acercar el cursor o al recién florecer
        const extraGlow = Math.min(0.85, proximityBoost * 0.65 + (f.glowBoost - 1.0));
        if (extraGlow > 0.02) {
          ctx.globalCompositeOperation = "lighter";
          ctx.globalAlpha = extraGlow;
          ctx.drawImage(sprite, -drawW * 0.5, -drawH * 0.54, drawW, drawH);
        }
        ctx.restore();
      }

      // 6. Halo sutil en el punto del cursor/toque
      if (pointer.active && pointer.x !== null) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const cGlow = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 26);
        cGlow.addColorStop(0, "rgba(180, 235, 255, 0.55)");
        cGlow.addColorStop(0.45, "rgba(255, 200, 95, 0.22)");
        cGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = cGlow;
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      requestAnimationFrame(updateAndDraw);
    }

    // Eventos de ratón y pantallas táctiles (idénticos en fluidez a TELARAÑA.html)
    function onMove(e) {
      const pt = e.touches ? e.touches[0] : e;
      if (!pt) return;
      pointer.x = pt.clientX;
      pointer.y = pt.clientY;
      pointer.active = true;
    }

    function onLeave() {
      pointer.active = false;
    }

    // Al hacer clic o tocar, hacer florecer una nueva flor de loto de cristal dorado
    function onDown(e) {
      // No florecer al usar la carta (botones, texto, sobre)
      if (e.target && e.target.closest && e.target.closest('button, textarea, input, .letter-sheet, .envelope-container')) return;
      const pt = e.touches ? e.touches[0] : e;
      if (!pt) return;
      pointer.x = pt.clientX;
      pointer.y = pt.clientY;
      pointer.active = true;

      const newLotus = createLotus(pt.clientX, pt.clientY, rand(0.28, 0.52), true);
      lotuses.push(newLotus);
      if (lotuses.length > MAX_LOTUSES) {
        lotuses.shift();
      }
      lotuses.sort((a, b) => a.scale - b.scale);

      // Impulso suave a los nodos cercanos al florecer
      for (const n of nodes) {
        const dx = n.x - pt.clientX;
        const dy = n.y - pt.clientY;
        const dist = Math.hypot(dx, dy);
        if (dist < 160 && dist > 1) {
          n.vx += (dx / dist) * 0.9;
          n.vy += (dy / dist) * 0.9;
        }
      }
    }

    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseleave", onLeave);
    window.addEventListener("mousedown", onDown);
    window.addEventListener("touchstart", onDown, { passive: true });
    window.addEventListener("touchmove", onMove, { passive: true });
    window.addEventListener("touchend", onLeave);

    resize();
    requestAnimationFrame(updateAndDraw);
  
}
function __fondoTelarana() {

    /**
     * FLORES DE LOTO DE CRISTAL DORADO & RED ETÉREA INTERACTIVA
     * Fusión de múltiples flores de loto multicapa de cristal ahumado y oro incandescente
     * con una red neuronal/telaraña de luz dorada y azul cian sensible al cursor y al tacto.
     */
    const canvas = document.getElementById("net-canvas");
    const ctx = canvas.getContext("2d", { alpha: false, desynchronized: true });
    // Rendimiento: sin movimiento reducido → 60 fps; con él → 30 fps. Equipos modestos → resolución 1× y menos nodos
    const reducido = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
    const flojo = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
    let dprMax = flojo ? 1 : 1.5, lastT = performance.now(), lenta = 0, degradado = false;
    const minFrame = reducido ? 33 : 0;

    let W = 0, H = 0, dpr = 1;
    let time = 0;

    // Estado del puntero (ratón o toque)
    const pointer = { x: null, y: null, active: false };

    // Configuración adaptativa de la red y las flores
    const MAX_LOTUSES = (window.innerWidth < 700) ? 5 : 9;
    const NODE_COUNT = (reducido || flojo) ? 40 : 58;
    const NODE_LINK_DIST = 135;
    const FLOWER_LINK_DIST = 310;
    const CURSOR_DIST = 195;

    let nodes = [];
    let lotuses = [];
    let shards = [];
    let lotusSprites = []; // Caché offscreen de alta resolución para 60fps fluidos

    const rand = (min, max) => Math.random() * (max - min) + min;
    const lerp = (a, b, t) => a + (b - a) * t;

    /**
     * Dibuja un pétalo individual de cristal ahumado con reflejos frío-plateados,
     * nervaduras luminosas internas y filo dorado incandescente.
     */
    function renderPetalToContext(targetCtx, opts) {
      const {
        baseX, baseY,
        length: L,
        width: Wd,
        angle,
        curveBias = 0,
        tipCurl = 0,
        smokyTint = 0.65,
        brightness = 1.0,
        veinCount = 7
      } = opts;

      targetCtx.save();
      targetCtx.translate(baseX, baseY);
      targetCtx.rotate(angle);

      const tipX = L;
      const tipY = tipCurl * Wd * 0.35;

      const cp1TopX = L * 0.32;
      const cp1TopY = -Wd * (0.86 - curveBias * 0.25);
      const cp2TopX = L * 0.74;
      const cp2TopY = -Wd * (0.58 - curveBias * 0.15) + tipY * 0.3;

      const cp1BotX = L * 0.32;
      const cp1BotY = Wd * (0.86 + curveBias * 0.25);
      const cp2BotX = L * 0.74;
      const cp2BotY = Wd * (0.58 + curveBias * 0.15) + tipY * 0.3;

      const buildPath = () => {
        targetCtx.beginPath();
        targetCtx.moveTo(0, 0);
        targetCtx.bezierCurveTo(cp1TopX, cp1TopY, cp2TopX, cp2TopY, tipX, tipY);
        targetCtx.bezierCurveTo(cp2BotX, cp2BotY, cp1BotX, cp1BotY, 0, 0);
        targetCtx.closePath();
      };

      // 1. Cuerpo translúcido de cristal ahumado con matiz azul-pizarra
      targetCtx.save();
      targetCtx.globalCompositeOperation = "source-over";
      buildPath();
      const glassGrad = targetCtx.createLinearGradient(0, -Wd * 0.5, L, Wd * 0.5);
      glassGrad.addColorStop(0, `rgba(255, 29, 48, ${0.34 * brightness})`);
      glassGrad.addColorStop(0.32, `rgba(46, 12, 17, ${0.78 * smokyTint})`);
      glassGrad.addColorStop(0.68, `rgba(76, 19, 29, ${0.68 * smokyTint})`);
      glassGrad.addColorStop(0.92, `rgba(205, 56, 81, ${0.42 * smokyTint})`);
      glassGrad.addColorStop(1, `rgba(255, 77, 92, ${0.58 * brightness})`);
      targetCtx.fillStyle = glassGrad;
      targetCtx.fill();
      targetCtx.restore();

      // 2. Resplandor interno y nervaduras luminosas (mezcla aditiva)
      targetCtx.save();
      targetCtx.globalCompositeOperation = "lighter";
      buildPath();
      targetCtx.clip();

      const innerGlow = targetCtx.createRadialGradient(0, 0, 2, L * 0.22, 0, L * 0.92);
      innerGlow.addColorStop(0, `rgba(244, 211, 214, ${0.88 * brightness})`);
      innerGlow.addColorStop(0.3, `rgba(255, 1, 22, ${0.44 * brightness})`);
      innerGlow.addColorStop(0.68, `rgba(225, 90, 113, ${0.16 * brightness})`);
      innerGlow.addColorStop(1, "rgba(255, 49, 66, 0.08)");
      targetCtx.fillStyle = innerGlow;
      targetCtx.fillRect(-10, -Wd * 1.2, L + 20, Wd * 2.4);

      // Reflejo especular de vidrio curvado
      const sheen = targetCtx.createLinearGradient(0, -Wd * 0.8, L * 0.85, Wd * 0.4);
      sheen.addColorStop(0, "rgba(255, 255, 255, 0)");
      sheen.addColorStop(0.36, `rgba(255, 137, 156, ${0.18 * brightness})`);
      sheen.addColorStop(0.56, `rgba(241, 199, 202, ${0.24 * brightness})`);
      sheen.addColorStop(1, "rgba(255, 255, 255, 0)");
      targetCtx.fillStyle = sheen;
      targetCtx.fillRect(0, -Wd, L, Wd * 2);

      // Nervaduras cristalinas
      for (let v = 0; v < veinCount; v++) {
        const norm = (v / (veinCount - 1)) * 2 - 1;
        const vAlpha = (1 - Math.abs(norm) * 0.45) * 0.45 * brightness;
        targetCtx.strokeStyle = `rgba(255, 69, 84, ${vAlpha})`;
        targetCtx.lineWidth = norm === 0 ? 1.05 : 0.65;

        targetCtx.beginPath();
        targetCtx.moveTo(0, 0);
        targetCtx.bezierCurveTo(
          L * 0.34, norm * Wd * 0.62 + curveBias * Wd * 0.15,
          L * 0.72, norm * Wd * 0.38 + tipY * 0.35,
          tipX, tipY
        );
        targetCtx.stroke();
      }

      // Micro-destellos internos en el cristal
      const seed = Math.floor(Math.abs(angle * 100 + L));
      for (let s = 0; s < 8; s++) {
        const sx = ((seed * (s + 3) * 37) % 100) / 100 * L * 0.82 + L * 0.1;
        const sy = (((seed * (s + 7) * 53) % 100) / 100 - 0.5) * Wd * 0.9;
        targetCtx.fillStyle = `rgba(246, 219, 221, ${0.42 * brightness})`;
        targetCtx.beginPath();
        targetCtx.arc(sx, sy, 0.95, 0, Math.PI * 2);
        targetCtx.fill();
      }
      targetCtx.restore();

      // 3. Borde dorado incandescente y punta brillante
      targetCtx.save();
      targetCtx.globalCompositeOperation = "lighter";
      buildPath();
      targetCtx.strokeStyle = `rgba(244, 0, 20, ${0.4 * brightness})`;
      targetCtx.lineWidth = 3.2;
      targetCtx.stroke();

      const rimGrad = targetCtx.createLinearGradient(0, 0, L, 0);
      rimGrad.addColorStop(0, `rgba(248, 227, 229, ${0.95 * brightness})`);
      rimGrad.addColorStop(0.5, `rgba(255, 49, 66, ${0.92 * brightness})`);
      rimGrad.addColorStop(0.9, `rgba(242, 203, 206, ${0.96 * brightness})`);
      rimGrad.addColorStop(1, "#FFFFFF");
      targetCtx.strokeStyle = rimGrad;
      targetCtx.lineWidth = 1.25;
      targetCtx.stroke();

      const tipGlow = targetCtx.createRadialGradient(tipX, tipY, 0, tipX, tipY, 7.5);
      tipGlow.addColorStop(0, `rgba(251, 239, 240, ${0.9 * brightness})`);
      tipGlow.addColorStop(0.5, `rgba(255, 21, 40, ${0.38 * brightness})`);
      tipGlow.addColorStop(1, "rgba(244, 0, 20, 0)");
      targetCtx.fillStyle = tipGlow;
      targetCtx.beginPath();
      targetCtx.arc(tipX, tipY, 7.5, 0, Math.PI * 2);
      targetCtx.fill();
      targetCtx.restore();

      targetCtx.restore();
    }

    /**
     * Pre-renderiza variantes de flores de loto de cristal dorado en lienzos offscreen
     * para garantizar máxima fidelidad visual (idéntica a la imagen) a 60fps constantes.
     */
    function buildLotusSpriteCache() {
      lotusSprites = [];
      const variants = [
        { spread: 1.0, hueShift: 0 },
        { spread: 1.08, hueShift: 1 },
        { spread: 0.94, hueShift: 2 }
      ];

      variants.forEach((variant) => {
        const size = 560;
        const off = document.createElement("canvas");
        off.width = size;
        off.height = size;
        const octx = off.getContext("2d");
        const cx = size * 0.5;
        const cy = size * 0.54;
        const sp = variant.spread;

        // Resplandor ambiental suave
        octx.save();
        octx.globalCompositeOperation = "lighter";
        const amb = octx.createRadialGradient(cx, cy, 8, cx, cy, 240);
        amb.addColorStop(0, "rgba(255, 13, 33, 0.25)");
        amb.addColorStop(0.5, "rgba(232, 0, 19, 0.08)");
        amb.addColorStop(1, "rgba(0, 0, 0, 0)");
        octx.fillStyle = amb;
        octx.beginPath();
        octx.arc(cx, cy, 240, 0, Math.PI * 2);
        octx.fill();
        octx.restore();

        // Capa 1: Pétalos traseros superiores
        const backPetals = [
          { angle: -Math.PI * 0.59, len: 165, wid: 48, bx: -16, by: 4, bias: -0.25, curl: -0.15, bright: 0.95 },
          { angle: -Math.PI * 0.41, len: 165, wid: 48, bx: 16, by: 4, bias: 0.25, curl: 0.15, bright: 0.95 },
          { angle: -Math.PI * 0.71, len: 155, wid: 44, bx: -28, by: 10, bias: -0.35, curl: -0.25, bright: 0.88 },
          { angle: -Math.PI * 0.29, len: 155, wid: 44, bx: 28, by: 10, bias: 0.35, curl: 0.25, bright: 0.88 }
        ];
        backPetals.forEach(p => renderPetalToContext(octx, {
          baseX: cx + p.bx * sp, baseY: cy + p.by,
          length: p.len * sp, width: p.wid, angle: p.angle,
          curveBias: p.bias, tipCurl: p.curl, smokyTint: 0.75, brightness: p.bright, veinCount: 9
        }));

        // Capa 2: Pétalos laterales extendidos
        const sidePetals = [
          { angle: -Math.PI * 0.83, len: 185, wid: 42, bx: -34, by: 16, bias: -0.3, curl: -0.35, bright: 0.92 },
          { angle: -Math.PI * 0.95, len: 205, wid: 40, bx: -38, by: 22, bias: -0.2, curl: -0.28, bright: 0.98 },
          { angle: Math.PI * 0.92, len: 185, wid: 40, bx: -32, by: 27, bias: 0.15, curl: 0.22, bright: 0.86 },
          { angle: -Math.PI * 0.17, len: 185, wid: 42, bx: 34, by: 16, bias: 0.3, curl: 0.35, bright: 0.92 },
          { angle: -Math.PI * 0.05, len: 205, wid: 40, bx: 38, by: 22, bias: 0.2, curl: 0.28, bright: 0.98 },
          { angle: Math.PI * 0.08, len: 185, wid: 40, bx: 32, by: 27, bias: -0.15, curl: -0.22, bright: 0.86 }
        ];
        sidePetals.forEach(p => renderPetalToContext(octx, {
          baseX: cx + p.bx * sp, baseY: cy + p.by,
          length: p.len * sp, width: p.wid, angle: p.angle,
          curveBias: p.bias, tipCurl: p.curl, smokyTint: 0.68, brightness: p.bright, veinCount: 8
        }));

        // Corazón solar y estambres luminosos
        octx.save();
        octx.globalCompositeOperation = "lighter";
        const coreY = cy - 4;
        const coreGrad = octx.createRadialGradient(cx, coreY, 2, cx, coreY, 102);
        coreGrad.addColorStop(0, "rgba(252, 243, 244, 0.98)");
        coreGrad.addColorStop(0.24, "rgba(255, 65, 81, 0.82)");
        coreGrad.addColorStop(0.55, "rgba(248, 0, 21, 0.36)");
        coreGrad.addColorStop(1, "rgba(220, 0, 18, 0)");
        octx.fillStyle = coreGrad;
        octx.beginPath();
        octx.arc(cx, coreY, 102, 0, Math.PI * 2);
        octx.fill();

        // Anillos de estambres radiantes
        const stamenRings = [
          { count: 14, rx: 20, ry: 7, hMin: 16, hMax: 25, yOff: -10 },
          { count: 22, rx: 34, ry: 11, hMin: 20, hMax: 30, yOff: -5 },
          { count: 28, rx: 46, ry: 15, hMin: 18, hMax: 28, yOff: 0 }
        ];
        stamenRings.forEach((ring, rIdx) => {
          for (let i = 0; i < ring.count; i++) {
            const ang = (i / ring.count) * Math.PI * 2 + rIdx * 0.3;
            const sx = cx + Math.cos(ang) * ring.rx;
            const sy = cy + Math.sin(ang) * ring.ry + ring.yOff;
            const h = ring.hMin + ((i * 7) % 10) * 0.1 * (ring.hMax - ring.hMin);
            const tx = sx + Math.cos(ang) * 0.26 * h * 0.55;
            const ty = sy - h;

            const sGrad = octx.createLinearGradient(sx, sy, tx, ty);
            sGrad.addColorStop(0, "rgba(255, 29, 48, 0.25)");
            sGrad.addColorStop(0.6, "rgba(255, 65, 81, 0.78)");
            sGrad.addColorStop(1, "rgba(249, 231, 232, 0.98)");
            octx.strokeStyle = sGrad;
            octx.lineWidth = 1.15;
            octx.beginPath();
            octx.moveTo(sx, sy);
            octx.quadraticCurveTo(sx, sy - h * 0.55, tx, ty);
            octx.stroke();

            const tipG = octx.createRadialGradient(tx, ty, 0, tx, ty, 6.2);
            tipG.addColorStop(0, "#FFFFFF");
            tipG.addColorStop(0.42, "#FF3748");
            tipG.addColorStop(1, "rgba(252, 0, 21, 0)");
            octx.fillStyle = tipG;
            octx.beginPath();
            octx.arc(tx, ty, 6.2, 0, Math.PI * 2);
            octx.fill();
          }
        });
        octx.restore();

        // Capa 3: Pétalos medios envolventes
        const midPetals = [
          { angle: -Math.PI * 0.66, len: 125, wid: 38, bx: -28, by: 20, bias: -0.38, curl: -0.2, bright: 0.96 },
          { angle: -Math.PI * 0.34, len: 125, wid: 38, bx: 28, by: 20, bias: 0.38, curl: 0.2, bright: 0.96 },
          { angle: -Math.PI * 0.78, len: 132, wid: 36, bx: -38, by: 25, bias: -0.35, curl: -0.18, bright: 0.9 },
          { angle: -Math.PI * 0.22, len: 132, wid: 36, bx: 38, by: 25, bias: 0.35, curl: 0.18, bright: 0.9 }
        ];
        midPetals.forEach(p => renderPetalToContext(octx, {
          baseX: cx + p.bx * sp, baseY: cy + p.by,
          length: p.len * sp, width: p.wid, angle: p.angle,
          curveBias: p.bias, tipCurl: p.curl, smokyTint: 0.8, brightness: p.bright, veinCount: 7
        }));

        // Capa 4: Pétalos inferiores en abanico
        const lowPetals = [
          { angle: Math.PI * 0.82, len: 158, wid: 40, bx: -24, by: 32, bias: 0.35, curl: 0.35, bright: 0.88 },
          { angle: Math.PI * 0.18, len: 166, wid: 42, bx: 24, by: 32, bias: -0.35, curl: -0.35, bright: 0.9 },
          { angle: Math.PI * 0.68, len: 128, wid: 38, bx: -12, by: 36, bias: 0.3, curl: 0.25, bright: 0.84 },
          { angle: Math.PI * 0.32, len: 134, wid: 40, bx: 12, by: 36, bias: -0.3, curl: -0.25, bright: 0.86 }
        ];
        lowPetals.forEach(p => renderPetalToContext(octx, {
          baseX: cx + p.bx * sp, baseY: cy + p.by,
          length: p.len * sp, width: p.wid, angle: p.angle,
          curveBias: p.bias, tipCurl: p.curl, smokyTint: 0.78, brightness: p.bright, veinCount: 7
        }));

        // Capa 5: Pétalos frontales oscuros de primer plano
        const frontPetals = [
          { angle: -Math.PI * 0.62, len: 112, wid: 42, bx: -22, by: 32, bias: -0.45, curl: -0.12, bright: 1.02 },
          { angle: -Math.PI * 0.38, len: 114, wid: 43, bx: 22, by: 32, bias: 0.45, curl: 0.12, bright: 1.02 },
          { angle: -Math.PI * 0.50, len: 98, wid: 44, bx: 0, by: 38, bias: 0.0, curl: 0.0, bright: 0.96 }
        ];
        frontPetals.forEach(p => renderPetalToContext(octx, {
          baseX: cx + p.bx * sp, baseY: cy + p.by,
          length: p.len * sp, width: p.wid, angle: p.angle,
          curveBias: p.bias, tipCurl: p.curl, smokyTint: 0.9, brightness: p.bright, veinCount: 8
        }));

        // Nodo solar de convergencia en la base
        octx.save();
        octx.globalCompositeOperation = "lighter";
        const baseNode = octx.createRadialGradient(cx, cy + 36, 1, cx, cy + 36, 46);
        baseNode.addColorStop(0, "rgba(251, 239, 240, 0.96)");
        baseNode.addColorStop(0.38, "rgba(255, 13, 33, 0.55)");
        baseNode.addColorStop(1, "rgba(236, 0, 20, 0)");
        octx.fillStyle = baseNode;
        octx.beginPath();
        octx.arc(cx, cy + 36, 46, 0, Math.PI * 2);
        octx.fill();
        octx.restore();

        lotusSprites.push(off);
      });
    }

    /**
     * Crea una flor de loto flotante con física suave, rotación orgánica y filamentos propios
     */
    function createLotus(x, y, scaleOverride = null, newlyBloomed = false) {
      const baseScreenScale = Math.max(0.55, Math.min(1.15, Math.min(W, H) / 860));
      const scale = (scaleOverride ?? rand(0.24, 0.58)) * baseScreenScale;

      return {
        x: x ?? rand(W * 0.12, W * 0.88),
        y: y ?? rand(H * 0.14, H * 0.86),
        vx: (Math.random() - 0.5) * 0.42,
        vy: (Math.random() - 0.5) * 0.42,
        scale,
        currentScale: newlyBloomed ? 0.02 : scale,
        rotation: rand(-0.28, 0.28),
        rotSpeed: (Math.random() - 0.5) * 0.0022,
        phase: rand(0, Math.PI * 2),
        spriteIdx: Math.floor(Math.random() * lotusSprites.length),
        glowBoost: newlyBloomed ? 1.4 : 1.0,
        filamentPhase: rand(0, Math.PI * 2)
      };
    }

    /**
     * Inicializa nodos de la red, fragmentos de cristal y múltiples flores de loto
     */
    function initScene() {
      nodes = [];
      for (let i = 0; i < NODE_COUNT; i++) {
        nodes.push({
          x: Math.random() * W,
          y: Math.random() * H,
          vx: (Math.random() - 0.5) * 0.72,
          vy: (Math.random() - 0.5) * 0.72,
          r: 1.5 + Math.random() * 1.9,
          warm: Math.random() > 0.42,
          twinkle: rand(0, Math.PI * 2)
        });
      }

      // Fragmentos facetados de cristal flotante
      shards = [];
      for (let i = 0; i < 24; i++) {
        shards.push({
          x: Math.random() * W,
          y: Math.random() * H,
          vx: (Math.random() - 0.5) * 0.35,
          vy: rand(-0.28, -0.06),
          size: rand(3.5, 7.5),
          rot: rand(0, Math.PI * 2),
          rotSpeed: rand(-0.015, 0.015),
          phase: rand(0, Math.PI * 2)
        });
      }

      // Distribución equilibrada de 8 flores de loto de distintos tamaños y profundidades
      lotuses = [];
      const initialCount = W < 640 ? 6 : 8;
      const presetScales = [0.62, 0.48, 0.44, 0.36, 0.34, 0.29, 0.26, 0.23];
      for (let i = 0; i < initialCount; i++) {
        const angle = (i / initialCount) * Math.PI * 2 + rand(-0.25, 0.25);
        const radiusX = W * (i === 0 ? 0.04 : rand(0.22, 0.40));
        const radiusY = H * (i === 0 ? 0.04 : rand(0.20, 0.38));
        const lx = W * 0.5 + Math.cos(angle) * radiusX;
        const ly = H * 0.5 + Math.sin(angle) * radiusY;
        lotuses.push(createLotus(lx, ly, presetScales[i % presetScales.length], false));
      }
      // Ordenar de menor a mayor para dar sensación de profundidad espacial
      lotuses.sort((a, b) => a.scale - b.scale);
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, dprMax);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.floor(W * dpr);
      canvas.height = Math.floor(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (lotusSprites.length === 0) {
        buildLotusSpriteCache();
      }
      initScene();
    }

    /**
     * Dibuja los filamentos mágicos ondulantes que emergen de cada flor de loto
     */
    function drawFlowerFilaments(flower, proximityBoost) {
      const s = flower.currentScale;
      if (s < 0.05) return;

      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const filamentCount = 5;

      for (let f = 0; f < filamentCount; f++) {
        const dirAngle = flower.rotation + ((f - (filamentCount - 1) * 0.5) * 0.42) + (f % 2 === 0 ? -Math.PI * 0.5 : Math.PI * 0.5);
        const len = (145 + f * 24) * s;
        const t = time * 1.15 + flower.filamentPhase + f * 1.3;

        const dirX = Math.cos(dirAngle);
        const dirY = Math.sin(dirAngle);
        const perpX = -dirY;
        const perpY = dirX;

        const segments = 12;
        const pts = [];
        for (let i = 0; i <= segments; i++) {
          const r = i / segments;
          const wave = Math.sin(r * Math.PI * 2.1 - t) * (24 * s) * Math.pow(r, 0.85);
          pts.push({
            x: flower.x + dirX * (len * r) + perpX * wave,
            y: flower.y + dirY * (len * r) + perpY * wave
          });
        }

        const endPt = pts[pts.length - 1];
        const grad = ctx.createLinearGradient(flower.x, flower.y, endPt.x, endPt.y);
        const alpha = (0.42 + proximityBoost * 0.35);
        grad.addColorStop(0, "rgba(255, 61, 77, 0)");
        grad.addColorStop(0.3, `rgba(255, 21, 40, ${alpha})`);
        grad.addColorStop(0.8, `rgba(255, 101, 126, ${alpha * 0.7})`);
        grad.addColorStop(1, "rgba(255, 49, 66, 0)");

        ctx.strokeStyle = grad;
        ctx.lineWidth = Math.max(0.65, 1.4 * s);
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length - 1; i++) {
          const xc = (pts[i].x + pts[i + 1].x) * 0.5;
          const yc = (pts[i].y + pts[i + 1].y) * 0.5;
          ctx.quadraticCurveTo(pts[i].x, pts[i].y, xc, yc);
        }
        ctx.stroke();

        // Pequeña esfera luminosa en el filamento
        const orb = pts[Math.floor(segments * 0.72)];
        const orbR = Math.max(1.5, 4.2 * s);
        const oGrad = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, orbR * 2.6);
        oGrad.addColorStop(0, "#FFFFFF");
        oGrad.addColorStop(0.4, "#FF3142");
        oGrad.addColorStop(1, "rgba(255, 6, 27, 0)");
        ctx.fillStyle = oGrad;
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, orbR * 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    /**
     * Dibuja un fragmento facetado de cristal dorado flotando en el espacio
     */
    function drawCrystalShard(sh) {
      ctx.save();
      ctx.translate(sh.x, sh.y);
      ctx.rotate(sh.rot);
      ctx.globalCompositeOperation = "lighter";

      const s = sh.size;
      const pulse = 0.65 + 0.35 * Math.sin(time * 2.2 + sh.phase);
      ctx.globalAlpha = pulse * 0.85;

      const aura = ctx.createRadialGradient(0, 0, 0, 0, 0, s * 2.2);
      aura.addColorStop(0, "rgba(255, 53, 70, 0.45)");
      aura.addColorStop(1, "rgba(236, 0, 20, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, s * 2.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.lineTo(s * 0.6, 0);
      ctx.lineTo(0, s);
      ctx.lineTo(-s * 0.6, 0);
      ctx.closePath();

      const g = ctx.createLinearGradient(-s, -s, s, s);
      g.addColorStop(0, "#FAEBEC");
      g.addColorStop(0.5, "#FF0B1F");
      g.addColorStop(1, "#6E0009");
      ctx.fillStyle = g;
      ctx.fill();

      ctx.strokeStyle = "#FF4F5E";
      ctx.lineWidth = 0.75;
      ctx.stroke();
      ctx.restore();
    }

    /**
     * Bucle principal de física y renderizado
     */
    function updateAndDraw(now) {
      if (!canvas.isConnected) {   // el canvas ya no existe (cambio de vista): se detiene el bucle y se sueltan los eventos
        window.removeEventListener("resize", resize); window.removeEventListener("mousemove", onMove);
        window.removeEventListener("mouseleave", onLeave); window.removeEventListener("mousedown", onDown);
        window.removeEventListener("touchstart", onDown); window.removeEventListener("touchmove", onMove);
        window.removeEventListener("touchend", onLeave);
        return;
      }
      now = now || performance.now();
      if (minFrame && now - lastT < minFrame - 1) { requestAnimationFrame(updateAndDraw); return; }
      let dtMs = Math.min(50, now - lastT); lastT = now;
      if (dtMs <= 0) dtMs = 16.667;
      const k = dtMs / 16.667;   // 1 a 60 fps: la velocidad visual es la misma a 30, 60 o 120 Hz
      time += 0.016 * k;
      // Si va lento de forma sostenida, baja la resolución del lienzo y reduce nodos (una sola vez)
      if (!degradado) {
        lenta = Math.max(0, lenta + (dtMs > 26 ? 1 : -1));
        if (lenta > 90) {
          degradado = true; dprMax = 1; dpr = 1;
          canvas.width = Math.floor(W); canvas.height = Math.floor(H); ctx.setTransform(1, 0, 0, 1, 0, 0);
          if (nodes.length > 34) nodes.length = 34;
        }
      }

      // Fondo oscuro exacto de TELARAÑA.html
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#050507";
      ctx.fillRect(0, 0, W, H);

      // 1. Actualizar física de nodos de la telaraña
      for (const n of nodes) {
        n.x += n.vx * k;
        n.y += n.vy * k;

        if (n.x < 0 || n.x > W) n.vx *= -1;
        if (n.y < 0 || n.y > H) n.vy *= -1;

        if (pointer.active && pointer.x !== null) {
          const dx = pointer.x - n.x;
          const dy = pointer.y - n.y;
          const dist = Math.hypot(dx, dy);
          if (dist < CURSOR_DIST && dist > 1) {
            n.vx += (dx / dist) * 0.045 * k;
            n.vy += (dy / dist) * 0.045 * k;
          }
        }

        const spd = Math.hypot(n.vx, n.vy);
        if (spd > 1.55) {
          n.vx = (n.vx / spd) * 1.55;
          n.vy = (n.vy / spd) * 1.55;
        }
      }

      // 2. Actualizar física suave de las flores de loto
      for (const f of lotuses) {
        f.currentScale = lerp(f.currentScale, f.scale, 1 - Math.pow(0.955, k));
        f.glowBoost = lerp(f.glowBoost, 1.0, 1 - Math.pow(0.97, k));
        f.rotation += f.rotSpeed * k;

        f.x += (f.vx + Math.sin(time * 0.6 + f.phase) * 0.14) * k;
        f.y += (f.vy + Math.cos(time * 0.5 + f.phase) * 0.14) * k;

        const margin = 95 * f.currentScale;
        if (f.x < margin) { f.x = margin; f.vx = Math.abs(f.vx); }
        if (f.x > W - margin) { f.x = W - margin; f.vx = -Math.abs(f.vx); }
        if (f.y < margin) { f.y = margin; f.vy = Math.abs(f.vy); }
        if (f.y > H - margin) { f.y = H - margin; f.vy = -Math.abs(f.vy); }

        // Atracción magnética suave hacia el cursor/dedo
        if (pointer.active && pointer.x !== null) {
          const dx = pointer.x - f.x;
          const dy = pointer.y - f.y;
          const dist = Math.hypot(dx, dy);
          if (dist < CURSOR_DIST * 1.35 && dist > 18) {
            f.vx += (dx / dist) * 0.016 * k;
            f.vy += (dy / dist) * 0.016 * k;
          }
        }

        // Repulsión suave entre flores para evitar que se apilen unas encima de otras
        for (const other of lotuses) {
          if (other === f) continue;
          const dx = f.x - other.x;
          const dy = f.y - other.y;
          const dist = Math.hypot(dx, dy);
          const minDist = (f.currentScale + other.currentScale) * 210;
          if (dist < minDist && dist > 1) {
            const push = (1 - dist / minDist) * 0.025;
            f.vx += (dx / dist) * push * k;
            f.vy += (dy / dist) * push * k;
          }
        }

        const fSpd = Math.hypot(f.vx, f.vy);
        if (fSpd > 0.85) {
          f.vx = (f.vx / fSpd) * 0.85;
          f.vy = (f.vy / fSpd) * 0.85;
        }
      }

      // 3. Dibujar red de telaraña luminosa entre nodos y flores
      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      // Conexiones entre nodos (estilo TELARAÑA.html)
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const ddx = a.x - b.x;
          if (ddx > NODE_LINK_DIST || ddx < -NODE_LINK_DIST) continue;
          const d = Math.hypot(ddx, a.y - b.y);
          if (d < NODE_LINK_DIST) {
            const alpha = (1 - d / NODE_LINK_DIST) * 0.30;
            ctx.strokeStyle = `rgba(255, 172, 186, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.85;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }

        // Conexiones entre nodos cercanos y flores de loto
        for (const f of lotuses) {
          const df = Math.hypot(a.x - f.x, a.y - f.y);
          const maxNodeFlowerDist = 175 * (0.7 + f.currentScale);
          if (df < maxNodeFlowerDist) {
            const alpha = (1 - df / maxNodeFlowerDist) * 0.36;
            ctx.strokeStyle = a.warm ? `rgba(255, 35, 53, ${(alpha * 0.8).toFixed(3)})` : `rgba(255, 62, 85, ${(alpha * 0.85).toFixed(3)})`;
            ctx.lineWidth = 0.9;
            ctx.beginPath();
            ctx.moveTo(f.x, f.y);
            ctx.lineTo(a.x, a.y);
            ctx.stroke();
          }
        }

        // Hilos degradados cian-dorado desde el cursor hacia los nodos cercanos
        if (pointer.active && pointer.x !== null) {
          const dc = Math.hypot(a.x - pointer.x, a.y - pointer.y);
          if (dc < CURSOR_DIST) {
            const alpha = (1 - dc / CURSOR_DIST) * 0.72;
            const grad = ctx.createLinearGradient(pointer.x, pointer.y, a.x, a.y);
            grad.addColorStop(0, `rgba(255, 56, 89, ${alpha.toFixed(3)})`);
            grad.addColorStop(1, `rgba(255, 9, 29, ${alpha.toFixed(3)})`);
            ctx.strokeStyle = grad;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(pointer.x, pointer.y);
            ctx.lineTo(a.x, a.y);
            ctx.stroke();
          }
        }

        // Dibujar nodo brillante (dorado cálido o azul cian)
        const tw = 0.75 + 0.25 * Math.sin(time * 3 + a.twinkle);
        ctx.fillStyle = a.warm
          ? `rgba(255, 37, 55, ${(0.85 * tw).toFixed(3)})`
          : `rgba(255, 92, 119, ${(0.85 * tw).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Filamentos de luz que unen las flores de loto entre sí
      for (let i = 0; i < lotuses.length; i++) {
        const fa = lotuses[i];
        for (let j = i + 1; j < lotuses.length; j++) {
          const fb = lotuses[j];
          const d = Math.hypot(fa.x - fb.x, fa.y - fb.y);
          if (d < FLOWER_LINK_DIST) {
            const alpha = (1 - d / FLOWER_LINK_DIST) * 0.45;
            const midX = (fa.x + fb.x) * 0.5 + Math.sin(time * 1.4 + i + j) * 22;
            const midY = (fa.y + fb.y) * 0.5 + Math.cos(time * 1.2 + i) * 22;

            const grad = ctx.createLinearGradient(fa.x, fa.y, fb.x, fb.y);
            grad.addColorStop(0, `rgba(255, 25, 44, ${alpha.toFixed(3)})`);
            grad.addColorStop(0.5, `rgba(255, 92, 119, ${(alpha * 0.85).toFixed(3)})`);
            grad.addColorStop(1, `rgba(255, 25, 44, ${alpha.toFixed(3)})`);

            ctx.strokeStyle = grad;
            ctx.lineWidth = 1.25;
            ctx.beginPath();
            ctx.moveTo(fa.x, fa.y);
            ctx.quadraticCurveTo(midX, midY, fb.x, fb.y);
            ctx.stroke();
          }
        }

        // Rayos interactivos desde el cursor hacia las flores cercanas
        if (pointer.active && pointer.x !== null) {
          const dCursor = Math.hypot(fa.x - pointer.x, fa.y - pointer.y);
          if (dCursor < CURSOR_DIST * 1.45) {
            const alpha = (1 - dCursor / (CURSOR_DIST * 1.45)) * 0.85;
            const grad = ctx.createLinearGradient(pointer.x, pointer.y, fa.x, fa.y);
            grad.addColorStop(0, `rgba(255, 56, 89, ${alpha.toFixed(3)})`);
            grad.addColorStop(0.55, `rgba(255, 53, 70, ${alpha.toFixed(3)})`);
            grad.addColorStop(1, `rgba(255, 1, 22, ${alpha.toFixed(3)})`);

            ctx.strokeStyle = grad;
            ctx.lineWidth = 1.65;
            ctx.beginPath();
            ctx.moveTo(pointer.x, pointer.y);
            ctx.lineTo(fa.x, fa.y);
            ctx.stroke();
          }
        }
      }
      ctx.restore();

      // 4. Actualizar y dibujar fragmentos de cristal flotantes
      for (const sh of shards) {
        sh.x += (sh.vx + Math.sin(time + sh.phase) * 0.15) * k;
        sh.y += sh.vy * k;
        sh.rot += sh.rotSpeed * k;
        if (sh.y < -15) { sh.y = H + 15; sh.x = Math.random() * W; }
        if (sh.x < -15) sh.x = W + 15;
        if (sh.x > W + 15) sh.x = -15;
        drawCrystalShard(sh);
      }

      // 5. Renderizar cada flor de loto de cristal dorado con sus filamentos y respiración
      for (const f of lotuses) {
        let proximityBoost = 0;
        if (pointer.active && pointer.x !== null) {
          const d = Math.hypot(f.x - pointer.x, f.y - pointer.y);
          if (d < CURSOR_DIST * 1.4) {
            proximityBoost = 1 - d / (CURSOR_DIST * 1.4);
          }
        }

        // Filamentos ondulantes de cada flor
        drawFlowerFilaments(f, proximityBoost);

        // Respiración orgánica y apertura sutil al acercar el cursor
        const breath = 1 + Math.sin(time * 1.4 + f.phase) * 0.035 + proximityBoost * 0.12;
        const drawScale = f.currentScale * breath;
        const sprite = lotusSprites[f.spriteIdx];
        const drawW = sprite.width * drawScale;
        const drawH = sprite.height * drawScale;

        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.rotate(f.rotation + Math.sin(time * 0.7 + f.phase) * 0.04);

        // Dibujar cuerpo principal de cristal ahumado y oro
        ctx.globalCompositeOperation = "source-over";
        ctx.drawImage(sprite, -drawW * 0.5, -drawH * 0.54, drawW, drawH);

        // Intensificar luminiscencia dorada al acercar el cursor o al recién florecer
        const extraGlow = Math.min(0.85, proximityBoost * 0.65 + (f.glowBoost - 1.0));
        if (extraGlow > 0.02) {
          ctx.globalCompositeOperation = "lighter";
          ctx.globalAlpha = extraGlow;
          ctx.drawImage(sprite, -drawW * 0.5, -drawH * 0.54, drawW, drawH);
        }
        ctx.restore();
      }

      // 6. Halo sutil en el punto del cursor/toque
      if (pointer.active && pointer.x !== null) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const cGlow = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 26);
        cGlow.addColorStop(0, "rgba(255, 137, 156, 0.55)");
        cGlow.addColorStop(0.45, "rgba(255, 25, 44, 0.22)");
        cGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = cGlow;
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      requestAnimationFrame(updateAndDraw);
    }

    // Eventos de ratón y pantallas táctiles (idénticos en fluidez a TELARAÑA.html)
    function onMove(e) {
      const pt = e.touches ? e.touches[0] : e;
      if (!pt) return;
      pointer.x = pt.clientX;
      pointer.y = pt.clientY;
      pointer.active = true;
    }

    function onLeave() {
      pointer.active = false;
    }

    // Al hacer clic o tocar, hacer florecer una nueva flor de loto de cristal dorado
    function onDown(e) {
      if (e.target && e.target.closest && e.target.closest('button, textarea, input, .parchment-sheet, .envelope-container')) return;
      const pt = e.touches ? e.touches[0] : e;
      if (!pt) return;
      pointer.x = pt.clientX;
      pointer.y = pt.clientY;
      pointer.active = true;

      const newLotus = createLotus(pt.clientX, pt.clientY, rand(0.28, 0.52), true);
      lotuses.push(newLotus);
      if (lotuses.length > MAX_LOTUSES) {
        lotuses.shift();
      }
      lotuses.sort((a, b) => a.scale - b.scale);

      // Impulso suave a los nodos cercanos al florecer
      for (const n of nodes) {
        const dx = n.x - pt.clientX;
        const dy = n.y - pt.clientY;
        const dist = Math.hypot(dx, dy);
        if (dist < 160 && dist > 1) {
          n.vx += (dx / dist) * 0.9;
          n.vy += (dy / dist) * 0.9;
        }
      }
    }

    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseleave", onLeave);
    window.addEventListener("mousedown", onDown);
    window.addEventListener("touchstart", onDown, { passive: true });
    window.addEventListener("touchmove", onMove, { passive: true });
    window.addEventListener("touchend", onLeave);

    resize();
    requestAnimationFrame(updateAndDraw);
  
}

window.iniciarFondoLoto = function (diseno) {
  const c = document.getElementById("net-canvas");
  if (c && c.__loto) return;   // ya está animando este lienzo: no duplicar bucles ni eventos
  if (c) c.__loto = true;
  try { (diseno === "mujer" ? __fondoLoto : __fondoTelarana)(); } catch (e) { console.error(e); }
};
