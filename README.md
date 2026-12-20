# El taller de los inventos de Santiago · v1.5.0

![Santiago y Howard en el laboratorio](assets/imagenes/laboratorio/portada.png)

## Resumen / Contexto

Construye un proyector para Carmen, elige los sonidos de un cuento de radio y ayuda a dos perros a regresar al mural de Gabriela. En las tres historias, Santiago usa lo que crea en el taller para ayudar a su familia. Las tres aventuras y las 400 misiones de los ocho juegos funcionan sin conexión.

**Descargas de la versión 1.5.0**

**[Descargar el instalador para Windows](https://github.com/arenascar06/santiago-workstation/releases/download/v1.5.0/Instalar-Taller-Santiago.exe)** · **[Descargar la versión portátil](https://github.com/arenascar06/santiago-workstation/releases/download/v1.5.0/Taller-Santiago-v1.5.0.html)** · [Notas de la versión](https://github.com/arenascar06/santiago-workstation/releases/tag/v1.5.0)

- **Instalar o actualizar en Windows.** Necesitas Microsoft Edge y .NET Framework 4.8. Abre `Instalar-Taller-Santiago.exe` desde la cuenta de Santiago. Elige **Instalar** o **Actualizar**. Después, abre **Taller de Santiago** desde el escritorio o el menú Inicio.
- **Jugar sin instalar.** Descarga `Taller-Santiago-v1.5.0.html` y ábrelo en Microsoft Edge. Si actualizas una partida portátil, guarda una copia del HTML anterior y deja el nuevo con el mismo nombre y en la misma carpeta. Usa el mismo perfil de Edge.
- **Conservar tu partida.** El juego guarda el avance automáticamente. Pulsa **Guardar** en el laboratorio para hacer una copia manual. La versión instalada y la portátil conservan partidas independientes.

En la primera visita, Howard ilumina cada control mientras lo explica. Puedes repetir el recorrido en **Juegos → Guía de Howard**. En **Misiones**, elige una historia. **Mi misión** te indica el siguiente paso. Si entras por un taller, elige **Juego libre** para experimentar sin cambiar de historia.

**Si tienes 1.3.0 o 1.4.0 instalada**, pulsa **Guardar** y cierra el juego. Abre el instalador de 1.5.0 desde la misma cuenta de Windows y elige **Actualizar**. El repositorio cambió de nombre y 1.4.0 no acepta la redirección. Para las próximas versiones usa **Sala de control → Actualizar juego → Buscar novedades**. La edición portátil requiere una descarga manual. Revisa la [guía de actualizaciones y control parental](docs/20-12-26-actualizaciones-y-control-parental.md).

## Cambios

| Código | Novedades de la versión 1.5.0 |
|---|---|
| [Carta de Amanda](src/cielo/plaza.js#L163) y [piezas del proyector](src/cielo/guia.js#L289) | Amanda quiere compartir las estrellas de la feria con su abuela Carmen, que no puede ir. Al colocar la tarjeta, Santiago descubre cómo proyectar una estrella. Los cinco talleres muestran cómo cada pieza cambia la proyección. En el estreno, Amanda y Carmen cuentan qué cambió gracias a su ayuda. |
| [Decisiones](src/historias/libro.js#L180), [ilustraciones](src/historias/escenas.js#L71), [radio](src/historias/radio.js#L59) y [mural](src/historias/mural.js#L29) | Los 24 capítulos de El tren de papel y La ciudad de tinta conectan 40 encargos con el cuento y el mural. Al volver, los personajes comentan lo que hiciste. Puedes escuchar tu ritmo, leer tu frase o ver tu dibujo. Pasa el cursor por cada opción para ver el resultado antes de elegir. |
| [Misterios](src/laboratorio/acertijos.js#L64) | Las 36 pruebas conectan cada invento con la pista que aporta. En el invernadero, compara los dos filtros de cada lámpara y busca el color que dejan pasar los dos. |
| [Mesa de aparatos](src/circuitos/index.html#L535) | Las 50 misiones se arman paso a paso. Al activar **Oír aparato** escuchas una muestra. Las piezas y las pruebas tienen sonidos propios. En la campana se distingue el golpe seco del sonido del metal. |
| [Actualizaciones](src/laboratorio/actualizaciones.js#L4) y [lanzador](instalador/Paquete.cs#L12) | El juego y el instalador ahora consultan el repositorio personal con su nombre actual. |
| [Diario](src/sala/index.html#L363) y [actividad](src/menu.html#L129) | Cada día se guarda un resumen de lo que jugaste. Puedes escribir tu propia nota, volver a leerla y consultar los experimentos que guardaste. |
| [Biblioteca](src/sala/index.html#L578) e [inventos reales](src/sala/inventos.json) | Imágenes reúne tus capturas. El glosario y 46 fichas de tecnología de 2000 a 2026 se pueden leer sin internet. **Experimentos → Mis fichas** conserva tus ideas guardadas. |

## Condiciones para la validación

Para compilar desde el repositorio, usa **Node.js 24 o posterior** y ejecuta los comandos desde la raíz. Las voces y la música ya están incluidas. La compilación y las pruebas básicas funcionan sin instalar paquetes adicionales ni configurar claves de API.

- [ ] Ejecuta `npm run build`. Abre `dist/El taller de los inventos de Santiago.html` en Edge y comprueba que Howard ilumine los controles.
- [ ] Ejecuta `npm test` para comprobar las reglas, el progreso y la recuperación de partidas.
- [ ] En Windows, ejecuta `npm run installer` y comprueba que se genere `dist/Instalar-Taller-Santiago.exe`.
- [ ] En **El tren de papel**, elige el primer sonido, comprueba el dibujo y pulsa **Continuar al capítulo 2**. Marca tres pisadas y una pausa en el Garaje. Arma la frase del tren en el Hangar. Comprueba que aparezcan ambos trabajos y escucha el aviso de Vanessa. En **Aparatos**, activa el sonido, prueba la campana y vuelve al **Diario** para comprobar el registro del día.
- [ ] Para las [pruebas con navegador](tests/), instala Microsoft Edge y configura `PW_PATH` con la ruta al módulo Playwright. Ejecuta `npm run test:edge`, `npm run test:misiones` y `npm run test:installer` en Windows. Los informes por reto quedan en `dist/evidencia/`. El archivo `reparto.json` incluye las 50 rutas y las pruebas de los 22 portales con y sin flecha. Los informes [vehiculos.json](tests/verificar-vehiculos.cjs) y [objetivos.json](tests/verificar-objetivos.cjs) registran cómo se resolvieron las otras 350 misiones en 1366 × 600 y 1366 × 768. Estas simulaciones aceleran el reloj del juego.

Para preparar ambos archivos de distribución en Windows, ejecuta `npm run release:prepare`. Genera `dist/Instalar-Taller-Santiago.exe` y `dist/Taller-Santiago-v1.5.0.html` e imprime las sumas SHA-256.

Para regenerar el [tráiler de inicio](scripts/intro), configura Playwright y Edge, instala FFmpeg con H.264 y AAC y ejecuta `node scripts/intro/render-intro.cjs assets/video/intro.mp4`.

## Rollback

Antes de volver a una versión anterior, cierra el juego y respalda la carpeta de la partida. Para desinstalar, vuelve a abrir `Instalar-Taller-Santiago.exe` y elige **Desinstalar**. Se quitan el juego y los accesos directos. La partida permanece en `%LOCALAPPDATA%\TallerSantiago\Partida`. Para volver a la [versión anterior](https://github.com/arenascar06/santiago-workstation/releases/tag/v1.4.0), usa su instalador o restaura el HTML anterior en su ubicación original.

## Pendientes

Queda medir la fluidez en el Asus X555Q y observar una partida completa con un jugador de 12 años.
