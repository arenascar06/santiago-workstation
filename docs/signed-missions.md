# Publishing Garage missions and protecting saved games

This feature was added after version 1.7.0. An adult should help with the first installation. Earlier editions cannot read signed missions. For a full game update, see the [portable update guide](portable-updates.md).

## On the development computer

Use Node.js 24 or later. Run the commands from the repository root under your development account. Players can use the game without Node.js.

### 1. Set up signing once

```sh
node scripts/missions.cjs init
node scripts/publish-portable.cjs init
```

The first command creates a private P-256 key at `~/.taller-santiago/publicador.pem` and writes **only the public key** to `src/laboratory/mission-key.json`. On Windows the private folder lives under your user profile. The PEM file has no password. Restrict access to your account, avoid shared folders and keep an encrypted backup outside the project. Never publish it or copy it to Santiago’s computer. The command reuses an existing key and stops if it does not match.

Commit the public files, build the game and distribute the first version with those keys. A `null` mission key allows a development build, disables importing and searching for missions, and blocks release preparation. The Edge test uses a temporary key in a separate disposable copy.

```sh
git add src/laboratory/mission-key.json src/laboratory/portable-key.json
git commit -m "Pin the public keys for missions and portable updates"
node scripts/build.cjs
node tests/run.cjs
node tests/edge-extra-missions.cjs
```

For a [portable release](portable-updates.md#each-release), run `npm run release:portable`. Use `npm run release:prepare` when including a signed Windows installer. Check the version number before publishing. Both commands prepare local files and leave publication to the maintainer. Program packages keep GitHub’s SHA-256 verification. The separate signature below applies to extra mission data.

### 2. Prepare a mission

Edit the [catalog](../missions/catalog.json). It includes a playable example, **The snowy pass lighthouse**. Keep the original public ID. Add the Spanish title to [the Spanish mission catalog](../locales/es-419/missions.json) for older clients. The publisher uses the title as written when no translation is available. For each release, append entries to `missions`, keep all previous entries unchanged and increment `revision`. IDs are permanent. Assign a new ID if you change the goals. This lets Santiago skip releases while keeping earlier wins.

| Field | Values |
| --- | --- |
| `id` | Up to 48 characters, starting with a lowercase letter. Use lowercase a–z, digits and internal hyphens. |
| `title` | Plain text up to 80 characters |
| `zone` | 1 through 6 in track order, from Puerto to Cantera |
| `seconds` | Integer time limit from 1 to 3600 |
| `centiliters` | Maximum consumption from 1 to 10000. For example, 40 equals 0.40 L. |
| `cabin`, `wheels`, `extra` | Zero-based [Garage catalog](../src/garage/engine.js) indices. Cabin and accessory values range from 0 to 3. Wheel values range from 0 to 2 on both axles. |

```sh
node scripts/missions.cjs sign
```

The publisher converts the source fields into the original signed format (`misiones`, `titulo`, `zona`, `segundos`, `centilitros`, `cabina`, `ruedas`, `extra`) so previous game versions can still read the catalog. To sign a legacy catalog, supply its path after `sign`.

The publisher uses the Garage engine to check that at least one configuration can finish each challenge in automatic mode. Each catalog supports up to 100 missions and 32 KiB of data. It rejects instructions, HTML, network addresses and saved game data. It generates two equivalent files in `dist`.

- Copy the full contents of **misiones-v1.txt** into the release notes.
- Use **taller-misiones.json** for supervised offline imports.

The game rejects packages with a different signature, a lower revision, removed missions or changes to a known mission. Keep each signed catalog revision in Git. If you lose the key, restore the original. Rotating it requires a planned migration of the catalog already on players’ devices.

### 3. Publish content only

In the [official repository](https://github.com/arenascar06/santiago-workstation/releases), create a **prerelease** with the permanent tag `misiones-v1`. Disable automatic notes and paste only the contents of `dist/misiones-v1.txt`. Publish the prerelease so it is visible. For later deliveries, edit the notes. The game version can stay the same.

If you already use GitHub CLI, use the first command to create the channel or the second to update it.

```sh
gh release create misiones-v1 --repo arenascar06/santiago-workstation --prerelease --title "Misiones del Garaje" --notes-file dist/misiones-v1.txt
gh release edit misiones-v1 --repo arenascar06/santiago-workstation --prerelease --notes-file dist/misiones-v1.txt
```

Verify that the published text matches exactly. Even automatic edits inside the signed data invalidate the signature. Keep personal names, photos and private information out of the public repository.

## On Santiago’s computer

These instructions use the Spanish interface labels.

- **On desktop with internet access**, open **Sala de control → Misiones nuevas → Buscar en internet**. Confirm **Descargar misiones** to save the verified catalog locally. Play offline from the same section. The game checks for missions only when requested.
- **In the web app or with internet blocked**, an adult can bring `taller-misiones.json` on a trusted device and choose **Misiones nuevas → Abrir archivo → Guardar misiones**. The same signature checks apply. Leave parental controls enabled if they block the file picker.
- **For a game update**, use **Sala de control → Actualizar juego** on desktop. Choose **Buscar novedades** for the Windows launcher or **Buscar y actualizar** for signed portable HTML. The web app checks for updates when opened online. See the [instructions for each edition](20-12-26-updates-and-parental-controls.md#keep-the-saved-game-when-updating).

### Saved data and recovery

1. Before the **first upgrade** from an older version, select **Guardar**, wait for it to complete, then close the game and Edge. Keep a protected copy of the old version and the entire game profile. The installed edition uses `%LOCALAPPDATA%\TallerSantiago\Partida` in the player’s account. The portable edition uses the Edge profile that opened it. Once the original profile is running 2.2.0 or newer, use the [family transfer tool](portable-updates.md#move-a-saved-game) to move the save to another edition.
2. If a game update fails, reopen the original shortcut, file or app icon. For portable HTML, keep the exact filename, folder, account and Edge profile. The updater caches game versions in IndexedDB. Replacing the file alone may leave the cached version active. Follow the [recovery steps for your edition](20-12-26-updates-and-parental-controls.md#troubleshooting) and preserve browser data.
3. Before confirming a desktop game update, the workshop checks the save against its internal backup, including the revision, mission IDs and wins of the extra catalog. Missing data prevents confirmation. A Windows launcher can then revert a pending file replacement.
4. After confirmation, the control room can restore a previous save while preserving the journal, manual backup and a recovery point to undo the restore. This internal backup checks the extra mission inventory but cannot recreate a deleted catalog. The [family transfer file](portable-updates.md#move-a-saved-game) includes the catalog and merges wins on import. Keep a private copy before attempting recovery.
5. The 400-goal counter, personal cars and other activities remain separate from extra missions. Versions older than this feature cannot show the extra challenges.

## Parental controls

The missions feature requests only this repository’s [release list](https://docs.github.com/en/rest/releases/releases#list-releases). It uses HTTPS GET without credentials, referrers or redirects. Requests start at `https://api.github.com/repos/arenascar06/santiago-workstation/releases?per_page=100&page=1` and continue up to page 10. The release notes contain the signed data. The game keeps saved progress local and includes no clickable links in missions.

A full launcher update uses its existing destinations and local connection to `127.0.0.1`. See the [launcher guide](20-12-26-updates-and-parental-controls.md). Missions require no additional inbound rules, DNS changes, certificates or administrator privileges. A successful request in a development account cannot establish access in a child’s account. If the filter only allows entire domains, keep the block and use supervised transfer.

### Reproducible tests

Browser tests require Microsoft Edge and Playwright. They use fresh profiles with disposable saves.

```sh
node scripts/build.cjs
node tests/publisher.cjs
node tests/backup.cjs
node tests/edge-extra-missions.cjs
node tests/migration-edge.cjs "path/to/Taller-Santiago-v1.5.0.html"
node tests/migration-edge.cjs "path/to/Taller-Santiago-v1.6.0.html"
node tests/migration-edge.cjs "path/to/Taller-Santiago-v1.7.0.html"
```

The mission test generates temporary keys in memory and simulates catalog responses with Edge offline. The migration test accepts the checksums of the three official HTML files. It compares a test save before and after migration, then again after reopening Edge. For final validation in the restricted account, check the shortcut, mission search in the control room and reopening offline. Verify that restrictions on other repositories, sites, downloads and settings changes still work in the real profile. Keep those restrictions in place during testing.
