# Updating the portable edition from the control room

Download [Taller-Santiago-v2.3.1.html](https://github.com/arenascar06/santiago-workstation/releases/download/v2.3.1/Taller-Santiago-v2.3.1.html) (about 192 MB) for desktop play. The file contains Spanish, English and Portuguese voices, movies and games. The [release page](https://github.com/arenascar06/santiago-workstation/releases/tag/v2.3.1) lists the file and its checksum. If you already play on this computer, update from inside the game to keep the existing save.

## For Santiago

Open **Control room → Update game → Check and update**. In Spanish, choose **Sala de control → Actualizar juego → Buscar y actualizar**. The workshop checks for stable releases on GitHub. If it finds a compatible newer version, it downloads the signed package, verifies it, backs up your progress and restarts. Keep the workshop open until it finishes.

If the connection drops, keep playing the previous version and try again later. You can update directly in the game without opening GitHub, choosing a file, entering a password or running an installer. Your next session can start offline.

## First setup by an adult

The portable updater comes with 1.8.0 and later. For an earlier version, an adult needs to **replace the HTML file once** with the official file containing both public keys.

1. In the adult’s account, check the HTML’s source and SHA-256 against the official release. Close the game and Edge in the player’s profile. Back up the previous HTML and the Edge profile that holds the saved game in a private location. **Guardar** creates an additional internal backup.
2. Keep the exact filename, folder, shortcut, account and browser profile. If a protected installation already exists, an adult should replace only the contents of `Santiago.html`. Leave the data folder intact. Keep write access restricted and stay on the portable edition.
3. Open the shortcut from the child’s account. Check that an offline activity works and existing progress appears. The control room should show **Buscar y actualizar**. A development build without a key still offers local help.
4. To test a subsequent release, publish a higher version following the steps below. Select the update button from the restricted account. Check the version, achievements and journal. Close the browser and reopen the game offline. Confirm that unauthorized browsing and unrelated downloads remain blocked.

## Move a saved game

Starting in 2.2.0, you can move progress between desktop editions, profiles and the installed web app. The game keeps a separate save in each one.

1. Open the updated game in the original profile. Check the progress, then choose **Control room → Family panel → Move a saved game → Prepare file → Save file**. Keep the JSON file private. It includes photos and journal entries without encryption, even when the journal is disabled.
2. On the destination, open the game from the icon you plan to keep using. In **Move a saved game**, select **Choose save file** and confirm the replacement.
3. Check your progress offline. **Undo the last import** restores the previous local save. Extra mission catalogs and wins are merged.

## On the development computer

Use Node.js 24 or later and Git. Run the publishing commands from the official repository root. The child’s computer can run the game without these tools.

### One-time setup

```sh
node scripts/missions.cjs init
node scripts/publish-portable.cjs init
git add src/laboratory/mission-key.json src/laboratory/portable-key.json
git commit -m "Pin the workshop public keys"
```

The first key signs [mission data](signed-missions.md). The second authorizes changes to the entire program. Keep the two private files separate in `~/.taller-santiago`. Limit access to the publisher and keep an encrypted backup. The PEM files have no password. Never add them to Git or a release. Reuse the same keys for future versions. A change to the program signing key requires an adult to redistribute the trusted base file.

### Each release

1. Set `package.json` to a higher, unused semantic version. Check that the release branch contains the code changes and public keys. Build, test and prepare the package locally.

```sh
npm run release:portable
npm test
node tests/edge-portable.cjs
node tests/edge-extra-missions.cjs
```

For a release that also includes the Windows installer, use `npm run release:prepare` in place of `npm run release:portable`. With Node alone, the three portable build steps are `node scripts/build.cjs`, `node scripts/prepare-release.cjs --html-only` and `node scripts/publish-portable.cjs prepare`. The distribution file is `dist/Taller-Santiago-vX.Y.Z.html`. Channel files go in `dist/canal-portatil`. Never edit the HTML after signing.

2. When ready, publish from the adult’s computer using an account with write access to the repository.

```sh
node scripts/publish-portable.cjs publish
```

The command checks the signature and confirms that the parts reconstruct the distribution file exactly. It publishes only the index and parts on a new `taller-portatil-vX.Y.Z` branch in `arenascar06/santiago-workstation`. The current branch, `main` and existing release branches remain untouched. Each version branch uses about as much space as its HTML file. To fix a published release, prepare a higher version.

3. In [GitHub Releases](https://github.com/arenascar06/santiago-workstation/releases), draft a **stable release** tagged `vX.Y.Z` at the corresponding source revision. Attach the same `Taller-Santiago-vX.Y.Z.html` with its exact filename. The portable edition works without the installer. The package branch must be ready before the release becomes visible. Verify the files and publish the draft. New releases are immutable. The game ignores drafts and prereleases.
4. Confirm that the tag, index and parts are available before notifying Santiago. If the package is missing or differs from the released file, the updater stops and preserves the current game.

## Connection rules

The app enforces these restrictions through the HTML content security policy and request validation. It leaves Windows browsing rules, the firewall and permissions for other programs unchanged. Browser policies may impose additional restrictions.

The portable updater sends requests only when someone presses the button. It uses **HTTPS GET over TCP port 443** to `api.github.com`, without credentials, referrers or redirects. The base URL is `https://api.github.com/repos/arenascar06/santiago-workstation/`.

| Exact relative path | Generated parameters | Purpose |
| --- | --- | --- |
| `releases` | `per_page=100&page=N`, pages 1 through 10 | Select the highest stable version and check its published filename, size and digest |
| `contents/indice.json` | `ref=taller-portatil-vX.Y.Z` | Verify the product, version, size and list of SHA-256 digests with the game’s public key |
| `contents/parte1.bin` through `contents/parte5.bin` | Same reference | Read only the parts required by the index, in order, up to 40 MiB each |

The HTML lists five exact part filenames. It grants no wildcard or directory access. The game builds parameters from validated numbers. It never takes download addresses from server links or release notes. There is no need to browse `github.com`, allow other repositories or follow redirects to a file host. Only the installed launcher communicates over `127.0.0.1`.

The [GitHub contents API](https://docs.github.com/en/rest/repos/contents#get-repository-content) supports raw requests for files between 1 and 100 MB. The workshop uses `Accept: application/vnd.github.raw+json` and splits each package to stay within this limit. Updates support up to 200 MiB. Version 2.3.1 uses five parts and typically seven requests in total, including the release list and signed index. GitHub applies [public access rate limits](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api). If the quota runs out, wait before trying again.

If a filter requires allowing a whole domain, keep the block in place. An adult can transfer the verified HTML using the supervised procedure above. Keep wildcard access blocked and leave the general download policy in place. The [installed edition](20-12-26-updates-and-parental-controls.md) has separate launcher requirements.

## Signatures, saves and recovery

The index contains an ECDSA P-256 signature with SHA-256 over the protocol identifier and product JSON. The client checks the version, size and SHA-256 against the stable release asset. It verifies each part, then the entire HTML file. Every startup rechecks the signature and stored file offline. Only packages signed with the developer’s key can run.

The base copy stays on disk. IndexedDB stores the new version and the previous confirmed copy in the same profile, separately for each file path. The HTML keeps its original address. Updates create neither a file in Downloads nor a Windows service. If startup is interrupted during verification, the game rejects the candidate on the next launch. If a confirmed copy is corrupt, the game tries the previous version, then the base copy. The game verifies its save backup before confirming the update. If that check fails, it retains the recovery point.

From 1.9.0 onward, new internal backups exclude the journal, activity log and control room drafts. Earlier experiment notes remain in the local profile, outside new backups. The game no longer displays or creates those notes. Older backups may contain these records, but restoring a game keeps the player’s current writing. Restores can bring back photos and cards. **Panel familiar → Borrar mi partida** deletes this game’s data and internal backups. Whoever made external copies of the profile retains them.

Do not clear browser data to roll back an update. Clearing the profile can delete both game copies and progress. To fix a confirmed release, publish a higher version containing the correction. For supervised recovery, first make a private copy of the current profile, then use the verified full backup.

## Test coverage

`tests/edge-portable.cjs` uses a disposable profile, a temporary key, the compiled HTML and test progress. It simulates GitHub responses offline. The tests cover paths, invalid signatures or digests, redirects, interruptions, truncated packages, saved progress, cold starts and recovery from corruption. They leave installed files untouched. For upgrade and rollback tests from 2.0.0, 2.1.0, 2.2.0 or 2.3.0, run `node tests/save-compatibility.cjs "path/to/previous.html" "dist/Taller-Santiago-v2.3.1.html"` after preparing the release. Use `npm run test:transfer` to check movement between desktop and web profiles.

To verify a real download from the child’s account, use the production key, deliver the trusted base first and publish a legitimate higher version. The local tests alone cannot establish that this account can download a release.
