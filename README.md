# El taller de los inventos de Santiago · v1.3.0

![Santiago y Howard en el laboratorio](assets/imagenes/laboratorio/portada.png)

## Resumen / Contexto

Construye un auto o un avión, resuelve los misterios de la feria y crea tu propia obra con Santiago. Las tres historias, los juegos, las voces y la música funcionan sin conexión.

**[Descargar el instalador para Windows](https://github.com/arenascar06/santiago-s-workstation/releases/download/v1.3.0/Instalar-Taller-Santiago.exe)** · **[Descargar la versión portátil](https://github.com/arenascar06/santiago-s-workstation/releases/download/v1.3.0/Taller-Santiago-v1.3.html)** · [Notas de la versión](https://github.com/arenascar06/santiago-s-workstation/releases/tag/v1.3.0)

- **Instalar o actualizar en Windows.** Necesitas Microsoft Edge y .NET Framework 4.8. Abre `Instalar-Taller-Santiago.exe` desde la cuenta de Santiago. Elige **Instalar** o **Actualizar**. Después, abre **Taller de Santiago** desde el escritorio o el menú Inicio.
- **Jugar sin instalar.** Descarga `Taller-Santiago-v1.3.html` y ábrelo en Microsoft Edge. Si actualizas una partida portátil, guarda una copia del HTML anterior y deja el nuevo con el mismo nombre y en la misma carpeta. Usa el mismo perfil de Edge.
- **Conservar tu partida.** El juego guarda el avance automáticamente. Pulsa **Guardar** en el laboratorio para hacer una copia manual. La versión instalada y la portátil conservan partidas independientes.

En la primera visita, Howard ilumina cada control mientras lo explica. Puedes repetir el recorrido en **Juegos → Guía de Howard**. En **Misiones**, elige una historia. **Mi misión** te indica el siguiente paso. Si entras por un taller, elige **Juego libre** para experimentar sin cambiar de historia.

## Cambios

| Ruta | Novedades de la versión 1.3.0 |
|---|---|
| [Guía de Howard](src/laboratorio/recorrido.js#L3) y [talleres](src/laboratorio/direccion.js#L128) | La bienvenida explica los controles antes de presentar las historias. Garaje, Hangar, Máquinas y Aparatos ofrecen una elección entre juego libre y aventura. |
| [Garaje](src/garaje/interfaz.js#L150) y [Hangar](src/aviacion/index.html#L685) | Cada taller ofrece 20 misiones y 18 entregas. Las victorias en cualquiera de las 20 misiones cuentan para los objetivos de los capítulos. |
| [Presentaciones](src/historias/presentacion.js#L2) y [tarjetas](src/historias/escenas.js#L52) | *El tren de papel* y *La ciudad de tinta* comienzan con un corto de 26 segundos. Pulsa **Ver historia** para repetirlo. Las ilustraciones ayudan a elegir entre 800 retos de música, palabras, dibujo y color. |
| [El cielo de bolsillo](src/cielo/miniaturas.js#L2) | La plaza muestra dibujos para 50 juegos, 200 misiones y 1.000 retos. En pantallas pequeñas, **A mi reto** centra el tablero. |
| [Misterios](src/laboratorio/pruebas-feria.js#L131) | En *El desfile a oscuras*, las reglas siguen a la vista al cometer un error. Toca el carro marcado para quitarlo sin desarmar la fila. |
| [Voces](scripts/narrar-elevenlabs.cjs#L12) y [efectos](src/laboratorio/sonidos.js#L76) | Cada invitado mantiene su voz a lo largo de las historias. El botón **Efectos** permite silenciar los sonidos de los botones y las piezas sin apagar la voz. |

## Condiciones para la validación

Para compilar desde el repositorio, usa **Node.js 24 o posterior** y ejecuta los comandos desde la raíz. Las voces y la música ya están incluidas. La compilación y las pruebas básicas funcionan sin instalar paquetes adicionales ni configurar claves de API.

- [ ] Ejecuta `npm run build`. Abre `dist/El taller de los inventos de Santiago.html` en Edge y comprueba que Howard ilumine los controles.
- [ ] Ejecuta `npm test` para comprobar las reglas, el progreso y la recuperación de partidas.
- [ ] En Windows, ejecuta `npm run installer` y comprueba que se genere `dist/Instalar-Taller-Santiago.exe`.
- [ ] En **Garaje**, alterna entre **Juego libre** y **El tren de papel**. Completa un reto, vuelve al laboratorio y comprueba que se conserve el avance al volver a entrar.
- [ ] Para las [pruebas con navegador](tests/), instala Microsoft Edge y configura `PW_PATH` con la ruta al módulo Playwright. Ejecuta `npm run test:edge` y `npm run test:installer` en Windows.

Para regenerar el [tráiler de inicio](scripts/intro), configura Playwright y Edge, instala FFmpeg con H.264 y AAC y ejecuta `node scripts/intro/render-intro.cjs assets/video/intro.mp4`.

## Rollback

Para desinstalar, vuelve a abrir `Instalar-Taller-Santiago.exe` y elige **Desinstalar**. Se quitan el juego y los accesos directos. La partida permanece en `%LOCALAPPDATA%\TallerSantiago\Partida`. Para volver a la [versión anterior](https://github.com/arenascar06/santiago-s-workstation/releases/tag/v1.2.0), usa su instalador o restaura el HTML anterior en su ubicación original.

## Pendientes

Queda medir la fluidez en el Asus X555Q y observar una partida completa con un jugador de 12 años.
