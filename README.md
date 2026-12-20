# El taller de los inventos de Santiago · v1.7.0

**En desarrollo para la 1.8.0** · [Actualizar la edición portátil con un botón](docs/actualizacion-portatil.md) y [misiones firmadas para el Garaje](docs/misiones-firmadas.md). La primera entrega requiere una copia supervisada del nuevo HTML. Las descargas de la 1.7.0 aún no incluyen estas funciones.

![Santiago y Howard en el laboratorio](assets/imagenes/laboratorio/portada.png)

## Resumen / Contexto

Construye un proyector para Carmen, elige los sonidos de un cuento de radio y ayuda a dos perros a regresar al mural de Gabriela. En las tres historias, Santiago usa lo que crea en el taller para ayudar a su familia. Las tres aventuras y las 400 misiones de los ocho juegos funcionan sin conexión. Ahora puedes subir al observatorio y probar tus autos y aviones sin elegir una misión.

**Descargas de la versión 1.7.0**

**[Descargar el instalador para Windows](https://github.com/arenascar06/santiago-workstation/releases/download/v1.7.0/Instalar-Taller-Santiago.exe)** · **[Descargar la versión portátil](https://github.com/arenascar06/santiago-workstation/releases/download/v1.7.0/Taller-Santiago-v1.7.0.html)** · [Notas de la versión](https://github.com/arenascar06/santiago-workstation/releases/tag/v1.7.0)

- **Instalar o actualizar en Windows.** Necesitas Microsoft Edge y .NET Framework 4.8. Abre `Instalar-Taller-Santiago.exe` desde la cuenta de Santiago. Elige **Instalar** o **Actualizar**. Después, abre **Taller de Santiago** desde el escritorio o el menú Inicio.
- **Jugar sin instalar.** Descarga `Taller-Santiago-v1.7.0.html` y ábrelo en Microsoft Edge. Para actualizar, cierra el juego, respalda el HTML anterior y coloca el nuevo con el mismo nombre en la misma carpeta. Usa el mismo perfil de Edge. Las partidas de la edición instalada y la portátil son independientes.
- **Guardar y salir.** El juego guarda el avance automáticamente. Para terminar la sesión, elige **Sala de control → Guardar y salir** y confirma. Si Edge deja abierta la pestaña, espera a que aparezca **Partida guardada** y pulsa **Ctrl + W**. El botón **Guardar** del laboratorio permite hacer una copia manual aparte.

En la primera visita, Howard ilumina cada control mientras lo explica. Puedes repetir el recorrido en **Juegos → Guía de Howard**. En **Misiones**, elige una historia. **Mi misión** te indica el siguiente paso. Si entras por un taller, elige **Juego libre** para experimentar sin cambiar de historia.

**Para actualizar desde las versiones instaladas 1.5.0 o 1.6.0**, abre **Sala de control → Actualizar juego → Buscar novedades**. Elige **Instalar actualización → Sí, instalar** y espera a que el juego se reinicie. Si la consulta falla o tienes la versión 1.3.0 o 1.4.0, pulsa **Guardar**, cierra el juego y abre el instalador de 1.7.0 desde la misma cuenta de Windows. Elige **Actualizar** para conservar tu partida. La edición portátil se actualiza manualmente. Consulta la [guía de actualizaciones y control parental](docs/20-12-26-actualizaciones-y-control-parental.md).

## Cambios

Puedes probar un vehículo sin completar una misión ni cambiar de historia. Cuando regreses al editor, encontrarás tu diseño en la mesa.

Las tres aventuras suman 31 pasos. Abre **Mi recorrido** para ver los pasos de la historia que estás jugando. **Listo** marca lo que ya resolviste, **Ahora** indica dónde continuar y **Bloqueado** muestra lo que se abrirá después. Puedes revisar un paso anterior y pulsar **Volver al paso actual** para encontrar el que dejaste pendiente.

| Código | Novedades de la versión 1.7.0 |
|---|---|
| [Observatorio](src/laboratorio/observatorio.js#L20) | En el laboratorio, pulsa **↑** o haz clic en **Ir al telescopio**. Camina con **←** y **→**. Los cinco botones **Próximamente** reproducen un mensaje de Howard sin conexión. Las historias nuevas aún están en preparación. Regresa con **↓**, **Esc** o **Volver al laboratorio**. |
| [Garaje](src/garaje/pista.js#L58) | Elige **Juego libre**, arma tu auto y pulsa **Conducir libre**. Mantén **↑** para acelerar y **↓** para frenar. También puedes usar los pedales y **Cambiar pista**. Al detener el auto se suspende el dibujo de la pista. |
| [Hangar](src/aviacion/index.html#L1007) | Con el avión armado, pulsa **Volar libre**. Despega automáticamente. Usa **↑** para subir y **↓** para bajar. Suelta las teclas para mantener la altura. Baja hasta cero para aterrizar. Puedes repetir el vuelo o volver a cambiar piezas. |
| [El cielo de bolsillo](src/cielo/plaza.js#L168) | El recorrido aparece desde la carta de Amanda. Puedes revisar los siete pasos, retomar una fila o entrar en cualquiera de las cinco carpas con un clic en su nombre o dibujo. Cada carpa tiene diez juegos. |
| [Guardar y salir](src/menu.html#L256) | Al volver de un juego, el laboratorio conserva el historial de la ventana. La aplicación instalada se cierra al confirmar, incluso después de visitar varias salas. Si el guardado falla, la partida queda abierta para reintentar. |

## Condiciones para la validación

Para compilar desde el repositorio, usa **Node.js 24 o posterior** y ejecuta los comandos desde la raíz. Los videos, las voces y la música ya están incluidos. La compilación y las pruebas básicas funcionan sin instalar paquetes adicionales ni configurar claves de API.

- [ ] Ejecuta `npm run build`. Abre `dist/El taller de los inventos de Santiago.html` en Edge y comprueba que Howard ilumine los controles.
- [ ] Ejecuta `npm test` para comprobar las reglas, el progreso y la recuperación de partidas.
- [ ] En Windows, ejecuta `npm run installer` y comprueba que se genere `dist/Instalar-Taller-Santiago.exe`.
- [ ] Entra en una carpa de **El cielo de bolsillo**, resuelve un reto y vuelve al laboratorio. Sube al observatorio, escucha a Howard y baja. Prueba un auto y un avión sin elegir misión. Usa **Guardar y salir** y comprueba el avance en **Mi recorrido** al abrir la aplicación de nuevo.
- [ ] Para las [pruebas con navegador](tests/), instala Microsoft Edge y configura `PW_PATH` con la ruta al módulo Playwright. Ejecuta `npm run test:edge`, `npm run test:misiones` y `npm run test:installer` en Windows. Los informes por reto quedan en `dist/evidencia/`. El archivo `reparto.json` incluye las 50 rutas y las pruebas de los 22 portales con y sin flecha. Los informes [vehiculos.json](tests/verificar-vehiculos.cjs) y [objetivos.json](tests/verificar-objetivos.cjs) registran cómo se resolvieron las otras 350 misiones en 1366 × 600 y 1366 × 768. Estas simulaciones aceleran el reloj del juego.

Antes de distribuir la siguiente versión, [configura las dos claves públicas](docs/actualizacion-portatil.md). Con `npm run release:prepare` en Windows se generan el instalador, el HTML y el paquete portátil firmado. Usa `npm run release:portatil` para preparar solo la edición portátil. La publicación del paquete se realiza por separado.

Para regenerar los videos, configura Playwright y Edge e instala FFmpeg con H.264 y AAC. Para el [tráiler de inicio](scripts/intro/render-intro.cjs), ejecuta `node scripts/intro/render-intro.cjs assets/video/intro.mp4`. Para las [introducciones de las historias](scripts/intro/render-historia.cjs), ejecuta `node scripts/intro/render-historia.cjs cielo` y sustituye `cielo` por `tren` o `tinta` según la historia. Vuelve a compilar para incluir los videos nuevos.

## Rollback

Antes de volver a una versión anterior, cierra el juego y respalda la carpeta de la partida. Para desinstalar, vuelve a abrir `Instalar-Taller-Santiago.exe` y elige **Desinstalar**. Se quitan el juego y los accesos directos. La partida permanece en `%LOCALAPPDATA%\TallerSantiago\Partida`. Para volver a la [versión 1.6.0](https://github.com/arenascar06/santiago-workstation/releases/tag/v1.6.0), usa su instalador o restaura el HTML anterior en su ubicación original.

## Pendientes

Queda medir la fluidez del juego en el Asus X555Q de Santiago.
