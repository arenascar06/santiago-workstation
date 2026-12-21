# El taller de los inventos de Santiago · v1.9.0

![Santiago y Howard en el laboratorio](assets/imagenes/laboratorio/portada.png)

## Resumen / Contexto

La versión 1.9.0 está en preparación. Incluye un panel familiar, ocho retos de máquinas y comprobaciones de firma para las actualizaciones de Windows. Las tres historias y las 400 misiones de los ocho juegos se pueden jugar sin conexión.

**[Última versión publicada](https://github.com/arenascar06/santiago-workstation/releases/latest)** · [Cómo actualizar](docs/20-12-26-actualizaciones-y-control-parental.md) · [Licencia de uso familiar y educativo](LICENSE.md)

- **Windows.** Con Edge y .NET Framework 4.8, abre `Instalar-Taller-Santiago.exe` desde la cuenta que usará el juego. Elige **Instalar** o **Actualizar**. En una instalación anterior, usa el instalador 1.9.0 una vez para renovar el lanzador. Después puedes actualizar desde **Sala de control → Actualizar juego**.
- **Portátil.** Abre `Taller-Santiago-v1.9.0.html` en Edge. Para conservar una partida existente, sigue la [guía de actualización portátil](docs/actualizacion-portatil.md). La edición instalada y la portátil guardan las partidas por separado.
- **Primera visita.** Sigue las luces de Howard. Puedes volver a verlas en **Juegos → Guía de Howard**. Desde **Misiones**, elige una historia. En el Garaje y el Hangar, selecciona **Juego libre** para conducir o volar.
- **Antes de prestar el juego.** Entrega el instalador o el HTML completo, sin el perfil del navegador. Si prestas el equipo, usa otra cuenta de Windows. Quienes comparten una cuenta pueden ver el diario, las fotos y las fichas. Pausar el diario es reversible. El juego guarda el avance automáticamente. Para terminar, usa **Sala de control → Guardar y salir**.

## Cambios

| Archivo | Qué cambia en la versión 1.9.0 |
|---|---|
| [Panel familiar](src/sala/index.html#L336) | En la Sala puedes pausar el diario y la actividad. Para eliminar la partida y sus copias locales, cierra otras ventanas del taller y escribe **BORRAR** cuando se solicite. |
| [Guardado](src/menu.html#L105) y [copias](src/laboratorio/respaldo.js#L16) | El taller avisa si hay cambios del diario en otra ventana o si una foto solo quedó en memoria. Las copias nuevas excluyen diario, bitácora y borradores de fichas. Las fotos y fichas guardadas sí pueden recuperarse. |
| [Actualizador de Windows](instalador/Paquete.cs#L143) | El lanzador nuevo comprueba la firma del índice, la versión, el tamaño y el SHA-256 del HTML. Santiago puede iniciar la actualización desde la Sala. |
| [Garaje](src/garaje/banco.js#L151), [Hangar](src/aviacion/index.html#L780) y [saltos](src/laboratorio/plataformas.js#L4) | El selector mantiene el foco de teclado, se respeta el movimiento reducido y Santiago puede saltar aunque el navegador bloquee WebAssembly. |
| [Voces](scripts/integrar.cjs#L72) y [video](src/menu.html#L294) | Howard conserva su aspecto y sus gestos de la 1.8.0. Las grabaciones se consultan al necesitarlas y los videos liberan su memoria al terminar. Voces con elevenlabs.io. |
| [Experimentos](src/sala/index.html#L655) y [Diario](src/sala/index.html#L592) | Elige una rueda, jala la cuerda o cambia el sentido de la cinta para cumplir una meta. La máquina se mueve al elegir. El diario conserva **Lo que hice** y **En mis palabras** por día. |
| [Licencia](LICENSE.md#L7) | Puedes prestar copias completas sin modificar y estudiar el código para uso familiar o educativo sin fines comerciales. Los gráficos de Howard proceden del juego anterior y quedan sujetos a los derechos de sus titulares. Revisa los permisos de terceros antes de redistribuir el juego. |

## Condiciones para la validación

Usa **Node.js 24 o posterior** desde la raíz del repositorio. El material audiovisual está incluido. La compilación del HTML y las pruebas básicas funcionan sin instalar paquetes ni configurar claves de API.

- [ ] Ejecuta `npm run build` y abre `dist/El taller de los inventos de Santiago.html` en Edge sin conexión.
- [ ] Ejecuta `npm test` para verificar las reglas, el guardado y la recuperación.
- [ ] En Windows, ejecuta `npm run installer` y comprueba que se genere `dist/Instalar-Taller-Santiago.exe`. Para firmar los ejecutables consulta la [configuración de Authenticode](docs/20-12-26-actualizaciones-y-control-parental.md#firma-de-los-ejecutables).
- [ ] Con una partida desechable, prueba los tres tipos de máquina y comprueba su registro en **Lo que hice**. Escribe en **En mis palabras**, pausa el diario y comprueba que se oculta. Actívalo y comprueba el texto. Crea una copia manual, borra la partida desde el panel familiar y comprueba que vuelve la bienvenida y desaparece la copia.
- [ ] Configura `PW_PATH` con la ruta del módulo Playwright. En Windows con Edge ejecuta `npm run test:edge`, `npm run test:misiones`, `npm run test:installer`, `npm run test:portatil` y `npm run test:extras`. Las pruebas de misiones generan informes en `dist/evidencia/` y simulan las acciones a 1366 × 600 y 1366 × 768.

### Preparar una publicación

1. Conserva las [claves privadas](docs/actualizacion-portatil.md) fuera del repositorio y verifica que correspondan a las claves públicas incluidas.
2. Ejecuta `npm run release:prepare` para generar el instalador, `dist/Taller-Santiago-vX.Y.Z.html` y el canal firmado `dist/canal-portatil`.
3. Publica el canal con `npm run portatil:publicar`. Crea un borrador de versión estable `vX.Y.Z` con el código correspondiente, adjunta el instalador y el mismo HTML. Verifica los archivos y sus sumas antes de publicar. Las nuevas versiones publicadas son inmutables.

Para regenerar los videos, configura Playwright y Edge e instala FFmpeg con H.264 y AAC. Para el [tráiler de inicio](scripts/intro/render-intro.cjs), ejecuta `node scripts/intro/render-intro.cjs assets/video/intro.mp4`. Para las [introducciones de las historias](scripts/intro/render-historia.cjs), ejecuta `node scripts/intro/render-historia.cjs cielo` y sustituye `cielo` por `tren` o `tinta` según la historia. Vuelve a compilar para incluir los videos nuevos.

## Rollback

Con el juego cerrado, respalda la partida y el perfil de Edge. Para recuperar la [v1.8.0](https://github.com/arenascar06/santiago-workstation/releases/tag/v1.8.0) instalada, desinstala la versión actual y usa el instalador anterior. La partida permanece en `%LOCALAPPDATA%\TallerSantiago\Partida`. Para la portátil sigue la [guía de recuperación](docs/actualizacion-portatil.md#firma-guardado-y-recuperación). Una versión anterior puede volver a mostrar un diario pausado. El borrado confirmado no se deshace al cambiar de versión.

## Pendientes

Queda medir la fluidez en el Asus X555Q y verificar la actualización desde la cuenta infantil al publicar una versión superior. Para identificar al editor de Windows se necesita un certificado de firma de código de confianza.
