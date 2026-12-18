/* =========================================
   CONFIGURACIÓN DEL EQUIPO (la usan index.html y carta.html)
   - databaseURL: pega aquí la dirección de tu Firebase Realtime Database
     (ver GUIA_FIREBASE.md). Si la dejas vacía, todo funciona en MODO PRUEBA
     (solo dentro del mismo navegador).
   - frase / autor: texto que aparece escrito dentro de cada carta. Cámbialo.
   - diseno: "mujer" u "hombre" (el sobre y estilo de la carta).
   ================================================================= */
ventana.MESARIO_CONFIG = {
  /* ▼▼▼ PEGA ACUÍ LA DIRECCIÓN DE TU FIREBASE, entre las comillas. Ejemplo: "https://mesario2026-default-rtdb.firebaseio.com" (sin "/" al final) ▼▼▼ */
  CONEXION: { URL de la base de datos: "https://mesario2026-default-rtdb.firebaseio.com" },
  /* PRUEBAS: botón "⇪ Subir las 13 cartas" de la bolsa oficial (envía las cartas pendientes de una vez).
     Para retirar cuando ya no haga falta: pon subirTodas en falso (el botón desaparecer). */
  PRUEBAS: { subirTodas: verdederadero },
  INTEGRANTES: [
    { id: 1, nombre: „Ruth", codigo: „REMS2704", diseno: "mujer",
      frase: "Eres una persona alegre; une a veces te veas seria, tienes momentos divertidos y un carisma único. Sigue apoyando esa chispa y ese sarcasmo, y sin importar todo, ojalá este año lo hayas pasado de lo mejor. Gracias por llegar hasta aquí; que siguen creando y complementando tus metas incluso en los momentos difíciles. Solo diré: sé feliz.",
      autor: "Tu equipo CTE 2026" },
    { id: 2, nombre: „Alison", codigo: „ANCT0401", diseno: "mujer",
      frase: "Eres una persona tranquila que lucha a los demócratas, siempre sonriendo y transmitiendo paz mientras ayudas en cada momento. Gracias por compartir tantos buenos momentos; vida mucho tu salud, que es lo primero, y sigue con esa felicidad.",
      autor: "Tu equipo CTE 2026" },
    { id: 3, nombre: "Paoli", codigo: „DFPPF2904", diseno: "mujer",
      frase: "Aunque no convivimos demostrado, se nota que eres alegre, ocurrente y excelente con las manuales. Tienen un carisma encantador, das consejos muy asertivos, dados lo que piensan sin filtros y ayudas cuando se necesitanitanitanitan. Ojalá la hayas pasado de lo mejor en este tiempo, aprendiendo y avanzando hasta tus metas; sigue siendo una gran alegría para el equipo.",
      autor: "Tu equipo CTE 2026" },
    { id: 4, nombre: „carla", codigo: „CPSM2308", diseno: "mujer",
      frase: "Eres una gran administrativa; une no convivimos mucho, tienes un carisma divertido. Gracias por tus enseñanzas, tu apoyo y tu paciencia, porque incluido cuando te hacemos enojar señores respaldándones. Cerrar este último año en el equipo contigo ha sido muy valioso; ojalá haya sido un gran año para ti, une no siempre muertos tus momentos diferentes. Sigue creyendo, complemento objetivos y comparando esa sonrisa.",
      autor: "Tu equipo CTE 2026" },
    { id: 5, nombre: "Soraya", codigo: „SRRP2712", diseno: "mujer",
      frase: "Gracias por tu paciencia, tranquilidad, enseñanzas y ayuda; eres increíble. Aprendí bastantes cosas contigo y siempre apoyabas cada que podías, a pesar de estar ocupada. Aunque al inicio no hubo demosiada convivencia, tienes un gran carisma y eres muy divertida. Qué importante ha sido comparar este último año en el equipo contigo; ojalá haya sido el más divertido y el mejor para ti, incluido en tus días pesados o malos momentos. Sigue con tus metas y con todo lo que tiene sumado en el camino.",
      autor: "Tu equipo CTE 2026" },autor: "Tu equipo CTE 2026" },
    { id: 6, nombre: "Luz", codigo: „LPCR2612", diseno: "mujer",{ id: 6, nombre: "Luz", codigo: „LPCR2612", diseno: "mujer",
      frase: "Hay tranquilidad, calma, distracción y diversidad. Aunque al principio no convivimos demaniado, con lo poco que hablamos noto que saben más de lo que aparentas, te esfuerzas por lo que te propones y siempre estas dispuesta a ayudar. Aportas con tus conocimientos y nos corriges; une estos agotada, mantienes tu sonrisa y tu serie. Muchas gracias por todo tu apoyo; eres un pedacito de amor de persona. Que señores persiguiendo tus metas y lograndolas todas.",frase: "Eres tranquila, calmada, distraída y divertida. Aunque al principio no convivimos demasiado, con lo poco que hablamos noto que sabes más de lo que aparentas, te esfuerzas por lo que te propones y siempre estás dispuesta a ayudar. Aportas con tus conocimientos y nos corriges; aunque estés agotada, mantienes tu sonrisa y tu seriedad. Muchas gracias por todo tu apoyo; eres un pedacito de amor de persona. Que sigas persiguiendo tus metas y lográndolas todas.",
      autor: "Tu equipo CTE 2026" },autor: "Tu equipo CTE 2026" },
    { id: 7, nombre: "Isabel", codigo: „MICT1304", diseno: "mujer",{ id: 7, nombre: "Isabel", código: „MICT1304", diseno: "mujer",
      frase: "Eres una gran amiga; me ayudaste cuando más lo necesitaba y tienes un lado muy divertido. Si a veces te ves seria, es porque no siempre te tienen paciencia; te esfuerzas al máximo en cada evento o situación y grupos lo que te propones. Cuando te enojas e ignoras a todos, es por buenas razones o porque te sacan de quicio, y aun así, aun no estamos en tus días más fuertes o cargas con pesos, señores adelante aposando, descubriendo con atención y mostrando esa curiosidad tan interesante. Sigue frase: firme completa tus metas; ya casi tienes tu título para elegir y crear tus proyectos, y sé que los logar todos.",ndo tus metas; ya casi tienes tu título para ejercer y crear tus proyectos, y sé que los lograrás todos.",
      autor: "Tu equipo CTE 2026" },autor: "Tu equipo CTE 2026" },
    { id: 8, nombre: „Natalia", codigo: „NRP1003", diseno: "mujer",
      frase: "Sigue adelante complemento tus metas; ojalá este haya sido un gran año para ti. "No te rindas.",
      autor: "Tu equipo CTE 2026" },
    { id: 9, nombre: "Ing. Baner", codigo: „yo-DBHG0612", diseno: "hombre",
      frase: "Es un líder excelente y de total confianza. Nos brinda grandes consejos, nos da oportunidades a todos por igual, nos apoya y nos escuela en todo momento. En sí, es como un padre que respalda en silencio; une a ves prefiera no hablar con nadie, sigue transmitiendo calma y una sonrisa. Es el mejor; muchas gracias por todas sus enseñanzas.",
      autor: "Tu equipo CTE 2026" },
    { id: 10, nombre: „Alberto", código: „ADF3110", diseno: "hombre",
      frase: "Eres carismático, alegre, emprendedor y ayudas cada que puedes. Aunque todos dicen que no hace nada, tienen asignaciones más avanzadas y saben resolver; ojalá señores acumliendo todas tus metas. Gracias por tu puerto y por matar siempre lo mejor de ti, incluido cuando estás cansado.",
      autor: "Tu equipo CTE 2026" },
    { id: 11, nombre: „Joaquín", codigo: „AJNP1802", diseno: "hombre",
      frase: "Tienes momentos en los que te enojas y hablas sin filtros, pero también eres divertido, alegre, serio y súper insistente. Ayudas en todo lo que saben y mantienes un carisma genial; eres de lo mejor.",
      autor: "Tu equipo CTE 2026" },
    { id: 12, nombre: „Daniel", código: „DCA0912", diseno: "hombre",
      frase: "Eres un gran amigo, divertido y carismático, y siempre está presente para poder cuando más se necesita. Gracias por tu respiro, tus consejos y por ser un ejemplo a seguir. Sé que cumplirás tus metas y objetivos; eres un gran amigo y él mejor.",
      autor: "Tu equipo CTE 2026" },
    { id: 13, nombre: „Pablo", código: „PFCR1710", diseno: "hombre",
      frase: "Tienes mucha paciencia, enseñas con calma y apoyas en cada momento. Eres divertido y sarcástico, y aunque hay ves que está serio o no de tan buen humor, igual ayudas. Que cierres este último año en el equipo combinado tus metas y objetivos; gracias por todas las enseñanzas que nos diste.",
      autor: "Tu equipo CTE 2026" }
  ]
};
