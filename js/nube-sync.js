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
    /* cuenta claves sin descargar las cartas (shallow): ~100 bytes en vez de varios KB por consulta */
    async contar(path) {
      const r = await conTope(`${base}/${path}.json?shallow=true`, { cache: "no-store" }, 7000);
      if (!r.ok) throw new Error("contar " + r.status);
      const o = await r.json();
      return o && typeof o === "object" ? Object.keys(o).length : 0;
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
})();
