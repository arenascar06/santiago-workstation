# Actualizaciones y control parental

## Actualizar sin perder la partida

**Si tienes 1.3 o 1.4 en Windows.** Pulsa **Guardar** y cierra el taller. La versión 1.4 rechaza la redirección que GitHub usa tras el cambio de nombre del repositorio. En la misma cuenta de Windows, descarga el [instalador de la última versión estable](https://github.com/arenascar06/santiago-workstation/releases/latest/download/Instalar-Taller-Santiago.exe), ábrelo y elige **Actualizar**. El instalador añade el lanzador y conserva el perfil de Edge en `%LOCALAPPDATA%\TallerSantiago\Partida`. Abre **Taller de Santiago** desde Inicio o el escritorio.

**Desde 1.5 con el juego instalado**

1. Guarda las notas y fichas pendientes. Pulsa **Guardar** en el laboratorio.
2. Abre **Sala de control → Actualizar juego → Buscar novedades**. Compara las versiones. Puedes cerrar y seguir jugando.
3. En la edición instalada, elige **Instalar actualización → Sí, instalar**. Mantén el juego abierto mientras verifica y reemplaza el HTML. Tras la recarga automática, comprueba la versión en la Sala y revisa tu avance.

**Portátil desde la v1.8.0.** Pulsa **Sala de control → Actualizar juego → Buscar y actualizar** en la edición con la clave pública configurada. La descarga comienza al encontrar una versión superior compatible. La primera vez que actualices desde la v1.7.0 o anterior, un adulto debe respaldar el HTML y el perfil de Edge con el juego cerrado, y sustituir el HTML con el mismo nombre en la misma carpeta. Las partidas portátil e instalada son independientes. Consulta la [guía de actualización portátil](actualizacion-portatil.md).

## Permisos para la familia

Jugar funciona sin internet. El taller consulta GitHub a petición. **Sí, instalar** no exige PIN ni verifica quién confirma. Los horarios y filtros dependen del control parental del equipo.

| Proceso | Destinos mínimos por HTTPS, puerto 443 |
|---|---|
| `msedge.exe` | Consulta `api.github.com/repos/arenascar06/santiago-workstation/releases` con paginación. En la portátil firmada usa también las [seis rutas exactas del canal](actualizacion-portatil.md#reglas-de-conexión) en ese repositorio. No requiere abrir GitHub en otra pestaña. |
| `TallerSantiago.exe` | Consulta `api.github.com/repos/arenascar06/santiago-workstation/releases/tags/vX.Y.Z`. Descarga desde `github.com/arenascar06/santiago-workstation/releases/download/` y admite una redirección a `release-assets.githubusercontent.com` |

El lanzador y `Santiago.html` están en `%LOCALAPPDATA%\TallerSantiago\Juego`. Edge comunica el inicio y la solicitud de instalación al lanzador mediante `127.0.0.1` en un puerto temporal. No hace falta abrir puertos al exterior.

Permitir todo `github.com` da acceso a otros repositorios. Si el filtro no distingue rutas, un adulto puede mantener el bloqueo y usar el instalador oficial descargado en un equipo autorizado.

## Si algo falla

- Si GitHub limita las consultas, reintenta más tarde. Si falla la instalación, abre desde el acceso directo o usa el instalador.
- Si el nuevo HTML no confirma el inicio, el lanzador restaura el anterior al cerrar, al volver a abrir o tras dos minutos.
- Para retroceder en la edición instalada, cierra el taller y respalda `Partida`. Pulsa **Desinstalar** en el instalador actual y ejecuta el instalador antiguo. El perfil se conserva, aunque la versión anterior podría desconocer avances nuevos.
- La portátil conserva la copia base y una versión anterior. Si falla el primer inicio tras una actualización, vuelve a abrir el taller. Antes de una recuperación manual, guarda el perfil de Edge completo y sigue la [guía de recuperación](actualizacion-portatil.md#firma-guardado-y-recuperación).

## Preparar la próxima versión

En Windows usa Node.js 24 o posterior, .NET Framework 4.8, Edge y Playwright disponible mediante `PW_PATH`. Cambia la versión solo en `package.json`. Ejecuta desde la raíz y detente si falla una prueba.

```sh
npm test
npm run test:edge
npm run test:misiones
npm run test:installer
npm run test:portatil
npm run test:extras
npm run release:prepare
```

Configura antes las [claves de publicación](actualizacion-portatil.md#desde-la-computadora-de-desarrollo). El último comando prepara `dist/Taller-Santiago-vX.Y.Z.html`, `dist/Instalar-Taller-Santiago.exe` y el canal firmado en `dist/canal-portatil`. Los archivos quedan en el equipo de desarrollo. Para distribuir la versión, publica primero el canal con `npm run portatil:publicar` y después adjunta el HTML exacto y el instalador a una [GitHub Release pública](https://docs.github.com/en/rest/releases/releases) con etiqueta `vX.Y.Z`. El juego busca la mayor versión estable superior a la local. Ignora etiquetas sueltas, borradores y versiones preliminares.

Comprueba los [datos del archivo](https://docs.github.com/en/rest/releases/assets). La instalación desde el juego exige un único HTML con el nombre exacto, versión interna coincidente, estado `uploaded`, tamaño entre 1 KiB y 200 MiB y `digest` SHA-256 válido.

La suma detecta una descarga dañada. No sustituye una firma independiente si alguien obtiene acceso a la cuenta que publica. Si una versión futura necesita un lanzador distinto, publica solo el instalador para que el menú solicite una actualización manual.
