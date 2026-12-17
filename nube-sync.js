/* Sincronización entre carta.html e index.html.
   Con databaseURL → Firebase Realtime Database (REST). Sin databaseURL → modo prueba local. */
(function () {
  const CH = "equipo_cte_2026_channel", LIVE = "equipo_cte_2026_live_event";
  const base = String(((window.MESARIO_CONFIG || {}).CONEXION || {}).databaseURL || "").replace(/\/+$/, "");
  const ls = {
    get(k) { try { return localStorage.getItem(k); } catch (_) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (_) {} },
    del(k) { try { localStorage.removeItem(k); } catch (_) {} }
  };
  /* fetch con tope de tiempo: si la red se cuelga, falla a tiempo y la pantalla no se queda esperando */
  const conTope = async (url, opts, ms) => {
    const ctl = typeof AbortController === "function" ? new AbortController() : null;
    const t = ctl ? setTimeout(() => ctl.abort(), ms) : 0;
    try { return await fetch(url, ctl ? Object.assign({}, opts, { signal: ctl.signal }) : opts); }
    finally { clearTimeout(t); }
  };
  const Nube = {
    activa() { return !!base; },
    async leer(path) {
      const r = await conTope(`${base}/${path}.json`, { cache: "no-store" }, 7000);
      if (!r.ok) throw new Error("leer " + r.status);
      return r.json();
    },
    async escribir(path, datos) {
      const r = await conTope(`${base}/${path}.json`, {
        method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(datos)
      }, 9000);
      if (!r.ok) throw new Error("escribir " + r.status);
      return r.json();
    }
  };
  window.MesarioSync = {
    Nube,
    emitirLocal(evt) {
      const e = Object.assign({ ts: Date.now(), eventId: "loc_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7) }, evt);
      try { const c = new BroadcastChannel(CH); c.postMessage(e); c.close(); } catch (_) {}
      ls.set(LIVE, JSON.stringify(e));
    },
    envioLocal(id) { try { return JSON.parse(ls.get("mesario_envio_" + id) || "null"); } catch (_) { return null; } },
    guardarEnvioLocal(id, datos) { ls.set("mesario_envio_" + id, JSON.stringify(datos)); },
    borrarEnvioLocal(id) { ls.del("mesario_envio_" + id); },
    guardarHandoffParticipante(obj) {
      const t = Math.random().toString(36).slice(2, 10);
      ls.set("mesario_handoff_" + t, JSON.stringify(obj));
      return t;
    }
  };

  /* ---------- Estado de envíos (cuántas cartas se enviaron sobre el cupo de 13) ----------
     Cuenta IDs distintos con frase: un mismo código nunca suma más de 1 vez.
     Firebase puede devolver "respuestas" como objeto o como arreglo (ids 1..13): se aceptan ambos. */
  const S = window.MesarioSync;
  S.contarEnvios = async function () {
    const cfg = window.MESARIO_CONFIG || {}, ints = cfg.INTEGRANTES || [];
    const total = Number(cfg.CUPO) || ints.length || 13;
    const validos = new Set(ints.map((i) => Number(i.id)));
    const ids = new Set();
    if (Nube.activa()) {
      const r = await Nube.leer("respuestas");   // si falla, lanza: quien llama conserva el último valor mostrado
      if (r && typeof r === "object") Object.keys(r).forEach((k) => {
        const v = r[k];
        if (v && v.phrase && validos.has(Number(k))) ids.add(Number(k));
      });
    } else {
      ints.forEach((i) => { if (S.envioLocal(i.id)) ids.add(Number(i.id)); });
    }
    const enviadas = Math.min(ids.size, total);
    return { ids: Array.from(ids), enviadas, faltan: Math.max(0, total - enviadas), total, completo: enviadas >= total };
  };

  /* Vigila el estado en tiempo real: sondeo cada `ms` + aviso inmediato por eventos locales o al volver a la pestaña.
     cb(error, estado). Devuelve una función para detener la vigilancia. */
  S.vigilarEnvios = function (cb, ms) {
    let vivo = true, timer = 0, ocupado = false, bc = null;
    const tick = async () => {
      if (!vivo || ocupado) return;
      ocupado = true;
      try { cb(null, await S.contarEnvios()); } catch (e) { cb(e); }
      ocupado = false;
      if (vivo) { clearTimeout(timer); timer = setTimeout(tick, ms || 2000); }
    };
    const ya = () => { if (!vivo) return; clearTimeout(timer); tick(); };
    const alStorage = (e) => { if (!e.key || e.key === LIVE || e.key.indexOf("mesario_envio_") === 0) ya(); };
    const alVer = () => { if (!document.hidden) ya(); };
    try { bc = new BroadcastChannel(CH); bc.onmessage = ya; } catch (_) {}
    addEventListener("storage", alStorage);
    document.addEventListener("visibilitychange", alVer);
    tick();
    return function detener() {
      vivo = false; clearTimeout(timer);
      removeEventListener("storage", alStorage);
      document.removeEventListener("visibilitychange", alVer);
      try { bc && bc.close(); } catch (_) {}
    };
  };
})();
