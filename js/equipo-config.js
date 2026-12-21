/* =====================================================================
   CONFIGURACIÓN DEL EQUIPO  (la usan index.html y carta.html)
   - databaseURL: pega aquí la dirección de tu Firebase Realtime Database
     (ver GUIA_FIREBASE.md). Si la dejas vacía, todo funciona en MODO PRUEBA
     (solo dentro del mismo navegador).
   - frase / autor: texto que aparece escrito dentro de cada carta. Cámbialo.
   - diseno: "mujer" u "hombre" (el sobre y estilo de la carta).
   ===================================================================== */
window.MESARIO_CONFIG = {
  /* ▼▼▼ PEGA AQUÍ LA DIRECCIÓN DE TU FIREBASE, entre las comillas. Ejemplo: "https://mesario2026-default-rtdb.firebaseio.com" (sin "/" al final) ▼▼▼ */
  CONEXION: { databaseURL: "https://mesario2026-default-rtdb.firebaseio.com" },
  /* PRUEBAS: botón "⇪ Subir las 13 cartas" de la pantalla oficial (envía las cartas pendientes de una vez).
     Para retirarlo cuando ya no haga falta: pon subirTodas en false (el botón desaparece). */
  PRUEBAS: { subirTodas: true },
  INTEGRANTES: [
    { id: 1, nombre: "Ruth", codigo: "REMS2704", diseno: "mujer",
      frase: "Eres una persona alegre; aunque a veces te veas seria, tienes momentos divertidos y un carisma único. Sigue aportando esa chispa y ese sarcasmo, y sin importar todo, ojalá este año lo hayas pasado de lo mejor. Gracias por llegar hasta aquí; que sigas creciendo y cumpliendo tus metas incluso en los momentos difíciles. Solo diré: sé feliz.",
      autor: "Tu equipo CTE 2026" },
    { id: 2, nombre: "Alison", codigo: "ANCT0401", diseno: "mujer",
      frase: "Eres una persona tranquila que escucha a los demás, siempre sonriendo y transmitiendo paz mientras ayudas en cada momento. Gracias por compartir tantos buenos momentos; cuida mucho tu salud, que es lo primero, y sigue con esa felicidad.",
      autor: "Tu equipo CTE 2026" },
    { id: 3, nombre: "Paoli", codigo: "DFPPF2904", diseno: "mujer",
      frase: "Aunque no convivimos demasiado, se nota que eres alegre, ocurrente y excelente con las manualidades. Tienes un carisma encantador, das consejos muy asertivos, dices lo que piensas sin filtros y ayudas cuando se necesita. Ojalá la hayas pasado de lo mejor en este tiempo, aprendiendo y avanzando hacia tus metas; sigue siendo una gran alegría para el equipo.",
      autor: "Tu equipo CTE 2026" },
    { id: 4, nombre: "Carla", codigo: "CPSM2308", diseno: "mujer",
      frase: "Eres una gran administrativa; aunque no convivimos mucho, tienes un carisma divertido. Gracias por tus enseñanzas, tu apoyo y tu paciencia, porque incluso cuando te hacemos enojar sigues respaldándonos. Cerrar este último año en el equipo contigo ha sido muy valioso; ojalá haya sido un gran año para ti, aunque no siempre muestres tus momentos difíciles. Sigue creciendo, cumpliendo objetivos y compartiendo esa sonrisa.",
      autor: "Tu equipo CTE 2026" },
    { id: 5, nombre: "Soraya", codigo: "SRRP2712", diseno: "mujer",
      frase: "Gracias por tu paciencia, tranquilidad, enseñanzas y ayuda; eres increíble. Aprendí bastantes cosas contigo y siempre apoyabas cada que podías, a pesar de estar ocupada. Aunque al inicio no hubo demasiada convivencia, tienes un gran carisma y eres muy divertida. Qué importante ha sido compartir este último año en el equipo contigo; ojalá haya sido el más divertido y el mejor para ti, incluso en tus días pesados o malos momentos. Sigue con tus metas y con todo lo que has sumado en el camino.",
      autor: "Tu equipo CTE 2026" },
    { id: 6, nombre: "Luz", codigo: "LPCR2612", diseno: "mujer",
      frase: "Eres tranquila, calmada, distraída y divertida. Aunque al principio no convivimos demasiado, con lo poco que hablamos noto que sabes más de lo que aparentas, te esfuerzas por lo que te propones y siempre estás dispuesta a ayudar. Aportas con tus conocimientos y nos corriges; aunque estés agotada, mantienes tu sonrisa y tu seriedad. Muchas gracias por todo tu apoyo; eres un pedacito de amor de persona. Que sigas persiguiendo tus metas y lográndolas todas.",
      autor: "Tu equipo CTE 2026" },
    { id: 7, nombre: "Isabel", codigo: "MICT1304", diseno: "mujer",
      frase: "Eres una gran amiga; me ayudaste cuando más lo necesitaba y tienes un lado muy divertido. Si a veces te ves seria, es porque no siempre te tienen paciencia; te esfuerzas al máximo en cada evento o situación y cumples lo que te propones. Cuando te enojas e ignoras a todos, es por buenas razones o porque te sacan de quicio, y aun así, aunque no estés en tus días más fuertes o cargues con pesares, sigues adelante apoyando, escuchando con atención y mostrando esa curiosidad tan interesante. Sigue firme cumpliendo tus metas; ya casi tienes tu título para ejercer y crear tus proyectos, y sé que los lograrás todos.",
      autor: "Tu equipo CTE 2026" },
    { id: 8, nombre: "Natalia", codigo: "NRP1003", diseno: "mujer",
      frase: "Sigue adelante cumpliendo tus metas; ojalá este haya sido un gran año para ti. No te rindas.\n\nHay personas que llegan sin hacer ruido y aun así dejan calma. Tú eres así: tu amistad y hasta tus defectos tienen algo muy suave. No hace falta llenar los silencios ni tener la conversación perfecta; basta con hablar de nada, perder el hilo, reírte de cualquier tontería, comentar un chisme o soltar algún reniego. Me gusta que puedas ser tú sin hacer ruido, con tus manías y tus días raros, porque eso también dice mucho de lo real que eres. Admiro cómo sigues a tu ritmo, con una sonrisa que acompaña el día aunque por dentro apenas se te note el enojo o el cansancio. Gracias de verdad por tu amistad, por lo que sostienes en silencio y por hacer que tenerte cerca se sienta en paz.\n\nPara mí eres mi mejor amiga, esa persona con la que sé que puedo contar para todo. Hoy quiero preguntarte algo con calma, sin prisa y sin que sientas compromiso: para ti, ¿yo soy tu mejor amigo? Puedes responder cuando quieras, de la forma que te resulte más cómoda; solo me gustaría saber qué piensas de verdad. Y si hoy te nace decírmelo en persona, aquí estaré, sin apuro. Att. Daniel",
      autor: "Tu equipo CTE 2026" },
    { id: 9, nombre: "Ing. Baner", codigo: "I-DBHG0612", diseno: "hombre",
      frase: "Es un líder excelente y de total confianza. Nos brinda grandes consejos, nos da oportunidades a todos por igual, nos apoya y nos escucha en todo momento. En sí, es como un padre que respalda en silencio; aunque a veces prefiera no hablar con nadie, sigue transmitiendo calma y una sonrisa. Es el mejor; muchas gracias por todas sus enseñanzas.",
      autor: "Tu equipo CTE 2026" },
    { id: 10, nombre: "Alberto", codigo: "ADF3110", diseno: "hombre",
      frase: "Eres carismático, alegre, emprendedor y ayudas cada que puedes. Aunque algunos digan que no haces nada, tienes asignaciones más avanzadas y sabes resolver; ojalá sigas cumpliendo todas tus metas. Gracias por tu aporte y por mostrar siempre lo mejor de ti, incluso cuando estés cansado.",
      autor: "Tu equipo CTE 2026" },
    { id: 11, nombre: "Joaquin", codigo: "AJNP1802", diseno: "hombre",
      frase: "Tienes momentos en los que te enojas y hablas sin filtros, pero también eres divertido, alegre, serio y súper insistente. Ayudas en todo lo que sabes y mantienes un carisma genial; eres de lo mejor.",
      autor: "Tu equipo CTE 2026" },
    { id: 12, nombre: "Daniel", codigo: "DCA0912", diseno: "hombre",
      frase: "Eres un gran amigo, divertido y carismático, y siempre estás presente para apoyar cuando más se necesita. Gracias por tu respaldo, tus consejos y por ser un ejemplo a seguir. Sé que cumplirás tus metas y objetivos; eres un gran amigo y él mejor.",
      autor: "Tu equipo CTE 2026" },
    { id: 13, nombre: "Pablo", codigo: "PFCR1710", diseno: "hombre",
      frase: "Tienes mucha paciencia, enseñas con calma y apoyas en cada momento. Eres divertido y sarcástico, y aunque hay veces que estás serio o no de tan buen humor, igual ayudas. Que cierres este último año en el equipo cumpliendo tus metas y objetivos; gracias por todas las enseñanzas que nos diste.",
      autor: "Tu equipo CTE 2026" }
  ]
};
