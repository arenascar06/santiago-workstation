# El taller de los inventos de Santiago · v1.1.1

![Santiago y Howard en el laboratorio](assets/imagenes/laboratorio/portada.png)

## Resumen / Contexto

Construye inventos, resuelve misterios y dirige un radioteatro con Santiago y Howard. El juego, las voces y la música funcionan sin conexión.

**[Descargar instalador para Windows](https://github.com/arenascar06/santiago-s-workstation/releases/download/v1.1.1/Instalar-Taller-Santiago.exe)** · **[Descargar HTML portátil](https://github.com/arenascar06/santiago-s-workstation/releases/download/v1.1.1/Taller-Santiago-v1.1.1.html)**

- **Para instalar o actualizar** en Windows necesitas Microsoft Edge y .NET Framework 4.8. Abre `Instalar-Taller-Santiago.exe` y elige **Instalar** o **Actualizar**. El instalador crea accesos en tu escritorio y en Inicio solo para tu usuario.
- **Para jugar sin instalar**, abre `Taller-Santiago-v1.1.html` en Microsoft Edge. Conserva el archivo en la misma ubicación y usa el mismo perfil del navegador.
- **El guardado automático** conserva tu avance. Pulsa **Guardar** para conservar una copia manual. La versión instalada y la portátil llevan partidas independientes.

## Cambios

| Ruta | Novedades de la versión 1.1.1 |
|---|---|
| [src/menu.html](src/menu.html) y [src/laboratorio](src/laboratorio) | **Juegos** abre los ocho tableros y las tres aventuras sobre el laboratorio. **Misterios** enciende una luz por cada acertijo resuelto. Camina con ← y →, salta con Espacio y entra en las estaciones con Intro. |
| [src/historias](src/historias) y [src/cielo](src/cielo) | **El tren de papel** y **La ciudad de tinta** añaden 400 retos cada una y se unen a **El cielo de bolsillo**. |
| [src/maquinas](src/maquinas), [src/circuitos](src/circuitos) y [src/aparatos](src/aparatos) | Indicaciones paso a paso y pistas visuales para armar y probar inventos. |
| [assets/audio](assets/audio), [assets/imagenes](assets/imagenes) y [assets/video](assets/video) | 111 audios de voz, incluidos 9 de invitados, y 3 temas instrumentales locales para el tocadiscos. |

## Condiciones para la validación

Desde la raíz del repositorio, usa **Node.js 24**. La compilación y las pruebas básicas funcionan sin instalar dependencias de npm.

- [ ] Ejecuta `npm run build`. [scripts/integrar.cjs](scripts/integrar.cjs) genera `dist/El taller de los inventos de Santiago.html`.
- [ ] Ejecuta `npm test` para comprobar las reglas del juego.
- [ ] En Windows, ejecuta `npm run installer` para generar el instalador desde [instalador/](instalador/).
- [ ] Abre **Juegos** y elige una actividad. En **Misterios**, recoge los tres sobres, resuelve el acertijo y comprueba que la bombilla sigue encendida al volver al laboratorio.
- [ ] Para las [pruebas opcionales](tests/) con Edge, configura `PW_PATH` con la ruta al módulo Playwright y ejecuta `npm run test:edge` y `npm run test:installer`.

## Rollback

Para desinstalar, vuelve a abrir `Instalar-Taller-Santiago.exe` y elige **Desinstalar**. Se quitan el juego y los accesos directos, pero se conserva tu partida. Para volver a una versión anterior, conserva su instalador o restaura su HTML en la ubicación original.

## Pendientes

Queda medir el rendimiento en el Asus X555Q y observar una partida completa con un jugador de 12 años.
