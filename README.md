# El taller de los inventos de Santiago · v1.8.0

![Santiago y Howard en el laboratorio](assets/imagenes/laboratorio/portada.png)

## Resumen / Contexto

Santiago se pone al volante del auto que armaste y pilota tu avión con los mismos gestos de la introducción. Elige **Juego libre** en el Garaje o el Hangar. Puedes probar tu diseño, volver a cambiar piezas y salir a probarlo otra vez. Las tres historias y las 400 misiones de los ocho juegos siguen funcionando sin conexión.

**[Instalador para Windows](https://github.com/arenascar06/santiago-workstation/releases/download/v1.8.0/Instalar-Taller-Santiago.exe)** · **[Versión portátil](https://github.com/arenascar06/santiago-workstation/releases/download/v1.8.0/Taller-Santiago-v1.8.0.html)** · [Notas de la versión 1.8.0](docs/releases/v1.8.0.md)

- **Instalar en Windows.** Necesitas Microsoft Edge y .NET Framework 4.8. Abre `Instalar-Taller-Santiago.exe` desde la cuenta de Santiago. Elige **Instalar** y abre **Taller de Santiago** desde el escritorio o el menú Inicio.
- **Actualizar la aplicación instalada.** Desde las versiones 1.5.0 a 1.7.0, abre **Sala de control → Actualizar juego → Buscar novedades** y confirma la instalación. También puedes cerrar el juego y elegir **Actualizar** en el instalador desde la misma cuenta de Windows.
- **Jugar sin instalar.** Abre `Taller-Santiago-v1.8.0.html` en Edge. Si vienes de una [versión portátil anterior](docs/actualizacion-portatil.md), pide a un adulto que respalde el HTML y el perfil de Edge antes de sustituir el archivo. Conserva el nombre anterior, la carpeta, la cuenta de Windows y el perfil de Edge. La edición instalada y la portátil guardan las partidas por separado.
- **Guardar y salir.** El juego guarda el avance automáticamente. Para terminar la sesión, elige **Sala de control → Guardar y salir** y confirma. Si Edge deja abierta la pestaña, espera a que aparezca **Partida guardada** y pulsa **Ctrl + W**. El botón **Guardar** del laboratorio permite hacer una copia manual aparte.

En la primera visita, Howard ilumina cada control mientras lo explica. Puedes repetir el recorrido en **Juegos → Guía de Howard**. En **Misiones**, elige una historia. **Mi misión** te indica el siguiente paso. Si entras por un taller, elige **Juego libre** para experimentar sin cambiar de historia.

## Cambios

| Código | Qué puedes hacer en la versión 1.8.0 |
|---|---|
| [Garaje](src/garaje/vehiculos.js#L116) | Pulsa **Conducir libre** para ver a Santiago al volante. Acelera con **↑**, frena con **↓** o usa los pedales. Elige **Cambiar pista** para recorrer seis lugares. |
| [Hangar](src/aviacion/index.html#L1029) | Pulsa **Volar libre**. Santiago despega con tu avión. Usa **↑** y **↓** para subir y bajar. Suelta las teclas para mantener la altura y baja hasta cero para aterrizar. |
| [Actualización portátil](src/laboratorio/portatil.js#L120) | A partir de esta versión, **Sala de control → Actualizar juego → Buscar y actualizar** permite recibir la siguiente versión firmada. El taller [respalda la partida](src/laboratorio/respaldo.js#L119) y se reinicia. Consulta la [guía de control parental](docs/20-12-26-actualizaciones-y-control-parental.md). |
| [Misiones adicionales](src/laboratorio/misiones-extra.js#L73) | En **Sala de control → Misiones nuevas**, usa **Buscar en internet** cuando haya retos publicados o **Abrir archivo** para importar un [paquete firmado del Garaje](docs/misiones-firmadas.md). Los retos quedan disponibles sin conexión y tienen su propio registro de victorias. |

## Condiciones para la validación

Para compilar desde el repositorio, usa **Node.js 24 o posterior** y ejecuta los comandos desde la raíz. Los videos, las voces y la música ya están incluidos. La compilación y las pruebas básicas funcionan sin instalar paquetes adicionales ni configurar claves de API.

- [ ] Ejecuta `npm run build`. Abre `dist/El taller de los inventos de Santiago.html` en Edge y comprueba que Howard ilumine los controles.
- [ ] Ejecuta `npm test` para comprobar las reglas, el progreso y la recuperación de partidas.
- [ ] En Windows, ejecuta `npm run installer` y comprueba que se genere `dist/Instalar-Taller-Santiago.exe`.
- [ ] Entra en una carpa de **El cielo de bolsillo**, resuelve un reto y vuelve al laboratorio. Sube al observatorio, escucha a Howard y baja. Cambia una pieza del auto y otra del avión. En cada modo libre, comprueba que Santiago se mueve, se detiene al pausar y conserva el vehículo al volver a la mesa. Usa **Guardar y salir** y comprueba el avance en **Mi recorrido** al abrir la aplicación de nuevo.
- [ ] Para las [pruebas con navegador](tests/), instala Microsoft Edge y configura `PW_PATH` con la ruta al módulo Playwright. Ejecuta `npm run test:edge`, `npm run test:misiones` y `npm run test:installer` en Windows. Los informes por reto quedan en `dist/evidencia/`. El archivo `reparto.json` incluye las 50 rutas y las pruebas de los 22 portales con y sin flecha. Los informes [vehiculos.json](tests/verificar-vehiculos.cjs) y [objetivos.json](tests/verificar-objetivos.cjs) registran cómo se resolvieron las otras 350 misiones en 1366 × 600 y 1366 × 768. Estas simulaciones aceleran el reloj del juego.

### Preparar una publicación

1. Conserva las [claves de firma originales](docs/actualizacion-portatil.md) fuera del repositorio. Comprueba que sus claves públicas sigan vigentes.
2. Ejecuta `npm run release:portatil` para obtener `dist/Taller-Santiago-vX.Y.Z.html` y `dist/canal-portatil`. Si vas a incluir el instalador de Windows, usa `npm run release:prepare` en su lugar.
3. Comprueba el resultado con `npm run test:portatil` y `npm run test:extras` en Edge.
4. Cuando quieras distribuir la versión, ejecuta `npm run portatil:publicar` para publicar el canal firmado `taller-portatil-vX.Y.Z`. Después crea la versión estable `vX.Y.Z` sobre el código fuente correspondiente, adjunta el mismo HTML y el instalador, e incluye las notas de esa versión.

Para regenerar los videos, configura Playwright y Edge e instala FFmpeg con H.264 y AAC. Para el [tráiler de inicio](scripts/intro/render-intro.cjs), ejecuta `node scripts/intro/render-intro.cjs assets/video/intro.mp4`. Para las [introducciones de las historias](scripts/intro/render-historia.cjs), ejecuta `node scripts/intro/render-historia.cjs cielo` y sustituye `cielo` por `tren` o `tinta` según la historia. Vuelve a compilar para incluir los videos nuevos.

## Rollback

Antes de volver a una versión anterior, cierra el juego y respalda la partida. En la edición portátil sigue la [guía de recuperación](docs/actualizacion-portatil.md) y conserva el perfil de Edge. Para volver a la [v1.7.0](https://github.com/arenascar06/santiago-workstation/releases/tag/v1.7.0), restaura el HTML anterior en la misma ubicación o usa su instalador, según corresponda. La v1.7.0 no muestra las misiones adicionales. En la edición instalada, **Desinstalar** quita el juego y los accesos directos. La partida permanece en `%LOCALAPPDATA%\TallerSantiago\Partida`.

## Pendientes

Queda medir la fluidez del juego en el Asus X555Q de Santiago.
