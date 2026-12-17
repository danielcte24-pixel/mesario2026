/* =====================================================================
   ACCESO POR CÓDIGO (lo usan index.html y carta.html)
   - CODIGO_PANTALLA: código de la PANTALLA OFICIAL (solo para ti). Cámbialo si quieres.
   - Acceso: validación del código de cada integrante y vínculo del código activo con su
     carta/mensaje inicial (viene de js/equipo-config.js). Sin código válido no hay flujo.
   - Cupo total: 13 participantes/códigos (MESARIO_CONFIG.CUPO).
   ===================================================================== */
window.CODIGO_PANTALLA = "MANR2026";

(function () {
  const KEY = "mesario_sesion";   // código ya validado en ESTA pestaña: al recargar no se vuelve a escribir
  const cfg = () => window.MESARIO_CONFIG || {};
  const lista = () => cfg().INTEGRANTES || [];
  const limpiar = (s) => String(s == null ? "" : s).toUpperCase().replace(/[^A-Z0-9]/g, "");
  const ss = {
    get(k) { try { return sessionStorage.getItem(k); } catch (_) { return null; } },
    set(k, v) { try { sessionStorage.setItem(k, v); } catch (_) {} },
    del(k) { try { sessionStorage.removeItem(k); } catch (_) {} }
  };

  const Acceso = {
    limpiar,
    /* Cupo total del sistema: exactamente 13 */
    cupo() { return Number(cfg().CUPO) || lista().length || 13; },
    esCodigoPantalla(codigo) { const c = limpiar(codigo); return !!c && c === limpiar(window.CODIGO_PANTALLA); },
    /* Devuelve el integrante dueño del código, o null si no es válido */
    validar(codigo) {
      const c = limpiar(codigo);
      if (!c || this.esCodigoPantalla(c)) return null;
      return lista().find((m) => limpiar(m.codigo) === c) || null;
    },
    /* Carta/mensaje inicial asignado a ese código (siempre el mismo, nunca lo que el usuario escribe) */
    mensajeInicial(m) { return m ? { para: m.nombre, texto: m.frase, autor: m.autor } : null; },
    guardarSesion(m) { if (m) ss.set(KEY, limpiar(m.codigo)); },
    sesion() { return this.validar(ss.get(KEY)); },
    cerrarSesion() { ss.del(KEY); },
    /* Avisos de configuración en consola: cupo ≠ 13, códigos o ids repetidos */
    revisar() {
      const l = lista(), p = [];
      if (l.length !== this.cupo()) p.push("hay " + l.length + " integrantes y el cupo es " + this.cupo());
      const dup = (arr) => arr.filter((v, i) => arr.indexOf(v) !== i);
      const dc = dup(l.map((m) => limpiar(m.codigo))), di = dup(l.map((m) => Number(m.id)));
      if (dc.length) p.push("códigos repetidos: " + dc.join(", "));
      if (di.length) p.push("ids repetidos: " + di.join(", "));
      if (p.length) console.warn("[Acceso] " + p.join(" · "));
      return p;
    }
  };
  window.Acceso = Acceso;
  try { Acceso.revisar(); } catch (_) {}
})();
