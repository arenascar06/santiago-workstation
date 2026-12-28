# Updates and parental controls

## Keep the saved game when updating

Version 2.3.0 is available as [portable HTML](portable-updates.md) and as an [installable web app](https://arenascar06.github.io/santiago-workstation/). The Windows executable requires a publisher certificate and is not included in this release. Existing installations with a compatible launcher can still update the game from the control room. The following steps use the Spanish button labels.

**Windows versions 1.3 and 1.4.** Select **Guardar** and close the workshop. Version 1.4 rejects the redirect that GitHub uses after the repository name changed. Back up `%LOCALAPPDATA%\TallerSantiago\Partida` and keep the original installation. When a trusted Windows installer becomes available in [GitHub Releases](https://github.com/arenascar06/santiago-workstation/releases), run it in the same Windows account and select **Actualizar**. A separate portable copy starts with its own save.

**Launcher protection introduced in 1.9.0.** If the installation predates 1.9.0, a trusted Windows installer for 1.9.0 or later is required to upgrade the launcher. When one is available, close the game, run it in the same Windows account and select **Actualizar**. Updates in the control room replace only the HTML and keep the existing launcher. To check the launcher version, open the file properties of `TallerSantiago.exe` in the folder listed below. The control room displays the game version.

**Installed edition from version 1.5 onward**

1. Check that the journal and cards have been saved. Select **Guardar** in the lab.
2. Open **Sala de control → Actualizar juego → Buscar novedades**. Compare versions. You can close the dialog and keep playing.
3. To proceed, select **Instalar actualización → Sí, instalar**. Keep the workshop open while the launcher verifies and replaces the HTML. After the game reloads, check the version in the control room and review your progress.

**Portable edition from 1.8.0 onward.** In an edition with the public key configured, select **Sala de control → Actualizar juego → Buscar y actualizar**. The download starts when the game finds a newer compatible version. For the first update from 1.7.0 or earlier, an adult should close the game, back up both the HTML and the Edge profile, and replace the HTML under the same name in the same folder. The portable and installed editions keep separate saves. See the [portable update guide](portable-updates.md).

**Web app on tablets.** After the initial download, launch the installed icon online to check the web host for updates. Close all game windows and reopen the icon to activate a completed update. The Store build uses Microsoft Store for updates. Neither web edition needs the desktop GitHub rules below. To move a saved game between editions, use the [family transfer tool](portable-updates.md#move-a-saved-game).

## Family permissions

The desktop editions work offline and check GitHub on request. **Sí, instalar** requires no PIN or identity check. Use parental controls on the computer to set time limits and filters.

| Process | Required HTTPS destinations on port 443 |
| --- | --- |
| `msedge.exe` | Checks `api.github.com/repos/arenascar06/santiago-workstation/releases` with pagination. The signed portable edition also uses [six specific channel paths](portable-updates.md#connection-rules) in that repository. Players do not need to open a GitHub tab. |
| `TallerSantiago.exe` | Checks `api.github.com/repos/arenascar06/santiago-workstation/releases/tags/vX.Y.Z` and, from launcher 1.9.0 onward, `api.github.com/repos/arenascar06/santiago-workstation/contents/indice.json?ref=taller-portatil-vX.Y.Z`. Downloads from `github.com/arenascar06/santiago-workstation/releases/download/` and accepts one redirect to `release-assets.githubusercontent.com`. |

The launcher and `Santiago.html` are in `%LOCALAPPDATA%\TallerSantiago\Juego`. Edge reports startup and sends update requests to the launcher over `127.0.0.1` on a temporary port. Keep external inbound ports closed.

Allowing all of `github.com` also grants access to other repositories. If the filter cannot distinguish paths, an adult can leave the block in place and use an official installer downloaded on an authorized device.

A child can still update the game without a PIN. The new launcher checks the index signature and verifies that the download matches the index. A blocked or mismatched index stops installation and leaves the current version in place.

## Troubleshooting

- If GitHub limits requests, try again later. If installation fails, reopen the game using the shortcut or run the installer.
- If the new HTML fails to confirm startup, the launcher restores the previous file on exit, on the next launch or after two minutes.
- To return to an earlier installed version, close the workshop and back up `Partida`. Select **Desinstalar** in the current installer and run the older installer. The profile stays on disk. The older version might not recognize newer progress.
- The portable edition keeps the base copy and one previous version. If the first launch after an update fails, reopen the workshop. Back up the entire Edge profile before following the [manual recovery instructions](portable-updates.md#signatures-saves-and-recovery).

## Signing Windows executables

To identify the publisher to Windows, use a valid, trusted code signing certificate with a private key in `Cert:\CurrentUser\My`. Before building, set `TALLER_CERTIFICADO` to its 40-digit hexadecimal thumbprint. Set `TALLER_SELLO_TIEMPO` to the certificate authority’s timestamp service URL compatible with [Windows PowerShell 5.1](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.security/set-authenticodesignature?view=powershell-5.1#-timestampserver). This signing step runs only on the publisher’s computer. The [Windows PowerShell script](../installer/sign.ps1) signs the launcher first and the installer second, then checks the signature, identity and requested timestamp. Stop distribution if it fails. Without these variables, the public Windows build stops. Release preparation also checks the embedded launcher, publisher, version and HTML against the current build. Never upload an older installer left in `dist/` after a failure. Run `npm run test:installer` for a temporary local test or `npm run release:portable` for a standalone HTML build. The signed HTML index is independent of Authenticode.

[Microsoft SmartScreen](https://learn.microsoft.com/windows/apps/package-and-deploy/smartscreen-reputation) may still warn about newly signed downloads. Keep Windows protection enabled. Families can use the official portable HTML while the desktop installer is under review.

## Preparing the next release

Use Windows with Node.js 24 or later, .NET Framework 4.8, Edge and Playwright available via `PW_PATH`. Configure the [publishing keys](portable-updates.md#on-the-development-computer). Change the version only in `package.json`. Run these commands from the repository root and stop if any test fails.

```sh
npm test
npm run test:edge
npm run test:missions
npm run test:installer
npm run test:portable
npm run test:extras
npm run release:portable
```

The last command prepares `dist/Taller-Santiago-vX.Y.Z.html` and the signed channel in `dist/canal-portatil` on the development machine. For a release that also includes a Windows installer, use `npm run release:prepare` instead with the [signing configuration](#signing-windows-executables). Publish the channel first with `npm run portable:publish`. Attach that exact HTML to a [public GitHub release](https://docs.github.com/en/rest/releases/releases) tagged `vX.Y.Z`. Include `dist/Instalar-Taller-Santiago.exe` only if the matching signed build passed verification. The game selects the highest stable release newer than the installed version. It ignores standalone tags, drafts and prereleases.

Check the [release asset metadata](https://docs.github.com/en/rest/releases/assets). In-game installation requires a single HTML file with the exact name, matching internal version, `uploaded` status, a size between 1 KiB and 200 MiB and a valid SHA-256 `digest`.

From launcher 1.9.0 onward, the game’s public key also verifies the ECDSA P-256 signature on the channel index before the launcher downloads the HTML. Keep the private key off GitHub. Always publish the signed channel first. New releases use [GitHub release immutability](https://docs.github.com/en/code-security/concepts/supply-chain-security/immutable-releases). Prepare the assets in a draft, verify checksums, then publish. If you find a mistake later, publish a newer version. The signed channel branch is separate from the release tag.
