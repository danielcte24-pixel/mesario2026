/* Fondo animado de la carta: red etérea + loto que respira.
   mujer: dorado/champán · hombre y cte: rojo oscuro con dorado. */
window.iniciarFondoLoto = function (diseno) {
  const cv = document.getElementById("net-canvas");
  if (!cv) return;
  const x = cv.getContext("2d");
  const pal = diseno === "mujer"
    ? { punto: "255,226,160", linea: "232,190,110", petalo: "255,214,140" }
    : { punto: "255,150,130", linea: "210,70,60", petalo: "230,70,60" };
  let W, H, pts;
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function medir() {
    const d = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * d; cv.height = H * d;
    x.setTransform(d, 0, 0, d, 0, 0);
    const n = Math.round(Math.min(90, W * H / 14000));
    pts = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25 }));
  }
  function loto(cx, cy, R, t) {
    for (let capa = 0; capa < 3; capa++) {
      const n = 8 + capa * 2, r = R * (1 - capa * .24), giro = t * .00008 * (capa % 2 ? -1 : 1);
      for (let i = 0; i < n; i++) {
        const a = giro + i * Math.PI * 2 / n + capa * .2;
        x.save(); x.translate(cx, cy); x.rotate(a);
        x.beginPath(); x.moveTo(0, 0);
        x.bezierCurveTo(r * .28, -r * .22, r * .3, -r * .75, 0, -r);
        x.bezierCurveTo(-r * .3, -r * .75, -r * .28, -r * .22, 0, 0);
        x.strokeStyle = `rgba(${pal.petalo},${.16 - capa * .03})`; x.lineWidth = 1; x.stroke();
        x.fillStyle = `rgba(${pal.petalo},${.025})`; x.fill();
        x.restore();
      }
    }
  }
  function cuadro(t) {
    x.clearRect(0, 0, W, H);
    loto(W / 2, H / 2, Math.min(W, H) * .62 * (1 + Math.sin(t / 3000) * .02), t);
    for (const p of pts) {
      if (!calmo) { p.x += p.vx; p.y += p.vy; }
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
    }
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      x.fillStyle = `rgba(${pal.punto},.55)`;
      x.beginPath(); x.arc(a.x, a.y, 1.3, 0, 6.283); x.fill();
      for (let j = i + 1; j < pts.length; j++) {
        const b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 130) { x.strokeStyle = `rgba(${pal.linea},${.18 * (1 - d / 130)})`; x.lineWidth = .6; x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke(); }
      }
    }
    if (!calmo) requestAnimationFrame(cuadro);
  }
  medir(); addEventListener("resize", medir);
  requestAnimationFrame(cuadro);
};
