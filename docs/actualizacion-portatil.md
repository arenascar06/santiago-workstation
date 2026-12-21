# Actualizar la edición portátil desde la Sala de control

## Para Santiago

Abre **Sala de control → Actualizar juego → Buscar y actualizar**. Ese botón consulta las versiones estables de GitHub. Si encuentra una versión más reciente y compatible, descarga el paquete firmado, comprueba su integridad, respalda la partida y reinicia el juego. Mantén el taller abierto hasta terminar.

Si la conexión se corta, conserva la versión anterior y vuelve a pulsar el botón más tarde. No necesitas abrir GitHub, elegir un archivo, escribir contraseñas ni ejecutar un instalador. El próximo inicio puede hacerse sin internet.

## Primera entrega por un adulto

El actualizador portátil se incluye desde la 1.8.0. Si usas una versión anterior, un adulto debe **sustituir el HTML una vez** por el archivo oficial que incluye las dos claves públicas.

1. Comprueba la procedencia del HTML y su SHA-256 contra la publicación oficial desde la cuenta adulta. Cierra el juego y Edge en el perfil del jugador. Haz un respaldo privado del HTML anterior y del perfil de Edge que guarda la partida. El botón **Guardar** del juego es una copia interna adicional.
2. Conserva exactamente el mismo nombre, carpeta, acceso, cuenta y perfil de navegador. Donde ya existe una instalación protegida, un adulto debe sustituir únicamente el contenido de `Santiago.html`. Deja intacta la carpeta de datos. No concedas permisos de escritura al jugador ni cambies la edición a la del lanzador.
3. Abre el acceso desde la cuenta infantil y comprueba una actividad sin conexión y los avances anteriores. En la Sala debe aparecer **Buscar y actualizar**. Una copia de desarrollo sin clave sigue ofreciendo ayuda local.
4. Para probar una entrega real posterior, publica una versión superior mediante el proceso siguiente. Pulsa el botón desde la cuenta restringida. Comprueba la versión, los logros y el diario, cierra el navegador y vuelve a abrir sin red. Verifica también que siguen bloqueadas la navegación no autorizada y las descargas ajenas al juego.

## Desde la computadora de desarrollo

Usa Node.js 24 o posterior y Git. El proceso de publicación se ejecuta desde la raíz del repositorio oficial. El equipo infantil no necesita estas herramientas.

### Una sola vez

```sh
node scripts/misiones.cjs iniciar
node scripts/publicar-portatil.cjs iniciar
git add src/laboratorio/clave-misiones.json src/laboratorio/clave-portatil.json
git commit -m "Fijar las claves públicas del Taller"
```

La primera clave firma [datos de misiones](misiones-firmadas.md). La segunda autoriza cambios al programa completo. Mantén separados los dos archivos privados en `~/.taller-santiago`, con acceso restringido al publicador y una copia de seguridad cifrada. Los PEM no tienen contraseña. No los subas a Git ni a las publicaciones. Conserva las mismas claves para las versiones siguientes. Una rotación de la clave del programa requiere volver a distribuir la base de confianza con un adulto.

### En cada publicación

1. Actualiza la versión de `package.json` a una versión semántica superior aún libre. Confirma que los cambios de código y las claves públicas están en la rama de publicación. Compila, ejecuta las pruebas y genera el paquete en tu equipo.

```sh
npm run release:portatil
npm test
node tests/edge-portatil.cjs
node tests/edge-misiones-extra.cjs
```

Para preparar también el instalador de Windows, usa `npm run release:prepare` en lugar de `npm run release:portatil`. Si solo tienes Node sin npm, los tres pasos de construcción portátil son `node scripts/integrar.cjs`, `node scripts/preparar-release.cjs --solo-html` y `node scripts/publicar-portatil.cjs preparar`. El archivo de distribución es `dist/Taller-Santiago-vX.Y.Z.html`. Los archivos del canal quedan en `dist/canal-portatil`. No edites el HTML después de firmarlo.

2. Cuando estés listo para publicar, ejecuta el siguiente comando desde el equipo del adulto con permiso de escritura en el repositorio.

```sh
node scripts/publicar-portatil.cjs publicar
```

El comando comprueba que las partes reconstruyen exactamente el archivo de distribución y que la firma es válida. Publica **solo** el índice y las partes en una nueva rama `taller-portatil-vX.Y.Z` de `arenascar06/santiago-workstation`. No mezcla los binarios con main, no cambia la rama de trabajo y no sustituye una rama existente. La rama de cada versión ocupa aproximadamente el tamaño del HTML. Si una entrega ya publicada tiene un error, prepara una versión superior.

3. En [GitHub Releases](https://github.com/arenascar06/santiago-workstation/releases) prepara en borrador una **versión estable** con etiqueta `vX.Y.Z` sobre el código fuente correspondiente y adjunta el mismo `Taller-Santiago-vX.Y.Z.html`. Mantén el nombre exacto. El instalador es opcional para la edición portátil. La rama del paquete debe estar lista antes de hacer visible la versión. Comprueba los archivos y publica el borrador. Las versiones nuevas son inmutables. El juego ignora borradores y prepublicaciones.
4. Comprueba la disponibilidad de la etiqueta, del índice y de las partes. Solo entonces avisa a Santiago. Si falta el paquete o difiere del archivo de la versión, el taller se detiene y conserva el juego actual.

## Reglas de conexión

Las restricciones se aplican dentro de la aplicación mediante la política de seguridad de contenido del HTML y las validaciones de las peticiones. No se incorpora una regla de navegación de Windows, no se modifica el firewall y no se otorgan excepciones a otros programas. La política del navegador puede imponer restricciones adicionales.

El actualizador portátil solo inicia peticiones al pulsar el botón. Usa **GET HTTPS por TCP 443** a `api.github.com`, sin credenciales, sin enviar la dirección de la página y sin aceptar redirecciones. La base es `https://api.github.com/repos/arenascar06/santiago-workstation/`.

| Ruta relativa exacta | Parámetros generados | Propósito |
| --- | --- | --- |
| `releases` | `per_page=100&page=N`, de 1 a 10 | Seleccionar la versión estable más alta y comprobar el nombre, tamaño y resumen publicado |
| `contents/indice.json` | `ref=taller-portatil-vX.Y.Z` | Validar producto, versión, tamaño y lista de SHA-256 con la clave pública del juego |
| `contents/parte1.bin` a `contents/parte5.bin` | La misma referencia | Leer solo los bloques exigidos por el índice, en orden, de hasta 40 MiB por bloque |

El HTML enumera los cinco nombres de archivo, sin comodín ni permiso para un directorio. La aplicación construye los parámetros con números validados. Ningún enlace del servidor ni texto de las notas selecciona una dirección de descarga. No se necesita navegación a `github.com`, acceso a otros repositorios ni redirección a un servidor de archivos. El permiso de comunicación en 127.0.0.1 corresponde al lanzador existente. El flujo portátil no lo usa.

La [API de contenidos de GitHub](https://docs.github.com/en/rest/repos/contents#get-repository-content) permite solicitar archivos de entre 1 y 100 MB con el formato de contenido original. El taller usa `Accept: application/vnd.github.raw+json` y divide el paquete para mantenerse dentro de ese límite. Las actualizaciones admiten hasta 200 MiB. Una versión de unos 113 MB requiere tres partes y normalmente cinco solicitudes en total. GitHub aplica [límites al acceso público](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api). Si se agota la cuota, espera antes de reintentar.

Si un filtro exige habilitar un dominio completo, conserva el bloqueo. Un adulto puede entregar el HTML verificado por la vía supervisada anterior. No autorices comodines ni cambies la política general de descargas. El mecanismo de la edición instalada con lanzador sigue documentado [por separado](20-12-26-actualizaciones-y-control-parental.md).

## Firma, guardado y recuperación

El índice contiene una firma ECDSA P-256 con SHA-256 sobre el identificador de protocolo y el JSON del producto. El cliente compara versión, tamaño y SHA-256 con el archivo de la publicación estable. Comprueba cada bloque y luego el HTML completo. Revalida la firma y el archivo guardado en cada inicio sin llamar a la red. Solo los paquetes firmados por la clave del desarrollador se pueden activar.

La copia base sigue en disco. La nueva versión se conserva en IndexedDB del mismo perfil, separada por ruta, junto a la copia confirmada anterior. El HTML conserva su dirección original. No se crea un archivo en Descargas ni un servicio de Windows. Si se interrumpe el arranque de prueba, se rechaza el candidato en la próxima apertura. Si se corrompe una copia confirmada, se intenta la anterior y después la base. La copia de la partida se comprueba antes de confirmar el cambio. Si la comprobación falla, se conserva el punto de recuperación.

Desde la 1.9.0, las copias internas nuevas excluyen el diario, la bitácora y los borradores de la Sala. Las notas de experimentos de versiones anteriores permanecen en el perfil local, fuera de las copias nuevas. El juego ya no las muestra ni crea otras. Las copias antiguas pueden incluirlos, pero el juego conserva los textos actuales al recuperar una partida. Las fotos y fichas sí pueden reaparecer al restaurar. **Panel familiar → Borrar mi partida** elimina los datos del juego y sus copias internas de esta partida. Las copias externas del perfil siguen en manos de quien las creó.

No borres datos del navegador para deshacer un cambio. La limpieza del perfil puede eliminar tanto las copias del juego como el progreso. Si una versión confirmada necesita una corrección funcional, distribuye una versión superior con el arreglo. Para una recuperación supervisada conserva primero una copia privada del perfil actual y usa el respaldo completo verificado.

## Qué cubren las pruebas

`tests/edge-portatil.cjs` usa un perfil desechable, una clave efímera, el HTML compilado y una versión de partida de ensayo. Las respuestas de GitHub se simulan sin conexión. Comprueba rutas, rechazo de firmas o resúmenes inválidos, redirecciones, interrupción, paquete truncado, progreso, arranque en frío y recuperación frente a corrupción. No escribe sobre archivos instalados. La migración desde una copia oficial se comprueba por separado con `node tests/migracion-edge.cjs "ruta/al/Taller-Santiago-v1.8.0.html"`.

Las pruebas locales no acreditan una descarga de producción desde la cuenta infantil. Esa validación requiere la clave definitiva, la primera entrega de la base y una publicación superior legítima.
