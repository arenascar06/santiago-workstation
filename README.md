# El taller de los inventos de Santiago · v1.4.0

![Santiago y Howard en el laboratorio](assets/imagenes/laboratorio/portada.png)

## Resumen / Contexto

Acompaña a Santiago en tres historias y **400 misiones repartidas en ocho juegos**. Cada juego tiene 50 misiones de dificultad progresiva. Las tres historias, los juegos, las voces y la música funcionan sin conexión.

**Descargas de la versión 1.4.0**

**[Descargar el instalador para Windows](https://github.com/arenascar06/santiago-s-workstation/releases/download/v1.4.0/Instalar-Taller-Santiago.exe)** · **[Descargar la versión portátil](https://github.com/arenascar06/santiago-s-workstation/releases/download/v1.4.0/Taller-Santiago-v1.4.0.html)** · [Notas de la versión](https://github.com/arenascar06/santiago-s-workstation/releases/tag/v1.4.0)

- **Instalar o actualizar en Windows.** Necesitas Microsoft Edge y .NET Framework 4.8. Abre `Instalar-Taller-Santiago.exe` desde la cuenta de Santiago. Elige **Instalar** o **Actualizar**. Después, abre **Taller de Santiago** desde el escritorio o el menú Inicio.
- **Jugar sin instalar.** Descarga `Taller-Santiago-v1.4.0.html` y ábrelo en Microsoft Edge. Si actualizas una partida portátil, guarda una copia del HTML anterior y deja el nuevo con el mismo nombre y en la misma carpeta. Usa el mismo perfil de Edge.
- **Conservar tu partida.** El juego guarda el avance automáticamente. Pulsa **Guardar** en el laboratorio para hacer una copia manual. La versión instalada y la portátil conservan partidas independientes.

En la primera visita, Howard ilumina cada control mientras lo explica. Puedes repetir el recorrido en **Juegos → Guía de Howard**. En **Misiones**, elige una historia. **Mi misión** te indica el siguiente paso. Si entras por un taller, elige **Juego libre** para experimentar sin cambiar de historia.

**Si vienes de 1.3.0**, cierra el juego y ejecuta el instalador de 1.4.0 una vez en la misma cuenta de Windows. Para recibir las próximas versiones, entra en **Sala de control → Actualizar juego → Buscar novedades**. La edición portátil requiere una descarga manual. Revisa la [guía de actualizaciones y control parental](docs/20-12-26-actualizaciones-y-control-parental.md).

## Cambios

| Código | Novedades de la versión 1.4.0 |
|---|---|
| [Garaje](src/garaje/motor.js#L30) y [Hangar](src/aviacion/index.html#L247) | Ajusta tu auto al terreno y a la carga o prepara tu avión para la pista, los pasajeros y el combustible disponible. Cada taller tiene cinco niveles de diez misiones. |
| [Carreras](src/banco/Banco%20de%20motores.html#L132) y [Pruebas de vuelo](src/hangar/Hangar.html#L126) | Avanza por cinco ligas. Combina velocidad y tracción en las carreras, y controla la altura y el consumo de batería en los vuelos. |
| [Aparatos](src/circuitos/sensores.js#L4) y [Circuitos](src/aparatos/Aparatos.html#L153) | En Aparatos, combina sensores y decide cuándo activar cada invento. En Circuitos, usa las piezas Retardo y Cambio para reproducir secuencias de ocho pulsos. |
| [Rutas de reparto](src/rutas/Rutas.html#L66) y [niveles](src/rutas/entregas.js#L3) | Se conservan las tres primeras entregas y se añaden 47 con paquetes numerados, puentes, llaves, resortes y portales. En las rutas 18, 42 y 47 el robot toma la única salida posible. En los demás portales, elige una flecha y colócala sobre el signo **?** de la salida verde. |
| [Circuito de ratones](src/maquinas/index.html#L1050) | Hay [50 misiones](src/maquinas/index.html#L346) y 12 etapas adicionales de Santiago. Cada pulsación de **Paso a paso** anima el recorrido completo de una estación. Los clics seguidos se procesan en orden. |
| [Historias](src/historias/libro.js#L136) y [Cielo](src/cielo/plaza.js#L157) | En los tres relatos, los problemas, las decisiones y el desenlace se ven en pantalla. El regalo para Carmen se puede terminar sin completar los doce encargos de la feria. |
| [Voces](src/laboratorio/direccion.js#L160) | Howard espera a que estén listas las cinco piezas antes de pedir que enciendas el proyector. Vanessa y Gabriela recuerdan el final que elegiste al volver al laboratorio. |
| [Tableros de Tinta](src/historias/tinta.js#L428) | Los dibujos reaccionan a las elecciones de Santiago. En *Perro al alba*, compara al perro con el fondo y mira los pasos que faltan. |
| [Sala de control](src/sala/index.html#L246) | Las aventuras aparecen primero. Los experimentos guardan una pregunta en el diario. El álbum y las fichas están en **Mis inventos**. |
| [Actualizaciones](src/laboratorio/actualizaciones.js#L26) y [lanzador](instalador/Arranque.cs#L112) | La versión instalada busca publicaciones estables por solicitud, verifica el paquete y reinicia el juego con la misma partida. La copia portátil ofrece descarga manual. |

## Condiciones para la validación

Para compilar desde el repositorio, usa **Node.js 24 o posterior** y ejecuta los comandos desde la raíz. Las voces y la música ya están incluidas. La compilación y las pruebas básicas funcionan sin instalar paquetes adicionales ni configurar claves de API.

- [ ] Ejecuta `npm run build`. Abre `dist/El taller de los inventos de Santiago.html` en Edge y comprueba que Howard ilumine los controles.
- [ ] Ejecuta `npm test` para comprobar las reglas, el progreso y la recuperación de partidas.
- [ ] En Windows, ejecuta `npm run installer` y comprueba que se genere `dist/Instalar-Taller-Santiago.exe`.
- [ ] En **Garaje**, alterna entre **Juego libre** y **El tren de papel**. Completa un reto, vuelve al laboratorio y comprueba que se conserve el avance al volver a entrar.
- [ ] Para las [pruebas con navegador](tests/), instala Microsoft Edge y configura `PW_PATH` con la ruta al módulo Playwright. Ejecuta `npm run test:edge`, `npm run test:misiones` y `npm run test:installer` en Windows. Los informes por reto quedan en `dist/evidencia/`. El archivo `reparto.json` incluye las 50 rutas y las pruebas de los 22 portales con y sin flecha. Los informes [vehiculos.json](tests/verificar-vehiculos.cjs) y [objetivos.json](tests/verificar-objetivos.cjs) registran cómo se resolvieron las otras 350 misiones en 1366 × 600 y 1366 × 768. Estas simulaciones aceleran el reloj del juego.

Para preparar ambos archivos de distribución en Windows, ejecuta `npm run release:prepare`. Genera `dist/Instalar-Taller-Santiago.exe` y `dist/Taller-Santiago-v1.4.0.html` e imprime las sumas SHA-256.

Para regenerar el [tráiler de inicio](scripts/intro), configura Playwright y Edge, instala FFmpeg con H.264 y AAC y ejecuta `node scripts/intro/render-intro.cjs assets/video/intro.mp4`.

## Rollback

Antes de volver a una versión anterior, cierra el juego y respalda la carpeta de la partida. Para desinstalar, vuelve a abrir `Instalar-Taller-Santiago.exe` y elige **Desinstalar**. Se quitan el juego y los accesos directos. La partida permanece en `%LOCALAPPDATA%\TallerSantiago\Partida`. Para volver a la [versión anterior](https://github.com/arenascar06/santiago-s-workstation/releases/tag/v1.3.0), usa su instalador o restaura el HTML anterior en su ubicación original.

## Pendientes

Queda medir la fluidez en el Asus X555Q y observar una partida completa con un jugador de 12 años.
