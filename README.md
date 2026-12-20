# El taller de los inventos de Santiago

![Santiago y Howard en el laboratorio](laboratorio/fondo.png)

## Resumen / Contexto

Una aventura en español para construir inventos y aprender a probarlos. Santiago recorre el laboratorio con Howard para llevar el cielo de la feria a casa de Carmen. El juego y las pistas de voz funcionan sin conexión.

## Cambios

| Archivo | Qué incluye |
|---|---|
| [laboratorio/lab.js](laboratorio/lab.js) | Doce capítulos y un epílogo. Camina con ← y →, elige el telescopio con ↑ y entra con Intro. También puedes tocar cada estación. |
| [laboratorio/catalogo-pistas.cjs](laboratorio/catalogo-pistas.cjs) | Voces grabadas para el paso actual. Las pistas de Howard se seleccionan en el equipo de Santiago. |
| [menu.html](menu.html) | Garaje, Hangar, Rutas, Aparatos, Máquinas, Mesa libre, Sala de control y El cielo de bolsillo. |
| [integrar.cjs](integrar.cjs) | Genera un solo archivo con ilustraciones, video, audio y el movimiento de plataformas en WebAssembly. |

## Condiciones para la validación

1. Descarga el código con **Code → Download ZIP** y extrae la carpeta. Si prefieres Git, clona el repositorio.
2. Abre una terminal dentro de la carpeta que contiene `integrar.cjs`. Usa Node.js 24 o posterior.
3. Ejecuta `node integrar.cjs`. El juego se genera con los recursos incluidos. No necesitas instalar paquetes, Unreal Engine ni configurar credenciales.
4. Abre **El taller de los inventos de Santiago.html** en Edge o Chrome. Para llevar el juego a otro equipo, copia únicamente ese HTML.

- [ ] Pulsa el retrato de Howard y escucha el saludo con la conexión desactivada.
- [ ] Abre **Mi misión**, selecciona el primer objetivo y sigue las instrucciones de la prensa.
- [ ] En **Misterios**, salta con Espacio, reúne tres sobres y abre el panel para resolver el caso.
- [ ] Pulsa **Guardar**. Abre de nuevo el mismo archivo con el mismo perfil del navegador para comprobar que conserva el avance.

Para probar desde la terminal, ejecuta `node laboratorio/test-historia.cjs` y `node laboratorio/test-saltos.cjs`. La suite de navegador requiere Microsoft Edge y Playwright. Ejecuta `node integracion-edge.cjs` y después `node pruebas/edge.cjs` en un entorno con Playwright disponible. El archivo `verificar.html` escribe datos de prueba y debe abrirse únicamente en un perfil desechable.

## Rollback

Conserva el HTML anterior fuera de la carpeta de compilación. Para volver a esa versión, restaura ese archivo en su ubicación original. Los avances dependen del navegador, la ruta y el perfil. La copia manual sustituye el progreso posterior solo después de confirmar la recuperación.

## Pendientes

Queda medir el rendimiento en el Asus X555Q y observar una partida completa con un jugador de 12 años.
