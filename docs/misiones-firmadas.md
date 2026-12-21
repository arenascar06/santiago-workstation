# Publicar misiones de Garaje y proteger la partida

Esta función se incorporó después de la versión 1.7.0. La primera instalación requiere la ayuda de un adulto. Las ediciones anteriores todavía no saben leer misiones firmadas. Para actualizar el programa completo sigue [la guía de actualización portátil](actualizacion-portatil.md).

## Desde la computadora de desarrollo

Utiliza Node.js 24 o posterior. Ejecuta los comandos desde la raíz del repositorio con tu propia cuenta de desarrollo. En la computadora del jugador no hace falta Node.js.

### 1. Configura la firma una vez

```sh
node scripts/misiones.cjs iniciar
node scripts/publicar-portatil.cjs iniciar
```

El comando crea una clave privada P-256 en `~/.taller-santiago/publicador.pem` y escribe **solo la clave pública** en `src/laboratorio/clave-misiones.json`. En Windows la carpeta privada cuelga de tu perfil de usuario. El archivo PEM no tiene contraseña. Restringe su acceso a tu usuario, evita carpetas compartidas y guarda una copia cifrada fuera del proyecto. Nunca lo publiques ni lo copies al equipo de Santiago. El comando reutiliza la clave existente y se detiene si no coincide.

Guarda en Git el archivo público, compila y distribuye una primera versión del juego con esa clave. Mientras el archivo público contenga `null`, la compilación sirve para desarrollo, la importación y la búsqueda de misiones se bloquean y el proceso de preparación de la publicación se detiene. La prueba de Edge incorpora una clave efímera solo en otra copia temporal.

```sh
git add src/laboratorio/clave-misiones.json src/laboratorio/clave-portatil.json
git commit -m "Fijar la clave pública de misiones"
node scripts/integrar.cjs
node tests/ejecutar.cjs
node tests/edge-misiones-extra.cjs
```

Para distribuir la versión completa sigue el proceso del proyecto en Windows con `npm run release:prepare`. Revisa el número de versión antes de publicar. Esta operación prepara los archivos locales. No crea una publicación en GitHub. Los paquetes del programa conservan la verificación de integridad SHA-256 de GitHub. La firma independiente descrita aquí se aplica a los datos de las misiones adicionales.

### 2. Prepara una misión

Edita [el catálogo](../misiones/catalogo.json). Incluye un ejemplo jugable, **El faro del paso nevado**. Para cada entrega añade filas, mantén todas las anteriores sin cambios e incrementa `revision`. El identificador es permanente. Si cambias los objetivos, crea otro identificador. Así Santiago puede saltarse entregas y conservar las victorias.

| Campo | Valores |
| --- | --- |
| `id` | Hasta 48 caracteres, empieza con una letra minúscula, admite letras de la a a la z, números y guiones interiores |
| `titulo` | Texto simple de hasta 80 caracteres |
| `zona` | Del 1 al 6 en orden de pista, desde Puerto hasta Cantera |
| `segundos` | Límite de tiempo entero de 1 a 3600 |
| `centilitros` | Consumo máximo de 1 a 10000, por ejemplo 40 equivale a 0,40 L |
| `cabina`, `ruedas`, `extra` | Índices del [catálogo del Garaje](../src/garaje/motor.js) desde cero. Cabina y accesorios de 0 a 3, ruedas de 0 a 2 en ambos ejes |

```sh
node scripts/misiones.cjs firmar
```

El publicador usa el motor del Garaje para comprobar que cada reto admite al menos un montaje en automático. Acepta hasta 100 misiones y 32 KiB de datos por catálogo. No admite instrucciones, HTML, direcciones de red ni datos de la partida. Genera dos archivos equivalentes en `dist`.

- **misiones-v1.txt** contiene el texto que se debe pegar íntegro en las notas de la publicación.
- **taller-misiones.json** sirve para la importación supervisada sin conexión.

El juego rechaza paquetes con otra firma, una revisión anterior, misiones retiradas o cambios a una misión que ya conoce. Conserva un historial en Git del catálogo firmado en cada entrega. Si pierdes la clave, recupera la original. Para cambiar de clave se necesita una migración planificada del catálogo ya descargado.

### 3. Publica solo el contenido

En el [repositorio oficial](https://github.com/arenascar06/santiago-workstation/releases) crea una **prepublicación** con etiqueta permanente `misiones-v1`. Desactiva las notas automáticas y pega únicamente el contenido de `dist/misiones-v1.txt`. Guarda la prepublicación visible, fuera de borradores. Para las siguientes entregas edita sus notas. No hace falta cambiar la versión del juego.

Si ya utilizas GitHub CLI en casa, puedes elegir el comando que corresponda. El primero crea el canal y el segundo lo actualiza.

```sh
gh release create misiones-v1 --repo arenascar06/santiago-workstation --prerelease --title "Misiones del Garaje" --notes-file dist/misiones-v1.txt
gh release edit misiones-v1 --repo arenascar06/santiago-workstation --prerelease --notes-file dist/misiones-v1.txt
```

Comprueba que la publicación conserve el texto exacto. Los cambios que puedan hacer los editores de texto dentro del sobre invalidan su firma. No incluyas nombres personales, fotos ni información privada en un repositorio público.

## En el equipo de Santiago

- **Con conexión permitida**. Entra en **Sala de control → Misiones nuevas → Buscar en internet**. Al confirmar **Descargar misiones**, el catálogo verificado queda en el equipo. Juega desde la misma sección sin internet. La búsqueda es voluntaria. El juego no consulta GitHub al iniciar.
- **Con conexión bloqueada**. Un adulto puede llevar `taller-misiones.json` en un dispositivo de confianza y elegir **Misiones nuevas → Abrir archivo → Guardar misiones**. Se aplica la misma firma. Si el control parental bloquea el selector de archivos, deja la protección activa.
- **Actualización del programa**. En **Actualizar juego**, la versión instalada usa el lanzador original y requiere sus permisos de red previos. En la portátil con clave configurada, pulsa **Buscar y actualizar**. Las misiones adicionales se pueden guardar por separado.

### Qué se guarda y cómo volver atrás

1. Antes del **primer salto** desde una edición antigua, pulsa **Guardar**, comprueba que finalice y cierra el juego y Edge. Conserva una copia protegida de la versión anterior y de todo el perfil del juego. El perfil de la edición instalada está en `%LOCALAPPDATA%\TallerSantiago\Partida` dentro de la cuenta del jugador. La portátil usa el perfil de Edge desde el que se abrió. Nunca mezcles estas ediciones para migrar avances.
2. En una portátil conserva exactamente el nombre, la carpeta, el usuario y el perfil de Edge al actualizar el HTML. Para revertirlo, cierra primero el juego y restaura el HTML anterior en su ubicación. En una instalación verifica que el nuevo instalador proceda de la publicación oficial, usa la misma cuenta y conserva la carpeta de partida. No elimines los datos del navegador.
3. En futuras actualizaciones iniciadas por el lanzador desde esta edición, el taller guarda una copia interna de los datos de la partida en IndexedDB, la relee y registra el inventario de misiones adicionales. Antes de confirmar el nuevo arranque comprueba los valores previos, la revisión, los identificadores y las victorias. Si faltan datos, no confirma el reemplazo al lanzador. Cierra el juego y vuelve a abrirlo para permitir que el lanzador revierta un reemplazo pendiente.
4. La opción de recuperación de la Sala permite recuperar la partida previa con confirmación. Mantiene el diario, la copia manual y un punto para deshacer la recuperación. Las misiones adicionales y sus logros se guardan aparte. Se verifica su presencia, pero la copia interna no los reconstruye si se elimina su base. Para una pérdida total se necesita el respaldo completo del perfil. No restaures un perfil sobre datos recientes sin conservarlos antes.
5. El contador de 400 objetivos, los autos propios y las demás actividades permanecen separados de las misiones nuevas. La versión anterior a esta función no mostrará los retos adicionales.

## Alcance del control parental

La función de misiones solicita únicamente el [listado de publicaciones](https://docs.github.com/en/rest/releases/releases#list-releases) de este repositorio, con HTTPS y GET, sin credenciales, sin referente y sin aceptar redirecciones. Usa `https://api.github.com/repos/arenascar06/santiago-workstation/releases?per_page=100&page=1` y páginas consecutivas hasta la 10. Las notas ya incluyen el contenido firmado. El juego no manda la partida ni incorpora enlaces navegables en las misiones.

La actualización completa del lanzador conserva sus destinos y el enlace local a 127.0.0.1. Revisa la [documentación del lanzador](20-12-26-actualizaciones-y-control-parental.md). La función no necesita nuevas reglas de entrada, cambios al DNS, certificados ni privilegios de administrador. Una consulta en la cuenta de desarrollo no valida la cuenta infantil. Si el filtro solo permite autorizar dominios completos, mantén el bloqueo y usa la vía supervisada.

### Pruebas reproducibles

Las pruebas de navegador requieren Microsoft Edge y Playwright. Los perfiles de ensayo son nuevos y no usan partidas reales.

```sh
node scripts/integrar.cjs
node tests/publicador.cjs
node tests/respaldo.cjs
node tests/edge-misiones-extra.cjs
node tests/migracion-edge.cjs "ruta/al/Taller-Santiago-v1.5.0.html"
node tests/migracion-edge.cjs "ruta/al/Taller-Santiago-v1.6.0.html"
node tests/migracion-edge.cjs "ruta/al/Taller-Santiago-v1.7.0.html"
```

La prueba de misiones genera claves efímeras en memoria y simula las respuestas del catálogo con Edge desconectado. La de migración acepta las huellas de los tres HTML oficiales y compara una partida de ensayo antes, después y tras cerrar y reabrir Edge. Para la aceptación final en la cuenta restringida, comprueba el acceso directo, la búsqueda en la Sala y la reapertura sin conexión. Comprueba también los bloqueos de otros repositorios, sitios, descargas y cambios de restricciones en el perfil real. No concedas permisos adicionales para conseguir que una prueba pase.
