/* =====================================================================
   CONFIGURACIÓN DEL EQUIPO  (la usan index.html y carta.html)
   - databaseURL: pega aquí la dirección de tu Firebase Realtime Database
     (ver GUIA_FIREBASE.md). Si la dejas vacía, todo funciona en MODO PRUEBA
     (solo dentro del mismo navegador).
   - frase / autor: texto que aparece escrito dentro de cada carta. Cámbialo.
   - diseno: "mujer", "hombre" o "cte" (el sobre y estilo de la carta).
   ===================================================================== */
window.MESARIO_CONFIG = {
  CONEXION: { databaseURL: "https://mesario2026-default-rtdb.firebaseio.com" },
  INTEGRANTES: [
    { id: 1, nombre: "Ruth", codigo: "XRKJFS", diseno: "mujer",
      frase: "Brillando con luz propia en cada paso de este 2026.",
      autor: "Tu equipo CTE 2026" },
    { id: 2, nombre: "Alison", codigo: "JX3U6Q", diseno: "mujer",
      frase: "Creatividad y calidez que impulsan nuestros mejores logros.",
      autor: "Tu equipo CTE 2026" },
    { id: 3, nombre: "Paoli", codigo: "XUNV69", diseno: "mujer",
      frase: "Visión, energía y compromiso en cada meta compartida.",
      autor: "Tu equipo CTE 2026" },
    { id: 4, nombre: "Carla", codigo: "742ET8", diseno: "mujer",
      frase: "Inspiración y constancia que transforman ideas en realidad.",
      autor: "Tu equipo CTE 2026" },
    { id: 5, nombre: "Soraya", codigo: "TGKZ52", diseno: "mujer",
      frase: "Armonía, fortaleza y entusiasmo en todo el camino.",
      autor: "Tu equipo CTE 2026" },
    { id: 6, nombre: "Luz", codigo: "4H4WKL", diseno: "mujer",
      frase: "Claridad y alegría que iluminan nuestro equipo.",
      autor: "Tu equipo CTE 2026" },
    { id: 7, nombre: "Isabel", codigo: "XC8F6Y", diseno: "mujer",
      frase: "Precisión, entrega y espíritu colaborativo.",
      autor: "Tu equipo CTE 2026" },
    { id: 8, nombre: "Natalia", codigo: "54WXNZ", diseno: "mujer",
      frase: "Talento y cercanía que fortalecen cada proyecto.",
      autor: "Tu equipo CTE 2026" },
    { id: 9, nombre: "Ing. Baner", codigo: "AHHS8N", diseno: "cte",
      frase: "Estrategia y liderazgo técnico rumbo a la excelencia.",
      autor: "Tu equipo CTE 2026" },
    { id: 10, nombre: "Alberto", codigo: "J2EJRW", diseno: "hombre",
      frase: "Determinación y soluciones firmes ante cada reto.",
      autor: "Tu equipo CTE 2026" },
    { id: 11, nombre: "Joaquin", codigo: "V2J5CS", diseno: "hombre",
      frase: "Impulso constante y compañerismo en cada jornada.",
      autor: "Tu equipo CTE 2026" },
    { id: 12, nombre: "Daniel", codigo: "47LERG", diseno: "hombre",
      frase: "Enfoque, innovación y aporte valioso al equipo.",
      autor: "Tu equipo CTE 2026" },
    { id: 13, nombre: "Pablo", codigo: "5VUZHN", diseno: "hombre",
      frase: "Un espacio reservado para seguir creciendo juntos en 2026.",
      autor: "Tu equipo CTE 2026" }
  ]
};
