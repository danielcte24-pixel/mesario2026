# WEB MESARIO — guía rápida

UN SOLO ENLACE:  https://TU-SITIO/
- La **primera persona que lo abre** queda como PANTALLA (galaxia y efectos). Abre tú primero, en la computadora del proyector.
- Todos los demás entran a la **carta**, donde se les pide su código.
- Si la pantalla se cierra, a los 25 segundos el lugar queda libre. Para recuperarlo al instante: https://TU-SITIO/?pantalla

- (carta.html y pantalla.html también funcionan directo.)

Los códigos están en CODIGOS.txt (no lo subas al sitio).

## 1. Crear la base de datos (Firebase, gratis, ~3 min)
1. Entra a https://console.firebase.google.com con tu cuenta Google → "Agregar proyecto" (nombre: mesario2026; sin Analytics).
2. Menú izquierdo: **Compilación → Realtime Database → Crear base de datos**. Elige cualquier ubicación y "Modo de prueba".
3. Arriba verás una dirección tipo  `https://mesario2026-default-rtdb.firebaseio.com`  → cópiala.
4. Pestaña **Reglas** → borra todo, pega el contenido de `firebase-reglas.json` → **Publicar**.
   (Esto permite un solo envío por persona.)
5. Abre `js/equipo-config.js` y pega la dirección:  `CONEXION: { databaseURL: "https://....firebaseio.com" }`

## 2. Publicar la carpeta (Netlify, gratis)
1. Borra CODIGOS.txt y GUIA.md de la carpeta (o muévelos fuera).
2. Entra a https://app.netlify.com/drop → arrastra la carpeta completa.
3. Te da un link. Ese es TU-SITIO.

## 3. Probar antes del evento
- Abre index.html en tu computadora.
- En tu celular abre carta.html, entra con un código, envía una frase: la galaxia debe reaccionar sola.
- Para repetir pruebas: en Firebase borra los nodos `abiertas` y `respuestas`, y en la pantalla principal limpia los datos del sitio del navegador.

## Qué cambié respecto a tus archivos
- carta.html: al enviar, tras el hiperespacio muestra la pantalla de agradecimiento (ya no salta al index, porque el index es tu pantalla de control).
- index.html: ahora escucha la nube cada 2,5 s (cartas abiertas → el nombre aparece en órbita; carta enviada → se absorbe).
- Faltaban js/equipo-config.js, nube-sync.js y fondo-loto.js: los recreé. Los textos de cada carta son los de respaldo del index; edítalos en equipo-config.js (frase / autor / diseno).
- Fotos: súbelas a fotos/1.jpg … 23.jpg. Fuentes Redirt y MatchaWorld: copia los archivos junto a index.html (si no, se usa una parecida).
