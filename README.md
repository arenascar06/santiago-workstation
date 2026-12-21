# Santiago’s Invention Workshop

*El taller de los inventos de Santiago* · **v2.0.0 in review** · [Play the stable release (v1.9.0)](https://github.com/arenascar06/santiago-workstation/releases/tag/v1.9.0)

## Summary / Context

**Play as Santiago, a young inventor who builds things to help people.** Amanda wants her grandmother to see the stars from bed. Can you turn a box, a light and a card with tiny holes into a star projector? Howard will show you around the workshop. You decide what to build, test it, and change the parts until it works.

The goal is to help kids learn by experimenting. A heavier car might need a different engine. A bulb that stays dark might need a fresh battery. The game gives players a place to make a prediction, see what happens, and try another idea. The menus, stories and recorded voices are in **Latin American Spanish**. The game works offline.

![Santiago in the workshop with Howard, the garage, the hangar and the three story entrances](docs/screenshots/workshop.png)

### Choose an adventure

| Story | What Santiago does |
|---|---|
| *El cielo de bolsillo* · A Pocketful of Sky | Help Amanda bring the night sky to Carmen’s room. Solve puzzles about light and movement, build the projector and decide how to share the show. |
| *El tren de papel* · The Paper Train | Vanessa’s radio play has lost its ending. Collect sounds, arrange rhythms and choose the words that bring the train’s last scene to life. |
| *La ciudad de tinta* · The Ink City | A storm washed away Gabriela’s mural. Rebuild the streets using shapes, color and shadows, then decide what belongs in its unfinished corner. |

### Explore at your own pace

There are **400 missions across eight games** alongside the stories. Try a different chassis, fly a plane you built, wire a circuit or guide a delivery robot through portals. Open **Mesa libre** to build your own design on a blank blueprint.

| Build a car in the garage | Take the controls in free flight |
|:---:|:---:|
| [![A sports car and four chassis options in the garage](docs/screenshots/garage.png)](docs/screenshots/garage.png) | [![Santiago flying his plane over the valley](docs/screenshots/flight.png)](docs/screenshots/flight.png) |
| **Design a rescue truck piece by piece** | **Revisit a chapter or find your next task** |
| [![A rescue truck assembled on the blueprint grid](docs/screenshots/blueprint.png)](docs/screenshots/blueprint.png) | [![Chapter two of The Ink City with two tasks and a chapter timeline](docs/screenshots/ink-city.png)](docs/screenshots/ink-city.png) |

### Play on Windows

1. Download the [Windows installer](https://github.com/arenascar06/santiago-workstation/releases/download/v1.9.0/Instalar-Taller-Santiago.exe) or [portable HTML](https://github.com/arenascar06/santiago-workstation/releases/download/v1.9.0/Taller-Santiago-v1.9.0.html). Both links are for **v1.9.0**. The installer uses Microsoft Edge and .NET Framework 4.8. Open the portable file directly in Edge.
2. Follow Howard’s lights. Walk with **← / →**, jump with **Space**, or click a station. Select **Misiones** for a story or **Juego libre** for free play. Click Howard’s portrait to hear the guide again.
3. Progress saves automatically. Use **Sala de control → Guardar y salir** to finish. Installed and portable copies have separate saves. When updating a portable copy, keep the same filename, folder and browser profile. See the [portable update guide](docs/actualizacion-portatil.md).

**Sharing a computer?** Use separate Windows accounts so another player cannot see a child’s journal, photos or saved work. A manual in-game backup excludes the diary, activity log and unfinished cards. See [family settings and updates](docs/20-12-26-actualizaciones-y-control-parental.md) and the [family and educational license](LICENSE.md) before sharing. Howard’s original artwork belongs to its respective rights holders. Recorded voices were produced with [ElevenLabs](https://elevenlabs.io).

## Changes

| Area | What changed for v2.0.0 |
|---|---|
| [Build and content](scripts/build.cjs#L21) | English module names separate game logic from the Spanish story, library and voice catalogs in [locales/es-419](locales/es-419). The build embeds these resources in the offline HTML. |
| [Dialogue](src/laboratory/voice-catalog.cjs#L8) | Stable cue IDs connect dialogue to existing recordings even when internal names change. |
| [Movement](src/laboratory/movement.rs#L17) and [Windows updates](installer/UpdatePackage.cs#L143) | The Rust and Windows sources use English names while keeping the existing WebAssembly exports and signed update format. |
| [Saved games](src/menu.html#L220) and [compatibility test](tests/save-compatibility.cjs#L116) | The game keeps the original storage keys. A new offline test checks progress both before and after switching back to v1.9.0. |

## Validation

Use **Node.js 24 or later** from the repository root. The game includes its media. The basic build and tests require no API keys or dependency installation.

- [ ] Run `npm run build`. Open `dist/El taller de los inventos de Santiago.html` in Edge offline and play the introduction.
- [ ] Run `npm test` to check game rules, saves and recovery. On Windows, run `npm run installer` to build `dist/Instalar-Taller-Santiago.exe`.
- [ ] For browser tests, install Playwright separately and set `PW_PATH` to its module directory. Run `npm run test:edge`, `npm run test:missions`, `npm run test:installer`, `npm run test:portable` and `npm run test:extras`. Mission reports go to `dist/evidencia/`.
- [ ] Download the official v1.9.0 HTML linked above into `dist/`. Run the command below. It uses a disposable Edge profile and checks the diary, activity log, photo, story choice, mission progress and manual backup across **1.9.0 → 2.0.0 → 1.9.0**.

```sh
node tests/save-compatibility.cjs "dist/Taller-Santiago-v1.9.0.html" "dist/El taller de los inventos de Santiago.html"
```

### Maintainer notes

Keep private signing keys outside the repository. Follow the [signed release procedure](docs/actualizacion-portatil.md) and [Windows signing instructions](docs/20-12-26-actualizaciones-y-control-parental.md#firma-de-los-ejecutables). `npm run release:prepare` builds the installer, versioned HTML and signed update package. Verify the files before running `npm run portable:publish`. Publish the matching installer and HTML together on GitHub.

To regenerate the videos, use Edge, Playwright and FFmpeg with H.264 and AAC. Run `node scripts/intro/render-intro.cjs assets/video/intro.mp4` for the opening or `node scripts/intro/render-story.cjs cielo` for a story. The other story IDs are `tren` and `tinta`. Rebuild the game afterward.

## Rollback

Close the game and back up the player’s profile before changing versions. For the installed edition, keep `%LOCALAPPDATA%\TallerSantiago\Partida` and reinstall [v1.9.0](https://github.com/arenascar06/santiago-workstation/releases/tag/v1.9.0). For portable play, follow the [recovery instructions](docs/actualizacion-portatil.md#firma-guardado-y-recuperación). Restoring an older executable cannot recover deleted saves.

## Pending

Verify performance on the target Asus X555Q and test the published update from a restricted Windows account before wider distribution.
