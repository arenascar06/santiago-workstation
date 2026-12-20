# El taller de los inventos de Santiago · v1.2.0

![Santiago y Howard en el laboratorio](assets/imagenes/laboratorio/portada.png)

## Resumen / Contexto

Construye inventos, resuelve misterios y dirige un radioteatro con Santiago y Howard. El juego, las voces y la música funcionan sin conexión. Puedes saltar el tráiler. Al llegar al laboratorio, toca el retrato de Howard para repetir la bienvenida o sus instrucciones.

**[Descargar instalador para Windows](https://github.com/arenascar06/santiago-s-workstation/releases/download/v1.2.0/Instalar-Taller-Santiago.exe)** · **[Descargar HTML portátil](https://github.com/arenascar06/santiago-s-workstation/releases/download/v1.2.0/Taller-Santiago-v1.2.html)**

- **Para instalar o actualizar** en Windows necesitas Microsoft Edge y .NET Framework 4.8. Abre `Instalar-Taller-Santiago.exe` y elige **Instalar** o **Actualizar**. El instalador crea accesos en tu escritorio y en Inicio solo para tu usuario.
- **Para jugar sin instalar**, abre `Taller-Santiago-v1.2.html` en Microsoft Edge. Conserva el archivo en la misma ubicación y usa el mismo perfil del navegador.
- **El guardado automático** conserva tu avance. Pulsa **Guardar** para conservar una copia manual. La versión instalada y la portátil llevan partidas independientes.

## Cambios

| Ruta | Novedades de la versión 1.2.0 |
|---|---|
| [Tráiler](assets/video/intro.mp4) y [bienvenida](src/laboratorio/lab.js) | Cada sesión comienza con 20 segundos de animación. Howard te explica cómo empezar en tu primera partida y te da la bienvenida cuando regresas. |
| [Voces](assets/audio/voces) y [radioteatro](src/historias/radio.js) | Se incluyen 638 grabaciones. Escucha los diálogos, las decisiones, las postales y los recuerdos. Santiago lee en voz alta las letras que crea para su radioteatro. |
| [Misterios](src/laboratorio/plataformas.js) y [pruebas de la feria](src/laboratorio/pruebas-feria.js) | Los 12 escenarios reúnen 36 pruebas. Usa los inventos que ya probaste para obtener las pistas de cada acertijo. |
| [Garaje](src/garaje) y [Hangar](src/aviacion) | Selecciona piezas sobre el vehículo, compara el efecto de los cambios y revisa lo que falta antes de partir. |
| [Circuito de ratones](src/maquinas) y [efectos](src/laboratorio/sonidos.js) | Selecciona una casilla del plano y pulsa **Agregar pieza** o **Quitar pieza**. Sigue al ratón por la pista superior. Las 18 piezas tienen sonidos propios. El botón **Efectos** del laboratorio permite silenciarlos sin apagar la voz. |
| [El cielo de bolsillo](src/cielo/guia.js) | Los 50 juegos tienen ayuda gráfica y consignas por etapa. |
| [La ciudad de tinta](src/historias/tinta.js) | Traza líneas entre puntos en 40 mapas y resuelve 20 retos de pintura con pistas de mezcla y posición. |

## Condiciones para la validación

Desde la raíz del repositorio, usa **Node.js 24**. La compilación y las pruebas básicas funcionan sin instalar dependencias de npm.

- [ ] Ejecuta `npm run build`. [scripts/integrar.cjs](scripts/integrar.cjs) genera `dist/El taller de los inventos de Santiago.html`.
- [ ] Ejecuta `npm test` para comprobar las reglas del juego.
- [ ] En Windows, ejecuta `npm run installer` para generar el instalador desde [instalador/](instalador/).
- [ ] En **Misterios**, elige **La estrella atrapada**. Si necesitas una máquina, completa su recorrido, vuelve al laboratorio y elige **Retomar caso**. Consigue las tres pistas, resuelve el acertijo y comprueba que la luz sigue encendida después de cerrar y abrir el juego.
- [ ] Para las [pruebas opcionales](tests/) con Edge, configura `PW_PATH` con la ruta al módulo Playwright y ejecuta `npm run test:edge` y `npm run test:installer`.

Para volver a generar el [tráiler](scripts/intro), configura Playwright y Edge, instala FFmpeg con H.264 y AAC y ejecuta `node scripts/intro/render-intro.cjs assets/video/intro.mp4`. El video y todas las voces ya están incluidos. La compilación normal no consume créditos ni usa claves de API.

## Rollback

Para desinstalar, vuelve a abrir `Instalar-Taller-Santiago.exe` y elige **Desinstalar**. Se quitan el juego y los accesos directos, pero se conserva tu partida. Para volver a una versión anterior, conserva su instalador o restaura su HTML en la ubicación original.

## Pendientes

Queda medir el rendimiento en el Asus X555Q y observar una partida completa con un jugador de 12 años.
