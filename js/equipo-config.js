/* =====================================================================
   CONFIGURACIÓN DEL EQUIPO  (la usan index.html y carta.html)
   - databaseURL: pega aquí la dirección de tu Firebase Realtime Database
     (ver GUIA_FIREBASE.md). Si la dejas vacía, todo funciona en MODO PRUEBA
     (solo dentro del mismo navegador).
   - frase / autor: texto que aparece escrito dentro de cada carta. Cámbialo.
   - diseno: "mujer", "hombre" o "cte" (el sobre y estilo de la carta).
   ===================================================================== */
window.MESARIO_CONFIG = {
  CONEXION: { databaseURL: "" },
  INTEGRANTES: [
    { id: 1, nombre: "Ruth", codigo: "RUT261", diseno: "mujer",
      frase: "Brillando con luz propia en cada paso de este 2026.",
      autor: "Tu equipo CTE 2026" },
    { id: 2, nombre: "Alison", codigo: "ALI772", diseno: "mujer",
      frase: "Creatividad y calidez que impulsan nuestros mejores logros.",
      autor: "Tu equipo CTE 2026" },
    { id: 3, nombre: "Paoli", codigo: "PAO796", diseno: "mujer",
      frase: "Visión, energía y compromiso en cada meta compartida.",
      autor: "Tu equipo CTE 2026" },
    { id: 4, nombre: "Carla", codigo: "CAR573", diseno: "mujer",
      frase: "Inspiración y constancia que transforman ideas en realidad.",
      autor: "Tu equipo CTE 2026" },
    { id: 5, nombre: "Soraya", codigo: "SOR875", diseno: "mujer",
      frase: "Armonía, fortaleza y entusiasmo en todo el camino.",
      autor: "Tu equipo CTE 2026" },
    { id: 6, nombre: "Luz", codigo: "LUZ303", diseno: "mujer",
      frase: "Claridad y alegría que iluminan nuestro equipo.",
      autor: "Tu equipo CTE 2026" },
    { id: 7, nombre: "Isabel", codigo: "ISA320", diseno: "mujer",
      frase: "Precisión, entrega y espíritu colaborativo.",
      autor: "Tu equipo CTE 2026" },
    { id: 8, nombre: "Natalia", codigo: "NAT286", diseno: "mujer",
      frase: "Talento y cercanía que fortalecen cada proyecto.",
      autor: "Tu equipo CTE 2026" },
    { id: 9, nombre: "Ing. Baner", codigo: "BAN269", diseno: "hombre",
      frase: "Estrategia y liderazgo técnico rumbo a la excelencia.",
      autor: "Tu equipo CTE 2026" },
    { id: 10, nombre: "Alberto", codigo: "ALB717", diseno: "hombre",
      frase: "Determinación y soluciones firmes ante cada reto.",
      autor: "Tu equipo CTE 2026" },
    { id: 11, nombre: "Joaquin", codigo: "JOA500", diseno: "hombre",
      frase: "Impulso constante y compañerismo en cada jornada.",
      autor: "Tu equipo CTE 2026" },
    { id: 12, nombre: "Daniel", codigo: "DAN128", diseno: "hombre",
      frase: "Enfoque, innovación y aporte valioso al equipo.",
      autor: "Tu equipo CTE 2026" },
    { id: 13, nombre: "Pablo", codigo: "PAB656", diseno: "hombre",
      frase: "Un espacio reservado para seguir creciendo juntos en 2026.",
      autor: "Tu equipo CTE 2026" }
  ]
};
