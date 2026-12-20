# El taller de los inventos de Santiago · v1.6.0

**En desarrollo para la próxima versión** · [Misiones de Garaje firmadas, importación sin conexión y protección de la partida al actualizar](docs/misiones-firmadas.md). Las descargas de v1.6.0 todavía no incluyen estas funciones.

![Santiago y Howard en el laboratorio](assets/imagenes/laboratorio/portada.png)

## Resumen / Contexto

Construye un proyector para Carmen, elige los sonidos de un cuento de radio y ayuda a dos perros a regresar al mural de Gabriela. En las tres historias, Santiago usa lo que crea en el taller para ayudar a su familia. Las tres aventuras y las 400 misiones de los ocho juegos funcionan sin conexión.

**Descargas de la versión 1.6.0**

**[Descargar el instalador para Windows](https://github.com/arenascar06/santiago-workstation/releases/download/v1.6.0/Instalar-Taller-Santiago.exe)** · **[Descargar la versión portátil](https://github.com/arenascar06/santiago-workstation/releases/download/v1.6.0/Taller-Santiago-v1.6.0.html)** · [Notas de la versión](https://github.com/arenascar06/santiago-workstation/releases/tag/v1.6.0)

- **Instalar o actualizar en Windows.** Necesitas Microsoft Edge y .NET Framework 4.8. Abre `Instalar-Taller-Santiago.exe` desde la cuenta de Santiago. Elige **Instalar** o **Actualizar**. Después, abre **Taller de Santiago** desde el escritorio o el menú Inicio.
- **Jugar sin instalar.** Descarga `Taller-Santiago-v1.6.0.html` y ábrelo en Microsoft Edge. Para actualizar, cierra el juego, respalda el HTML anterior y coloca el nuevo con el mismo nombre en la misma carpeta. Usa el mismo perfil de Edge. Las partidas de la edición instalada y la portátil son independientes.
- **Guardar y salir.** El juego guarda el avance automáticamente. Para terminar la sesión, elige **Sala de control → Guardar y salir** y confirma. Si Edge deja abierta la pestaña, espera a que aparezca **Partida guardada** y pulsa **Ctrl + W**. El botón **Guardar** del laboratorio permite hacer una copia manual aparte.

En la primera visita, Howard ilumina cada control mientras lo explica. Puedes repetir el recorrido en **Juegos → Guía de Howard**. En **Misiones**, elige una historia. **Mi misión** te indica el siguiente paso. Si entras por un taller, elige **Juego libre** para experimentar sin cambiar de historia.

**Para actualizar desde la versión instalada 1.5.0**, abre **Sala de control → Actualizar juego → Buscar novedades**. Elige **Instalar actualización → Sí, instalar** y espera a que el juego se reinicie. Si la consulta falla o tienes la versión 1.3.0 o 1.4.0, pulsa **Guardar**, cierra el juego y abre el instalador de 1.6.0 desde la misma cuenta de Windows. Elige **Actualizar** para conservar tu partida. La edición portátil se actualiza manualmente. Consulta la [guía de actualizaciones y control parental](docs/20-12-26-actualizaciones-y-control-parental.md).

## Cambios

Las tres aventuras suman 31 pasos. Abre **Mi recorrido** para ver los pasos de la historia que estás jugando. **Listo** marca lo que ya resolviste, **Ahora** indica dónde continuar y **Bloqueado** muestra lo que se abrirá después. Puedes revisar un paso anterior y pulsar **Volver al paso actual** para encontrar el que dejaste pendiente.

| Código | Novedades de la versión 1.6.0 |
|---|---|
| [El cielo de bolsillo](src/cielo/plaza.js#L110) | Los 7 pasos muestran la carta de Amanda, las 5 piezas del proyector y el estreno en casa de Carmen. Para conseguir una pieza, completa una fila de 5 retos. Desde la plaza puedes elegir el orden de las piezas. |
| [El tren de papel y La ciudad de tinta](src/historias/libro.js#L128) | Cada historia tiene 12 capítulos. Puedes ver qué elegiste, revisar un trabajo terminado y retomar el reto pendiente sin perder el borrador. |
| [Videos](src/historias/intro.js#L2) y [Mi recorrido](src/historias/linea.js#L2) | Al empezar cada historia verás un video con voces, música y subtítulos. Duran 28 segundos en **El cielo de bolsillo**, 36 en **El tren de papel** y 32 en **La ciudad de tinta**. Puedes repetirlos sin conexión desde **Mi recorrido → Ver intro**, incluso con una partida anterior. |
| [Guardar y salir](src/laboratorio/lab.js#L292) y [Sala de control](src/sala/index.html#L754) | El juego comprueba que los cambios se hayan guardado antes de cerrar. Si falla la escritura, la ventana queda abierta para **Reintentar**. La copia manual se mantiene intacta. |
| [Notas de experimentos](src/sala/index.html#L398) y [fichas de inventos](src/sala/index.html#L445) | El texto se conserva como borrador mientras escribes. Puedes volver a **Diario → Notas de experimentos** o **Experimentos → Mis fichas** y terminarlo otro día. |

## Condiciones para la validación

Para compilar desde el repositorio, usa **Node.js 24 o posterior** y ejecuta los comandos desde la raíz. Los videos, las voces y la música ya están incluidos. La compilación y las pruebas básicas funcionan sin instalar paquetes adicionales ni configurar claves de API.

- [ ] Ejecuta `npm run build`. Abre `dist/El taller de los inventos de Santiago.html` en Edge y comprueba que Howard ilumine los controles.
- [ ] Ejecuta `npm test` para comprobar las reglas, el progreso y la recuperación de partidas.
- [ ] En Windows, ejecuta `npm run installer` y comprueba que se genere `dist/Instalar-Taller-Santiago.exe`.
- [ ] Sin conexión, reproduce las tres introducciones desde **Mi recorrido → Ver intro**. En **El tren de papel**, elige el primer sonido y entra al capítulo 2. Comprueba que el capítulo 1 esté listo, el 2 esté activo y el 3 tenga candado. Revisa el primer capítulo y vuelve al segundo. Deja una ficha sin terminar, usa **Guardar y salir** y vuelve a abrir el juego para comprobar el avance y la ficha.
- [ ] Para las [pruebas con navegador](tests/), instala Microsoft Edge y configura `PW_PATH` con la ruta al módulo Playwright. Ejecuta `npm run test:edge`, `npm run test:misiones` y `npm run test:installer` en Windows. Los informes por reto quedan en `dist/evidencia/`. El archivo `reparto.json` incluye las 50 rutas y las pruebas de los 22 portales con y sin flecha. Los informes [vehiculos.json](tests/verificar-vehiculos.cjs) y [objetivos.json](tests/verificar-objetivos.cjs) registran cómo se resolvieron las otras 350 misiones en 1366 × 600 y 1366 × 768. Estas simulaciones aceleran el reloj del juego.

Para preparar ambos archivos de distribución en Windows, ejecuta `npm run release:prepare`. Genera `dist/Instalar-Taller-Santiago.exe` y `dist/Taller-Santiago-v1.6.0.html` e imprime las sumas SHA-256.

Para regenerar los videos, configura Playwright y Edge e instala FFmpeg con H.264 y AAC. Para el [tráiler de inicio](scripts/intro/render-intro.cjs), ejecuta `node scripts/intro/render-intro.cjs assets/video/intro.mp4`. Para las [introducciones de las historias](scripts/intro/render-historia.cjs), ejecuta `node scripts/intro/render-historia.cjs cielo` y sustituye `cielo` por `tren` o `tinta` según la historia. Vuelve a compilar para incluir los videos nuevos.

## Rollback

Antes de volver a una versión anterior, cierra el juego y respalda la carpeta de la partida. Para desinstalar, vuelve a abrir `Instalar-Taller-Santiago.exe` y elige **Desinstalar**. Se quitan el juego y los accesos directos. La partida permanece en `%LOCALAPPDATA%\TallerSantiago\Partida`. Para volver a la [versión 1.5.0](https://github.com/arenascar06/santiago-workstation/releases/tag/v1.5.0), usa su instalador o restaura el HTML anterior en su ubicación original. La versión 1.5.0 no muestra los borradores nuevos de notas y fichas.

## Pendientes

Queda comprobar la fluidez de los videos en el Asus X555Q y observar si Santiago puede retomar una misión desde **Mi recorrido** sin ayuda.
